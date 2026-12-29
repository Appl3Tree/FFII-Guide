import { useId } from 'react';
import type { KeyTermEntry } from '../../types/guide';

interface KeywordChainSchematicProps {
  terms: readonly KeyTermEntry[];
  checked: Record<string, boolean>;
  onSelectTerm?: (termId: string) => void;
}

const NODE_W = 166;
const NODE_H = 70;
const COL_XS = [28, 217, 406, 595, 784] as const;
const ROW_YS = [88, 186, 284] as const;

function shortTermLabel(term: string): string {
  if (term.length <= 16) return term;
  return `${term.slice(0, 15).trimEnd()}…`;
}

function shortSourceLabel(learnedFrom: string): string {
  const clean = learnedFrom
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= 21) return clean;
  return `${clean.slice(0, 20).trimEnd()}…`;
}

export function KeywordChainSchematic({
  terms,
  checked,
  onSelectTerm,
}: KeywordChainSchematicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arrowId = `${uid}-kw-arrow`;
  const branchArrowId = `${uid}-kw-branch-arrow`;

  const ordered = [...terms].sort((a, b) => a.order - b.order).slice(0, 15);

  const positions = ordered.map((term, idx) => {
    const row = Math.floor(idx / 5);
    const colInRow = idx % 5;
    const col = row % 2 === 1 ? 4 - colInRow : colInRow;
    const x = COL_XS[col] ?? 28;
    const y = ROW_YS[row] ?? 88;
    return { term, idx, row, col, x, y };
  });

  const cycloneNode = positions.find(
    (p) => p.term.term.toLowerCase() === 'cyclone' || p.term.order === 13,
  );
  const dragoonsNode = positions.find(
    (p) => p.term.term.toLowerCase() === 'dragoons' || p.term.order === 7,
  );

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 980 486"
        className="h-auto w-full min-w-[700px] select-none"
        role="img"
        aria-label="15-Keyword Wild Rose Password Chain highlighting missable Cyclone to Blood Sword and Dragoons to Excalibur branches"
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
          <marker
            id={branchArrowId}
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" className="svg-ponr-badge" />
          </marker>
        </defs>

        {/* Outer frame */}
        <rect
          x="6"
          y="6"
          width="968"
          height="474"
          rx="12"
          strokeWidth="2.2"
          className="svg-bg-plate"
        />
        <rect
          x="12"
          y="12"
          width="956"
          height="462"
          rx="9"
          strokeWidth="1.2"
          className="svg-bg-inner"
        />

        {/* Header */}
        <text x="28" y="38" fontSize="14.5" className="svg-title">
          15-KEYWORD WILD ROSE PASSWORD CHAIN
        </text>
        <text x="952" y="38" fontSize="10.5" textAnchor="end" className="svg-mono">
          MEMORY LANE TROPHY · 4 MISSABLE
        </text>
        <text x="28" y="57" fontSize="11" className="svg-subtitle">
          Select any password to inspect its Learn / Ask window · Crimson nodes lock permanently after their cutoff
        </text>
        <line
          x1="28"
          y1="70"
          x2="952"
          y2="70"
          strokeWidth="1"
          className="svg-gold-stroke"
          opacity="0.7"
        />

        {/* Sequential chain connectors */}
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
                key={`kw-edge-${curr.term.id}-${next.term.id}`}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                strokeWidth="2"
                markerEnd={`url(#${arrowId})`}
                className="svg-route-line"
              />
            );
          }

          const cx = curr.x + NODE_W / 2;
          return (
            <line
              key={`kw-edge-${curr.term.id}-${next.term.id}`}
              x1={cx}
              y1={curr.y + NODE_H}
              x2={cx}
              y2={next.y}
              strokeWidth="2.2"
              strokeDasharray="5 3"
              markerEnd={`url(#${arrowId})`}
              className="svg-route-branch"
            />
          );
        })}

        {/* Direct Dragoons -> Excalibur reward branch arrow */}
        {dragoonsNode && (
          <path
            d={`M ${dragoonsNode.x + NODE_W / 2} ${dragoonsNode.y + NODE_H} L ${dragoonsNode.x + NODE_W / 2} 270 L 18 270 L 18 398 L 28 398`}
            strokeWidth="2.2"
            strokeDasharray="5 3"
            markerEnd={`url(#${branchArrowId})`}
            className="svg-route-missable"
          />
        )}

        {/* Direct Cyclone -> Paul's Secret Cache / Blood Sword branch arrow */}
        {cycloneNode && (
          <path
            d={`M ${cycloneNode.x + NODE_W / 2} ${cycloneNode.y + NODE_H} L ${cycloneNode.x + NODE_W / 2} 364 L 530 364 L 530 374`}
            strokeWidth="2.2"
            strokeDasharray="5 3"
            markerEnd={`url(#${branchArrowId})`}
            className="svg-route-missable"
          />
        )}

        {/* 15 Key Term Nodes */}
        {positions.map(({ term, x, y }) => {
          const isDone = Boolean(checked[term.id]);
          const cardClass = isDone
            ? 'svg-kw-done'
            : term.missable
              ? 'svg-kw-missable'
              : 'svg-kw-card';
          const interactive = Boolean(onSelectTerm);

          return (
            <g
              key={term.id}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              className={interactive ? 'svg-node-btn' : undefined}
              aria-label={`Key Term #${term.order}: ${term.term}${term.missable ? ' (Missable)' : ''}`}
              onClick={interactive ? () => onSelectTerm?.(term.id) : undefined}
              onKeyDown={
                interactive
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectTerm?.(term.id);
                      }
                    }
                  : undefined
              }
            >
              <title>
                {`#${term.order} ${term.term} — Learn: ${term.learnedFrom} · Use: ${term.usedOn}`}
              </title>

              <rect
                x={x}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="7"
                strokeWidth={term.missable ? '1.9' : '1.4'}
                className={cardClass}
              />

              {/* Order + Status / Missable Badge */}
              <text x={x + 10} y={y + 18} fontSize="10" className="svg-mono">
                {`#${String(term.order).padStart(2, '0')}`}
              </text>

              {term.missable ? (
                <g aria-hidden="true">
                  <rect
                    x={x + NODE_W - 62}
                    y={y + 6}
                    width="54"
                    height="15"
                    rx="4"
                    className="svg-ponr-badge"
                  />
                  <text
                    x={x + NODE_W - 35}
                    y={y + 16.5}
                    fontSize="8.5"
                    textAnchor="middle"
                    className="svg-ponr-text"
                  >
                    MISSABLE
                  </text>
                </g>
              ) : isDone ? (
                <text
                  x={x + NODE_W - 10}
                  y={y + 18}
                  fontSize="9"
                  textAnchor="end"
                  className="svg-mono"
                >
                  LEARNED
                </text>
              ) : null}

              {/* Term Name */}
              <text x={x + 10} y={y + 41} fontSize="12" className="svg-label">
                {shortTermLabel(term.term)}
              </text>

              {/* Learn From Short Tag */}
              <text x={x + 10} y={y + 59} fontSize="9.5" className="svg-subtitle">
                {shortSourceLabel(term.learnedFrom)}
              </text>
            </g>
          );
        })}

        {/* Two Highlighted Missable Reward Branches */}
        <g
          role={onSelectTerm && dragoonsNode ? 'button' : undefined}
          tabIndex={onSelectTerm && dragoonsNode ? 0 : undefined}
          aria-label={
            onSelectTerm && dragoonsNode
              ? 'Inspect Key Term #7 Dragoons for Excalibur reward'
              : undefined
          }
          className={onSelectTerm && dragoonsNode ? 'svg-node-btn' : undefined}
          onClick={
            onSelectTerm && dragoonsNode
              ? () => onSelectTerm(dragoonsNode.term.id)
              : undefined
          }
          onKeyDown={
            onSelectTerm && dragoonsNode
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTerm(dragoonsNode.term.id);
                  }
                }
              : undefined
          }
        >
          <rect
            x="28"
            y="374"
            width="448"
            height="48"
            rx="7"
            strokeWidth="1.8"
            className="svg-kw-missable"
          />
          <text x="42" y="394" fontSize="11" className="svg-title">
            #07 DRAGOONS -&gt; EXCALIBUR (SWORD OF MYTH)
          </text>
          <text x="42" y="411" fontSize="10" className="svg-subtitle">
            Learn before Deist Pendant -&gt; Ask Elina after Castle Palamecia
          </text>
        </g>

        <g
          role={onSelectTerm && cycloneNode ? 'button' : undefined}
          tabIndex={onSelectTerm && cycloneNode ? 0 : undefined}
          aria-label={
            onSelectTerm && cycloneNode
              ? "Inspect Key Term #13 Cyclone for Paul's Secret Cache and Blood Sword"
              : undefined
          }
          className={onSelectTerm && cycloneNode ? 'svg-node-btn' : undefined}
          onClick={
            onSelectTerm && cycloneNode
              ? () => onSelectTerm(cycloneNode.term.id)
              : undefined
          }
          onKeyDown={
            onSelectTerm && cycloneNode
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTerm(cycloneNode.term.id);
                  }
                }
              : undefined
          }
        >
          <rect
            x="496"
            y="374"
            width="456"
            height="48"
            rx="7"
            strokeWidth="1.8"
            className="svg-kw-missable"
          />
          <text x="510" y="394" fontSize="11" className="svg-title">
            #13 CYCLONE -&gt; PAUL&apos;S SECRET CACHE &amp; BLOOD SWORD
          </text>
          <text x="510" y="411" fontSize="10" className="svg-subtitle">
            Ask Paul in SW Fynn BEFORE boarding Wyvern · Unlocks 8 Missable Chests!
          </text>
        </g>

        {/* Legend Strip */}
        <line
          x1="28"
          y1="436"
          x2="952"
          y2="436"
          strokeWidth="1"
          className="svg-gold-stroke"
          opacity="0.55"
        />

        <rect x="28" y="447" width="14" height="14" rx="3" strokeWidth="1.4" className="svg-kw-card" />
        <text x="48" y="458" fontSize="10.5" className="svg-subtitle">
          Story / Safe (11)
        </text>

        <rect x="176" y="447" width="14" height="14" rx="3" strokeWidth="1.6" className="svg-kw-missable" />
        <text x="196" y="458" fontSize="10.5" className="svg-subtitle">
          Missable Cutoff (4)
        </text>

        <rect x="342" y="447" width="14" height="14" rx="3" strokeWidth="1.4" className="svg-kw-done" />
        <text x="362" y="458" fontSize="10.5" className="svg-subtitle">
          Learned
        </text>

        <line
          x1="444"
          y1="454"
          x2="476"
          y2="454"
          strokeWidth="2.2"
          strokeDasharray="5 3"
          className="svg-route-missable"
        />
        <text x="484" y="458" fontSize="10.5" className="svg-subtitle">
          Missable Weapon / Cache Branch (Blood Sword · Excalibur)
        </text>
      </svg>
    </div>
  );
}
