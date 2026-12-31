// #17 Kyoto Rainy Alley Parallax (9:16, 20s, woodcut-ukiyo-e)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, min } = Math;
    const { t, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.52;
    const u = min(area.w, area.h) * 0.34;
    const drift = sin(t * 1.0) * 14;
    c.save();
    c.beginPath();
    c.rect(area.x, area.y, area.w, area.h);
    c.clip();
    // Indigo dusk sky / warm sunrise on final beat
    const sky = c.createLinearGradient(0, area.y, 0, area.y + area.h);
    if (index === 2) {
      sky.addColorStop(0, "#1e3a5f");
      sky.addColorStop(0.55, "#b45309");
      sky.addColorStop(1, "#fde68a");
    } else {
      sky.addColorStop(0, "#0f172a");
      sky.addColorStop(0.6, "#1e293b");
      sky.addColorStop(1, "#334155");
    }
    c.fillStyle = sky;
    c.fillRect(area.x, area.y, area.w, area.h);

    // Wet cobblestone alley perspective
    c.fillStyle = "#111827";
    c.beginPath();
    c.moveTo(area.x, area.y + area.h);
    c.lineTo(cx - u * 0.45, cy + u * 0.25);
    c.lineTo(cx + u * 0.45, cy + u * 0.25);
    c.lineTo(area.x + area.w, area.y + area.h);
    c.closePath();
    c.fill();

    // Left & right machiya wooden eaves framing the alley
    const drawMachiya = (side) => {
      const shift = drift * 0.35 * side;
      c.fillStyle = "#1f2937";
      const xEdge = side < 0 ? area.x : area.x + area.w;
      c.beginPath();
      c.moveTo(xEdge, area.y + area.h * 0.14);
      c.lineTo(cx + side * (u * 0.48) + shift, area.y + area.h * 0.26);
      c.lineTo(cx + side * (u * 0.48) + shift, area.y + area.h);
      c.lineTo(xEdge, area.y + area.h);
      c.closePath();
      c.fill();
      // Warm shoji screen glow windows
      c.fillStyle = "rgba(251,191,36,0.55)";
      c.fillRect(cx + side * (u * 0.62) + shift - (side < 0 ? u * 0.32 : 0), cy + u * 0.05, u * 0.32, u * 0.55);
      // Hanging paper lantern under eave
      const lx = cx + side * (u * 0.52) + drift * 0.7;
      const ly = cy - u * 0.42 + sin(t * 2 + side) * 4;
      const glow = c.createRadialGradient(lx, ly, 4, lx, ly, u * 0.5);
      glow.addColorStop(0, "rgba(251,191,36,0.55)");
      glow.addColorStop(1, "rgba(251,191,36,0)");
      c.fillStyle = glow;
      c.beginPath(); c.arc(lx, ly, u * 0.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = index === 2 ? "#f59e0b" : "#dc2626";
      c.beginPath(); c.ellipse(lx, ly, u * 0.13, u * 0.2, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#fde68a"; c.lineWidth = 3; c.stroke();
    };
    drawMachiya(-1);
    drawMachiya(1);

    // Crisp rain streaks across dusk sky & alley
    c.strokeStyle = "rgba(226,232,240,0.45)";
    c.lineWidth = 2.5;
    for (let i = 0; i < 24; i++) {
      const rx = area.x + ((i * 59 + t * 80) % area.w);
      const ry = area.y + ((i * 97 + t * 440) % area.h);
      c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 9, ry + 38); c.stroke();
    }
    c.restore();
  },
};
