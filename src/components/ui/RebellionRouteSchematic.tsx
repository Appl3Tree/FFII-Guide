import { useId } from 'react';
import type { WalkthroughStep } from '../../types/guide';

interface RebellionRouteSchematicProps {
  steps: readonly WalkthroughStep[];
  checked: Record<string, boolean>;
  activeStepId?: string;
  spoilerSafe: boolean;
  onSelectStep: (stepId: string) => void;
}

const NODE_W = 166;
const NODE_H = 74;
const COL_XS = [28, 217, 406, 595, 784] as const;
const ROW_YS = [92, 198, 304, 410] as const;

function phaseOrbClass(tag: WalkthroughStep['phaseTag']): string {
  switch (tag) {
    case 'dreadnought':
      return 'svg-phase-dreadnought';
    case 'mysidia':
      return 'svg-phase-mysidia';
    case 'cyclone':
      return 'svg-phase-cyclone';
    case 'pandaemonium':
      return 'svg-phase-pandaemonium';
    default:
      return 'svg-phase-rebellion';
  }
}

function phaseShortLabel(tag: WalkthroughStep['phaseTag']): string {
  switch (tag) {
    case 'dreadnought':
      return 'Dreadnought';
    case 'mysidia':
      return 'Mysidia';
    case 'cyclone':
      return 'Cyclone';
    case 'pandaemonium':
      return 'Finale';
    default:
      return 'Rebellion';
  }
}

const PONR_STEP_IDS: Readonly<Record<string, true>> = {
  'step-07-dreadnought': true,
  'step-14-leviathan': true,
  'step-15-mysidian-tower': true,
  'step-17-cyclone': true,
  'step-18-castle-palamecia': true,
};

const CURATED_NODE_LABELS: Readonly<Record<string, { safe: string; spoiler: string }>> = {
  'step-01-altair-rebellion': { safe: 'Altair Hideout', spoiler: 'Altair Hideout' },
  'step-02-gatrea-fynn-ring': { safe: 'Gatrea & Fynn', spoiler: 'Gatrea & Fynn' },
  'step-03-paloom-poft-salamand-semitt': { safe: 'Semitt Falls', spoiler: 'Semitt Falls' },
  'step-04-bafsk-cave': { safe: 'Bafsk & Pass', spoiler: 'Bafsk & Pass' },
  'step-05-snowcraft-snow-cavern': { safe: 'Snow Cavern', spoiler: 'Snow Cavern' },
  'step-06-kashuan-keep-chocobo': { safe: 'Kashuan Keep', spoiler: 'Kashuan Keep' },
  'step-07-dreadnought': { safe: 'Dreadnought', spoiler: 'Dreadnought' },
  'step-08-paloom-ship-castle-deist': { safe: 'Castle Deist', spoiler: 'Castle Deist' },
  'step-09-deist-cavern': { safe: 'Deist Cavern', spoiler: 'Deist Cavern' },
  'step-10-coliseum-rebel-camp': { safe: 'Coliseum & Camp', spoiler: 'Coliseum & Camp' },
  'step-11-castle-fynn': { safe: 'Castle Fynn', spoiler: 'Castle Fynn' },
  'step-12-mysidia-tropical-island': { safe: 'Tropical Island', spoiler: 'Tropical Island' },
  'step-13-cave-of-mysidia': { safe: 'Cave of Mysidia', spoiler: 'Cave of Mysidia' },
  'step-14-leviathan': { safe: 'Leviathan', spoiler: 'Leviathan' },
  'step-15-mysidian-tower': { safe: 'Mysidian Tower', spoiler: 'Mysidian Tower' },
  'step-16-pauls-house-blood-sword': { safe: "Paul's Cache", spoiler: "Paul's Cache" },
  'step-17-cyclone': { safe: 'The Cyclone', spoiler: 'The Cyclone' },
  'step-18-castle-palamecia': { safe: 'Castle Palamecia', spoiler: 'Castle Palamecia' },
  'step-19-excalibur-jade-passage': { safe: 'Jade & Excalibur', spoiler: 'Jade & Excalibur' },
  'step-20-pandaemonium': { safe: 'Final Citadel', spoiler: 'Pandaemonium' },
};

function isPonrStop(step: WalkthroughStep): boolean {
  if (step.gate?.isPermanentPonr) return true;
  if (PONR_STEP_IDS[step.id]) return true;
  if (step.isOneTimeDungeon) return true;
  const loc = step.location.toLowerCase();
  return loc.includes('mysidian tower');
}

function shortNodeLabel(step: WalkthroughStep, spoilerSafe: boolean): string {
  const curated = CURATED_NODE_LABELS[step.id];
  if (curated) {
    return spoilerSafe ? curated.safe : curated.spoiler;
  }

  const raw = spoilerSafe ? step.location : step.spoilerTitle ?? step.location;
  const hay = `${step.title} ${step.location}`.toLowerCase();

  if (hay.includes('jade') && hay.includes('excalibur')) return 'Jade & Excalibur';
  if (hay.includes('jade passage')) return 'Jade Passage';
  if (hay.includes('pandaemonium')) return spoilerSafe ? 'Final Citadel' : 'Pandaemonium';
  if (hay.includes('mysidian tower')) return 'Mysidian Tower';
  if (hay.includes('leviathan')) return 'Leviathan';
  if (hay.includes('paul')) return "Paul's Cache";
  if (hay.includes('castle palamecia')) return 'Castle Palamecia';

  const cleaned = raw.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 16) return cleaned;
  return `${cleaned.slice(0, 15).replace(/[\s/→—–-]+$/g, '')}…`;
}

export function RebellionRouteSchematic({
  steps,
  checked,
  activeStepId,
  spoilerSafe,
  onSelectStep,
}: RebellionRouteSchematicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arrowId = `${uid}-ff2-route-arrow`;
  const ordered = [...steps].sort((a, b) => a.order - b.order).slice(0, 20);

  const positions = ordered.map((step, idx) => {
    const row = Math.floor(idx / 5);
    const colInRow = idx % 5;
    const col = row % 2 === 1 ? 4 - colInRow : colInRow;
    const x = COL_XS[col] ?? 28;
    const y = ROW_YS[row] ?? 92;
    return { step, idx, row, col, x, y };
  });

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 980 564"
        className="h-auto w-full min-w-[700px] select-none"
        role="img"
        aria-label="Verified Final Fantasy II Progression and Point-of-No-Return Schematic showing all 20 chronological stops and crimson PONR markers"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" className="svg-title" />
          </marker>
        </defs>

        {/* Outer Wild Rose schematic plate */}
        <rect
          x="6"
          y="6"
          width="968"
          height="552"
          rx="12"
          strokeWidth="2.2"
          className="svg-bg-plate"
        />
        <rect
          x="12"
          y="12"
          width="956"
          height="540"
          rx="9"
          strokeWidth="1.2"
          className="svg-bg-inner"
        />

        {/* Header */}
        <text x="28" y="38" fontSize="14.5" className="svg-title">
          VERIFIED FF II PROGRESSION &amp; POINT-OF-NO-RETURN SCHEMATIC
        </text>
        <text x="952" y="38" fontSize="10.5" textAnchor="end" className="svg-mono">
          SCHEMATIC ROUTE · NOT A GEOGRAPHIC MAP
        </text>
        <text x="28" y="58" fontSize="11" className="svg-subtitle">
          20 Chronological Stops · 234 Pixel Remaster Chests (48 Missable) · Select any stop to jump straight to its dossier
        </text>
        <line
          x1="28"
          y1="72"
          x2="952"
          y2="72"
          strokeWidth="1"
          className="svg-gold-stroke"
          opacity="0.7"
        />

        {/* Connectors between consecutive stops */}
        {positions.slice(0, -1).map((curr, idx) => {
          const next = positions[idx + 1];
          if (!next) return null;

          if (curr.row === next.row) {
            const goingRight = next.x > curr.x;
            const x1 = goingRight ? curr.x + NODE_W : curr.x;
            const x2 = goingRight ? next.x : next.x + NODE_W;
            const y = curr.y + NODE_H / 2;
            return (
              <line
                key={`edge-${curr.step.id}-${next.step.id}`}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                strokeWidth="2.1"
                markerEnd={`url(#${arrowId})`}
                className="svg-route-line"
              />
            );
          }

          const cx = curr.x + NODE_W / 2;
          return (
            <line
              key={`edge-${curr.step.id}-${next.step.id}`}
              x1={cx}
              y1={curr.y + NODE_H}
              x2={cx}
              y2={next.y}
              strokeWidth="2.3"
              strokeDasharray="5 3"
              markerEnd={`url(#${arrowId})`}
              className="svg-route-branch"
            />
          );
        })}

        {/* 20 Stop Nodes */}
        {positions.map(({ step, x, y }) => {
          const isDone = Boolean(checked[step.checkId]);
          const isActive = activeStepId === step.id;
          const ponr = isPonrStop(step);

          const boxClass = isActive
            ? 'svg-node-box svg-node-active'
            : isDone
              ? 'svg-node-box svg-node-done'
              : ponr
                ? 'svg-node-box svg-node-ponr'
                : 'svg-node-box';

          const orderTag = `#${String(step.order).padStart(2, '0')}`;
          const displayTitle = spoilerSafe ? step.title : step.spoilerTitle ?? step.title;
          const footerLeft =
            step.missableChestCount > 0
              ? `${step.missableChestCount} missable`
              : phaseShortLabel(step.phaseTag);
          const footerRight = isDone ? 'DONE' : `${step.cumulativeChests}/234`;

          return (
            <g
              key={step.id}
              role="button"
              tabIndex={0}
              aria-label={`Jump to step ${step.order}: ${displayTitle}${ponr ? ' (Point of No Return)' : ''} (${step.cumulativeChests} of 234 chests)`}
              className="svg-node-btn"
              onClick={() => onSelectStep(step.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStep(step.id);
                }
              }}
            >
              <title>
                {`Step ${step.order}: ${displayTitle} (${step.location}) — ${step.cumulativeChests}/234 chests${ponr ? ' · PERMANENT PONR' : ''}`}
              </title>

              <rect
                x={x}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="7"
                strokeWidth={isActive ? '2.4' : ponr ? '1.9' : '1.4'}
                className={boxClass}
              />

              {/* Top Row: Phase Orb + Order Tag + Optional Crimson PONR Badge */}
              <circle cx={x + 13} cy={y + 15} r="4.5" className={phaseOrbClass(step.phaseTag)} />
              <text x={x + 23} y={y + 19} fontSize="10" className="svg-mono">
                {orderTag}
              </text>

              {ponr && (
                <g aria-hidden="true">
                  <rect
                    x={x + NODE_W - 46}
                    y={y + 7}
                    width="38"
                    height="15"
                    rx="4"
                    className="svg-ponr-badge"
                  />
                  <text
                    x={x + NODE_W - 27}
                    y={y + 17.5}
                    fontSize="8.5"
                    textAnchor="middle"
                    className="svg-ponr-text"
                  >
                    PONR
                  </text>
                </g>
              )}

              {/* Middle Row: Curated <=16-char Node Title */}
              <text x={x + 10} y={y + 43} fontSize="11.5" className="svg-label">
                {shortNodeLabel(step, spoilerSafe)}
              </text>

              {/* Bottom Row: Phase/Missables (left) + Chests/Done (right) */}
              <text x={x + 10} y={y + 62} fontSize="9.5" className="svg-subtitle">
                {footerLeft}
              </text>
              <text
                x={x + NODE_W - 10}
                y={y + 62}
                fontSize="9.5"
                textAnchor="end"
                className="svg-mono"
              >
                {footerRight}
              </text>
            </g>
          );
        })}

        {/* Legend Strip with generous clearance */}
        <line
          x1="28"
          y1="502"
          x2="952"
          y2="502"
          strokeWidth="1"
          className="svg-gold-stroke"
          opacity="0.55"
        />

        <rect x="28" y="516" width="38" height="16" rx="4" className="svg-ponr-badge" />
        <text x="47" y="527" fontSize="8.5" textAnchor="middle" className="svg-ponr-text">
          PONR
        </text>
        <text x="72" y="528" fontSize="10.5" className="svg-subtitle">
          One-Time / Cutoff
        </text>

        <rect x="196" y="517" width="14" height="14" rx="3" strokeWidth="1.4" className="svg-node-done" />
        <text x="216" y="528" fontSize="10.5" className="svg-subtitle">
          Cleared
        </text>

        <rect x="282" y="517" width="14" height="14" rx="3" strokeWidth="1.6" className="svg-node-active" />
        <text x="302" y="528" fontSize="10.5" className="svg-subtitle">
          Current Stop
        </text>

        <circle cx="424" cy="524" r="4.5" className="svg-phase-rebellion" />
        <text x="434" y="528" fontSize="10.5" className="svg-subtitle">
          Rebellion
        </text>

        <circle cx="516" cy="524" r="4.5" className="svg-phase-dreadnought" />
        <text x="526" y="528" fontSize="10.5" className="svg-subtitle">
          Dreadnought
        </text>

        <circle cx="628" cy="524" r="4.5" className="svg-phase-mysidia" />
        <text x="638" y="528" fontSize="10.5" className="svg-subtitle">
          Mysidia
        </text>

        <circle cx="710" cy="524" r="4.5" className="svg-phase-cyclone" />
        <text x="720" y="528" fontSize="10.5" className="svg-subtitle">
          Cyclone
        </text>

        <circle cx="794" cy="524" r="4.5" className="svg-phase-pandaemonium" />
        <text x="804" y="528" fontSize="10.5" className="svg-subtitle">
          {spoilerSafe ? 'Final Citadel' : 'Pandaemonium'}
        </text>
      </svg>
    </div>
  );
}
