// Anti-template proof: one shared scene rendered across 3+ distinct style kits
// (riso, cyanotype-blueprint, pencil-watercolour) using s.pal so every kit owns the look.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, cos, PI } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.52;
    const u = Math.min(area.w, area.h) * 0.34;
    const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

    c.save();
    // Subtle horizon / drafting grid anchored to the active style palette
    c.strokeStyle = pal.ink;
    c.globalAlpha = 0.14;
    c.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      c.beginPath();
      c.moveTo(area.x + area.w * 0.12, cy + i * (u * 0.28));
      c.lineTo(area.x + area.w * 0.88, cy + i * (u * 0.28));
      c.stroke();
    }
    c.globalAlpha = 1;

    if (index === 0) {
      // Beat 1: Expanding signal rings + compass star
      for (let r = 1; r <= 3; r++) {
        const rad = u * (0.28 * r) * ease(p * 1.4 - (r - 1) * 0.12);
        if (rad <= 0) continue;
        c.beginPath();
        c.arc(cx, cy, rad, 0, PI * 2);
        c.strokeStyle = r === 2 ? pal.accent : pal.primary;
        c.lineWidth = r === 2 ? 6 : 3.5;
        c.stroke();
      }
      const rot = t * 0.55;
      c.save();
      c.translate(cx, cy);
      c.rotate(rot);
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (k * PI) / 4;
        const dist = k % 2 === 0 ? u * 0.52 * ease(p * 1.6) : u * 0.18 * ease(p * 1.6);
        if (k === 0) c.moveTo(cos(ang) * dist, sin(ang) * dist);
        else c.lineTo(cos(ang) * dist, sin(ang) * dist);
      }
      c.closePath();
      c.fillStyle = pal.accent;
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 4;
      c.stroke();
      c.restore();
    } else if (index === 1) {
      // Beat 2: Three staggered style cards fanning out from one source
      const spread = ease(p * 1.35);
      const cards = [
        { dx: -u * 0.72 * spread, ang: -0.18 * spread, fill: pal.secondary },
        { dx: u * 0.72 * spread, ang: 0.18 * spread, fill: pal.accent },
        { dx: 0, ang: 0, fill: pal.primary },
      ];
      for (const card of cards) {
        c.save();
        c.translate(cx + card.dx, cy + sin(t * 2 + card.dx) * 8);
        c.rotate(card.ang);
        const w = u * 0.72;
        const h = u * 0.96;
        c.beginPath();
        c.roundRect(-w / 2, -h / 2, w, h, 18);
        c.fillStyle = card.fill;
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = 5;
        c.stroke();
        c.beginPath();
        c.arc(0, -h * 0.12, u * 0.15, 0, PI * 2);
        c.strokeStyle = pal.ink;
        c.lineWidth = 4;
        c.stroke();
        c.restore();
      }
    } else {
      // Beat 3: Rising launch prism + orbiting sparks
      const lift = ease(p * 1.3) * u * 0.22;
      c.beginPath();
      c.moveTo(cx, cy - u * 0.75 - lift);
      c.lineTo(cx + u * 0.56, cy + u * 0.42 - lift * 0.5);
      c.lineTo(cx - u * 0.56, cy + u * 0.42 - lift * 0.5);
      c.closePath();
      c.fillStyle = pal.primary;
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 5;
      c.stroke();

      for (let i = 0; i < 4; i++) {
        const a = t * 1.8 + (i * PI) / 2;
        const ox = cx + cos(a) * u * 0.82;
        const oy = cy + sin(a) * u * 0.36;
        c.beginPath();
        c.arc(ox, oy, 11, 0, PI * 2);
        c.fillStyle = i % 2 === 0 ? pal.accent : pal.secondary;
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = 3;
        c.stroke();
      }
    }
    c.restore();
  },
};
