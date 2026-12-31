// #03 Sourdough Bakery (IG Feed 4:5, 20s) — Frame 0 golden crust crack + rising steam.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, cos, PI, min, max } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.54;
    const u = min(area.w, area.h) * 0.34;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    if (index === 0) {
      // Beat 1: Golden scored boule cracking open with animated warm steam
      for (let i = -2; i <= 2; i++) {
        c.strokeStyle = pal.accent;
        c.globalAlpha = 0.45 + 0.25 * sin(t * 3 + i);
        c.lineWidth = 6;
        c.lineCap = "round";
        c.beginPath();
        const sx = cx + i * u * 0.22;
        const baseY = cy - u * 0.42;
        const rise = ((t * 48 + (i + 2) * 26) % 120);
        c.moveTo(sx, baseY - rise * 0.3);
        c.quadraticCurveTo(sx + sin(t * 4 + i) * 18, baseY - rise * 0.85, sx - sin(t * 3 + i) * 14, baseY - rise * 1.3);
        c.stroke();
      }
      c.globalAlpha = 1;
      // Boule dome (warm golden-brown baked crust)
      c.fillStyle = "#c67a32";
      c.beginPath();
      c.ellipse(cx, cy + u * 0.08, u * 0.92, u * 0.58, 0, 0, PI * 2);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
      // Subtle crust highlight
      c.fillStyle = "#d99245";
      c.beginPath();
      c.ellipse(cx - u * 0.14, cy - u * 0.06, u * 0.58, u * 0.28, -0.1, 0, PI * 2);
      c.fill();
      // Expanding golden score crack
      const split = ease(p * 1.6);
      c.fillStyle = "#f59e0b";
      c.beginPath();
      c.ellipse(cx, cy - u * 0.06, u * (0.28 + 0.22 * split), u * (0.06 + 0.07 * split), -0.18, 0, PI * 2);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 4;
      c.stroke();
    } else if (index === 1) {
      // Beat 2: Rising dough timer ring
      const prog = ease(p * 1.25);
      c.fillStyle = pal.secondary;
      c.beginPath();
      c.arc(cx, cy + u * 0.05, u * (0.55 + 0.22 * prog), 0, PI * 2);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = pal.accent;
      c.lineWidth = 10;
      c.beginPath();
      c.arc(cx, cy + u * 0.05, u * 0.9, -PI / 2, -PI / 2 + PI * 2 * prog);
      c.stroke();
      c.fillStyle = pal.ink;
      c.font = `800 ${Math.round(u * 0.34)}px Georgia, serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(`${Math.round(36 * prog)}h`, cx, cy + u * 0.05);
    } else if (index === 2) {
      // Beat 3: Sliced loaf cross-section with honeycomb bubbles + subtle pulse
      const breathe = 1 + 0.015 * sin(t * 2.5);
      c.save();
      c.translate(cx, cy);
      c.scale(breathe, breathe);
      c.fillStyle = "#f3e3c3";
      c.beginPath();
      c.roundRect(-u * 0.72, -u * 0.48, u * 1.44, u * 1.0, [u * 0.6, u * 0.6, 20, 20]);
      c.fill();
      c.strokeStyle = "#b56724";
      c.lineWidth = 16;
      c.stroke();
      const holes = [[-0.3, -0.1, 0.11], [0.18, -0.14, 0.13], [-0.08, 0.12, 0.09], [0.32, 0.15, 0.08], [-0.36, 0.22, 0.07], [0.04, -0.26, 0.07]];
      for (const [hx, hy, hr] of holes) {
        c.fillStyle = "#fff8eb";
        c.beginPath();
        c.arc(hx * u, hy * u, hr * u * ease(p * 1.8), 0, PI * 2);
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = 3;
        c.stroke();
      }
      c.restore();
    } else {
      // Beat 4: Bakery stamp badge with gentle float
      const lift = sin(t * 2.8) * 6;
      c.fillStyle = "#b45309";
      c.beginPath();
      c.roundRect(cx - u * 0.85, cy - u * 0.42 + lift, u * 1.7, u * 0.84, 24);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 5;
      c.stroke();
      c.fillStyle = "#fffbeb";
      c.font = `800 ${Math.round(u * 0.24)}px Georgia, serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("SAT 08:00", cx, cy - u * 0.1 + lift);
      c.font = `600 ${Math.round(u * 0.15)}px system-ui, sans-serif`;
      c.fillText("40 LOAVES · FIRST COME", cx, cy + u * 0.18 + lift);
    }
    c.restore();
  },
};
