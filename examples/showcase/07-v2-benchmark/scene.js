// #07 OSS Library v2.0 Benchmark Reveal (16:9, 35s, riso)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { min, max, sin } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.52;
    const u = min(area.w, area.h) * 0.34;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    if (index === 0) {
      const k = ease(p * 1.6);
      const val = (3.20 - k * 3.02).toFixed(2);
      c.fillStyle = k > 0.6 ? pal.accent : "#dc2626";
      c.font = `900 ${Math.round(u * 0.85)}px monospace`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(`${val}s`, cx, cy - u * 0.14);
      c.fillStyle = pal.ink;
      c.font = `800 ${Math.round(u * 0.24)}px system-ui, sans-serif`;
      c.fillText(k > 0.6 ? "17× FASTER COLD START" : "V1.0 BASELINE", cx, cy + u * 0.45);
    } else if (index === 1) {
      const bars = [{ label: "v1.x", h: 0.95, col: "#94a3b8" }, { label: "v2.0", h: 0.36, col: pal.accent }];
      bars.forEach((b, i) => {
        const bx = cx + (i === 0 ? -u * 0.72 : u * 0.32);
        const bh = u * 1.1 * b.h * ease(p * 1.3);
        c.fillStyle = b.col;
        c.fillRect(bx, cy + u * 0.55 - bh, u * 0.48, bh);
        c.strokeStyle = pal.ink;
        c.lineWidth = 4;
        c.strokeRect(bx, cy + u * 0.55 - bh, u * 0.48, bh);
        c.fillStyle = pal.ink;
        c.font = `800 ${Math.round(u * 0.18)}px system-ui, sans-serif`;
        c.textAlign = "center";
        c.fillText(b.label, bx + u * 0.24, cy + u * 0.78);
      });
    } else {
      const pulse = 1 + 0.03 * sin(t * 4);
      c.save();
      c.translate(cx, cy);
      c.scale(pulse, pulse);
      c.fillStyle = pal.primary;
      c.beginPath();
      c.roundRect(-u * 1.35, -u * 0.36, u * 2.7, u * 0.72, 24);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = "#fff";
      c.font = `800 ${Math.round(u * 0.24)}px monospace`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(index === 2 ? "0 BREAKING CHANGES" : "npm i pkg@2", 0, 0);
      c.restore();
    }
    c.restore();
  },
};
