const {
  normalizeEngagement,
  normalizeGrowth,
  normalizeConsistency,
  normalizeAudienceQuality,
  clamp,
} = require('../../src/modules/ml-scoring/normalizers');

describe('normalizers', () => {
  test('clamp', () => {
    expect(clamp(150)).toBe(100);
    expect(clamp(-5)).toBe(0);
  });

  test('normalizeEngagement', () => {
    expect(normalizeEngagement(5)).toBe(50);
    expect(normalizeEngagement(10)).toBe(100);
  });

  test('normalizeGrowth', () => {
    expect(normalizeGrowth(0)).toBe(0);
    expect(normalizeGrowth(5)).toBe(100);
  });

  test('normalizeConsistency', () => {
    expect(normalizeConsistency(0)).toBe(0);
    expect(normalizeConsistency(5)).toBe(100);
  });

  test('normalizeAudienceQuality', () => {
    expect(normalizeAudienceQuality(0.005)).toBe(20);
    expect(normalizeAudienceQuality(0.06)).toBeGreaterThanOrEqual(80);
  });
});
