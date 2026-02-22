// Ensō Fighters — Utility functions

const Utils = {
  clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  },

  lerp(a, b, t) {
    return a + (b - a) * t;
  },

  rand(min, max) {
    return Math.random() * (max - min) + min;
  },

  randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  dist(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  },

  rectOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  },

  // Draw a brushstroke-style line (ink wash effect)
  drawBrushStroke(ctx, x1, y1, x2, y2, width, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha || 0.8;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    // Slight curve for brush feel
    const mx = (x1 + x2) / 2 + Utils.rand(-2, 2);
    const my = (y1 + y2) / 2 + Utils.rand(-1, 1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    ctx.restore();
  },

  // Draw ensō circle
  drawEnso(ctx, x, y, radius, color, lineWidth, openAngle) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth || 3;
    ctx.lineCap = 'round';
    const start = openAngle || 0.3;
    ctx.beginPath();
    ctx.arc(x, y, radius, start, Math.PI * 2 - 0.1 + start);
    ctx.stroke();
    ctx.restore();
  },

  // Pixel-style text
  drawText(ctx, text, x, y, size, color, align, stroke) {
    ctx.save();
    ctx.font = `${size}px 'Courier New', monospace`;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  },

  // CJK calligraphy text
  drawKanji(ctx, text, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha || 1;
    ctx.font = `${size}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  },

  // Smooth step
  smoothstep(edge0, edge1, x) {
    const t = Utils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  },

  // Ease in out
  easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  },

  // Deep clone simple objects
  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }
};
