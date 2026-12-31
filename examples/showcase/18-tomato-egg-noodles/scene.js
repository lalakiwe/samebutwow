// #18 10-Min Tomato Egg Noodles (4:5, 30s, storybook)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, min } = Math;
    const { t, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.55;
    const u = min(area.w, area.h) * 0.34;
    c.save();
    // Rising steam
    for (let i = -1; i <= 1; i++) {
      c.strokeStyle = "#94a3b8";
      c.lineWidth = 5;
      c.lineCap = "round";
      const sy = cy - u * 0.28 - ((t * 45 + (i + 1) * 32) % 85);
      c.beginPath();
      c.moveTo(cx + i * u * 0.3, sy + 28);
      c.quadraticCurveTo(cx + i * u * 0.3 + sin(t * 4 + i) * 14, sy + 10, cx + i * u * 0.3, sy - 14);
      c.stroke();
    }
    // Broth & noodles
    c.fillStyle = "#ea580c";
    c.beginPath(); c.ellipse(cx, cy, u * 0.88, u * 0.28, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#facc15";
    c.beginPath(); c.ellipse(cx - u * 0.16, cy - u * 0.04, u * 0.3, u * 0.14, -0.2, 0, Math.PI * 2); c.fill();
    // Ceramic bowl
    c.fillStyle = "#f8fafc";
    c.beginPath();
    c.moveTo(cx - u * 0.92, cy);
    c.quadraticCurveTo(cx, cy + u * 0.95, cx + u * 0.92, cy);
    c.closePath();
    c.fill();
    c.strokeStyle = pal.ink; c.lineWidth = 6; c.stroke();
    // Timer badge
    c.fillStyle = "#dc2626";
    c.beginPath(); c.roundRect(cx - u * 0.45, cy - u * 0.98, u * 0.9, u * 0.3, 18); c.fill();
    c.fillStyle = "#fff";
    c.font = `900 ${Math.round(u * 0.18)}px monospace`;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(["10:00", "STEP 1", "STEP 2", "STEP 3"][index] || "10:00", cx, cy - u * 0.83);
    c.restore();
  },
};
