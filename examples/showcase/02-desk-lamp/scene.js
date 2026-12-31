// #02 Magnetic Aluminum Desk Lamp (9:16, 18s, low-poly-3d)
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, PI, min, max } = Math;
    const { t, p, index, area, pal } = s;
    const cx = area.x + area.w * 0.5;
    const cy = area.y + area.h * 0.58;
    const u = min(area.w, area.h) * 0.34;
    const ease = (x) => 1 - Math.pow(1 - max(0, min(1, x)), 3);

    c.save();
    // Desk surface
    c.fillStyle = pal.secondary;
    c.beginPath();
    c.roundRect(cx - u * 1.1, cy + u * 0.42, u * 2.2, u * 0.14, 12);
    c.fill();
    c.strokeStyle = pal.ink;
    c.lineWidth = 4;
    c.stroke();

    // Base & vertical stem
    c.fillStyle = "#334155";
    c.beginPath();
    c.roundRect(cx - u * 0.42, cy + u * 0.28, u * 0.84, u * 0.16, 10);
    c.fill();
    c.fillStyle = "#64748b";
    c.fillRect(cx - u * 0.05, cy - u * 0.62, u * 0.1, u * 0.92);

    // Lamp arm rotating smoothly on beat 0
    const armAngle = index === 0 ? -0.35 + ease(p * 1.6) * 0.35 : sin(t * 1.2) * 0.05;
    const warm = index === 1 ? p : index >= 2 ? 0.5 : 0.2;
    const glowColor = warm < 0.5 ? "#fbbf24" : "#bae6fd";

    c.save();
    c.translate(cx, cy - u * 0.6);
    c.rotate(armAngle);
    c.fillStyle = "#94a3b8";
    c.beginPath();
    c.roundRect(-u * 0.08, -u * 0.07, u * 0.88, u * 0.14, 10);
    c.fill();
    c.strokeStyle = pal.ink;
    c.lineWidth = 4;
    c.stroke();

    // Light cone
    const cone = c.createLinearGradient(u * 0.5, 0, u * 0.5, u * 1.0);
    cone.addColorStop(0, glowColor);
    cone.addColorStop(1, "rgba(255,255,255,0)");
    c.globalAlpha = 0.48 + 0.1 * sin(t * 4);
    c.fillStyle = cone;
    c.beginPath();
    c.moveTo(u * 0.25, u * 0.06);
    c.lineTo(u * 0.78, u * 0.06);
    c.lineTo(u * 1.05, u * 1.02);
    c.lineTo(-u * 0.02, u * 1.02);
    c.closePath();
    c.fill();
    c.restore();

    c.globalAlpha = 1;
    c.fillStyle = pal.ink;
    c.font = `900 ${Math.round(u * 0.22)}px system-ui, sans-serif`;
    c.textAlign = "center";
    const label = index === 1 ? `${Math.round(2700 + warm * 2300)}K` : index === 3 ? "FREE SHIPPING" : "MAGNETIC SNAP";
    c.fillText(label, cx, cy - u * 0.92);
    c.restore();
  },
};
