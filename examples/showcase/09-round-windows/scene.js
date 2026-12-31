// #09 Why Airplane Windows Are Round (Shorts 9:16, 35s) — Frame 0 square window cracking at corners.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, cos, PI, min, max } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const r = min(area.w, area.h) * 0.25;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    // Subtle drafting grid
    c.strokeStyle = pal.ink;
    c.globalAlpha = 0.14;
    c.lineWidth = 2;
    const step = r * 0.5;
    for (let x = area.x; x <= area.x + area.w; x += step) {
      c.beginPath(); c.moveTo(x, area.y); c.lineTo(x, area.y + area.h); c.stroke();
    }
    for (let y = area.y; y <= area.y + area.h; y += step) {
      c.beginPath(); c.moveTo(area.x, y); c.lineTo(area.x + area.w, y); c.stroke();
    }
    c.globalAlpha = 1;

    if (index === 0 || index === 1) {
      // Square window frame with red stress cracks bursting from sharp 90° corners
      const crackLen = index === 0 ? r * (0.25 + 0.7 * ease(p * 1.6)) : r * (0.55 + 0.5 * ease(p * 1.2));
      c.fillStyle = pal.secondary;
      c.fillRect(cx - r, cy - r * 1.2, r * 2, r * 2.4);
      c.strokeStyle = pal.ink;
      c.lineWidth = 8;
      c.strokeRect(cx - r, cy - r * 1.2, r * 2, r * 2.4);

      const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [sx, sy] of corners) {
        const x0 = cx + sx * r;
        const y0 = cy + sy * r * 1.2;
        c.strokeStyle = "#ef4444";
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x0 + sx * crackLen * 0.45, y0 + sy * crackLen * 0.3);
        c.lineTo(x0 + sx * crackLen * 0.72, y0 + sy * crackLen * 0.75);
        c.stroke();

        // Pulsing stress hotspot circle
        c.fillStyle = `rgba(239,68,68,${(0.35 + 0.25 * sin(t * 7)).toFixed(2)})`;
        c.beginPath();
        c.arc(x0, y0, 18 + 8 * sin(t * 7), 0, PI * 2);
        c.fill();
      }
      if (index === 1) {
        c.fillStyle = "#ef4444";
        c.font = `900 ${Math.round(r * 0.42)}px system-ui, sans-serif`;
        c.textAlign = "center";
        c.fillText("3× STRESS", cx, cy);
      }
    } else if (index === 2) {
      // Smooth rounded window with flowing pressure lines
      const rad = r * 0.9;
      c.fillStyle = pal.secondary;
      c.beginPath();
      c.roundRect(cx - r, cy - r * 1.25, r * 2, r * 2.5, rad);
      c.fill();
      c.strokeStyle = pal.accent;
      c.lineWidth = 9;
      c.stroke();

      // Animated stress-flow streamlines curving smoothly around oval
      c.strokeStyle = pal.ink;
      c.lineWidth = 4;
      for (let side of [-1, 1]) {
        for (let k = 1; k <= 3; k++) {
          const offset = k * 28;
          const dashOff = -t * 70;
          c.setLineDash([18, 12]);
          c.lineDashOffset = dashOff;
          c.beginPath();
          c.moveTo(cx + side * (r * 0.9 + offset * 0.4), cy - r * 1.9);
          c.quadraticCurveTo(cx + side * (r + offset * 1.4), cy, cx + side * (r * 0.9 + offset * 0.4), cy + r * 1.9);
          c.stroke();
        }
      }
      c.setLineDash([]);
    } else {
      // Final balanced fuselage row of 3 glowing round windows
      for (let i = -1; i <= 1; i++) {
        const wx = cx + i * r * 1.15;
        c.fillStyle = pal.accent;
        c.beginPath();
        c.roundRect(wx - r * 0.42, cy - r * 0.58, r * 0.84, r * 1.16, r * 0.42);
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = 6;
        c.stroke();
      }
      c.fillStyle = pal.ink;
      c.font = `800 ${Math.round(r * 0.28)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.fillText("EVEN FLOW · SAFE FLIGHT", cx, cy + r * 1.15);
    }
    c.restore();
  },
};
