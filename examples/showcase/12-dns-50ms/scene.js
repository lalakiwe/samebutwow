// #12 DNS Lookup in 50ms (16:9, 60s, cyanotype-blueprint)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { min, sin } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.52;
    const u = min(area.w, area.h) * 0.34;
    const nodes = [
      { x: cx - u * 1.4, label: "BROWSER" },
      { x: cx - u * 0.45, label: "RESOLVER" },
      { x: cx + u * 0.45, label: "ROOT/TLD" },
      { x: cx + u * 1.4, label: "AUTH DNS" },
    ];
    c.save();
    // Connection line
    c.strokeStyle = pal.ink;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(nodes[0].x, cy);
    c.lineTo(nodes[3].x, cy);
    c.stroke();
    // Flying packet dot
    const px = nodes[0].x + (nodes[3].x - nodes[0].x) * ((t * 0.55) % 1);
    c.fillStyle = "#facc15";
    c.beginPath(); c.arc(px, cy, 14, 0, Math.PI * 2); c.fill();
    // Nodes
    nodes.forEach((n, i) => {
      const active = i <= index;
      c.fillStyle = active ? pal.accent : "#e2e8f0";
      c.beginPath();
      c.roundRect(n.x - u * 0.38, cy - u * 0.26, u * 0.76, u * 0.52, 14);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = "#0b132b";
      c.font = `800 ${Math.round(u * 0.115)}px monospace`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(n.label, n.x, cy);
    });
    const ms = Math.min(50, Math.round((t * 14) % 51));
    c.fillStyle = pal.accent;
    c.font = `900 ${Math.round(u * 0.38)}px monospace`;
    c.textAlign = "center";
    c.fillText(`${String(ms).padStart(2, "0")} ms`, cx, cy - u * 0.72 + sin(t * 2) * 3);
    c.restore();
  },
};
