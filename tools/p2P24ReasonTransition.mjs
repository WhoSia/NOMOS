const scopeFields = ['caseId', 'authority', 'question'];

function requireId(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError('Expected a nonempty identifier or locator');
  }
  return value;
}

function requireDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError('Expected a date in YYYY-MM-DD form');
  }
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new RangeError('Expected a valid calendar date');
  }
  return value;
}

function orderDates(left, right) {
  if (left < right) return 'before';
  return left === right ? 'same-day' : 'after';
}

function indexReasons(record) {
  if (record.reasonCoverage !== undefined &&
      !['complete', 'partial'].includes(record.reasonCoverage)) {
    throw new TypeError('Expected complete or partial stated-reason coverage');
  }
  if (record.reasons === null) return null;
  if (!Array.isArray(record.reasons)) throw new TypeError('Expected reasons or null');
  const index = new Map();
  for (const { id, locator, evidence } of record.reasons) {
    requireId(id);
    requireId(locator);
    if (!Array.isArray(evidence) || !evidence.length || index.has(id)) {
      throw new TypeError('Expected unique reasons with at least one cited source');
    }
    index.set(id, new Set(evidence.map(requireId)));
  }
  return index;
}

function traceSources(ids, graph, withdrawn) {
  const visited = new Set();
  const active = new Set();
  const unresolvedSources = new Set();
  const withdrawnSources = new Set();

  function visit(id) {
    if (active.has(id)) throw new RangeError(`Cyclic evidence provenance: ${id}`);
    if (visited.has(id)) return;
    visited.add(id);
    if (withdrawn.has(id)) withdrawnSources.add(id);
    if (!graph.has(id)) {
      unresolvedSources.add(id);
      return;
    }
    active.add(id);
    for (const parent of graph.get(id)) visit(parent);
    active.delete(id);
  }

  for (const id of ids) visit(id);
  return {
    withdrawnSources: [...withdrawnSources].sort(),
    unresolvedSources: [...unresolvedSources].sort(),
  };
}

// A recorded permission is read only inside a post-receipt citation; it never substitutes for receipt.
function assessUsePermission(permission, statedPurpose, provenance, decisionDate) {
  if (permission === null) return 'unobserved';
  const effective = orderDates(permission.effectiveFrom, decisionDate);
  if (effective === 'after') return 'not-yet-effective';
  if (effective === 'same-day') return 'effective-order-unresolved';
  if (typeof statedPurpose !== 'string' || !statedPurpose.trim()) return 'purpose-unstated';
  if (permission.purpose !== statedPurpose) return 'purpose-mismatch';
  const covered = new Set(permission.sources);
  const cited = new Set(Object.values(provenance).flatMap(item => item.withdrawnSources));
  const hits = [...cited].filter(source => covered.has(source));
  if (!hits.length) return 'source-mismatch';
  return hits.length === cited.size ? 'observed' : 'partial-coverage';
}

export function assessReasonTransition({
  before, after, correction = null, sources, receipt = null, usePermission = null,
}) {
  for (const field of scopeFields) {
    requireId(before[field]);
    requireId(after[field]);
  }
  if (scopeFields.some(field => before[field] !== after[field])) {
    return {
      matched: false, outcome: 'unknown', statedReasons: null, afterProvenance: null,
      correctedUseGate: null,
    };
  }
  for (const record of [before, after]) {
    if (record.outcome !== null) requireId(record.outcome);
  }
  const outcome = before.outcome === null || after.outcome === null ? 'unknown'
    : before.outcome === after.outcome ? 'same' : 'different';
  const earlier = indexReasons(before);
  const later = indexReasons(after);
  // Absence from a partial disclosure cannot establish a newly added or omitted reason.
  const statedReasons = earlier && later ? {
    added: before.reasonCoverage === 'partial'
      ? null : [...later.keys()].filter(id => !earlier.has(id)),
    omitted: after.reasonCoverage === 'partial'
      ? null : [...earlier.keys()].filter(id => !later.has(id)),
    changedCitations: [...later].filter(([id, ids]) => {
      const previous = earlier.get(id);
      return previous && (previous.size !== ids.size || [...ids].some(source => !previous.has(source)));
    }).map(([id]) => id),
  } : null;

  let afterProvenance = null;
  let correctedUseGate = null;
  if (receipt !== null && correction === null) {
    throw new TypeError('A recipient receipt requires a correction record');
  }
  if (usePermission !== null && correction === null) {
    throw new TypeError('A use permission requires a correction record');
  }
  if (correction !== null && later !== null) {
    requireId(correction.locator);
    requireDate(correction.date);
    requireId(correction.correctedVersion);
    requireDate(after.date);
    if (!Array.isArray(correction.withdrawnSources) || !correction.withdrawnSources.length) {
      throw new TypeError('Expected at least one explicitly withdrawn source');
    }
    const correctionDate = orderDates(correction.date, after.date);
    let receiptState = 'unobserved';
    if (receipt !== null) {
      requireId(receipt.locator);
      requireDate(receipt.date);
      requireId(receipt.version);
      if (receipt.date < correction.date) {
        throw new RangeError('A receipt of the corrected version cannot predate the correction');
      }
      receiptState = receipt.version === correction.correctedVersion
        ? orderDates(receipt.date, after.date)
        : 'version-mismatch';
    }
    if (usePermission !== null) {
      requireId(usePermission.locator);
      requireId(usePermission.authority);
      requireId(usePermission.purpose);
      requireDate(usePermission.effectiveFrom);
      if (!Array.isArray(usePermission.sources) || !usePermission.sources.length) {
        throw new TypeError('Expected at least one source covered by the use permission');
      }
      usePermission.sources.forEach(source => requireId(source));
      if (after.statedPurpose !== undefined && after.statedPurpose !== null) {
        requireId(after.statedPurpose);
      }
    }
    const withdrawn = new Set(correction.withdrawnSources.map(requireId));
    const graph = new Map(Object.entries(sources).map(([id, parents]) => {
      requireId(id);
      if (!Array.isArray(parents)) throw new TypeError('Expected a list of source parents');
      return [id, parents.map(requireId)];
    }));
    let withdrawnAncestorCited = null;
    if (correctionDate === 'before') {
      afterProvenance = Object.fromEntries([...later].map(([id, refs]) => [
        id, traceSources(refs, graph, withdrawn),
      ]));
      withdrawnAncestorCited = Object.values(afterProvenance).some(
        provenance => provenance.withdrawnSources.length > 0,
      );
    }
    let usePermissionState = null;
    let status = 'receipt-unestablished';
    if (correctionDate === 'after') status = 'correction-after-decision';
    else if (correctionDate === 'same-day') status = 'correction-order-unresolved';
    else if (!withdrawnAncestorCited) status = 'no-withdrawn-citation';
    else if (receiptState === 'before') {
      usePermissionState = assessUsePermission(
        usePermission, after.statedPurpose, afterProvenance, after.date,
      );
      status = usePermissionState === 'observed' ? 'permitted-use-recorded' : 'post-receipt-citation';
    }
    correctedUseGate = {
      correctionDate, receipt: receiptState, withdrawnAncestorCited,
      usePermission: usePermissionState, status,
    };
  }
  return { matched: true, outcome, statedReasons, afterProvenance, correctedUseGate };
}
