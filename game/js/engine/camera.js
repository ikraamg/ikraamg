// Ensō Fighters — Camera system
class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.zoom = 1;
    this.targetZoom = 1;
    this.shake = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.bounds = { left: 0, top: 0, right: GAME_WIDTH, bottom: GAME_HEIGHT };
    this.smoothing = 0.08;
  }

  setBounds(mapWidth, mapHeight) {
    this.bounds.right = mapWidth;
    this.bounds.bottom = mapHeight;
  }

  followFighters(fighters) {
    if (fighters.length === 0) return;

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    for (const f of fighters) {
      minX = Math.min(minX, f.x);
      maxX = Math.max(maxX, f.x + f.width);
      minY = Math.min(minY, f.y);
      maxY = Math.max(maxY, f.y + f.height);
    }

    // Center camera on the midpoint of all fighters
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    // Zoom out to fit all fighters with padding
    const spreadX = (maxX - minX) + 200;
    const spreadY = (maxY - minY) + 150;
    const zoomX = GAME_WIDTH / spreadX;
    const zoomY = GAME_HEIGHT / spreadY;
    this.targetZoom = Utils.clamp(Math.min(zoomX, zoomY), 0.6, 1.2);

    this.targetX = cx - (GAME_WIDTH / 2) / this.targetZoom;
    this.targetY = cy - (GAME_HEIGHT / 2) / this.targetZoom;
  }

  addShake(intensity) {
    this.shake = Math.max(this.shake, intensity);
  }

  update() {
    // Smooth follow
    this.x = Utils.lerp(this.x, this.targetX, this.smoothing);
    this.y = Utils.lerp(this.y, this.targetY, this.smoothing);
    this.zoom = Utils.lerp(this.zoom, this.targetZoom, this.smoothing);

    // Clamp to bounds
    const viewW = GAME_WIDTH / this.zoom;
    const viewH = GAME_HEIGHT / this.zoom;
    this.x = Utils.clamp(this.x, this.bounds.left, this.bounds.right - viewW);
    this.y = Utils.clamp(this.y, this.bounds.top, this.bounds.bottom - viewH);

    // Screen shake
    if (this.shake > 0.1) {
      this.shakeX = Utils.rand(-this.shake, this.shake);
      this.shakeY = Utils.rand(-this.shake, this.shake);
      this.shake *= 0.88;
    } else {
      this.shake = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  applyTransform(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x + this.shakeX, -this.y + this.shakeY);
  }

  resetTransform(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Convert screen coords to world coords
  screenToWorld(sx, sy) {
    return {
      x: sx / this.zoom + this.x,
      y: sy / this.zoom + this.y
    };
  }
}
