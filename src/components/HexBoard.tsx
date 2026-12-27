import React, { useMemo } from 'react';
import { getBombTargets, getMagnetTargets } from '../game/clusters';
import {
  BOARD_COORDS,
  BOARD_KEY_SET,
  buildClusterContourPaths,
  computeBoardBounds,
  coordKey,
  getNeighborKeys,
  hexPolygonPoints,
  isValidRotationCenter,
  keyToPixel,
} from '../game/hexGrid';
import { isRingBlocked } from '../game/rotation';
import { getStoryChapter, StoryChapter } from '../game/story';
import {
  AxialCoord,
  ClusterInfo,
  GravityMove,
  HEX_SIZE,
  HexBoardMap,
  RESOURCE_META,
  RotationDirection,
  SPECIAL_META,
} from '../game/types';
import { TileArt } from './ResourceArt';

export interface ActiveRotationAnim {
  centerKey: string;
  direction: RotationDirection;
  ringKeys: string[];
  angle: number;
  isDragging?: boolean;
  pendingSteps?: number;
}

export interface BoardFX {
  collectingKeys: Set<string>;
  bombBlastOrigins: Array<{ key: string; expanded?: boolean }>;
  rainbowBeams: Array<{ originKey: string; targetKeys: string[]; color: string }>;
  magnetPulls: Array<{ originKey: string; pulledKeys: string[]; color: string }>;
  particles: Array<{ id: string; x: number; y: number; tx: number; ty: number; color: string; r: number }>;
  floatingTexts: Array<{ id: string; x: number; y: number; text: string; color: string; large?: boolean }>;
  fallMoves?: Map<string, GravityMove>;
  shaking: boolean;
}

interface HexBoardProps {
  board: HexBoardMap;
  boardCoords?: readonly AxialCoord[];
  boardKeySet?: ReadonlySet<string>;
  storyChapter?: StoryChapter;
  clusters: ClusterInfo[];
  selectedPivot: string | null;
  hoveredCenter: string | null;
  onHoverCenter: (key: string | null) => void;
  onCellPointerDown: (e: React.PointerEvent<SVGPolygonElement>, key: string) => void;
  onBoardPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
  onBoardPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
  onBoardPointerCancel: () => void;
  rotationAnim: ActiveRotationAnim | null;
  fx: BoardFX;
  disabled: boolean;
  inactiveCellSet?: ReadonlySet<string>;
  sanctuaryCellSet?: ReadonlySet<string>;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  onBoundsChange?: (bounds: { minX: number; minY: number; width: number; height: number }) => void;
}

export function HexBoard({
  board,
  boardCoords = BOARD_COORDS,
  boardKeySet = BOARD_KEY_SET,
  storyChapter,
  clusters,
  selectedPivot,
  hoveredCenter,
  onHoverCenter,
  onCellPointerDown,
  onBoardPointerMove,
  onBoardPointerUp,
  onBoardPointerCancel,
  rotationAnim,
  fx,
  disabled,
  inactiveCellSet,
  sanctuaryCellSet,
  svgRef,
}: HexBoardProps) {
  const chapter = storyChapter ?? getStoryChapter('forest');

  // Snug dynamic bounds so every board shape fills the 9:16 portrait arena generously
  const bounds = useMemo(
    () => computeBoardBounds(boardCoords, HEX_SIZE, 28),
    [boardCoords]
  );

  // Build exact contoured 2.5D wooden/brass board tray silhouette around ANY board shape!
  const trayOuterPaths = useMemo(() => {
    const keys = boardCoords.map((c) => coordKey(c.q, c.r));
    return buildClusterContourPaths(keys, HEX_SIZE, -14);
  }, [boardCoords]);

  const trayInnerPaths = useMemo(() => {
    const keys = boardCoords.map((c) => coordKey(c.q, c.r));
    return buildClusterContourPaths(keys, HEX_SIZE, -3);
  }, [boardCoords]);

  const selectedRingSet = useMemo(() => {
    if (!selectedPivot || disabled) return new Set<string>();
    return new Set(getNeighborKeys(selectedPivot));
  }, [selectedPivot, disabled]);

  const hoveredRingSet = useMemo(() => {
    if (!hoveredCenter || disabled || rotationAnim || hoveredCenter === selectedPivot) {
      return new Set<string>();
    }
    return new Set(getNeighborKeys(hoveredCenter));
  }, [hoveredCenter, disabled, rotationAnim, selectedPivot]);

  const rotatingRingSet = useMemo(() => {
    if (!rotationAnim) return new Set<string>();
    return new Set(rotationAnim.ringKeys);
  }, [rotationAnim]);

  const selectedPivotPx = useMemo(() => {
    if (!selectedPivot || disabled) return null;
    return keyToPixel(selectedPivot, HEX_SIZE);
  }, [selectedPivot, disabled]);

  const hoverCenterPx = useMemo(() => {
    if (!hoveredCenter || disabled || rotationAnim || hoveredCenter === selectedPivot) {
      return null;
    }
    return keyToPixel(hoveredCenter, HEX_SIZE);
  }, [hoveredCenter, disabled, rotationAnim, selectedPivot]);

  const ringRadius = HEX_SIZE * Math.sqrt(3);

  const selectedPivotTile = selectedPivot ? board.get(selectedPivot) : undefined;
  const selectedRingBlocked = useMemo(() => {
    if (!selectedPivot || disabled) return false;
    return isRingBlocked(board, selectedPivot, boardKeySet);
  }, [board, selectedPivot, disabled, boardKeySet]);

  const pivotPreview = useMemo(() => {
    if (!selectedPivot || disabled || !selectedPivotTile || selectedPivotTile.kind !== 'special') {
      return null;
    }
    if (selectedPivotTile.special === 'bomb') {
      return { kind: 'bomb' as const, ...getBombTargets(board, selectedPivot, inactiveCellSet) };
    }
    if (selectedPivotTile.special === 'magnet') {
      return { kind: 'magnet' as const, ...getMagnetTargets(board, selectedPivot, inactiveCellSet) };
    }
    return null;
  }, [board, selectedPivot, selectedPivotTile, disabled, inactiveCellSet]);

  const isDragging = Boolean(rotationAnim?.isDragging);
  const pendingSteps = rotationAnim?.pendingSteps ?? 0;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center select-none ${
        fx.shaking ? 'animate-board-shake' : ''
      }`}
    >
      <svg
        ref={svgRef}
        viewBox={`${bounds.minX.toFixed(1)} ${bounds.minY.toFixed(1)} ${bounds.width.toFixed(1)} ${bounds.height.toFixed(1)}`}
        className={`w-full h-full max-w-full max-h-full overflow-visible drop-shadow-[0_18px_36px_rgba(0,0,0,0.62)] touch-none ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
        onPointerMove={onBoardPointerMove}
        onPointerUp={onBoardPointerUp}
        onPointerCancel={onBoardPointerCancel}
        onMouseLeave={() => onHoverCenter(null)}
        role="application"
        aria-label="HexaMatch puzzle board"
      >
        <defs>
          <linearGradient id="board-rim-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chapter.rimTop} />
            <stop offset="55%" stopColor={chapter.rimBottom} />
            <stop offset="100%" stopColor="#1B120B" />
          </linearGradient>
          <linearGradient id="board-inner-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B303D" />
            <stop offset="100%" stopColor="#0E1C25" />
          </linearGradient>
          <linearGradient id="cell-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#264050" />
            <stop offset="100%" stopColor="#162733" />
          </linearGradient>
          <linearGradient id="cell-hover-ring-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#35586E" />
            <stop offset="100%" stopColor="#1F3645" />
          </linearGradient>
          <linearGradient id="cell-selected-ring-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#43677E" />
            <stop offset="100%" stopColor="#264152" />
          </linearGradient>
          <linearGradient id="cell-center-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#586B63" />
            <stop offset="100%" stopColor="#2F424A" />
          </linearGradient>
          <radialGradient id="sanctuary-portal-grad" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor="rgba(52, 211, 153, 0.04)" />
            <stop offset="62%" stopColor="rgba(16, 185, 129, 0.14)" />
            <stop offset="100%" stopColor="rgba(6, 78, 59, 0.58)" />
          </radialGradient>
          <filter id="cluster-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="strong-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="board-inner-clip">
            {trayInnerPaths.map((d, i) => (
              <path key={`clip-${i}`} d={d} />
            ))}
          </clipPath>
        </defs>

        {/* Chunky 2.5D Cartoon Board Tray matching the exact board shape */}
        <g pointerEvents="none">
          {/* Extruded dark underside skirt giving tabletop thickness */}
          {trayOuterPaths.map((d, i) => (
            <path
              key={`tray-shadow-${i}`}
              transform="translate(0, 15)"
              d={d}
              fill="#070D12"
              opacity="0.58"
            />
          ))}
          {trayOuterPaths.map((d, i) => (
            <path
              key={`tray-skirt-${i}`}
              transform="translate(0, 11)"
              d={d}
              fill="#1E140D"
              stroke="#0C0805"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          ))}
          {/* Upper wooden-brass rim bevel */}
          {trayOuterPaths.map((d, i) => (
            <path
              key={`tray-rim-${i}`}
              d={d}
              fill="url(#board-rim-grad)"
              stroke={chapter.rimStroke}
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
          ))}
          {/* Deep carved board basin */}
          {trayInnerPaths.map((d, i) => (
            <path
              key={`tray-inner-${i}`}
              d={d}
              fill="url(#board-inner-grad)"
              stroke="#0B1319"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Base cell sockets (active cells only — shaped & custom holes show backdrop right through!) */}
        <g>
          {boardCoords.map((coord) => {
            const key = coordKey(coord.q, coord.r);
            const { x, y } = keyToPixel(key, HEX_SIZE);
            const canRotate = isValidRotationCenter(key, boardKeySet);
            const isSelectedPivot = selectedPivot === key && !disabled;
            const isSelectedRing = selectedRingSet.has(key);
            const isHoveredCenter = hoveredCenter === key && !disabled && !rotationAnim && !isSelectedPivot;
            const isInHoverRing = hoveredRingSet.has(key);

            const isInactiveSocket = Boolean(inactiveCellSet?.has(key));
            const isSanctuarySocket = Boolean(sanctuaryCellSet?.has(key));

            return (
              <g
                key={`socket-${key}`}
                transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}
              >
                {/* 2.5D carved socket bottom well shadow */}
                <polygon
                  points={hexPolygonPoints(0, 2.2, HEX_SIZE - 2.6)}
                  fill="#0A141A"
                />
                <polygon
                  points={hexPolygonPoints(0, 0, HEX_SIZE - 2.8)}
                  fill={
                    isSanctuarySocket
                      ? '#063B2F'
                      : isInactiveSocket
                        ? '#1A1629'
                        : isSelectedPivot
                          ? 'url(#cell-center-grad)'
                          : isSelectedRing
                            ? 'url(#cell-selected-ring-grad)'
                            : isHoveredCenter
                              ? 'url(#cell-center-grad)'
                              : isInHoverRing
                                ? 'url(#cell-hover-ring-grad)'
                                : 'url(#cell-grad)'
                  }
                  stroke={
                    isSelectedPivot
                      ? '#FDE047'
                      : isSanctuarySocket
                        ? '#34D399'
                        : isInactiveSocket
                          ? '#8B5CF6'
                          : isSelectedRing
                            ? '#F59E0B'
                            : isHoveredCenter
                              ? 'rgba(251, 191, 36, 0.72)'
                              : isInHoverRing
                                ? 'rgba(251, 191, 36, 0.38)'
                                : '#0E1920'
                  }
                  strokeWidth={
                    isSelectedPivot
                      ? 3.2
                      : isSanctuarySocket
                        ? 3
                        : isInactiveSocket
                          ? 2.4
                          : isSelectedRing
                            ? 2.2
                            : isHoveredCenter
                              ? 2.4
                              : isInHoverRing
                                ? 1.5
                                : 2.2
                  }
                  strokeDasharray={isInactiveSocket && !isSelectedPivot ? '7 4' : undefined}
                  strokeLinejoin="round"
                />
                {/* Sanctuary floor crest */}
                {isSanctuarySocket && (
                  <g pointerEvents="none" className="animate-cluster-pulse">
                    <polygon
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 10)}
                      fill="rgba(52, 211, 153, 0.18)"
                      stroke="#6EE7B7"
                      strokeWidth="1.6"
                    />
                    <polygon
                      points="0,-20 17,0 0,20 -17,0"
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth="1.6"
                      opacity="0.88"
                    />
                  </g>
                )}
                {/* Inactive / Null cell floor rune */}
                {isInactiveSocket && !isSanctuarySocket && (
                  <g pointerEvents="none" opacity="0.72">
                    <polygon
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 11)}
                      fill="rgba(139, 92, 246, 0.12)"
                      stroke="#A78BFA"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />
                    <circle cx="0" cy="0" r="14" fill="none" stroke="#8B5CF6" strokeWidth="1.8" opacity="0.55" />
                    <line x1="-10" y1="-10" x2="10" y2="10" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
                  </g>
                )}
                {/* Subtle cartoon socket lip highlight */}
                {!isSanctuarySocket && !isInactiveSocket && (
                  <polygon
                    points={hexPolygonPoints(0, 0, HEX_SIZE - 6.2)}
                    fill="none"
                    stroke={
                      isSelectedPivot
                        ? 'rgba(254, 240, 138, 0.48)'
                        : canRotate
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(255,255,255,0.04)'
                    }
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                )}
                {/* Pivot dot indicating valid rotation centers */}
                {canRotate && !isSelectedPivot && !isHoveredCenter && !isSanctuarySocket && !isInactiveSocket && (
                  <circle cx="0" cy="0" r="2.6" fill="rgba(253, 224, 71, 0.34)" />
                )}
              </g>
            );
          })}
        </g>

        {/* Subtle cluster background tint behind tiles so connected groups pop */}
        <g pointerEvents="none">
          {clusters.map((cluster) => {
            const meta = RESOURCE_META[cluster.resource];
            return cluster.contourPaths.map((d, idx) => (
              <path
                key={`bg-${cluster.id}-${idx}`}
                d={d}
                fill={meta.bgTint}
                stroke="none"
              />
            ));
          })}
        </g>

        {/* Special Piece FX beams underneath tiles */}
        <g pointerEvents="none">
          {fx.rainbowBeams.map((beam, i) => {
            const orig = keyToPixel(beam.originKey, HEX_SIZE);
            return beam.targetKeys.map((tKey, j) => {
              const dest = keyToPixel(tKey, HEX_SIZE);
              return (
                <line
                  key={`rb-${i}-${j}`}
                  x1={orig.x}
                  y1={orig.y}
                  x2={dest.x}
                  y2={dest.y}
                  stroke={beam.color}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.88"
                  filter="url(#strong-glow)"
                />
              );
            });
          })}

          {fx.magnetPulls.map((pull, i) => {
            const orig = keyToPixel(pull.originKey, HEX_SIZE);
            return pull.pulledKeys.map((tKey, j) => {
              const dest = keyToPixel(tKey, HEX_SIZE);
              const mx = (orig.x + dest.x) / 2;
              const my = (orig.y + dest.y) / 2 - 22;
              return (
                <path
                  key={`mag-${i}-${j}`}
                  d={`M ${dest.x} ${dest.y} Q ${mx} ${my} ${orig.x} ${orig.y}`}
                  fill="none"
                  stroke={pull.color}
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                  opacity="0.9"
                />
              );
            });
          })}
        </g>

        {/* Non-rotating 2.5D cartoon tiles */}
        <g
          pointerEvents="none"
          clipPath={fx.fallMoves && fx.fallMoves.size > 0 ? 'url(#board-inner-clip)' : undefined}
        >
          {boardCoords.map((coord) => {
            const key = coordKey(coord.q, coord.r);
            if (rotatingRingSet.has(key)) return null;
            const tile = board.get(key);
            if (!tile) return null;
            const { x, y } = keyToPixel(key, HEX_SIZE);
            const isCollecting = fx.collectingKeys.has(key);
            const fall = fx.fallMoves?.get(key);
            const isReadySpecial =
              tile.kind === 'special' && (tile.special === 'bomb' || tile.special === 'magnet');

            const tileClass = isCollecting
              ? 'animate-tile-collect-out'
              : fall
                ? 'animate-tile-gravity-fall'
                : tile.isNew || tile.justThawed || tile.justCracked
                  ? 'animate-tile-pop-in'
                  : undefined;

            const tileStyle = fall
              ? ({
                  '--fall-x': `${fall.dx.toFixed(1)}px`,
                  '--fall-y': `${fall.dy.toFixed(1)}px`,
                  '--fall-opacity': fall.underObstacle ? '0.1' : '1',
                  '--fall-dur': `${fall.durationMs}ms`,
                  '--fall-delay': `${fall.delayMs}ms`,
                } as React.CSSProperties)
              : undefined;

            const isSilenced =
              Boolean(inactiveCellSet?.has(key)) && tile.kind !== 'relic';
            const isOnSanctuary =
              Boolean(sanctuaryCellSet?.has(key)) && tile.kind !== 'relic';

            return (
              <g
                key={fall ? `fall-${tile.id}-${key}` : `tile-${tile.id}`}
                transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}
              >
                <g className={tileClass} style={tileStyle}>
                  {isReadySpecial && !isSilenced && (
                    <polygon
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 5)}
                      fill={
                        tile.special === 'bomb'
                          ? 'rgba(251,113,133,0.16)'
                          : tile.targetResource
                            ? `${RESOURCE_META[tile.targetResource].bgTint}`
                            : 'rgba(248,113,113,0.18)'
                      }
                      stroke={
                        tile.special === 'bomb'
                          ? '#FB7185'
                          : tile.targetResource
                            ? RESOURCE_META[tile.targetResource].color
                            : '#F87171'
                      }
                      strokeWidth="2.4"
                      strokeDasharray="6 4"
                      className="animate-cluster-pulse"
                    />
                  )}
                  <g
                    transform={isOnSanctuary ? 'scale(0.76)' : undefined}
                    style={
                      isSilenced
                        ? { opacity: 0.42, filter: 'grayscale(0.75)' }
                        : isOnSanctuary
                          ? { opacity: 0.9 }
                          : undefined
                    }
                  >
                    <TileArt tile={tile} />
                  </g>
                  {isSilenced && (
                    <g pointerEvents="none" transform="translate(17, -18)">
                      <circle cx="0" cy="0" r="8.5" fill="#1E1B2E" stroke="#C4B5FD" strokeWidth="1.8" />
                      <line x1="-4.5" y1="-4.5" x2="4.5" y2="4.5" stroke="#DDD6FE" strokeWidth="2.2" strokeLinecap="round" />
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </g>

        {/* Live Bomb / Magnet Pivot Target Preview Overlay */}
        {pivotPreview && selectedPivotPx && !isDragging && (
          <g pointerEvents="none">
            {pivotPreview.kind === 'magnet' &&
              pivotPreview.matchingKeys.map((tKey) => {
                const dest = keyToPixel(tKey, HEX_SIZE);
                const mx = (selectedPivotPx.x + dest.x) / 2;
                const my = (selectedPivotPx.y + dest.y) / 2 - 18;
                const color = RESOURCE_META[pivotPreview.targetResource].color;
                return (
                  <React.Fragment key={`mprev-${tKey}`}>
                    <path
                      d={`M ${dest.x} ${dest.y} Q ${mx} ${my} ${selectedPivotPx.x} ${selectedPivotPx.y}`}
                      fill="none"
                      stroke={color}
                      strokeWidth="2.6"
                      strokeDasharray="6 5"
                      opacity="0.78"
                    />
                    <polygon
                      transform={`translate(${dest.x.toFixed(2)}, ${dest.y.toFixed(2)})`}
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 4.5)}
                      fill="none"
                      stroke={color}
                      strokeWidth="3"
                      className="animate-cluster-pulse"
                    />
                  </React.Fragment>
                );
              })}

            {pivotPreview.kind === 'bomb' && !pivotPreview.silenced && (
              <>
                {pivotPreview.matchingKeys.map((tKey) => {
                  const dest = keyToPixel(tKey, HEX_SIZE);
                  return (
                    <React.Fragment key={`bprev-m-${tKey}`}>
                      <line
                        x1={selectedPivotPx.x}
                        y1={selectedPivotPx.y}
                        x2={dest.x}
                        y2={dest.y}
                        stroke="#FDBA74"
                        strokeWidth="2.8"
                        strokeDasharray="5 5"
                        opacity="0.78"
                      />
                      <polygon
                        transform={`translate(${dest.x.toFixed(2)}, ${dest.y.toFixed(2)})`}
                        points={hexPolygonPoints(0, 0, HEX_SIZE - 4.5)}
                        fill="rgba(251, 113, 133, 0.14)"
                        stroke="#FB923C"
                        strokeWidth="3.2"
                        className="animate-cluster-pulse"
                      />
                    </React.Fragment>
                  );
                })}
                {pivotPreview.wallKeys.map((wKey) => {
                  const dest = keyToPixel(wKey, HEX_SIZE);
                  return (
                    <polygon
                      key={`bprev-w-${wKey}`}
                      transform={`translate(${dest.x.toFixed(2)}, ${dest.y.toFixed(2)})`}
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 4.5)}
                      fill="rgba(251,113,133,0.18)"
                      stroke="#FB7185"
                      strokeWidth="3.2"
                      strokeDasharray="7 4"
                      className="animate-cluster-pulse"
                    />
                  );
                })}
              </>
            )}

            {pivotPreview.iceKeys.map((iKey) => {
              const dest = keyToPixel(iKey, HEX_SIZE);
              return (
                <polygon
                  key={`prev-i-${iKey}`}
                  transform={`translate(${dest.x.toFixed(2)}, ${dest.y.toFixed(2)})`}
                  points={hexPolygonPoints(0, 0, HEX_SIZE - 4.5)}
                  fill="rgba(56,189,248,0.15)"
                  stroke="#7DD3FC"
                  strokeWidth="2.8"
                  strokeDasharray="5 4"
                  className="animate-cluster-pulse"
                />
              );
            })}

            {pivotPreview.comboSpecialKeys.map((cKey) => {
              const dest = keyToPixel(cKey, HEX_SIZE);
              return (
                <polygon
                  key={`prev-c-${cKey}`}
                  transform={`translate(${dest.x.toFixed(2)}, ${dest.y.toFixed(2)})`}
                  points={hexPolygonPoints(0, 0, HEX_SIZE - 3)}
                  fill="rgba(253,224,71,0.18)"
                  stroke="#FEF08A"
                  strokeWidth="3.6"
                  className="animate-cluster-pulse"
                />
              );
            })}
          </g>
        )}

        {/* Selected Pivot Orbit Ring */}
        {selectedPivotPx && (
          <g pointerEvents="none">
            <circle
              cx={selectedPivotPx.x}
              cy={selectedPivotPx.y}
              r={ringRadius}
              fill="none"
              stroke={
                selectedRingBlocked
                  ? '#FB7185'
                  : isDragging
                    ? '#FEF08A'
                    : '#FBBF24'
              }
              strokeWidth={isDragging ? 3.4 : 2.8}
              strokeDasharray={selectedRingBlocked ? '6 8' : '12 8'}
              opacity={selectedRingBlocked ? 0.65 : isDragging ? 0.95 : 0.82}
            />
            {!isDragging && !selectedRingBlocked && [30, 150, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const ax = selectedPivotPx.x + Math.cos(rad) * ringRadius;
              const ay = selectedPivotPx.y + Math.sin(rad) * ringRadius;
              return (
                <g
                  key={`bi-${deg}`}
                  transform={`translate(${ax.toFixed(1)}, ${ay.toFixed(1)}) rotate(${deg + 90})`}
                >
                  <path d="M -9 -4 L -13 0 L -9 4" fill="none" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M 9 -4 L 13 0 L 9 4" fill="none" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })}
            {isDragging && Math.abs(rotationAnim?.angle ?? 0) > 4 && [0, 120, 240].map((deg) => {
              const angle = rotationAnim?.angle ?? 0;
              const rad = (deg * Math.PI) / 180;
              const ax = selectedPivotPx.x + Math.cos(rad) * ringRadius;
              const ay = selectedPivotPx.y + Math.sin(rad) * ringRadius;
              const tangentDeg = angle >= 0 ? deg + 90 : deg - 90;
              return (
                <g key={`dir-${deg}`} transform={`translate(${ax.toFixed(1)}, ${ay.toFixed(1)}) rotate(${tangentDeg})`}>
                  <path d="M -6 -6 L 6 0 L -6 6" fill="none" stroke="#FEF08A" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })}
            <circle
              cx={selectedPivotPx.x}
              cy={selectedPivotPx.y}
              r="11"
              fill={selectedRingBlocked ? 'rgba(251, 113, 133, 0.2)' : 'rgba(251, 191, 36, 0.25)'}
              stroke={selectedRingBlocked ? '#FB7185' : '#FEF08A'}
              strokeWidth="2.4"
            />
          </g>
        )}

        {/* Actively rotating 6-tile ring group */}
        {rotationAnim && (() => {
          const centerPx = keyToPixel(rotationAnim.centerKey, HEX_SIZE);
          const transitionStyle =
            rotationAnim.isDragging || rotationAnim.angle === 0
              ? 'none'
              : 'transform 170ms cubic-bezier(0.22, 1, 0.36, 1)';
          return (
            <g
              pointerEvents="none"
              style={{
                transformBox: 'view-box',
                transformOrigin: `${centerPx.x.toFixed(2)}px ${centerPx.y.toFixed(2)}px`,
                transform: `rotate(${rotationAnim.angle.toFixed(2)}deg)`,
                transition: transitionStyle,
              }}
            >
              {rotationAnim.ringKeys.map((key) => {
                const tile = board.get(key);
                if (!tile) return null;
                const { x, y } = keyToPixel(key, HEX_SIZE);
                return (
                  <g key={`rot-tile-${key}`} transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}>
                    <g
                      style={{
                        transformOrigin: '0px 0px',
                        transform: `rotate(${(-rotationAnim.angle).toFixed(2)}deg)`,
                        transition: transitionStyle,
                      }}
                    >
                      <TileArt tile={tile} />
                    </g>
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* Always-visible Sanctuary destination beacon drawn ABOVE tiles */}
        {sanctuaryCellSet && sanctuaryCellSet.size > 0 && (
          <g pointerEvents="none">
            {Array.from(sanctuaryCellSet).map((sKey) => {
              if (!boardKeySet.has(sKey)) return null;
              const { x, y } = keyToPixel(sKey, HEX_SIZE);
              return (
                <g key={`sanc-top-${sKey}`} transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}>
                  <polygon
                    points={hexPolygonPoints(0, 0, HEX_SIZE - 1.2)}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="6.5"
                    strokeLinejoin="round"
                    opacity="0.52"
                    filter="url(#strong-glow)"
                    className="animate-cluster-pulse"
                  />
                  <polygon
                    points={hexPolygonPoints(0, 0, HEX_SIZE - 2.6)}
                    fill="url(#sanctuary-portal-grad)"
                    stroke="#6EE7B7"
                    strokeWidth="3.6"
                    strokeLinejoin="round"
                    opacity="0.96"
                  />
                  <polygon
                    points={hexPolygonPoints(0, 0, HEX_SIZE - 6.8)}
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="1.7"
                    strokeDasharray="7 5"
                    strokeLinejoin="round"
                    opacity="0.9"
                    className="animate-cluster-pulse"
                  />
                  <g transform="translate(0, -34)">
                    <polygon
                      points="-8,-6 8,-6 0,5"
                      fill="#FEF08A"
                      stroke="#064E3B"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </g>
                  <polygon points="-40,0 -34,-5 -28,0 -34,5" fill="#FEF08A" stroke="#064E3B" strokeWidth="1.2" />
                  <polygon points="40,0 34,-5 28,0 34,5" fill="#FEF08A" stroke="#064E3B" strokeWidth="1.2" />
                  <g transform="translate(0, 34)">
                    <rect
                      x="-33"
                      y="-7.5"
                      width="66"
                      height="15"
                      rx="7.5"
                      fill="#042F24"
                      stroke="#6EE7B7"
                      strokeWidth="1.8"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FEF08A"
                      fontSize="8.4"
                      fontWeight="900"
                      style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.07em' }}
                    >
                      SANCTUARY
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {/* Signature glowing cluster contour outlines */}
        <g
          pointerEvents="none"
          className={
            rotationAnim || (fx.fallMoves && fx.fallMoves.size > 0)
              ? 'opacity-15 transition-opacity duration-100'
              : 'opacity-100 transition-opacity duration-180'
          }
        >
          {clusters.map((cluster) => {
            const meta = RESOURCE_META[cluster.resource];
            const isSpecialTier = cluster.size >= 6;
            const strokeWidth = isSpecialTier ? 4.4 : cluster.size >= 4 ? 3.5 : 2.8;
            const glowFilter = cluster.size >= 5 ? 'url(#strong-glow)' : 'url(#cluster-glow)';
            const outlineColor = cluster.includesRainbow ? '#FEF08A' : meta.color;

            return (
              <g key={`contour-${cluster.id}`} className="animate-cluster-pulse">
                {cluster.contourPaths.map((d, idx) => (
                  <React.Fragment key={idx}>
                    <path
                      d={d}
                      fill="none"
                      stroke={outlineColor}
                      strokeWidth={strokeWidth + (isSpecialTier ? 4.5 : 2.2)}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      opacity={isSpecialTier ? 0.55 : 0.36}
                      filter={glowFilter}
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={cluster.includesRainbow ? '#FFFFFF' : meta.color}
                      strokeWidth={strokeWidth}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      opacity="0.96"
                    />
                    {cluster.includesRainbow && (
                      <path
                        d={d}
                        fill="none"
                        stroke={meta.color}
                        strokeWidth={strokeWidth - 1.2}
                        strokeDasharray="10 8"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                    )}
                  </React.Fragment>
                ))}
              </g>
            );
          })}
        </g>

        {/* Cluster counter badges */}
        <g
          pointerEvents="none"
          className={
            rotationAnim || (fx.fallMoves && fx.fallMoves.size > 0)
              ? 'opacity-0'
              : 'opacity-100 transition-opacity duration-180'
          }
        >
          {clusters.map((cluster) => {
            const meta = RESOURCE_META[cluster.resource];
            const reward = cluster.specialReward;
            const badgeText = reward
              ? `${cluster.size}x ${SPECIAL_META[reward].shortLabel}`
              : `${cluster.size}x · +${cluster.estimatedCoins}`;
            const badgeWidth = reward ? 88 : 74;
            const badgeY = cluster.centroid.y - 31;

            return (
              <g
                key={`badge-${cluster.id}`}
                transform={`translate(${cluster.centroid.x.toFixed(1)}, ${badgeY.toFixed(1)})`}
              >
                <rect
                  x={-badgeWidth / 2}
                  y={-11}
                  width={badgeWidth}
                  height={22}
                  rx={11}
                  fill="#0D1921"
                  stroke={reward ? '#FDE047' : meta.color}
                  strokeWidth={reward ? 2.2 : 1.8}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={reward ? '#FEF08A' : '#FFFFFF'}
                  fontSize="10.8"
                  fontWeight="800"
                  style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.01em' }}
                >
                  {badgeText}
                </text>
              </g>
            );
          })}
        </g>

        {/* Subtle hover preview for picking a different pivot */}
        {hoverCenterPx && (
          <g pointerEvents="none">
            <circle
              cx={hoverCenterPx.x}
              cy={hoverCenterPx.y}
              r={ringRadius}
              fill="none"
              stroke="#FBBF24"
              strokeWidth="1.8"
              strokeDasharray="8 8"
              opacity="0.45"
            />
            <circle
              cx={hoverCenterPx.x}
              cy={hoverCenterPx.y}
              r="9"
              fill="rgba(251, 191, 36, 0.14)"
              stroke="rgba(253, 230, 138, 0.65)"
              strokeWidth="1.6"
            />
          </g>
        )}

        {/* Live drag step badge */}
        {isDragging && selectedPivotPx && pendingSteps !== 0 && (
          <g
            pointerEvents="none"
            transform={`translate(${selectedPivotPx.x.toFixed(1)}, ${(selectedPivotPx.y - ringRadius - 22).toFixed(1)})`}
          >
            <rect x="-44" y="-13" width="88" height="26" rx="13" fill="#0D1921" stroke="#FDE047" strokeWidth="2.2" />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fill="#FEF08A"
              fontSize="12.5"
              fontWeight="800"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {`${Math.abs(pendingSteps)}× ${pendingSteps > 0 ? 'CW ↻' : 'CCW ↺'}`}
            </text>
          </g>
        )}

        {/* Bomb shockwaves */}
        <g pointerEvents="none">
          {fx.bombBlastOrigins.map((blast, i) => {
            const p = keyToPixel(blast.key, HEX_SIZE);
            const outerR = blast.expanded ? 92 : 48;
            const innerR = blast.expanded ? 64 : 32;
            return (
              <g key={`blast-${blast.key}-${i}`} transform={`translate(${p.x}, ${p.y})`}>
                <circle
                  r={outerR}
                  fill={blast.expanded ? 'rgba(232, 121, 249, 0.32)' : 'rgba(251, 146, 60, 0.38)'}
                  stroke="#FDE047"
                  strokeWidth={blast.expanded ? '9' : '6'}
                  className="animate-shockwave"
                />
                <circle r={innerR} fill="rgba(255, 255, 255, 0.55)" className="animate-shockwave" />
              </g>
            );
          })}
        </g>

        {/* Burst particles */}
        <g pointerEvents="none">
          {fx.particles.map((pt) => (
            <circle
              key={pt.id}
              cx={pt.x}
              cy={pt.y}
              r={pt.r}
              fill={pt.color}
              className="animate-particle-burst"
              style={
                {
                  '--tx': `${pt.tx}px`,
                  '--ty': `${pt.ty}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </g>

        {/* Interactive hit targets on top */}
        <g>
          {boardCoords.map((coord) => {
            const key = coordKey(coord.q, coord.r);
            const { x, y } = keyToPixel(key, HEX_SIZE);
            const canRotate = isValidRotationCenter(key, boardKeySet);
            const isRingNeighbor = selectedRingSet.has(key);

            return (
              <polygon
                key={`hit-${key}`}
                transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}
                points={hexPolygonPoints(0, 0, HEX_SIZE - 1)}
                fill="transparent"
                className={
                  disabled
                    ? 'cursor-default'
                    : isDragging
                      ? 'cursor-grabbing'
                      : isRingNeighbor
                        ? 'cursor-grab'
                        : canRotate
                          ? 'cursor-pointer'
                          : 'cursor-default'
                }
                onMouseEnter={() => {
                  if (canRotate && !disabled && !isDragging) onHoverCenter(key);
                  else onHoverCenter(null);
                }}
                onPointerDown={(e) => {
                  if (!disabled) onCellPointerDown(e, key);
                }}
                onContextMenu={(e) => e.preventDefault()}
              />
            );
          })}
        </g>

        {/* Floating reward texts */}
        <g pointerEvents="none">
          {fx.floatingTexts.map((ft) => (
            <text
              key={ft.id}
              x={ft.x}
              y={ft.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={ft.color}
              stroke="#081117"
              strokeWidth={ft.large ? '5.5' : '4'}
              paintOrder="stroke"
              fontSize={ft.large ? '30' : '20'}
              fontWeight="800"
              className="animate-float-up"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {ft.text}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}
