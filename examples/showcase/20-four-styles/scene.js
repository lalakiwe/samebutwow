// #20 Same Script × 4 Distinct Styles (YouTube/X 16:9, 50s total via concat.sh)
// Uses s.pal so riso, cyanotype-blueprint, pencil-watercolour, and chalkboard each own the frame.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, PI, min, max } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.54;
    const u = min(area.w, area.h) * 0.36;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    if (index === 0) {
      // Tactile mechanical switch cross-section bobbing on frame 0
      const press = sin(t * 6) * 0.5 + 0.5;
      const travel = press * u * 0.24;
      // Housing
      c.fillStyle = pal.secondary;
      c.beginPath();
      c.roundRect(cx - u * 0.62, cy - u * 0.08, u * 1.24, u * 0.72, 18);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
      // Keycap + stem
      c.fillStyle = pal.accent;
      c.beginPath();
      c.roundRect(cx - u * 0.48, cy - u * 0.68 + travel, u * 0.96, u * 0.52, 16);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
    } else if (index === 1) {
      // Compact 75% keyboard grid lighting up key by key
      const kw = u * 2.55;
      const kh = u * 1.08;
      c.fillStyle = pal.secondary;
      c.beginPath();
      c.roundRect(cx - kw / 2, cy - kh / 2, kw, kh, 22);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
      const cols = 10, rows = 4;
      const gap = 10;
      const cellW = (kw - gap * (cols + 1)) / cols;
      const cellH = (kh - gap * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const active = (r * cols + col) / (rows * cols) <= ease(p * 1.35);
          c.fillStyle = active ? (col % 3 === 0 ? pal.accent : pal.primary) : pal.paper || "#fff";
          c.beginPath();
          c.roundRect(
            cx - kw / 2 + gap + col * (cellW + gap),
            cy - kh / 2 + gap + r * (cellH + gap),
            cellW,
            cellH,
            8
          );
          c.fill();
          c.strokeStyle = pal.ink;
          c.lineWidth = 2.5;
          c.stroke();
        }
      }
    } else {
      // Solid CNC aluminum slab rotating in isometric hint
      const lift = sin(t * 2.5) * 8;
      c.fillStyle = pal.primary;
      c.beginPath();
      c.moveTo(cx, cy - u * 0.58 + lift);
      c.lineTo(cx + u * 1.15, cy + lift);
      c.lineTo(cx, cy + u * 0.52 + lift);
      c.lineTo(cx - u * 1.15, cy + lift);
      c.closePath();
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
    }
    c.restore();
  },
};
