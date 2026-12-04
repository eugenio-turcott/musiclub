// Presentation only: retain each surface's precision except the perfect score.
export function displayScore(value) {
  return typeof value==='string' && /^10(?:[.,]0+)?$/.test(value.trim()) ? '10' : value;
}
