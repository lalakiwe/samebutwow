// #10 Compound Interest 25 vs 35 (IG Feed 4:5, 40s) — Frame 0 racing curves opening a +$380K gap.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { min, max } = Math;
    const { t, p, index, area, pal } = s;
    const padX = area.w * 0.12;
    const x0 = area.x + padX;
    const y0 = area.y + area.h * 0.78;
    const cw = area.w - padX * 2;
    const ch = area.h * 0.56;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    // 7% annual compounding, $300/month
    const fv = (years) => {
      if (years <= 0) return 0;
      const r = 0.07 / 12;
      const n = years * 12;
      return 300 * ((Math.pow(1 + r, n) - 1) / r);
    };
    const maxVal = fv(35); // ~$540K at age 60

    const drawCurve = (startAge, color, progress, width = 8) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = "round";
      c.beginPath();
      const steps = 60;
      const limit = Math.max(1, Math.round(steps * progress));
      for (let i = 0; i <= limit; i++) {
        const age = 25 + (35 * i) / steps;
        const val = fv(age - startAge);
        const x = x0 + (i / steps) * cw;
        const y = y0 - (val / maxVal) * ch;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
      const endAge = 25 + (35 * limit) / steps;
      const endVal = fv(endAge - startAge);
      return { x: x0 + (limit / steps) * cw, y: y0 - (endVal / maxVal) * ch, val: endVal };
    };

    c.save();
    // Axes
    c.strokeStyle = pal.ink;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x0, y0 - ch - 20);
    c.lineTo(x0, y0);
    c.lineTo(x0 + cw, y0);
    c.stroke();

    c.fillStyle = pal.ink;
    c.font = `700 ${Math.round(area.w * 0.036)}px system-ui, sans-serif`;
    c.textAlign = "left";
    c.fillText("AGE 25", x0, y0 + 38);
    c.textAlign = "center";
    c.fillText("AGE 45", x0 + cw * 0.57, y0 + 38);
    c.textAlign = "right";
    c.fillText("AGE 60", x0 + cw, y0 + 38);

    const prog = index === 0 ? min(1, 0.25 + p * 0.95) : index === 1 ? ease(p * 1.2) : 1;
    const early = drawCurve(25, pal.accent, prog, 9);
    const lateProg = index === 1 ? 0 : index === 2 ? ease(p * 1.2) : prog;
    const late = drawCurve(35, pal.ink, lateProg, 7);

    // Highlight gap callout
    if (index === 0 || index === 3) {
      const gapAlpha = index === 0 ? ease((t - 0.8) / 0.5) : 1;
      c.globalAlpha = gapAlpha;
      const gapX = early.x;
      c.strokeStyle = "#dc2626";
      c.lineWidth = 5;
      c.setLineDash([8, 6]);
      c.beginPath();
      c.moveTo(gapX, early.y);
      c.lineTo(gapX, late.y);
      c.stroke();
      c.setLineDash([]);

      c.fillStyle = "#dc2626";
      c.beginPath();
      c.roundRect(x0 + cw * 0.04, area.y + area.h * 0.14, cw * 0.72, area.h * 0.12, 16);
      c.fill();
      c.fillStyle = "#fff";
      c.font = `900 ${Math.round(area.w * 0.064)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("+$380K GAP", x0 + cw * 0.4, area.y + area.h * 0.2);
      c.globalAlpha = 1;
    }

    // Legend dots
    c.fillStyle = pal.accent;
    c.beginPath(); c.arc(early.x, early.y, 11, 0, Math.PI * 2); c.fill();
    if (lateProg > 0.05) {
      c.fillStyle = pal.ink;
      c.beginPath(); c.arc(late.x, late.y, 9, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  },
};
