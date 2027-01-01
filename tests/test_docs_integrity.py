import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ENTRY_DOCS = ["AGENTS.md", "CLAUDE.md", "README.md", "VERIFY.md"]
LINK = re.compile(r"\[[^\]]*\]\(([^)#]+)\)")
EXAMPLE = re.compile(r"examples/([\w.-]+\.json)")
FLAG = re.compile(r"--[a-z][a-z-]+")
CLI_FLAG = re.compile(r'"(--[a-z-]+)"')


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


class DocsIntegrityTests(unittest.TestCase):
    def test_entry_doc_links_resolve(self):
        docs = [*ENTRY_DOCS, *sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "docs" / "agents").glob("*.md"))]
        for doc in docs:
            for target in LINK.findall(read(doc)):
                if target.startswith(("http://", "https://")):
                    continue
                with self.subTest(doc=doc, target=target):
                    self.assertTrue((ROOT / target).exists(), f"{doc} links to missing {target}")

    def test_agents_router_points_to_moved_files(self):
        text = read("AGENTS.md")
        for name in ("constitution", "knowledge-inbox"):
            target = f"docs/agents/{name}.md"
            self.assertIn(f"({target})", text)
        for path in re.findall(r"`((?:docs|spec|tools|src|tests)/[\w./-]+)`", text):
            with self.subTest(path=path):
                self.assertTrue((ROOT / path).exists(), path)

    def test_readme_and_verify_examples_and_flags_exist(self):
        flags = set(CLI_FLAG.findall(read("src/nomos/__main__.py")))
        for doc in ("README.md", "VERIFY.md"):
            text = read(doc)
            for name in EXAMPLE.findall(text):
                with self.subTest(doc=doc, example=name):
                    self.assertTrue((ROOT / "examples" / name).exists())
            for flag in FLAG.findall(text):
                with self.subTest(doc=doc, flag=flag):
                    self.assertIn(flag, flags)

    def test_harness_verify_cmd_paths_exist(self):
        harness = read(".harness.json")
        self.assertIn("tests/*.mjs", harness)
        self.assertTrue((ROOT / "tests").is_dir())
        self.assertTrue((ROOT / "src" / "nomos").is_dir())


if __name__ == "__main__":
    unittest.main()
