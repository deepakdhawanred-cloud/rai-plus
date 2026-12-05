import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeAtdAngleDegrees,
  computeTrcAndAfrc,
  FutronicFs80Adapter,
  FutronicFs80HAdapter,
  ExternalPalmScannerAdapter,
} from '../src/utils/futronicScannerAdapters.ts';
import { SAMPLE_DMIT_INPUT } from '../src/utils/dmitEngine.ts';

test('Futronic FS80 (Primary) and FS80H (Secondary) use separate adapters and are never represented as full-palm scanners', async () => {
  const fs80 = new FutronicFs80Adapter();
  const fs80h = new FutronicFs80HAdapter();
  const palm = new ExternalPalmScannerAdapter();

  assert.equal(fs80.priority, 'PRIMARY');
  assert.equal(fs80h.priority, 'SECONDARY');
  assert.equal(palm.priority, 'PALM_DEDICATED');

  assert.equal(fs80.getStaticSpec().isFullPalmCapable, false);
  assert.equal(fs80h.getStaticSpec().isFullPalmCapable, false);
  assert.equal(palm.getStaticSpec().isFullPalmCapable, true);

  // Separate USB product IDs (do not assume identical SDK interfaces)
  assert.notDeepEqual(fs80.getStaticSpec().usbProductIds, fs80h.getStaticSpec().usbProductIds);

  // Never falsely reports connected when no physical scanner/bridge is attached
  const status80 = await fs80.probeHardware();
  assert.equal(status80.connectionState, 'disconnected');
  assert.equal(status80.physicalVerificationStatus, 'Pending Physical Device Verification');
});

test('TRC, AFRC and geometric ATD angle calculations are reproducible and accurate', () => {
  const { trc, afrc } = computeTrcAndAfrc(SAMPLE_DMIT_INPUT.fingers);
  assert.ok(trc > 0);
  assert.ok(afrc >= trc, 'AFRC must be >= TRC because whorls contribute both ridge counts');

  // Right-angle triangle at vertex t -> 90 degrees
  const rightAngle = computeAtdAngleDegrees(
    { xPct: 50, yPct: 0 },
    { xPct: 50, yPct: 50 },
    { xPct: 100, yPct: 50 },
  );
  assert.equal(rightAngle, 90);
});
