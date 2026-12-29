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
import { TutorialBoardGuide } from '../game/tutorialScript';
import {
  AxialCoord,
  ClusterInfo,
  GravityMove,
  HEX_SIZE,
  HexBoardMap,
  PieceStyle,
  RESOURCE_META,
  RotationDirection,
  SPECIAL_META,
} from '../game/types';
import { Hex25DSocket, TileArt } from './ResourceArt';

export interface ActiveRotationAnim {
  centerKey: string;
  direction: RotationDirection;
  ringKeys: string[];
  angle: number;
  isDragging?: boolean;
  pendingSteps?: number;
  movesCost?: number;
  remainingAfter?: number;
  isDoubleBoosted?: boolean;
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
  fairyKey?: string | null;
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
  detachedCellSet?: ReadonlySet<string>;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  onBoundsChange?: (bounds: { minX: number; minY: number; width: number; height: number }) => void;
  tutorialGuide?: TutorialBoardGuide | null;
  pieceStyle?: PieceStyle;
  onAcceptPendingRotation?: () => void;
}

export function HexBoard({
  board,
  boardCoords = BOARD_COORDS,
  boardKeySet = BOARD_KEY_SET,
  storyChapter,
  clusters,
  selectedPivot,
  fairyKey = null,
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
  detachedCellSet,
  svgRef,
  tutorialGuide = null,
  pieceStyle = 'relief25d',
  onAcceptPendingRotation,
}: HexBoardProps) {
  const chapter = storyChapter ?? getStoryChapter('forest');
  const isRelief25D = pieceStyle === 'relief25d';

  // Sort coordinates top-to-bottom (painter's order) so 2.5D extruded lower rows cleanly overlap upper shadows
  const sortedBoardCoords = useMemo(() => {
    return [...boardCoords].sort((a, b) => {
      const pa = keyToPixel(coordKey(a.q, a.r), HEX_SIZE);
      const pb = keyToPixel(coordKey(b.q, b.r), HEX_SIZE);
      if (Math.abs(pa.y - pb.y) > 0.5) return pa.y - pb.y;
      return pa.x - pb.x;
    });
  }, [boardCoords]);

  // Tight asymmetric bounds so the board tray fills ~99% of viewport width without clipping 2.5D plinth depth
  const bounds = useMemo(
    () =>
      computeBoardBounds(boardCoords, HEX_SIZE, {
        x: 11,
        top: 11,
        bottom: isRelief25D ? 25 : 19,
      }),
    [boardCoords, isRelief25D]
  );

  // Build exact contoured 2.5D wooden/brass board tray silhouette around ANY board shape!
  const trayOuterPaths = useMemo(() => {
    const keys = boardCoords.map((c) => coordKey(c.q, c.r));
    return buildClusterContourPaths(keys, HEX_SIZE, -9.5);
  }, [boardCoords]);

  const trayInnerPaths = useMemo(() => {
    const keys = boardCoords.map((c) => coordKey(c.q, c.r));
    return buildClusterContourPaths(keys, HEX_SIZE, -2.5);
  }, [boardCoords]);

  // Distinct arcane floating-island halo for detached special-only pieces
  const detachedAuraPaths = useMemo(() => {
    if (!detachedCellSet || detachedCellSet.size === 0) return [];
    return buildClusterContourPaths(Array.from(detachedCellSet), HEX_SIZE, -13);
  }, [detachedCellSet]);

  const selectedPivotCanRotate = useMemo(() => {
    if (!selectedPivot || disabled) return false;
    if (fairyKey && !getNeighborKeys(selectedPivot).includes(fairyKey)) return false;
    return !detachedCellSet?.has(selectedPivot) && isValidRotationCenter(selectedPivot, boardKeySet);
  }, [selectedPivot, disabled, detachedCellSet, boardKeySet, fairyKey]);

  const selectedRingSet = useMemo(() => {
    if (!selectedPivot || disabled || !selectedPivotCanRotate) return new Set<string>();
    return new Set(getNeighborKeys(selectedPivot));
  }, [selectedPivot, disabled, selectedPivotCanRotate]);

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

  const fairyPx = useMemo(() => {
    if (!fairyKey || !boardKeySet.has(fairyKey)) return null;
    return keyToPixel(fairyKey, HEX_SIZE);
  }, [fairyKey, boardKeySet]);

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
      return {
        kind: 'bomb' as const,
        ...getBombTargets(board, selectedPivot, inactiveCellSet, detachedCellSet),
      };
    }
    if (selectedPivotTile.special === 'magnet') {
      return { kind: 'magnet' as const, ...getMagnetTargets(board, selectedPivot, inactiveCellSet) };
    }
    return null;
  }, [board, selectedPivot, selectedPivotTile, disabled, inactiveCellSet, detachedCellSet]);

  const isDragging = Boolean(rotationAnim?.isDragging);
  const pendingSteps = rotationAnim?.pendingSteps ?? 0;
  const activeMovesCost = rotationAnim?.movesCost ?? Math.abs(pendingSteps);
  const activeRemainingAfter = rotationAnim?.remainingAfter;
  const activeDoubleBoosted = Boolean(rotationAnim?.isDoubleBoosted);
  const activeRotCenterPx = useMemo(() => {
    if (!rotationAnim) return null;
    return keyToPixel(rotationAnim.centerKey, HEX_SIZE);
  }, [rotationAnim]);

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
        onDoubleClick={onAcceptPendingRotation}
        role="application"
        aria-label="HexaMatch puzzle board"
      >
        <defs>
          <linearGradient id="board-rim-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8F1DE" />
            <stop offset="55%" stopColor="#CDBE9C" />
            <stop offset="100%" stopColor="#98865F" />
          </linearGradient>
          <linearGradient id="board-inner-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DDEBED" />
            <stop offset="100%" stopColor="#AFC5C8" />
          </linearGradient>
          <linearGradient id="cell-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF7F6" />
            <stop offset="100%" stopColor="#BFD1D2" />
          </linearGradient>
          <linearGradient id="cell-25d-grad" x1="0.12" y1="0" x2="0.88" y2="1">
            <stop offset="0%" stopColor="#F7FBFA" />
            <stop offset="52%" stopColor="#DDEAE8" />
            <stop offset="100%" stopColor="#B3C7C6" />
          </linearGradient>
          <linearGradient id="cell-hover-ring-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF9DA" />
            <stop offset="100%" stopColor="#E3DCA8" />
          </linearGradient>
          <linearGradient id="cell-selected-ring-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF3B8" />
            <stop offset="100%" stopColor="#DCCB83" />
          </linearGradient>
          <linearGradient id="cell-center-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFBEA" />
            <stop offset="100%" stopColor="#D8E6B4" />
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

        {/* Chunky 2.5D Board Tray matching the exact board shape */}
        <g pointerEvents="none">
          {/* Extruded dark underside skirt giving tabletop thickness */}
          {trayOuterPaths.map((d, i) => (
            <path
              key={`tray-shadow-${i}`}
              transform={isRelief25D ? 'translate(4, 22)' : 'translate(0, 15)'}
              d={d}
              fill="#04080C"
              opacity={isRelief25D ? '0.66' : '0.58'}
            />
          ))}
          {isRelief25D &&
            trayOuterPaths.map((d, i) => (
              <path
                key={`tray-plinth-deep-${i}`}
                transform="translate(0, 16)"
                d={d}
                fill="#8A8066"
                stroke="#625A46"
                strokeWidth="4.2"
                strokeLinejoin="round"
              />
            ))}
          {trayOuterPaths.map((d, i) => (
            <path
              key={`tray-skirt-${i}`}
              transform={isRelief25D ? 'translate(0, 10)' : 'translate(0, 11)'}
              d={d}
              fill={isRelief25D ? '#BEB18F' : '#A89A78'}
              stroke="#776B50"
              strokeWidth="4.2"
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
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
          ))}
          {/* Top-edge warm rim specular highlight in 2.5D mode */}
          {isRelief25D &&
            trayOuterPaths.map((d, i) => (
              <path
                key={`tray-rim-hi-${i}`}
                transform="translate(0, -1.2)"
                d={d}
                fill="none"
                stroke="rgba(255, 245, 214, 0.28)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            ))}
          {/* Deep carved board basin */}
          {trayInnerPaths.map((d, i) => (
            <path
              key={`tray-inner-${i}`}
              d={d}
              fill="url(#board-inner-grad)"
              stroke="#081016"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          ))}
          {/* Recessed inner basin shadow lip in 2.5D mode */}
          {isRelief25D &&
            trayInnerPaths.map((d, i) => (
              <path
                key={`tray-basin-lip-${i}`}
                transform="translate(0, 2.8)"
                d={d}
                fill="none"
                stroke="rgba(3, 8, 12, 0.55)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            ))}
          {/* Arcane glowing levitation rim around detached special-only floating islands */}
          {detachedAuraPaths.map((d, i) => (
            <path
              key={`detached-aura-${i}`}
              d={d}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3.2"
              strokeDasharray="10 7"
              strokeLinejoin="round"
              opacity="0.72"
              filter="url(#cluster-glow)"
            />
          ))}
        </g>

        {/* Base cell sockets (active cells only — sorted top-to-bottom for clean 2.5D overlap!) */}
        <g>
          {sortedBoardCoords.map((coord) => {
            const key = coordKey(coord.q, coord.r);
            const { x, y } = keyToPixel(key, HEX_SIZE);
            const isDetachedSocket = Boolean(detachedCellSet?.has(key));
            const canRotate = !isDetachedSocket && isValidRotationCenter(key, boardKeySet);
            const isSelectedPivot = selectedPivot === key && !disabled;
            const isSelectedRing = selectedRingSet.has(key);
            const isHoveredCenter = hoveredCenter === key && !disabled && !rotationAnim && !isSelectedPivot;
            const isInHoverRing = hoveredRingSet.has(key);

            const isInactiveSocket = Boolean(inactiveCellSet?.has(key));
            const isSanctuarySocket = Boolean(sanctuaryCellSet?.has(key));

            // The board cells share one uniform stone/ceramic color.
            // Only boundaries and interaction outlines distinguish the hex grid.
            const socketTopFill = '#DDE8E6';

            const socketStroke = isSelectedPivot
              ? '#FDE047'
              : isSanctuarySocket
                ? '#34D399'
                : isInactiveSocket
                  ? '#A78BFA'
                  : isDetachedSocket
                    ? '#38BDF8'
                    : isSelectedRing
                      ? '#F59E0B'
                      : isHoveredCenter
                        ? 'rgba(251, 191, 36, 0.85)'
                        : isInHoverRing
                          ? 'rgba(251, 191, 36, 0.55)'
                          : pieceStyle === 'emblem'
                            ? '#87AAB3'
                            : isRelief25D
                              ? '#718F8C'
                              : '#587D83';

            const socketStrokeWidth = isSelectedPivot
              ? 3.6
              : isSanctuarySocket
                ? 3.2
                : isInactiveSocket || isDetachedSocket
                  ? 2.8
                  : isSelectedRing
                    ? 2.8
                    : isHoveredCenter
                      ? 2.8
                      : isInHoverRing
                        ? 2.4
                        : pieceStyle === 'emblem'
                          ? 3.0
                          : isRelief25D
                            ? 2.5
                            : 2.6;

            const wallPalette = {
              left: '#C4D6D3',
              front: '#9FB7B4',
              right: '#758F8D',
            };

            const socketLift = isRelief25D
              ? isSelectedPivot || isDetachedSocket
                ? -3.8
                : isSanctuarySocket
                  ? -3.5
                  : -3.0
              : 0;
            const socketDepth = isDetachedSocket
              ? 7.8
              : isSelectedPivot || isSanctuarySocket
                ? 6.6
                : 5.8;

            return (
              <g
                key={`socket-${key}`}
                transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)})`}
              >
                {isRelief25D ? (
                  <Hex25DSocket
                    radius={39.2}
                    depth={socketDepth}
                    lift={socketLift}
                    topFill={socketTopFill}
                    leftWallFill={wallPalette.left}
                    frontWallFill={wallPalette.front}
                    rightWallFill={wallPalette.right}
                    stroke={socketStroke}
                    strokeWidth={Math.max(socketStrokeWidth, 2.6)}
                    strokeDasharray={
                      (isInactiveSocket || isDetachedSocket) && !isSelectedPivot ? '7 4' : undefined
                    }
                    sunlitRim={
                      isSelectedPivot
                        ? 'rgba(254, 240, 138, 0.85)'
                        : isSanctuarySocket
                          ? 'rgba(167, 243, 208, 0.72)'
                          : 'rgba(224, 242, 254, 0.56)'
                    }
                    showCradle={!isSanctuarySocket && !isInactiveSocket && !isDetachedSocket}
                  />
                ) : (
                  <>
                    {/* Standard carved socket bottom well shadow */}
                    <polygon
                      points={hexPolygonPoints(0, 2.2, HEX_SIZE - 2.6)}
                      fill="#0A141A"
                    />
                    <polygon
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 2.8)}
                      fill={socketTopFill}
                      stroke={socketStroke}
                      strokeWidth={Math.max(socketStrokeWidth, 2.6)}
                      strokeDasharray={
                        (isInactiveSocket || isDetachedSocket) && !isSelectedPivot ? '7 4' : undefined
                      }
                      strokeLinejoin="round"
                    />
                  </>
                )}

                {/* Explicit neutral hex-grid boundary — remains visible around every piece */}
                <polygon
                  points={hexPolygonPoints(0, socketLift, isRelief25D ? 39.2 : HEX_SIZE - 2.8)}
                  fill="none"
                  stroke="#637C79"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  pointerEvents="none"
                />

                {/* Detached Floating-Island Special-Only sigil */}
                {isDetachedSocket && !isSanctuarySocket && !isInactiveSocket && (
                  <g pointerEvents="none" opacity="0.88" transform={isRelief25D ? `translate(0, ${socketLift})` : undefined}>
                    <polygon
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 9.5)}
                      fill="rgba(56, 189, 248, 0.11)"
                      stroke="#67E8F9"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <path
                      d="M 0 -32 L 2.2 -26.5 L 7.5 -24.5 L 2.2 -22.5 L 0 -17 L -2.2 -22.5 L -7.5 -24.5 L -2.2 -26.5 Z"
                      fill="#7DD3FC"
                      opacity="0.85"
                    />
                  </g>
                )}
                {/* Sanctuary floor crest */}
                {isSanctuarySocket && (
                  <g
                    pointerEvents="none"
                    className="animate-cluster-pulse"
                    transform={isRelief25D ? `translate(0, ${socketLift})` : undefined}
                  >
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
                  <g
                    pointerEvents="none"
                    opacity="0.72"
                    transform={isRelief25D ? `translate(0, ${socketLift})` : undefined}
                  >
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
                {/* Crisp inner socket bevel outline for Option 1 ('puck') & Option 2 ('emblem') */}
                {!isRelief25D && !isSanctuarySocket && !isInactiveSocket && !isDetachedSocket && (
                  <polygon
                    points={hexPolygonPoints(0, 0, HEX_SIZE - 5.6)}
                    fill="none"
                    stroke={
                      isSelectedPivot
                        ? 'rgba(254, 240, 138, 0.58)'
                        : pieceStyle === 'emblem'
                          ? canRotate
                            ? 'rgba(224, 242, 254, 0.30)'
                            : 'rgba(186, 230, 253, 0.20)'
                          : canRotate
                            ? 'rgba(255,255,255,0.16)'
                            : 'rgba(255,255,255,0.08)'
                    }
                    strokeWidth={pieceStyle === 'emblem' ? '1.4' : '1.2'}
                    strokeLinejoin="round"
                  />
                )}
                {/* Pivot dot indicating valid rotation centers */}
                {canRotate && !isSelectedPivot && !isHoveredCenter && !isSanctuarySocket && !isInactiveSocket && (
                  <circle cx="0" cy={socketLift} r="2.6" fill="rgba(253, 224, 71, 0.34)" />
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

        {/* Non-rotating tiles (sorted top-to-bottom for clean 2.5D depth) */}
        <g
          pointerEvents="none"
          clipPath={fx.fallMoves && fx.fallMoves.size > 0 ? 'url(#board-inner-clip)' : undefined}
        >
          {sortedBoardCoords.map((coord) => {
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
                    <TileArt tile={tile} pieceStyle={pieceStyle} />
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

        {/* Selected Pivot Orbit Ring (only when selected pivot has a full 6-cell rotatable ring) */}
        {selectedPivotPx && selectedPivotCanRotate && (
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
            {/* Live rotation arc showing angular travel & move cost */}
            {isDragging && Math.abs(rotationAnim?.angle ?? 0) > 4 && (() => {
              const absAngle = Math.min(359, Math.abs(rotationAnim?.angle ?? 0));
              const circumference = 2 * Math.PI * ringRadius;
              const arcLen = (absAngle / 360) * circumference;
              const arcColor =
                activeRemainingAfter === 0 && activeMovesCost > 0
                  ? '#FB7185'
                  : activeDoubleBoosted
                    ? '#22D3EE'
                    : activeMovesCost >= 3
                      ? '#FB923C'
                      : '#FDE047';
              return (
                <circle
                  cx={selectedPivotPx.x}
                  cy={selectedPivotPx.y}
                  r={ringRadius}
                  fill="none"
                  stroke={arcColor}
                  strokeWidth="5.2"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLen.toFixed(1)} ${circumference.toFixed(1)}`}
                  transform={
                    (rotationAnim?.angle ?? 0) >= 0
                      ? `rotate(-90 ${selectedPivotPx.x} ${selectedPivotPx.y})`
                      : `translate(${selectedPivotPx.x * 2} 0) scale(-1 1) rotate(-90 ${selectedPivotPx.x} ${selectedPivotPx.y})`
                  }
                  opacity="0.92"
                />
              );
            })()}
            <circle
              cx={selectedPivotPx.x}
              cy={selectedPivotPx.y}
              r="11"
              fill={selectedRingBlocked ? 'rgba(251, 113, 133, 0.2)' : 'rgba(251, 191, 36, 0.25)'}
              stroke={selectedRingBlocked ? '#FB7185' : '#FEF08A'}
              strokeWidth="2.4"
            />
            {selectedPivot &&
              !selectedRingBlocked &&
              board.get(selectedPivot)?.kind === 'obstacle' &&
              board.get(selectedPivot)?.obstacle === 'mirror' && (
                <g transform={`translate(${selectedPivotPx.x.toFixed(1)}, ${(selectedPivotPx.y - 44).toFixed(1)})`}>
                  <rect x="-46" y="-10" width="92" height="20" rx="10" fill="#2E1065" stroke="#E879F9" strokeWidth="2" />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#F5D0FE"
                    fontSize="9.5"
                    fontWeight="900"
                    style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}
                  >
                    ⇄ INVERTIDO
                  </text>
                </g>
              )}
            {selectedPivot &&
              !selectedRingBlocked &&
              Array.from(selectedRingSet).some((k) => Boolean(board.get(k)?.webbed)) && (
                <g transform={`translate(${selectedPivotPx.x.toFixed(1)}, ${(selectedPivotPx.y + 44).toFixed(1)})`}>
                  <rect x="-44" y="-10" width="88" height="20" rx="10" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FEF08A"
                    fontSize="9.5"
                    fontWeight="900"
                    style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.03em' }}
                  >
                    TEIA: +1 JOG.
                  </text>
                </g>
              )}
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
                      <TileArt tile={tile} pieceStyle={pieceStyle} />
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

        {/* Clean large floating move-cost number right at the pivot (no background, 0.5 opacity) */}
        {rotationAnim && activeRotCenterPx && activeMovesCost > 0 && (() => {
          const isLastMove = activeRemainingAfter === 0;
          const isHighCost = activeMovesCost >= 3;
          const textColor = isLastMove
            ? '#FB7185'
            : activeDoubleBoosted
              ? '#67E8F9'
              : isHighCost
                ? '#FB923C'
                : '#FEF08A';

          return (
            <g
              pointerEvents="none"
              transform={`translate(${activeRotCenterPx.x.toFixed(1)}, ${activeRotCenterPx.y.toFixed(1)})`}
              opacity={0.5}
            >
              <text
                className="animate-pivot-float"
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fill={textColor}
                stroke="#081117"
                strokeWidth="7.5"
                strokeLinejoin="round"
                paintOrder="stroke"
                fontSize="50"
                fontWeight="900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {activeMovesCost}
              </text>
            </g>
          );
        })()}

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
            const isDetached = Boolean(detachedCellSet?.has(key));
            const tile = board.get(key);
            const isSelectableEdgeSpecial =
              !isDetached &&
              tile?.kind === 'special' &&
              (tile.special === 'bomb' || tile.special === 'magnet');
            const canRotate = !isDetached && isValidRotationCenter(key, boardKeySet);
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
                        : canRotate || isSelectableEdgeSpecial || isDetached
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

        {/* Fairy token — rotates with the ring whenever she is included */}
        {fairyPx && (() => {
          const rotCenterPx = rotationAnim ? keyToPixel(rotationAnim.centerKey, HEX_SIZE) : null;
          const ridesRing = Boolean(
            rotationAnim && rotCenterPx && fairyKey && rotationAnim.ringKeys.includes(fairyKey)
          );
          const deg = ridesRing ? rotationAnim!.angle : 0;
          const transitionStyle =
            rotationAnim && !rotationAnim.isDragging && deg !== 0
              ? 'transform 170ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none';
          return (
            <g
              pointerEvents="none"
              style={{
                transformBox: 'view-box',
                transformOrigin: rotCenterPx
                  ? `${rotCenterPx.x.toFixed(2)}px ${rotCenterPx.y.toFixed(2)}px`
                  : '0px 0px',
                transform: ridesRing ? `rotate(${deg.toFixed(2)}deg)` : undefined,
                transition: transitionStyle,
              }}
            >
              <g transform={`translate(${fairyPx.x.toFixed(2)}, ${fairyPx.y.toFixed(2)})`}>
                <g
                  style={{
                    transformOrigin: '0px 0px',
                    transform: ridesRing ? `rotate(${(-deg).toFixed(2)}deg)` : undefined,
                    transition: transitionStyle,
                  }}
                >
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values="0 0; 0 -3; 0 0"
                      dur="2.6s"
                      repeatCount="indefinite"
                    />
                    <circle r="28" fill="rgba(253, 224, 71, 0.2)" className="animate-cluster-pulse" />
                    <circle r="22" fill="none" stroke="#FDE047" strokeWidth="2.2" strokeDasharray="5 4" opacity="0.9" />
                    <path
                      d="M -5 -3 C -19 -20 -29 -10 -23 3 C -18 13 -8 8 -4 3 Z"
                      fill="rgba(186, 230, 253, 0.8)"
                      stroke="#E0F2FE"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 5 -3 C 19 -20 29 -10 23 3 C 18 13 8 8 4 3 Z"
                      fill="rgba(186, 230, 253, 0.8)"
                      stroke="#E0F2FE"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 0 -6 L 8 11 L -8 11 Z"
                      fill="#FB7185"
                      stroke="#7F1D1D"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <circle cx="0" cy="-9" r="6.2" fill="#FFE4C4" stroke="#7C2D12" strokeWidth="1.4" />
                    <path
                      d="M -6.4 -12.4 C -4 -19 4 -19 6.4 -12.4 C 3 -15.4 -3 -15.4 -6.4 -12.4 Z"
                      fill="#FDE047"
                      stroke="#B45309"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <circle cx="-2.2" cy="-8.8" r="0.9" fill="#3B1D12" />
                    <circle cx="2.2" cy="-8.8" r="0.9" fill="#3B1D12" />
                    <circle cx="0" cy="2" r="3.2" fill="#FEF08A" />
                    <g transform="translate(0, 31)">
                      <rect x="-23" y="-8" width="46" height="16" rx="8" fill="#3B0764" stroke="#FDE047" strokeWidth="1.8" />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FEF08A"
                        fontSize="8.4"
                        fontWeight="900"
                        style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.08em' }}
                      >
                        FADA
                      </text>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          );
        })()}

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

        {/* Tele-guided interactive tutorial spotlight, tap beacon & curved drag arc */}
        {tutorialGuide && tutorialGuide.mode !== 'none' && !rotationAnim && (() => {
          const pivotPx = keyToPixel(tutorialGuide.pivotKey, HEX_SIZE);
          const pad = 40;
          const maskX = bounds.minX - pad;
          const maskY = bounds.minY - pad;
          const maskW = bounds.width + pad * 2;
          const maskH = bounds.height + pad * 2;

          if (tutorialGuide.mode === 'tap_pivot') {
            return (
              <g pointerEvents="none">
                <defs>
                  <mask id="tut-spotlight-tap">
                    <rect x={maskX} y={maskY} width={maskW} height={maskH} fill="white" />
                    <circle cx={pivotPx.x} cy={pivotPx.y} r={HEX_SIZE * 1.18} fill="black" />
                  </mask>
                </defs>

                {/* Dim non-target cells so player's focus goes straight to the pivot */}
                <rect
                  x={maskX}
                  y={maskY}
                  width={maskW}
                  height={maskH}
                  fill="rgba(4, 10, 16, 0.54)"
                  mask="url(#tut-spotlight-tap)"
                />

                {/* Pulsing golden rings & crisp hex highlight */}
                <circle
                  cx={pivotPx.x}
                  cy={pivotPx.y}
                  r={HEX_SIZE * 1.12}
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="4"
                  className="animate-tut-beacon"
                />
                <polygon
                  transform={`translate(${pivotPx.x.toFixed(2)}, ${pivotPx.y.toFixed(2)})`}
                  points={hexPolygonPoints(0, 0, HEX_SIZE - 1)}
                  fill="rgba(253, 224, 71, 0.14)"
                  stroke="#FEF08A"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />

                {/* Animated pulsing tap dot + "CLICA AQUI" badge */}
                <g transform={`translate(${pivotPx.x.toFixed(1)}, ${(pivotPx.y + HEX_SIZE * 1.48).toFixed(1)})`}>
                  <g className="animate-tut-bob">
                    <polygon points="0,-16 -9,-4 9,-4" fill="#FDE047" stroke="#0B161E" strokeWidth="2.5" strokeLinejoin="round" />
                    <rect
                      x="-62"
                      y="-5"
                      width="124"
                      height="30"
                      rx="15"
                      fill="#0D1D27"
                      stroke="#FDE047"
                      strokeWidth="2.8"
                    />
                    <text
                      x="0"
                      y="10"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FEF08A"
                      fontSize="13.5"
                      fontWeight="900"
                      style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}
                    >
                      CLICA AQUI
                    </text>
                  </g>
                </g>
              </g>
            );
          }

          if (tutorialGuide.mode === 'drag_ring' && tutorialGuide.fromKey && tutorialGuide.toKey) {
            const fromPx = keyToPixel(tutorialGuide.fromKey, HEX_SIZE);
            const toPx = keyToPixel(tutorialGuide.toKey, HEX_SIZE);
            const ringR = Math.hypot(fromPx.x - pivotPx.x, fromPx.y - pivotPx.y);
            const a1 = Math.atan2(fromPx.y - pivotPx.y, fromPx.x - pivotPx.x);
            const a2 = Math.atan2(toPx.y - pivotPx.y, toPx.x - pivotPx.x);
            let sweepRad = a2 - a1;
            while (sweepRad <= 0) sweepRad += Math.PI * 2;
            const stepsRem = tutorialGuide.stepsRemaining ?? 1;

            // End arrow slightly ahead of target hex center so arrowhead lands cleanly inside toKey
            const arcStartAngle = a1;
            const arcEndAngle = a1 + sweepRad;
            const sx = pivotPx.x + ringR * Math.cos(arcStartAngle);
            const sy = pivotPx.y + ringR * Math.sin(arcStartAngle);
            const ex = pivotPx.x + ringR * Math.cos(arcEndAngle);
            const ey = pivotPx.y + ringR * Math.sin(arcEndAngle);
            const largeArc = sweepRad > Math.PI ? 1 : 0;
            const arcPath = `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${ringR.toFixed(1)} ${ringR.toFixed(1)} 0 ${largeArc} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;

            // Tangent angle at arcEndAngle for clockwise arrowhead
            const tangentAngle = arcEndAngle + Math.PI / 2;
            const arrowSize = 15;
            const tipX = ex + Math.cos(tangentAngle) * 5;
            const tipY = ey + Math.sin(tangentAngle) * 5;
            const leftX = tipX - Math.cos(tangentAngle - 0.52) * arrowSize;
            const leftY = tipY - Math.sin(tangentAngle - 0.52) * arrowSize;
            const rightX = tipX - Math.cos(tangentAngle + 0.52) * arrowSize;
            const rightY = tipY - Math.sin(tangentAngle + 0.52) * arrowSize;

            // Label sits cleanly outside the midpoint of the arc
            const midAngle = arcStartAngle + sweepRad * 0.5;
            const labelR = ringR + 54;
            const labelX = pivotPx.x + labelR * Math.cos(midAngle);
            const labelY = pivotPx.y + labelR * Math.sin(midAngle) - 8;
            const labelText =
              stepsRem >= 2 ? 'ARRASTA 2× (-2)' : 'ARRASTA 1× (-1)';

            const ringKeys = getNeighborKeys(tutorialGuide.pivotKey);
            const cutoutKeys = new Set<string>([
              tutorialGuide.pivotKey,
              ...ringKeys,
              ...(tutorialGuide.highlightKeys ?? []),
            ]);

            return (
              <g pointerEvents="none">
                <defs>
                  <mask id="tut-spotlight-drag">
                    <rect x={maskX} y={maskY} width={maskW} height={maskH} fill="white" />
                    {Array.from(cutoutKeys).map((ck) => {
                      const p = keyToPixel(ck, HEX_SIZE);
                      return (
                        <circle
                          key={`cut-${ck}`}
                          cx={p.x}
                          cy={p.y}
                          r={HEX_SIZE * 1.06}
                          fill="black"
                        />
                      );
                    })}
                  </mask>
                </defs>

                {/* Dim irrelevant outer cells */}
                <rect
                  x={maskX}
                  y={maskY}
                  width={maskW}
                  height={maskH}
                  fill="rgba(4, 10, 16, 0.46)"
                  mask="url(#tut-spotlight-drag)"
                />

                {/* Soft pulsing highlight on target puzzle pieces */}
                {(tutorialGuide.highlightKeys ?? []).map((hk) => {
                  const p = keyToPixel(hk, HEX_SIZE);
                  return (
                    <polygon
                      key={`hl-${hk}`}
                      transform={`translate(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`}
                      points={hexPolygonPoints(0, 0, HEX_SIZE - 3)}
                      fill="rgba(253, 224, 71, 0.08)"
                      stroke="#FDE047"
                      strokeWidth="3"
                      strokeDasharray="8 5"
                      strokeLinejoin="round"
                      opacity="0.88"
                    />
                  );
                })}

                {/* Start tile beacon */}
                <circle
                  cx={sx}
                  cy={sy}
                  r="17"
                  fill="rgba(253, 224, 71, 0.25)"
                  stroke="#FEF08A"
                  strokeWidth="3"
                  className="animate-tut-beacon"
                />

                {/* Curved CW drag arrow along the ring */}
                <path
                  d={arcPath}
                  fill="none"
                  stroke="#081117"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <path
                  d={arcPath}
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray="12 8"
                  className="animate-tut-dash"
                />
                <polygon
                  points={`${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`}
                  fill="#FEF08A"
                  stroke="#081117"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />

                {/* Smooth gliding golden orb demonstrating exact drag motion */}
                <circle r="11" fill="#FEF08A" stroke="#081117" strokeWidth="3">
                  <animateMotion dur={stepsRem >= 2 ? '1.85s' : '1.4s'} repeatCount="indefinite" path={arcPath} />
                </circle>
                <circle r="5" fill="#FFFFFF">
                  <animateMotion dur={stepsRem >= 2 ? '1.85s' : '1.4s'} repeatCount="indefinite" path={arcPath} />
                </circle>

                {/* Floating action tag near the arc */}
                <g transform={`translate(${labelX.toFixed(1)}, ${labelY.toFixed(1)})`}>
                  <rect
                    x="-70"
                    y="-15"
                    width="140"
                    height="30"
                    rx="15"
                    fill="#0D1D27"
                    stroke="#FDE047"
                    strokeWidth="2.6"
                  />
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FEF08A"
                    fontSize="12.5"
                    fontWeight="900"
                    style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.03em' }}
                  >
                    {labelText}
                  </text>
                </g>
              </g>
            );
          }

          if (tutorialGuide.mode === 'spotlight_cluster' && tutorialGuide.highlightKeys?.length) {
            return (
              <g pointerEvents="none">
                <defs>
                  <mask id="tut-spotlight-cluster">
                    <rect x={maskX} y={maskY} width={maskW} height={maskH} fill="white" />
                    {tutorialGuide.highlightKeys.map((ck) => {
                      const p = keyToPixel(ck, HEX_SIZE);
                      return (
                        <circle
                          key={`clcut-${ck}`}
                          cx={p.x}
                          cy={p.y}
                          r={HEX_SIZE * 1.15}
                          fill="black"
                        />
                      );
                    })}
                  </mask>
                </defs>
                <rect
                  x={maskX}
                  y={maskY}
                  width={maskW}
                  height={maskH}
                  fill="rgba(4, 10, 16, 0.42)"
                  mask="url(#tut-spotlight-cluster)"
                />
              </g>
            );
          }

          return null;
        })()}
      </svg>
    </div>
  );
}
