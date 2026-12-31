// #01 ANC Headphones (TikTok/Reels 9:16, 15s) — Frame 0 red 85 dB wave snaps to calm blue line at 1.2s.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, cos, PI, min, max } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.5;
    const w = area.w * 0.84;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    if (index === 0) {
      // Beat 1: Mid-action 85 dB red wave snapping into a calm blue flatline
      const silenceMix = ease((t - 1.15) / 0.45);
      const amp = (1 - silenceMix * 0.94) * (area.h * 0.19);
      const waveColor = silenceMix > 0.5 ? "#38bdf8" : "#ef4444";

      c.strokeStyle = waveColor;
      c.lineWidth = 7;
      c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        const x = cx - w / 2 + u * w;
        const env = sin(u * PI);
        const chaos = sin(u * 28 + t * 22) * 0.6 + sin(u * 47 - t * 17) * 0.4;
        const y = cy + chaos * amp * env;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();

      // Big live dB readout
      const db = Math.round(85 - silenceMix * 59);
      c.fillStyle = waveColor;
      c.font = `900 ${Math.round(area.w * 0.18)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.fillText(`${db} dB`, cx, cy - area.h * 0.24);
      c.fillStyle = pal.ink;
      c.font = `700 ${Math.round(area.w * 0.048)}px system-ui, sans-serif`;
      c.fillText(silenceMix > 0.5 ? "ANC ACTIVE · QUIET" : "SUBWAY NOISE", cx, cy + area.h * 0.28);
    } else if (index === 1) {
      // Beat 2: Minimalist headphones arc + 40h battery ring
      const prog = ease(p * 1.4);
      c.strokeStyle = pal.accent;
      c.lineWidth = 14;
      c.beginPath();
      c.arc(cx, cy, area.w * 0.28, -PI / 2, -PI / 2 + PI * 2 * prog);
      c.stroke();

      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(cx, cy + 10, area.w * 0.13, PI, 0);
      c.stroke();
      c.fillStyle = pal.primary;
      c.beginPath();
      c.roundRect(cx - area.w * 0.155, cy + 2, 26, 56, 12);
      c.roundRect(cx + area.w * 0.155 - 26, cy + 2, 26, 56, 12);
      c.fill();

      c.fillStyle = pal.ink;
      c.font = `900 ${Math.round(area.w * 0.13)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.fillText(`${Math.round(40 * prog)} hr`, cx, cy + area.h * 0.31);
    } else if (index === 2) {
      // Beat 3: Concentric acoustic driver ripples
      for (let i = 0; i < 4; i++) {
        const rad = area.w * (0.08 + i * 0.075) * (0.94 + 0.06 * sin(t * 7 - i));
        c.strokeStyle = i % 2 === 0 ? pal.accent : pal.primary;
        c.lineWidth = 6 - i * 0.8;
        c.beginPath();
        c.arc(cx, cy, rad, 0, PI * 2);
        c.stroke();
      }
      c.fillStyle = pal.ink;
      c.beginPath();
      c.arc(cx, cy, area.w * 0.06, 0, PI * 2);
      c.fill();
    } else {
      // Beat 4: Offer badge
      const pulse = 1 + 0.04 * sin(t * 6);
      c.save();
      c.translate(cx, cy);
      c.scale(pulse, pulse);
      c.fillStyle = pal.accent;
      c.beginPath();
      c.roundRect(-w * 0.42, -area.h * 0.11, w * 0.84, area.h * 0.22, 32);
      c.fill();
      c.strokeStyle = pal.ink;
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = "#0b0f19";
      c.font = `900 ${Math.round(area.w * 0.11)}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("15% OFF", 0, -8);
      c.font = `700 ${Math.round(area.w * 0.042)}px system-ui, sans-serif`;
      c.fillText("LIMITED LAUNCH DROP", 0, area.h * 0.065);
      c.restore();
    }
    c.restore();
  },
};
