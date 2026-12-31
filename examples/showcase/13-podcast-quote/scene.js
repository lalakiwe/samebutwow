// #13 Podcast Highlight Card (9:16, 30s, flat-vector)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, min } = Math;
    const { t, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const u = min(area.w, area.h) * 0.34;
    c.save();
    // Live equalizer bars
    const bars = 18;
    const bw = u * 0.085;
    const gap = u * 0.04;
    const totalW = bars * (bw + gap) - gap;
    for (let i = 0; i < bars; i++) {
      const h = u * (0.14 + 0.45 * Math.abs(sin(t * 7 + i * 0.55)));
      c.fillStyle = i % 3 === 0 ? pal.accent : pal.primary;
      c.beginPath();
      c.roundRect(cx - totalW / 2 + i * (bw + gap), cy - h / 2, bw, h, 8);
      c.fill();
    }
    c.fillStyle = pal.ink;
    c.font = `900 ${Math.round(u * 0.24)}px system-ui, sans-serif`;
    c.textAlign = "center";
    c.fillText(index === 2 ? "LISTEN TO EP.42" : "PODCAST · EP.42", cx, cy - u * 0.65);
    c.font = `700 ${Math.round(u * 0.14)}px system-ui, sans-serif`;
    c.fillText("VALIDATE BEFORE CODING", cx, cy + u * 0.72);
    c.restore();
  },
};
