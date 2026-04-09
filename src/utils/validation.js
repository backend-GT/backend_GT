export function validateFoundation(values) {

  const L = Number(values.L);
  const W = Number(values.W);
  const H = Number(values.H);

  if (!Number.isFinite(L) || L < 0) return "L must be a valid non-negative number";
  if (!Number.isFinite(W) || W < 0) return "W must be a valid non-negative number";
  if (!Number.isFinite(H) || H < 0) return "H must be a valid non-negative number";

  return null;
}

// validateExcavation
export function validateExcavation(values) {
  const L = Number(values.L);
  const W = Number(values.W);
  const D = Number(values.D);

  if (L === undefined || L === null || L < 0) return "L must be a valid number >= 0";
  if (W === undefined || W === null || W < 0) return "W must be a valid number >= 0";
  if (D === undefined || D === null || D < 0) return "D must be a valid number >= 0";

  return null;
}

