import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeDmitReport, SAMPLE_DMIT_INPUT } from './dmitEngine';

describe('The Counsellor — DMIT Report Engine', () => {
  it('matches Jayant Kumar sample TRC, Brain Dominance, 5 Lobes, VAK & ATD calculations accurately', () => {
    const rep = computeDmitReport(SAMPLE_DMIT_INPUT);

    assert.equal(rep.trc, 240);
    assert.equal(rep.trcBand.tierKey, 'excellent');

    // Left vs Right brain dominance (~50.28% vs 49.72%)
    assert.ok(Math.abs(rep.brainDominance.leftPct - 50.28) < 0.05);
    assert.ok(Math.abs(rep.brainDominance.rightPct - 49.72) < 0.05);

    // 5 Brain Lobes sum to 100% and match sample PDF
    assert.ok(Math.abs(rep.fiveLobes.prefrontal - 23.4) < 0.05);
    assert.ok(Math.abs(rep.fiveLobes.frontal - 16.29) < 0.05);
    assert.ok(Math.abs(rep.fiveLobes.parietal - 20.56) < 0.05);
    assert.ok(Math.abs(rep.fiveLobes.temporal - 21.13) < 0.05);
    assert.ok(Math.abs(rep.fiveLobes.occipital - 18.61) < 0.05);

    // VAK exact derivation
    assert.ok(Math.abs(rep.vak.visualPct - 30.85) < 0.1);
    assert.ok(Math.abs(rep.vak.auditoryPct - 35.04) < 0.1);
    assert.ok(Math.abs(rep.vak.kinestheticPct - 34.1) < 0.1);
    assert.equal(rep.vak.dominant, 'Auditory');

    // ATD = (36 + 38)/2 = 37.00 -> High Perception
    assert.equal(rep.atd.avgDeg, 37);
    assert.equal(rep.atd.bandKey, 'high');

    // Pattern acquiring methods: 90% Cognitive (Whorl) + 10% Integrated (W3.2 Composite)
    const cognitive = rep.acquiringMethods.find((m) => m.id === 'cognitive')!;
    const integrated = rep.acquiringMethods.find((m) => m.id === 'integrated')!;
    assert.equal(cognitive.pct, 90);
    assert.equal(integrated.pct, 10);

    // Personality bird = Owl (W3.2 & W3 on thumbs)
    assert.equal(rep.personality.primaryBird, 'owl');
    assert.equal(rep.personality.secondaryBird, 'owl');
  });

  it('produces all 8 ranked Multiple Intelligences, 6 RIASEC dimensions, 15 activities, 16 career categories & normalized sums', () => {
    const rep = computeDmitReport(SAMPLE_DMIT_INPUT);

    assert.equal(rep.multipleIntelligences.length, 8);
    const miSum = rep.multipleIntelligences.reduce((s, m) => s + m.pct, 0);
    assert.ok(Math.abs(miSum - 100) < 0.15);

    const ranks = rep.multipleIntelligences.map((m) => m.rank).sort((a, b) => a - b);
    assert.deepEqual(ranks, [1, 2, 3, 4, 5, 6, 7, 8]);

    assert.equal(rep.riasec.dimensions.length, 6);
    assert.equal(rep.activities.length, 15);
    assert.equal(rep.careerCategories.length, 16);

    const streamSum =
      rep.streamSelection.sciencePct +
      rep.streamSelection.commercePct +
      rep.streamSelection.artsPct;
    assert.ok(Math.abs(streamSum - 100) < 0.15);

    const qSum = rep.quotients.iq + rep.quotients.eq + rep.quotients.aq + rep.quotients.cq;
    assert.ok(Math.abs(qSum - 100) < 0.15);

    assert.ok(rep.ethicalDisclaimer.includes('NOT stored'));
  });
});
