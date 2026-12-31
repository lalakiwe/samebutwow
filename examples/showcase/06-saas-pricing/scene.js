// #06 SaaS Pricing Redesign (1:1, 25s, flat-vector)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { min, max, sin } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const u = min(area.w, area.h) * 0.36;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    if (index === 0) {
      // Old cluttered 6x3 table collapsing into 3 cards
      const shrink = ease(p * 1.4);
      const cw = u * 0.32 * (1 - shrink * 0.3);
      for (let r = 0; r < 6; r++) {
        for (let col = 0; col < 3; col++) {
          c.fillStyle = (r + col) % 2 ? pal.secondary : "#e2e8f0";
          c.globalAlpha = 1 - shrink * 0.72;
          c.fillRect(cx - cw * 1.65 + col * (cw * 1.15), cy - u * 0.65 + r * (u * 0.2), cw, u * 0.14);
        }
      }
      c.globalAlpha = 1;
      c.fillStyle = "#16a34a";
      c.beginPath();
      c.roundRect(cx - u * 0.92, cy - u * 0.22, u * 1.84, u * 0.44, 22);
      c.fill();
      c.fillStyle = "#fff";
      c.font = `900 ${Math.round(u * 0.22)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("+38% PAID", cx, cy + u * 0.01);
    } else {
      const tiers = [
        { name: "FREE", price: "$0", col: pal.secondary, dx: -u * 0.78 },
        { name: "PRO", price: "$19", col: pal.accent, dx: 0 },
        { name: "TEAM", price: "$49", col: pal.primary, dx: u * 0.78 },
      ];
      tiers.forEach((tr, i) => {
        const lift = i === 1 ? -14 + sin(t * 3) * 5 : sin(t * 2 + i) * 3;
        c.fillStyle = tr.col;
        c.beginPath();
        c.roundRect(cx + tr.dx - u * 0.34, cy - u * 0.56 + lift, u * 0.68, u * 1.12, 18);
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = i === 1 ? 6 : 4;
        c.stroke();
        c.fillStyle = i === 1 ? "#fff" : pal.ink;
        c.font = `800 ${Math.round(u * 0.14)}px system-ui, sans-serif`;
        c.textAlign = "center";
        c.fillText(tr.name, cx + tr.dx, cy - u * 0.22 + lift);
        c.font = `900 ${Math.round(u * 0.24)}px system-ui, sans-serif`;
        c.fillText(tr.price, cx + tr.dx, cy + u * 0.12 + lift);
      });
    }
    c.restore();
  },
};
