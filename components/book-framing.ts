import * as THREE from "three";

const point = new THREE.Vector3();
const right = new THREE.Vector3();
const up = new THREE.Vector3();
const correction = new THREE.Vector3();
const pivot = new THREE.Vector3();
const corners: THREE.Vector3[] = [];
const margin = .96;

/** Fit the rendered solids, including the hinged board, rather than a spine-sized hit box.
 * Corrections stay in the camera plane, preserving the extraction depth/clearance.
 */
export function containBook(node: THREE.Group, camera: THREE.PerspectiveCamera, preserveSlot = false) {
  const body = node.getObjectByName("hardcover-body");
  if (!body) return;
  camera.updateMatrixWorld();
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  node.updateWorldMatrix(true, true);
  pivot.setFromMatrixPosition(node.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
  const keepSlot = preserveSlot
    && Math.abs(pivot.x) < -pivot.z * tan * margin * camera.aspect
    && Math.abs(pivot.y) < -pivot.z * tan * margin;
  let count = 0;
  body.traverse(object => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const box = mesh.geometry.boundingBox!;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const corner = corners[count] ?? (corners[count] = new THREE.Vector3());
      corner.set(x, y, z).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      count++;
    }
  });
  let minX = -Infinity, maxX = Infinity, minY = -Infinity, maxY = Infinity;
  const intervals = (scale: number) => {
    minX = minY = -Infinity;
    maxX = maxY = Infinity;
    for (let index = 0; index < count; index++) {
      const corner = corners[index];
      const x = pivot.x + (corner.x - pivot.x) * scale;
      const y = pivot.y + (corner.y - pivot.y) * scale;
      const z = pivot.z + (corner.z - pivot.z) * scale;
      const halfY = -z * tan * margin;
      const halfX = halfY * camera.aspect;
      minX = Math.max(minX, -halfX - x);
      maxX = Math.min(maxX, halfX - x);
      minY = Math.max(minY, -halfY - y);
      maxY = Math.min(maxY, halfY - y);
    }
    return keepSlot
      ? minX <= 0 && maxX >= 0 && minY <= 0 && maxY >= 0
      : minX <= maxX && minY <= maxY;
  };
  if (!intervals(1)) {
    // Find the largest uniform scale that fits; avoid discrete size steps.
    let low = 0, high = 1;
    for (let iteration = 0; iteration < 14; iteration++) {
      const middle = (low + high) / 2;
      if (intervals(middle)) low = middle;
      else high = middle;
    }
    node.scale.multiplyScalar(low);
    intervals(low);
  }
  point.set(
    THREE.MathUtils.clamp(0, minX, maxX),
    THREE.MathUtils.clamp(0, minY, maxY), 0,
  );
  right.setFromMatrixColumn(camera.matrixWorld, 0);
  up.setFromMatrixColumn(camera.matrixWorld, 1);
  correction.copy(right).multiplyScalar(point.x).addScaledVector(up, point.y);
  node.position.add(correction);
  node.updateWorldMatrix(true, true);
}
