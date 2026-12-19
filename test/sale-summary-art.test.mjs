import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the summary depicts linked documents, signed delivery and balanced books with profile tokens', async () => {
  const { SCENES } = await import('../illustrations/stories/sale-summary.mjs').catch(() => ({ SCENES: {} }));
  assert.deepEqual(Object.keys(SCENES), ['agreement', 'paperwork', 'delivery', 'payment']);
  const frames = Object.values(SCENES).map((draw) => draw());
  for (const frame of frames) {
    assert.match(frame, /width="800"/);
    assert.match(frame, /class="summary-/);
    assert.doesNotMatch(frame, /undefined|NaN/);
  }
  assert.match(frames[0], /⟦m:quo.offer⟧/);
  assert.match(frames[0], /⟦n:sales⟧/);
  assert.match(frames[1], /QUO-0221/);
  assert.match(frames[1], /INV-0412/);
  assert.match(frames[1], /SALES ORDER/);
  assert.match(frames[1], /SO-0187/);
  assert.match(frames[2], /WB-0097/);
  assert.match(frames[2], /Signed/);
  assert.match(frames[3], /RCT-0310/);
  assert.match(frames[3], /⟦m:quo.tax⟧/);
  assert.match(frames[3], /⟦m:quo.zero⟧/);
});
