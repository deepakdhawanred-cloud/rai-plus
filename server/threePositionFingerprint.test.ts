import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateGrayscaleQuality,
  estimateRigidOverlapNcc,
  traceRidgeIntersectionsOnGrayscale,
  mapDetailedPatternToDmitCode,
  type GrayscaleBuffer,
} from '../src/utils/threePositionFingerprintEngine.ts';

function makeSyntheticRidgeField(
  width: number,
  height: number,
  offsetX = 0,
  offsetY = 0,
): GrayscaleBuffer {
  const gray = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Non-periodic multi-frequency ridge field so NCC has a unique global alignment peak
      const gx = x + offsetX;
      const gy = y + offsetY;
      const ridge =
        Math.sin(gx * 0.62 + Math.sin(gy * 0.09) * 3.5) * 65 +
        Math.cos((gx * 0.21 + gy * 0.17) + Math.sin(gx * 0.05) * 2.2) * 35;
      gray[y * width + x] = Math.max(0, Math.min(255, 130 + ridge));
    }
  }
  return { width, height, gray };
}

test('9-metric quality engine passes crisp synthetic ridge patterns and rejects blank/blurry frames', () => {
  const crisp = makeSyntheticRidgeField(120, 160);
  const crispReport = evaluateGrayscaleQuality(crisp);
  assert.equal(crispReport.passed, true, `Expected crisp ridge image to pass, got issues: ${crispReport.issues.join('; ')}`);
  assert.equal(crispReport.retakeRequired, false);
  assert.ok(crispReport.overallScorePct >= 52);
  assert.ok(crispReport.metrics.ridgeClarityPct >= 50);
  assert.ok(crispReport.metrics.overlapSuitabilityPct >= 40);

  // Blank / washed-out frame must fail quality gate and demand retake
  const blank = { width: 120, height: 160, gray: new Float32Array(120 * 160).fill(245) };
  const blankReport = evaluateGrayscaleQuality(blank);
  assert.equal(blankReport.passed, false);
  assert.equal(blankReport.retakeRequired, true);
  assert.ok(blankReport.issues.length >= 3);
});

test('rigid NCC registration recovers true horizontal overlap and rejects uncorrelated images', () => {
  const width = 100;
  const height = 120;
  const trueShiftX = 52;
  const leftBuf = makeSyntheticRidgeField(width, height, 0, 0);
  const centreBuf = makeSyntheticRidgeField(width, height, trueShiftX, 0);

  const goodTransform = estimateRigidOverlapNcc(leftBuf, centreBuf, 'LEFT_TO_CENTRE');
  assert.equal(goodTransform.reliable, true, `Expected reliable overlap, got NCC=${goodTransform.nccScore}`);
  assert.ok(goodTransform.nccScore >= 0.85, `Expected high NCC >= 0.85, got ${goodTransform.nccScore}`);
  assert.ok(Math.abs(goodTransform.dx - trueShiftX) <= 4, `Expected dx near ${trueShiftX}, got ${goodTransform.dx}`);
  assert.equal(goodTransform.failureReason, undefined);

  // Completely uncorrelated checkerboard / high-frequency opposite pattern must be rejected
  const mismatched = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      mismatched[y * width + x] = ((x * 37 + y * 91) % 23) * 10;
    }
  }
  const badTransform = estimateRigidOverlapNcc(leftBuf, { width, height, gray: mismatched }, 'CENTRE_TO_RIGHT');
  assert.equal(badTransform.reliable, false);
  assert.ok(badTransform.nccScore < 0.42);
  assert.ok(typeof badTransform.failureReason === 'string' && badTransform.failureReason.includes('Recapture'));
});

test('core-to-delta ridge tracer counts exact dark ridge peaks without double-counting endpoints', () => {
  const width = 160;
  const height = 100;
  const gray = new Float32Array(width * height);
  // Create vertical dark ridges every 12px along x (so from x=10%..90% = 128px, interior 8%..92% = ~108px => ~9 distinct ridges)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      gray[y * width + x] = 135 + Math.cos((x / 12) * Math.PI * 2) * 85;
    }
  }
  const result = traceRidgeIntersectionsOnGrayscale(
    { width, height, gray },
    { xPct: 10, yPct: 50 },
    { xPct: 90, yPct: 50 },
  );

  assert.ok(result.count >= 8 && result.count <= 10, `Expected 8..10 ridges, got ${result.count}`);
  assert.equal(result.markers.length, result.count);
  // Verify every marker lies strictly between core (10%) and delta (90%)
  for (const m of result.markers) {
    assert.ok(m.xPct > 15 && m.xPct < 85, `Marker xPct=${m.xPct} should exclude core/delta endpoints`);
    assert.equal(m.yPct, 50);
  }
  assert.equal(mapDetailedPatternToDmitCode('Double loop whorl'), 'W3.2');
  assert.equal(mapDetailedPatternToDmitCode('Tented arch'), 'AT');
});
