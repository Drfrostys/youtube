import { shadeHex } from './math';

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface ProjectedPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * Rotates a 3D vertex around Y then X and projects with perspective onto 2D canvas.
 */
export function rotateAndProject(
  v: Vec3,
  rotX: number,
  rotY: number,
  rotZ: number,
  fov: number,
  distance: number,
  cx: number,
  cy: number,
): ProjectedPoint {
  // Z rotation
  const cosZ = Math.cos(rotZ);
  const sinZ = Math.sin(rotZ);
  const xz = v.x * cosZ - v.y * sinZ;
  const yz = v.x * sinZ + v.y * cosZ;

  // Y rotation
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = xz * cosY + v.z * sinY;
  const z1 = -xz * sinY + v.z * cosY;

  // X rotation
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = yz * cosX - z1 * sinX;
  const z2 = yz * sinX + z1 * cosX;

  const denom = Math.max(0.2, distance + z2);
  const scale = fov / denom;
  return {
    x: cx + x1 * scale,
    y: cy + y2 * scale,
    z: z2,
  };
}

interface FaceDef {
  readonly indices: readonly [number, number, number, number];
  readonly shade: number;
}

const BOX_FACES: readonly FaceDef[] = [
  { indices: [0, 1, 2, 3], shade: 0.78 }, // back
  { indices: [4, 5, 6, 7], shade: 1.05 }, // front
  { indices: [0, 4, 7, 3], shade: 0.68 }, // left
  { indices: [1, 5, 6, 2], shade: 0.88 }, // right
  { indices: [3, 2, 6, 7], shade: 0.56 }, // bottom
  { indices: [0, 1, 5, 4], shade: 1.18 }, // top
];

export interface Box3DSpec {
  readonly cx: number;
  readonly cy: number;
  readonly cz: number;
  readonly w: number;
  readonly h: number;
  readonly d: number;
  readonly color: string;
  readonly strokeColor?: string;
}

/**
 * Draws a lit 3D cuboid with painter's-algorithm face sorting in pure Canvas 2D.
 */
export function drawProjectedBox(
  ctx: CanvasRenderingContext2D,
  box: Box3DSpec,
  rotX: number,
  rotY: number,
  rotZ: number,
  fov: number,
  cameraDist: number,
  screenCx: number,
  screenCy: number,
): void {
  const hw = box.w / 2;
  const hh = box.h / 2;
  const hd = box.d / 2;

  const verts: Vec3[] = [
    { x: box.cx - hw, y: box.cy - hh, z: box.cz - hd },
    { x: box.cx + hw, y: box.cy - hh, z: box.cz - hd },
    { x: box.cx + hw, y: box.cy + hh, z: box.cz - hd },
    { x: box.cx - hw, y: box.cy + hh, z: box.cz - hd },
    { x: box.cx - hw, y: box.cy - hh, z: box.cz + hd },
    { x: box.cx + hw, y: box.cy - hh, z: box.cz + hd },
    { x: box.cx + hw, y: box.cy + hh, z: box.cz + hd },
    { x: box.cx - hw, y: box.cy + hh, z: box.cz + hd },
  ];

  const projected = verts.map((v) =>
    rotateAndProject(v, rotX, rotY, rotZ, fov, cameraDist, screenCx, screenCy),
  );

  const sortedFaces = BOX_FACES.map((face) => {
    const pts = face.indices.map((i) => projected[i]!);
    const avgZ = (pts[0]!.z + pts[1]!.z + pts[2]!.z + pts[3]!.z) / 4;
    return { pts, avgZ, shade: face.shade };
  }).sort((a, b) => b.avgZ - a.avgZ);

  // Draw the 3 front-most visible faces (lowest z in camera-facing space)
  for (const face of sortedFaces) {
    ctx.beginPath();
    ctx.moveTo(face.pts[0]!.x, face.pts[0]!.y);
    ctx.lineTo(face.pts[1]!.x, face.pts[1]!.y);
    ctx.lineTo(face.pts[2]!.x, face.pts[2]!.y);
    ctx.lineTo(face.pts[3]!.x, face.pts[3]!.y);
    ctx.closePath();
    ctx.fillStyle = shadeHex(box.color, face.shade);
    ctx.fill();
    if (box.strokeColor) {
      ctx.strokeStyle = box.strokeColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}
