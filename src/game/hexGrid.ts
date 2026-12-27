import { AxialCoord, BOARD_RADIUS, BoardShape, HEX_SIZE, LevelDefinition } from './types';

const SQRT3 = Math.sqrt(3);

/**
 * Pointy-top hex neighbor directions in exact clockwise screen order
 * (x right, y down):
 * 0: E  (+1,  0) ->   0 deg
 * 1: SE ( 0, +1) ->  60 deg
 * 2: SW (-1, +1) -> 120 deg
 * 3: W  (-1,  0) -> 180 deg
 * 4: NW ( 0, -1) -> 240 deg
 * 5: NE (+1, -1) -> 300 deg
 */
export const HEX_DIRECTIONS: readonly AxialCoord[] = [
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
  { q: 0, r: -1 },
  { q: 1, r: -1 },
] as const;

export function coordKey(q: number, r: number): string {
  return `${q},${r}`;
}

export function parseCoordKey(key: string): AxialCoord {
  const [qStr, rStr] = key.split(',');
  return { q: Number(qStr), r: Number(rStr) };
}

export function hexDistance(a: AxialCoord, b: AxialCoord): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  const ds = -(a.q + a.r) - -(b.q + b.r);
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds));
}

export function isInsideBoard(q: number, r: number, radius = BOARD_RADIUS): boolean {
  const s = -q - r;
  return Math.abs(q) <= radius && Math.abs(r) <= radius && Math.abs(s) <= radius;
}

/** Generate all axial coordinates for a regular hexagon board (61 cells at radius 4). */
export function generateBoardCoords(radius = BOARD_RADIUS): AxialCoord[] {
  const coords: AxialCoord[] = [];
  for (let r = -radius; r <= radius; r++) {
    const qMin = Math.max(-radius, -r - radius);
    const qMax = Math.min(radius, -r + radius);
    for (let q = qMin; q <= qMax; q++) {
      coords.push({ q, r });
    }
  }
  return coords;
}

export const BOARD_COORDS: readonly AxialCoord[] = generateBoardCoords(BOARD_RADIUS);
export const BOARD_KEYS: readonly string[] = BOARD_COORDS.map((c) => coordKey(c.q, c.r));
export const BOARD_KEY_SET: ReadonlySet<string> = new Set(BOARD_KEYS);

export interface BoardShapeMeta {
  id: Exclude<BoardShape, 'custom'>;
  label: string;
  description: string;
}

export const BOARD_SHAPE_PRESETS: readonly BoardShapeMeta[] = [
  { id: 'hexagon', label: 'Hexagon', description: 'Classic 61-cell hex' },
  { id: 'diamond', label: 'Diamond', description: 'Tall vertical lozenge' },
  { id: 'ring', label: 'Citadel Ring', description: 'Hollow center sanctum' },
  { id: 'hourglass', label: 'Hourglass', description: 'Pinched valley waist' },
  { id: 'temple', label: 'Temple', description: 'Twin-winged hall' },
];

/** Returns axial coordinates for any board shape preset (or custom cell list). */
export function getBoardCoordsForShape(
  shape: BoardShape = 'hexagon',
  customCells?: AxialCoord[]
): AxialCoord[] {
  if (shape === 'custom' && customCells && customCells.length > 0) {
    return customCells.filter((c) => BOARD_KEY_SET.has(coordKey(c.q, c.r)));
  }

  switch (shape) {
    case 'diamond':
      // Tall portrait-friendly diamond silhouette inside radius-4 hex canvas
      return BOARD_COORDS.filter((c) => {
        const px = SQRT3 * (c.q + c.r / 2);
        const py = 1.5 * c.r;
        return Math.abs(px) / 5.4 + Math.abs(py) / 7.2 <= 1.06;
      });
    case 'ring':
      // Donut ring removing the center 7-cell core (radius 1 hole) — outer 54 cells form a dramatic ring
      return BOARD_COORDS.filter((c) => hexDistance(c, { q: 0, r: 0 }) >= 2);
    case 'hourglass':
      // Wide top & bottom terraces pinched gently at the center waist
      return BOARD_COORDS.filter((c) => {
        const px = Math.abs(SQRT3 * (c.q + c.r / 2));
        const rAbs = Math.abs(c.r);
        if (rAbs === 0) return px <= 3.6;
        if (rAbs === 1) return px <= 4.4;
        return true;
      });
    case 'temple':
      // Stepped sanctuary wings with carved corner alcoves
      return BOARD_COORDS.filter((c) => {
        const k = coordKey(c.q, c.r);
        const corners = new Set([
          '4,-4', '4,-3', '3,-4',
          '-4,4', '-4,3', '-3,4',
          '-4,0', '4,0',
        ]);
        return !corners.has(k);
      });
    case 'hexagon':
    default:
      return [...BOARD_COORDS];
  }
}

export function getLevelBoardCoords(level: Pick<LevelDefinition, 'boardShape' | 'boardCells'>): AxialCoord[] {
  return getBoardCoordsForShape(level.boardShape ?? 'hexagon', level.boardCells);
}

export function getLevelBoardKeySet(level: Pick<LevelDefinition, 'boardShape' | 'boardCells'>): Set<string> {
  return new Set(getLevelBoardCoords(level).map((c) => coordKey(c.q, c.r)));
}

/**
 * Returns the 6 neighboring coordinates in strict clockwise screen order.
 */
export function getNeighborCoords(q: number, r: number): AxialCoord[] {
  return HEX_DIRECTIONS.map((d) => ({ q: q + d.q, r: r + d.r }));
}

export function getNeighborKeys(key: string): string[] {
  const { q, r } = parseCoordKey(key);
  return getNeighborCoords(q, r).map((c) => coordKey(c.q, c.r));
}

export function getValidNeighborKeys(
  key: string,
  boardKeySet: ReadonlySet<string> = BOARD_KEY_SET
): string[] {
  return getNeighborKeys(key).filter((k) => boardKeySet.has(k));
}

/** A cell is a valid rotation center iff it and all 6 of its neighbors exist on the active board. */
export function isValidRotationCenter(
  key: string,
  boardKeySet: ReadonlySet<string> = BOARD_KEY_SET
): boolean {
  if (!boardKeySet.has(key)) return false;
  const { q, r } = parseCoordKey(key);
  return HEX_DIRECTIONS.every((d) => boardKeySet.has(coordKey(q + d.q, r + d.r)));
}

/** Pointy-top axial coordinate to pixel position relative to board origin (0, 0). */
export function axialToPixel(q: number, r: number, size = HEX_SIZE): { x: number; y: number } {
  return {
    x: size * SQRT3 * (q + r / 2),
    y: size * 1.5 * r,
  };
}

export function keyToPixel(key: string, size = HEX_SIZE): { x: number; y: number } {
  const { q, r } = parseCoordKey(key);
  return axialToPixel(q, r, size);
}

/** Returns exact SVG bounding box around active board cells with cartoon rim padding. */
export function computeBoardBounds(
  coords: readonly AxialCoord[],
  size = HEX_SIZE,
  padding = 48
): { minX: number; minY: number; width: number; height: number } {
  if (coords.length === 0) {
    return { minX: -432, minY: -432, width: 864, height: 864 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const c of coords) {
    const p = axialToPixel(c.q, c.r, size);
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const rx = size * 0.96 + padding;
  const ry = size * 1.06 + padding;
  return {
    minX: minX - rx,
    minY: minY - ry,
    width: maxX - minX + rx * 2,
    height: maxY - minY + ry * 2,
  };
}

/**
 * Returns the 6 vertices of a pointy-top hex centered at (cx, cy).
 * Vertex order aligns edge v[i] -> v[(i+1)%6] directly with HEX_DIRECTIONS[i].
 */
export function getHexVertices(
  cx: number,
  cy: number,
  radius = HEX_SIZE
): Array<{ x: number; y: number }> {
  const vertices: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 6; i++) {
    const angleDeg = 60 * i - 30;
    const angleRad = (Math.PI / 180) * angleDeg;
    vertices.push({
      x: cx + radius * Math.cos(angleRad),
      y: cy + radius * Math.sin(angleRad),
    });
  }
  return vertices;
}

export function hexPolygonPoints(cx: number, cy: number, radius = HEX_SIZE): string {
  return getHexVertices(cx, cy, radius)
    .map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`)
    .join(' ');
}

/**
 * Computes exact closed SVG path strings tracing the external contour
 * (and any interior holes) of an arbitrary set of connected hex cells.
 * Slightly insets each cell's exposed edges so adjacent clusters of different
 * resource colors stay visually crisp and separated.
 */
export function buildClusterContourPaths(
  cellKeys: string[],
  hexSize = HEX_SIZE,
  inset = 4.5
): string[] {
  const memberSet = new Set(cellKeys);
  const edgeRadius = hexSize - inset;

  interface Point {
    x: number;
    y: number;
    key: string;
  }

  interface DirectedEdge {
    from: Point;
    to: Point;
    used: boolean;
  }

  // Use quantized spatial coordinates for stitching shared cell boundary vertices cleanly.
  // Because inset slightly separates adjacent cells, we compute boundary segments on the
  // TRUE hex perimeter first, then offset each contour vertex inward along its corner bisector!
  const trueRadius = hexSize;
  const pointKey = (x: number, y: number) => `${Math.round(x * 10)},${Math.round(y * 10)}`;

  const edges: DirectedEdge[] = [];
  const edgesByStart = new Map<string, DirectedEdge[]>();

  for (const key of cellKeys) {
    const { q, r } = parseCoordKey(key);
    const { x: cx, y: cy } = axialToPixel(q, r, hexSize);
    const verts = getHexVertices(cx, cy, trueRadius);

    for (let dir = 0; dir < 6; dir++) {
      const nCoord = { q: q + HEX_DIRECTIONS[dir].q, r: r + HEX_DIRECTIONS[dir].r };
      const nKey = coordKey(nCoord.q, nCoord.r);
      if (!memberSet.has(nKey)) {
        const a = verts[dir];
        const b = verts[(dir + 1) % 6];
        const from: Point = { x: a.x, y: a.y, key: pointKey(a.x, a.y) };
        const to: Point = { x: b.x, y: b.y, key: pointKey(b.x, b.y) };
        const edge: DirectedEdge = { from, to, used: false };
        edges.push(edge);
        const list = edgesByStart.get(from.key);
        if (list) list.push(edge);
        else edgesByStart.set(from.key, [edge]);
      }
    }
  }

  // Stitch directed boundary edges into closed loops (handles concave shapes and holes).
  const loops: Array<Array<{ x: number; y: number }>> = [];
  for (const startEdge of edges) {
    if (startEdge.used) continue;
    const loop: Array<{ x: number; y: number }> = [];
    let current: DirectedEdge | undefined = startEdge;

    while (current && !current.used) {
      current.used = true;
      loop.push({ x: current.from.x, y: current.from.y });
      const candidates: DirectedEdge[] = edgesByStart.get(current.to.key) ?? [];
      current = candidates.find((e) => !e.used);
    }

    if (loop.length >= 3) {
      loops.push(loop);
    }
  }

  // Inset each vertex slightly inward relative to its neighboring edges so adjacent
  // clusters never overlap each other's glowing outline ribbons.
  const insetAmount = trueRadius - edgeRadius;
  const paths: string[] = [];

  for (const loop of loops) {
    const n = loop.length;
    const insetLoop: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < n; i++) {
      const prev = loop[(i - 1 + n) % n];
      const curr = loop[i];
      const next = loop[(i + 1) % n];

      // Inward normals for clockwise screen-space edges (dx, dy) -> (-dy, dx)
      const dx1 = curr.x - prev.x;
      const dy1 = curr.y - prev.y;
      const len1 = Math.hypot(dx1, dy1) || 1;
      const nx1 = -dy1 / len1;
      const ny1 = dx1 / len1;

      const dx2 = next.x - curr.x;
      const dy2 = next.y - curr.y;
      const len2 = Math.hypot(dx2, dy2) || 1;
      const nx2 = -dy2 / len2;
      const ny2 = dx2 / len2;

      let bx = nx1 + nx2;
      let by = ny1 + ny2;
      const bLen = Math.hypot(bx, by);
      if (bLen < 0.001) {
        bx = nx1;
        by = ny1;
      } else {
        bx /= bLen;
        by /= bLen;
      }

      // Scale bisector so perpendicular distance to both edges equals insetAmount
      const dot = Math.max(0.4, bx * nx1 + by * ny1);
      const scale = Math.min(insetAmount / dot, insetAmount * 1.45);
      insetLoop.push({
        x: curr.x + bx * scale,
        y: curr.y + by * scale,
      });
    }

    // Build smooth rounded-corner SVG path using quadratic curves near vertices
    const cornerPull = 0.22;
    let d = '';
    for (let i = 0; i < insetLoop.length; i++) {
      const prev = insetLoop[(i - 1 + n) % n];
      const curr = insetLoop[i];
      const next = insetLoop[(i + 1) % n];

      const pStart = {
        x: curr.x + (prev.x - curr.x) * cornerPull,
        y: curr.y + (prev.y - curr.y) * cornerPull,
      };
      const pEnd = {
        x: curr.x + (next.x - curr.x) * cornerPull,
        y: curr.y + (next.y - curr.y) * cornerPull,
      };

      if (i === 0) {
        d += `M ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} `;
      } else {
        d += `L ${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)} `;
      }
      d += `Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${pEnd.x.toFixed(1)} ${pEnd.y.toFixed(1)} `;
    }
    d += 'Z';
    paths.push(d);
  }

  return paths;
}
