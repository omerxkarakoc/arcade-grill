import * as THREE from 'three';
import { scene, camera, renderer, followCamera } from './scene.js';
import * as player from './player.js';
import { grill, tables } from './world.js';
import { initInput, getMove } from './input.js';
import { initUI, updateHUD } from './ui.js';
import { updateInteractions } from './interactions.js';

initInput(renderer.domElement);
initUI({ onAppearance: player.applyAppearance });
player.applyAppearance();

const clock = new THREE.Clock();
const S = Math.SQRT1_2;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const m = getMove();
  // Izometrik kameraya göre: ekran sağı = (1,0,-1), ekran aşağısı = (1,0,1)
  player.update(dt, (m.x + m.y) * S, (-m.x + m.y) * S);
  grill.update(dt);
  tables.forEach(tb => tb.update(dt, t));
  updateInteractions(dt);
  followCamera(player.group.position, dt);
  updateHUD();
  renderer.render(scene, camera);
}
loop();
