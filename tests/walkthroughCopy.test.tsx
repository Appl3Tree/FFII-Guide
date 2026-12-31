import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { WalkthroughView } from '../src/components/views/WalkthroughView';
import { WALKTHROUGH_STEPS } from '../src/data/walkthrough';

const noop = () => {};

function readStop(order: number) {
  const stop = WALKTHROUGH_STEPS[order - 1];
  const checked = Object.fromEntries(
    WALKTHROUGH_STEPS.slice(0, order - 1).map(({ checkId }) => [checkId, true]),
  );
  const html = renderToStaticMarkup(
    <WalkthroughView
      checked={checked}
      playstyle="story"
      focusMode
      spoilerSafe
      platform="pixel-remaster"
      keepAwake={false}
      wakeLock={{ status: 'idle', supported: true, error: null }}
      focusedStepId={stop.id}
      onToggleKeepAwake={noop}
      onChangeFocusedStepId={noop}
      onToggleChecked={noop}
      onToggleFocusMode={noop}
      onNavigate={noop}
    />,
  );

  // Include expandable checklists, the stop picker, and tooltip text.
  return html
    .replace(/<[^>]+>/g, (tag) =>
      Array.from(tag.matchAll(/\b(?:title|aria-label)="([^"]+)"/g), ([, text]) => text).join(' '),
    )
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ');
}

describe('spoiler-safe walkthrough introductions', () => {
  it.each([
    [2, /\bDreadnought\b/i],
    [2, /\bguest party member\b/i],
    [11, /\bUltima Tome\b/i],
    [14, /\bMysidian Tower\b/i],
    [15, /\bCyclone\b/i],
    [16, /\bBlood Sword\b/i],
  ] as const)('waits until stop %i to introduce %s', (firstStop, term) => {
    for (let earlier = 1; earlier < firstStop; earlier++) {
      expect(readStop(earlier), `Stop ${earlier} should not mention ${term}`).not.toMatch(term);
    }
    expect(readStop(firstStop)).toMatch(term);
  });

  it('explains the basic systems in Altair and the gear rule when Minwu joins', () => {
    const altair = readStop(1);
    expect(altair).toMatch(/Learn.*Key Term.*Ask/);
    expect(altair).toMatch(/weapon types and spells to improve/);
    expect(altair).toMatch(/Evasion.*dodge physical attacks/);
    expect(altair).toMatch(/Potion chest west of the red-carpet throne room/);

    const minwu = readStop(2);
    expect(minwu).toMatch(/Pixel Remaster.*gear goes back into your inventory/);
    expect(minwu).toMatch(/older editions.*take off any gear you want to keep/);
  });
});