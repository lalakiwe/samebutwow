// #16 Squat Form 3-Second Fix (9:16, 25s, flat-vector 2D diagram)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { min, sin } = Math;
    const { t, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.52;
    const u = min(area.w, area.h) * 0.34;
    const drawLegs = (x, cave, color, label) => {
      const kneeIn = cave ? 36 : -6;
      const bounce = sin(t * 2.6) * 8;
      c.strokeStyle = color;
      c.lineWidth = 14;
      c.lineCap = "round";
      c.lineJoin = "round";
      // Left leg
      c.beginPath(); c.moveTo(x - 42, cy - u * 0.6 + bounce); c.lineTo(x - 42 + kneeIn, cy); c.lineTo(x - 48, cy + u * 0.65); c.stroke();
      // Right leg
      c.beginPath(); c.moveTo(x + 42, cy - u * 0.6 + bounce); c.lineTo(x + 42 - kneeIn, cy); c.lineTo(x + 48, cy + u * 0.65); c.stroke();
      c.fillStyle = color;
      c.font = `900 ${Math.round(u * 0.2)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.fillText(label, x, cy + u * 0.92);
    };
    c.save();
    if (index === 0) {
      drawLegs(cx - u * 0.58, true, "#ef4444", "✗ CAVE");
      drawLegs(cx + u * 0.58, false, "#16a34a", "✓ ALIGNED");
    } else if (index === 1) {
      drawLegs(cx, true, "#ef4444", "✗ KNEE CAVE");
    } else {
      drawLegs(cx, false, "#16a34a", "✓ TRACK OVER TOES");
    }
    c.restore();
  },
};
