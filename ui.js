import * as THREE from 'three';
import { camera } from './scene.js';
import { state } from './state.js';

const $ = id => document.getElementById(id);
const upgrades = [
  { btn: 'upg-cap', cost: 'capCost', apply: () => state.burgerCap += 3 },
  { btn: 'upg-speed', cost: 'speedCost', apply: () => state.moveSpeed += 1.2 },
  { btn: 'upg-grill', cost: 'grillCost', apply: () => state.grillInterval = Math.max(.35, +(state.grillInterval * .82).toFixed(2)) }
];
let last = '';
export function updateHUD() {
  const key = [Math.floor(state.money), state.burgers, state.cash, state.burgerCap, ...Object.values(state.upgrades)].join('|');
  if (key === last) return; last = key;
  $('money-val').textContent = Math.floor(state.money);
  $('burger-count').textContent = state.burgers; $('burger-cap').textContent = state.burgerCap;
  $('cash-stack-count').textContent = state.cash; $('cash-cap').textContent = state.cashCap;
  upgrades.forEach(u => {
    $(u.cost === 'capCost' ? 'upg-cap-cost' : u.cost === 'speedCost' ? 'upg-speed-cost' : 'upg-grill-cost').textContent = '$' + state.upgrades[u.cost];
    $(u.btn).disabled = state.money < state.upgrades[u.cost];
  });
}

const v = new THREE.Vector3();
export function floatText(worldPos, text, color = '#4ade80') {
  v.copy(worldPos).project(camera);
  const el = document.createElement('div');
  el.className = 'float-text'; el.textContent = text; el.style.color = color;
  el.style.left = (v.x * .5 + .5) * innerWidth + 'px';
  el.style.top = (-v.y * .5 + .5) * innerHeight + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

export function initUI({ onAppearance }) {
  upgrades.forEach(u => $(u.btn).addEventListener('click', () => {
    if (state.money < state.upgrades[u.cost]) return;
    state.money -= state.upgrades[u.cost]; u.apply();
    state.upgrades[u.cost] = Math.round(state.upgrades[u.cost] * 1.45);
  }));
  const modal = $('modal-backdrop');
  $('btn-customize').addEventListener('click', () => modal.classList.add('open'));
  $('btn-close-modal').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('pointerdown', e => e.stopPropagation());
  const swatches = (id, prop, colors) => {
    const wrap = $(id);
    colors.forEach(c => {
      const b = document.createElement('button');
      b.className = 'swatch' + (state.appearance[prop] === c ? ' active' : ''); b.style.background = c;
      b.addEventListener('click', () => {
        state.appearance[prop] = c; onAppearance();
        wrap.querySelectorAll('.swatch').forEach(s => s.classList.remove('active')); b.classList.add('active');
      });
      wrap.appendChild(b);
    });
  };
  swatches('skin-swatches', 'skin', ['#f4c7a1', '#e0ac69', '#c68642', '#8d5524', '#5c3818']);
  swatches('hair-swatches', 'hair', ['#3b2314', '#18181b', '#d97706', '#dc2626', '#94a3b8']);
  swatches('shirt-swatches', 'shirt', ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']);
  swatches('pants-swatches', 'pants', ['#1e3a8a', '#1e293b', '#3f3f46', '#7c2d12', '#14532d']);
  [['toggle-hat', 'hat'], ['toggle-apron', 'apron']].forEach(([id, p]) => $(id).addEventListener('click', () => {
    state.appearance[p] = !state.appearance[p]; $(id).classList.toggle('active', state.appearance[p]); onAppearance();
  }));
}
