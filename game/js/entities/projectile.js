// Ensō Fighters — Projectile entity
class Projectile {
  constructor(owner, x, y, vx, vy, config) {
    this.owner = owner;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.width = config.width || 16;
    this.height = config.height || 12;
    this.damage = config.damage || 8;
    this.knockback = config.knockback || 4;
    this.hitstun = config.hitstun || 150;
    this.life = config.life || 120; // frames
    this.type = config.type || 'ki'; // ki, ink, petal
    this.color = config.color || '#ffd700';
    this.alive = true;
    this.rotation = 0;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
    this.rotation += 0.1;

    if (this.life <= 0) {
      this.alive = false;
    }
  }

  draw(ctx) {
    if (!this.alive) return;

    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.rotate(this.rotation);
    ctx.globalAlpha = Math.min(1, this.life / 20);

    switch (this.type) {
      case 'ki':
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha *= 0.5;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 4, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'ink':
        ctx.fillStyle = this.color;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(
            Utils.rand(-3, 3), Utils.rand(-3, 3),
            this.width / 3 + Utils.rand(-2, 2),
            0, Math.PI * 2
          );
          ctx.fill();
        }
        break;

      case 'petal':
        ctx.fillStyle = this.color;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate(i * Math.PI / 2);
          ctx.beginPath();
          ctx.ellipse(4, 0, 6, 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
    }

    ctx.restore();
  }

  isOffScreen(mapWidth, mapHeight) {
    return this.x < -50 || this.x > mapWidth + 50 ||
           this.y < -50 || this.y > mapHeight + 50;
  }
}
