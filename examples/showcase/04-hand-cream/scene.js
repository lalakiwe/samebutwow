// #04 Vegan Hand Cream Ingredients (9:16, 25s, paper-craft)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, PI, min, max } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const u = min(area.w, area.h) * 0.34;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    if (index === 0) {
      const chems = ["PEG-100 STEARATE", "DIMETHICONE", "METHYLPARABEN", "PHENOXYETHANOL", "BHT", "PPG-15"];
      c.font = `700 ${Math.round(u * 0.12)}px monospace`;
      c.textAlign = "center";
      chems.forEach((txt, i) => {
        const y = cy - u * 0.72 + i * (u * 0.24);
        c.fillStyle = pal.ink;
        c.globalAlpha = 0.68;
        c.fillText(txt, cx, y);
        const strike = ease((p * 1.8) - i * 0.08);
        if (strike > 0) {
          const tw = c.measureText(txt).width + 18;
          c.globalAlpha = 0.9;
          c.strokeStyle = "#dc2626";
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(cx - tw / 2, y - 4);
          c.lineTo(cx - tw / 2 + tw * strike, y - 4);
          c.stroke();
        }
      });
      c.globalAlpha = 1;
      c.fillStyle = "#15803d";
      c.font = `900 ${Math.round(u * 0.26)}px system-ui, sans-serif`;
      c.fillText("ONLY 3 LEFT", cx, cy + u * 0.88);
    } else {
      const labels = ["", "SHEA BUTTER", "OAT EXTRACT", "SQUALANE"];
      const cols = ["", "#d97706", "#ca8a04", "#15803d"];
      const pulse = 1 + 0.04 * sin(t * 3.2);
      c.save();
      c.translate(cx, cy);
      c.scale(pulse, pulse);
      c.fillStyle = cols[index];
      c.beginPath();
      c.arc(0, 0, u * 0.62, 0, PI * 2);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = "#fff";
      c.font = `900 ${Math.round(u * 0.28)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(`0${index}`, 0, -u * 0.1);
      c.font = `700 ${Math.round(u * 0.14)}px system-ui, sans-serif`;
      c.fillText(labels[index], 0, u * 0.24);
      c.restore();
    }
    c.restore();
  },
};
