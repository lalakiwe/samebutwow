// #19 Paper-Craft Lighthouse Story (16:9, 60s, paper-craft) — bright sky dimming to warm beacon
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, min } = Math;
    const { t, p, index, area } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.58;
    const u = min(area.w, area.h) * 0.34;
    c.save();
    // Clip all scene elements & radial glow cleanly inside the canvas area
    c.beginPath();
    c.rect(area.x, area.y, area.w, area.h);
    c.clip();
    // Night sky
    c.fillStyle = "#172554";
    c.fillRect(area.x, area.y, area.w, area.h);
    // Twinkling stars dimming over first 0.4s on hook
    const starCount = 24;
    for (let i = 0; i < starCount; i++) {
      const sx = area.x + ((i * 97 + 40) % (area.w - 80)) + 40;
      const sy = area.y + ((i * 53 + 30) % (area.h * 0.52));
      const dim = index === 0 ? Math.max(0.1, 1 - Math.max(0, t - 0.15) * 1.4 + i * 0.02) : 0.7 + 0.3 * sin(t * 2 + i);
      c.fillStyle = `rgba(254,240,138,${Math.min(1, dim).toFixed(2)})`;
      c.beginPath(); c.arc(sx, sy, 4 + (i % 3), 0, Math.PI * 2); c.fill();
    }
    // Lighthouse beam
    const beamX = cx + u * 0.9;
    const beamY = cy - u * 0.55;
    const grad = c.createRadialGradient(beamX, beamY, 10, beamX, beamY, u * 1.8);
    grad.addColorStop(0, "rgba(253,224,71,0.85)");
    grad.addColorStop(1, "rgba(253,224,71,0)");
    c.fillStyle = grad;
    c.beginPath(); c.arc(beamX, beamY, u * 1.8, 0, Math.PI * 2); c.fill();
    // Lighthouse tower
    c.fillStyle = "#f8fafc";
    c.beginPath();
    c.moveTo(beamX - 24, beamY + 12);
    c.lineTo(beamX + 24, beamY + 12);
    c.lineTo(beamX + 42, cy + u * 0.45);
    c.lineTo(beamX - 42, cy + u * 0.45);
    c.closePath(); c.fill();
    c.fillStyle = "#ef4444";
    c.fillRect(beamX - 28, beamY - 2, 56, 18);
    // Paper boat bobbing
    const bx = cx - u * 0.8 + (index >= 1 ? Math.sin(t * 0.8) * 35 : 0);
    const by = cy + u * 0.32 + sin(t * 3) * 8;
    c.fillStyle = "#fef3c7";
    c.beginPath();
    c.moveTo(bx - 52, by); c.lineTo(bx + 52, by); c.lineTo(bx + 32, by + 28); c.lineTo(bx - 32, by + 28); c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(bx, by - 46); c.lineTo(bx + 30, by); c.lineTo(bx - 30, by); c.closePath(); c.fill();
    c.restore();
  },
};
