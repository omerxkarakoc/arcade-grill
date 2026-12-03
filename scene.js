import * as THREE from 'three';
export const scene = new THREE.Scene();
scene.background = new THREE.Color('#202838');

export const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
export const camOffset = new THREE.Vector3(12, 13, 12);

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('canvas-wrap').appendChild(renderer.domElement);

function resize() {
  const a = innerWidth / innerHeight;
  const h = Math.max(13, 16 / a); // dikey (portre) ekranda de yeterince geniş görünsün
  camera.left = -h * a / 2; camera.right = h * a / 2; camera.top = h / 2; camera.bottom = -h / 2;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();

scene.add(new THREE.HemisphereLight(0xffffff, 0x475569, 0.9));
const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
sun.position.set(10, 18, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { near: 2, far: 45, left: -14, right: 14, top: 14, bottom: -14 });
scene.add(sun);

const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, 18), new THREE.MeshStandardMaterial({ color: '#e2d5c1', roughness: 0.85 }));
floor.position.y = -0.3; floor.receiveShadow = true;
scene.add(floor);
const grid = new THREE.GridHelper(18, 18, 0xcab89d, 0xd6c6ae);
grid.position.y = 0.01;
scene.add(grid);
const kitchen = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.05, 6.5), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 }));
kitchen.position.set(5.5, 0.025, 4.5); kitchen.receiveShadow = true;
scene.add(kitchen);

const look = new THREE.Vector3(2, 0, 2);
export function followCamera(target, dt) {
  look.lerp(target, 1 - Math.exp(-6 * dt));
  camera.position.copy(look).add(camOffset);
  camera.lookAt(look);
}
