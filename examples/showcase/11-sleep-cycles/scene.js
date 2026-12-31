// #11 90-Minute Sleep Cycles (9:16, 45s, ink-line-wash)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, PI, min } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const u = min(area.w, area.h) * 0.34;
    c.save();
    if (index === 0) {
      // Alarm 07:30 + 12% red battery
      c.fillStyle = pal.ink;
      c.font = `900 ${Math.round(u * 0.56)}px monospace`;
      c.textAlign = "center";
      c.fillText("07:30", cx, cy - u * 0.45);
      // Battery frame
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.strokeRect(cx - u * 0.6, cy - u * 0.05, u * 1.15, u * 0.46);
      c.fillStyle = "#dc2626";
      c.fillRect(cx - u * 0.54, cy + u * 0.01, u * 0.14 * (0.85 + 0.15 * sin(t * 6)), u * 0.34);
      c.fillStyle = "#dc2626";
      c.font = `900 ${Math.round(u * 0.3)}px system-ui, sans-serif`;
      c.fillText("12% ENERGY", cx, cy + u * 0.8);
    } else if (index === 1 || index === 2) {
      // Animated 90-min sleep wave
      const w = area.w * 0.82;
      c.strokeStyle = pal.accent;
      c.lineWidth = 7;
      c.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u0 = i / 80;
        const x = cx - w / 2 + u0 * w;
        const y = cy + sin(u0 * PI * 6 + t * 0.8) * u * 0.48;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
      c.fillStyle = index === 2 ? "#dc2626" : pal.ink;
      c.font = `800 ${Math.round(u * 0.22)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.fillText(index === 2 ? "WAKE IN DEEP = FOGGY" : "90 MIN × 5 CYCLES", cx, cy + u * 0.86);
    } else {
      const opts = ["6.0 hr", "7.5 hr", "9.0 hr"];
      opts.forEach((lbl, i) => {
        const y = cy - u * 0.5 + i * u * 0.5;
        c.fillStyle = i === 1 ? pal.accent : pal.secondary;
        c.beginPath();
        c.roundRect(cx - u * 0.65, y - u * 0.18, u * 1.3, u * 0.36, 16);
        c.fill();
        c.strokeStyle = pal.ink;
        c.lineWidth = 4;
        c.stroke();
        c.fillStyle = i === 1 ? "#fff" : pal.ink;
        c.font = `900 ${Math.round(u * 0.22)}px monospace`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(lbl, cx, y);
      });
    }
    c.restore();
  },
};
