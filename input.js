const keys = {};
let joy = { x: 0, y: 0 }, active = false, origin = { x: 0, y: 0 };

export function initInput(canvas) {
  addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  const base = document.getElementById('joy-base'), knob = document.getElementById('joy-knob');
  const place = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
  canvas.addEventListener('pointerdown', e => {
    active = true; origin = { x: e.clientX, y: e.clientY }; joy = { x: 0, y: 0 };
    base.style.display = knob.style.display = 'block';
    place(base, e.clientX, e.clientY); place(knob, e.clientX, e.clientY);
  });
  addEventListener('pointermove', e => {
    if (!active) return;
    const dx = e.clientX - origin.x, dy = e.clientY - origin.y, R = 42;
    const d = Math.hypot(dx, dy), c = Math.min(d, R), a = Math.atan2(dy, dx);
    const kx = Math.cos(a) * c, ky = Math.sin(a) * c;
    place(knob, origin.x + kx, origin.y + ky);
    joy = d > 4 ? { x: kx / R, y: ky / R } : { x: 0, y: 0 };
  });
  const end = () => { active = false; joy = { x: 0, y: 0 }; base.style.display = knob.style.display = 'none'; };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
}

// Ekran yönünde (sağ = +x, aşağı = +y) hareket vektörü, uzunluk <= 1
export function getMove() {
  let x = joy.x, y = joy.y;
  if (keys.a || keys.arrowleft) x -= 1;
  if (keys.d || keys.arrowright) x += 1;
  if (keys.w || keys.arrowup) y -= 1;
  if (keys.s || keys.arrowdown) y += 1;
  const l = Math.hypot(x, y);
  return l > 1 ? { x: x / l, y: y / l } : { x, y };
}
