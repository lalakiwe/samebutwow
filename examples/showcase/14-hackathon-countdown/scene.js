// #14 Hackathon Seat Countdown (4:5, 20s, mid-century-gouache)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { min, sin } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const u = min(area.w, area.h) * 0.36;
    c.save();
    if (index === 0) {
      const n = Math.max(12, 15 - Math.floor(p * 4));
      c.fillStyle = "#18181b";
      c.beginPath();
      c.roundRect(cx - u * 0.72, cy - u * 0.52, u * 1.44, u * 1.04, 24);
      c.fill();
      c.fillStyle = "#fbbf24";
      c.font = `900 ${Math.round(u * 0.65)}px monospace`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(String(n), cx, cy);
      c.fillStyle = pal.ink;
      c.font = `800 ${Math.round(u * 0.16)}px system-ui, sans-serif`;
      c.fillText("SEATS REMAINING", cx, cy + u * 0.74);
    } else if (index === 1) {
      ["01 · AGENT UX", "02 · LOCAL VIDEO", "03 · LAUNCH GROWTH"].forEach((lbl, i) => {
        const y = cy - u * 0.48 + i * u * 0.48;
        c.fillStyle = i === 1 ? pal.accent : pal.secondary;
        c.beginPath();
        c.roundRect(cx - u * 0.88, y - u * 0.17, u * 1.76, u * 0.34, 14);
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = 4;
        c.stroke();
        c.fillStyle = i === 1 ? "#fff" : pal.ink;
        c.font = `800 ${Math.round(u * 0.16)}px system-ui, sans-serif`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(lbl, cx, y);
      });
    } else {
      const pulse = 1 + 0.04 * sin(t * 5);
      c.save(); c.translate(cx, cy); c.scale(pulse, pulse);
      c.fillStyle = pal.accent;
      c.beginPath(); c.roundRect(-u * 0.8, -u * 0.32, u * 1.6, u * 0.64, 24); c.fill();
      c.fillStyle = "#fff";
      c.font = `900 ${Math.round(u * 0.24)}px system-ui, sans-serif`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("REGISTER NOW", 0, 0);
      c.restore();
    }
    c.restore();
  },
};
