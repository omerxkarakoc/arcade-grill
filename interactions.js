import * as THREE from 'three';
import { state } from './state.js';
import * as player from './player.js';
import { grill, tables, register } from './world.js';
import { floatText } from './ui.js';

let cd = 0;
const near = (a, b, r) => Math.hypot(a.x - b.x, a.z - b.z) < r;
const above = (y = 2.6) => player.group.position.clone().setY(y);

export function updateInteractions(dt) {
  const p = player.group.position;
  cd -= dt;

  // Temizlik: masada durdukça ilerler, uzaklaşınca sıfırlanır
  tables.forEach(t => {
    if (t.status === 'dirty' && near(p, t.pos, 1.5)) {
      t.clean += dt;
      if (t.clean >= .8) { t.cleanUp(); floatText(above(), '✨ Temiz', '#38bdf8'); }
    } else t.clean = 0;
  });

  if (cd > 0) return;

  if (near(p, grill.zone, 1.4) && grill.count > 0 && state.burgers < state.burgerCap) {
    if (grill.take()) { player.addBurger(); cd = .12; return; }
  }
  for (const t of tables) {
    if (!near(p, t.pos, 1.5)) continue;
    if (t.status === 'waiting_food' && state.burgers > 0) { player.removeBurger(); t.serve(); cd = .15; return; }
    if (t.cashCount > 0 && state.cash < state.cashCap) { t.takeCash(); player.addCash(); cd = .1; return; }
  }
  if (near(p, register.zone, 1.3) && state.cash > 0) {
    player.removeCash(); state.money += state.cashValue;
    floatText(above(), '+$' + state.cashValue); cd = .08;
  }
}
