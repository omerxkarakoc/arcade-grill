import * as THREE from 'three';
import { scene } from './scene.js';
import { state } from './state.js';
import { mat, createBurgerMesh, createCashStackMesh } from './models.js';

const ring = (inner, outer, color, x, z) => {
  const r = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 24), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  r.rotation.x = -Math.PI / 2; r.position.set(x, .02, z); scene.add(r); return r;
};

// ---------- IZGARA ----------
const gp = new THREE.Vector3(6.5, 0, 4.5);
const grillGroup = new THREE.Group(); grillGroup.position.copy(gp); scene.add(grillGroup);
const gb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 1.3), mat('#64748b', .4, { metalness: .4 }));
gb.position.y = .525; gb.castShadow = true;
const grate = new THREE.Mesh(new THREE.BoxGeometry(1.8, .08, 1), mat('#1e293b', .7));
grate.position.y = 1.06;
grillGroup.add(gb, grate);

const ready = [];
function layoutReady() {
  ready.forEach((b, i) => b.position.set(gp.x - .45 + (i % 2) * .9, 1.1 + Math.floor(i / 2) * .24, gp.z - .25 + (i % 2) * .2));
}
let timer = 0;
function spawnReady() {
  if (ready.length >= 8) return;
  const b = createBurgerMesh(); scene.add(b); ready.push(b); layoutReady();
}
for (let i = 0; i < 3; i++) spawnReady();

export const grill = {
  zone: new THREE.Vector3(gp.x - 1.5, 0, gp.z), // DÜZELTİLDİ: halka artık ızgaranın yanında
  get count() { return ready.length; },
  update(dt) { timer += dt; if (timer >= state.grillInterval) { timer = 0; spawnReady(); } },
  take() { const b = ready.pop(); if (!b) return false; scene.remove(b); layoutReady(); return true; }
};
ring(1.15, 1.4, '#38bdf8', grill.zone.x, grill.zone.z);

// ---------- KASA ----------
export const register = { zone: new THREE.Vector3(-1.5, 0, 6.5) };
const reg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, .9), mat('#15803d', .5));
reg.position.set(register.zone.x, .5, register.zone.z + 1.1); reg.castShadow = true; scene.add(reg);
ring(.9, 1.2, '#4ade80', register.zone.x, register.zone.z);

// ---------- MASALAR ----------
const COLORS = { waiting_food: '#38bdf8', eating: '#4ade80', dirty: '#ef4444', empty: '#fbbf24' };
const CUSTOMER_COLORS = ['#a855f7', '#ec4899', '#14b8a6', '#f59e0b', '#3b82f6', '#84cc16'];
const SKINS = ['#f4c7a1', '#e0ac69', '#c68642', '#8d5524'];
const topMat = mat('#f8fafc', .4), legMat = mat('#334155', .7);
const pick = a => a[Math.floor(Math.random() * a.length)];

export const tables = [{ x: -4.5, z: -3.5 }, { x: .5, z: -3.5 }, { x: -4.5, z: 2.5 }, { x: .5, z: 2.5 }].map((pt, id) => {
  const g = new THREE.Group(); g.position.set(pt.x, 0, pt.z);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, .14, 1.7), topMat); top.position.y = .95; top.castShadow = top.receiveShadow = true;
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(.16, .28, .9, 10), legMat); ped.position.y = .45; ped.castShadow = true;
  const zone = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.5, 24), new THREE.MeshBasicMaterial({ color: COLORS.empty, side: THREE.DoubleSide }));
  zone.rotation.x = -Math.PI / 2; zone.position.y = .02;
  const order = createBurgerMesh(); order.visible = false;
  const trash = new THREE.Mesh(new THREE.CylinderGeometry(.24, .18, .36, 10), mat('#78716c', .8));
  trash.position.set(.45, 1.18, .35); trash.visible = false;

  // DÜZELTİLDİ: her müşterinin kendi materyali var (oyuncunun tenini paylaşmıyor)
  const cMat = mat('#a855f7'), cSkin = mat('#f4c7a1');
  const cust = new THREE.Group(); cust.position.set(0, 0, -1.05); cust.visible = false;
  const cb = new THREE.Mesh(new THREE.BoxGeometry(.62, .75, .38), cMat); cb.position.y = .78; cb.castShadow = true;
  const ch = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .5), cSkin); ch.position.y = 1.44; ch.castShadow = true;
  cust.add(cb, ch);
  const cashGroup = new THREE.Group(); cashGroup.position.set(-.4, 1.02, .3);
  g.add(top, ped, zone, order, trash, cust, cashGroup); scene.add(g);

  const t = {
    id, pos: new THREE.Vector3(pt.x, 0, pt.z), status: 'empty', timer: 1 + id, cashCount: 0, clean: 0,
    setStatus(s) { t.status = s; zone.material.color.set(COLORS[s]); },
    seat() {
      cMat.color.set(pick(CUSTOMER_COLORS)); cSkin.color.set(pick(SKINS));
      t.setStatus('waiting_food'); cust.visible = order.visible = true; trash.visible = false;
      order.position.set(0, 2.4, -1.05); // sipariş balonu yerine müşterinin üstünde süzülen burger
    },
    serve() { t.setStatus('eating'); t.timer = 3; order.position.set(0, 1.02, 0); },
    finish() {
      t.setStatus('dirty'); cust.visible = order.visible = false; trash.visible = true;
      t.cashCount = Math.min(t.cashCount + 1, 5); syncCash();
    },
    cleanUp() { t.setStatus('empty'); trash.visible = false; t.timer = 2.5; t.clean = 0; },
    takeCash() { if (t.cashCount <= 0) return false; t.cashCount--; syncCash(); return true; },
    update(dt, time) {
      if (t.status === 'waiting_food') { order.position.y = 2.4 + Math.sin(time * 3 + id) * .08; order.rotation.y += dt * 1.5; }
      else if (t.status === 'eating') { t.timer -= dt; if (t.timer <= 0) t.finish(); }
      else if (t.status === 'empty') { t.timer -= dt; if (t.timer <= 0) t.seat(); }
    }
  };
  function syncCash() {
    cashGroup.clear();
    for (let i = 0; i < t.cashCount; i++) { const m = createCashStackMesh(); m.position.y = i * .18; cashGroup.add(m); }
  }
  return t;
});
tables[0].seat(); tables[1].seat();
