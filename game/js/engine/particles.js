// Ensō Fighters — Particle system (Zen-themed)
class Particle {
  constructor(x, y, vx, vy, life, color, size, type) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.color = color;
    this.size = size;
    this.type = type || 'circle'; // circle, petal, ink, spark, leaf, smoke
    this.rotation = Utils.rand(0, Math.PI * 2);
    this.rotSpeed = Utils.rand(-0.1, 0.1);
    this.alpha = 1;
    this.gravity = 0.02;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.rotation += this.rotSpeed;
    this.life--;
    this.alpha = Math.max(0, this.life / this.maxLife);

    if (this.type === 'petal' || this.type === 'leaf') {
      this.vx += Math.sin(this.life * 0.05) * 0.02;
      this.vy *= 0.99;
    }
    if (this.type === 'smoke') {
      this.size *= 1.01;
      this.vx *= 0.97;
      this.vy *= 0.97;
    }
  }

  draw(ctx) {
    if (this.alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    switch (this.type) {
      case 'petal':
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'ink':
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * (0.5 + this.alpha * 0.5), 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'spark':
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.size, 0);
        ctx.lineTo(this.size, 0);
        ctx.stroke();
        break;

      case 'leaf':
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size * 1.2, this.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(-this.size, 0);
        ctx.lineTo(this.size, 0);
        ctx.stroke();
        break;

      case 'smoke':
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha * 0.4;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        break;

      default: // circle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
  }

  isDead() {
    return this.life <= 0;
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.ambientTimer = 0;
  }

  emit(x, y, count, config) {
    for (let i = 0; i < count; i++) {
      const vx = Utils.rand(config.vxMin || -2, config.vxMax || 2);
      const vy = Utils.rand(config.vyMin || -3, config.vyMax || 0);
      const life = Utils.randInt(config.lifeMin || 20, config.lifeMax || 60);
      const size = Utils.rand(config.sizeMin || 1, config.sizeMax || 4);
      const color = config.colors
        ? config.colors[Utils.randInt(0, config.colors.length - 1)]
        : config.color || '#fff';
      const p = new Particle(
        x + Utils.rand(-config.spread || 0, config.spread || 0),
        y + Utils.rand(-config.spread || 0, config.spread || 0),
        vx, vy, life, color, size, config.type || 'circle'
      );
      p.gravity = config.gravity !== undefined ? config.gravity : 0.02;
      this.particles.push(p);
    }
  }

  // Zen-themed particle presets
  cherryBlossoms(x, y, count) {
    this.emit(x, y, count || 5, {
      vxMin: -1.5, vxMax: 1.5,
      vyMin: -2, vyMax: -0.5,
      lifeMin: 60, lifeMax: 120,
      sizeMin: 2, sizeMax: 5,
      colors: ['#ffb7c5', '#ff8fa3', '#ffc2d1', '#e8a0bf'],
      type: 'petal',
      spread: 10,
      gravity: 0.01
    });
  }

  inkSplash(x, y, count) {
    this.emit(x, y, count || 8, {
      vxMin: -4, vxMax: 4,
      vyMin: -4, vyMax: 1,
      lifeMin: 15, lifeMax: 40,
      sizeMin: 2, sizeMax: 6,
      colors: ['#1a1a2e', '#2d2d44', '#16213e', '#333'],
      type: 'ink',
      spread: 5,
      gravity: 0.05
    });
  }

  hitSpark(x, y, count) {
    this.emit(x, y, count || 12, {
      vxMin: -6, vxMax: 6,
      vyMin: -6, vyMax: 2,
      lifeMin: 5, lifeMax: 15,
      sizeMin: 3, sizeMax: 8,
      colors: ['#fff', '#ffe0a0', '#ffd700', '#ff8c00'],
      type: 'spark',
      spread: 3,
      gravity: 0.08
    });
  }

  spiritFlare(x, y, count) {
    this.emit(x, y, count || 10, {
      vxMin: -3, vxMax: 3,
      vyMin: -5, vyMax: -1,
      lifeMin: 20, lifeMax: 50,
      sizeMin: 2, sizeMax: 5,
      colors: ['#e8d5b7', '#c9a959', '#fff8dc', '#faf3e8'],
      type: 'circle',
      spread: 8,
      gravity: -0.02
    });
  }

  dustCloud(x, y, count) {
    this.emit(x, y, count || 6, {
      vxMin: -1, vxMax: 1,
      vyMin: -1, vyMax: 0,
      lifeMin: 20, lifeMax: 45,
      sizeMin: 4, sizeMax: 10,
      colors: ['#d4c5a9', '#c9b896', '#b8a88a'],
      type: 'smoke',
      spread: 5,
      gravity: -0.01
    });
  }

  leaves(x, y, count) {
    this.emit(x, y, count || 3, {
      vxMin: -1, vxMax: 1,
      vyMin: -1.5, vyMax: 0,
      lifeMin: 80, lifeMax: 150,
      sizeMin: 2, sizeMax: 4,
      colors: ['#4a7c59', '#5a8c69', '#3d6b4a', '#6b9e5e'],
      type: 'leaf',
      spread: 15,
      gravity: 0.008
    });
  }

  // Ambient particles for map atmosphere
  updateAmbient(mapType, width, height) {
    this.ambientTimer++;
    if (this.ambientTimer % 30 === 0) {
      switch (mapType) {
        case 'temple':
          this.cherryBlossoms(Utils.rand(0, width), -10, 1);
          break;
        case 'bamboo':
          this.leaves(Utils.rand(0, width), -10, 1);
          break;
        case 'mountain':
          if (Math.random() < 0.3) {
            this.emit(Utils.rand(0, width), Utils.rand(0, height * 0.4), 1, {
              vxMin: 0.2, vxMax: 0.8,
              vyMin: -0.1, vyMax: 0.1,
              lifeMin: 100, lifeMax: 200,
              sizeMin: 8, sizeMax: 20,
              color: 'rgba(255,255,255,0.15)',
              type: 'smoke',
              spread: 0,
              gravity: -0.003
            });
          }
          break;
        case 'garden':
          if (Math.random() < 0.5) {
            this.cherryBlossoms(Utils.rand(0, width), -10, 1);
          }
          break;
        case 'void':
          this.emit(Utils.rand(0, width), Utils.rand(0, height), 1, {
            vxMin: -0.3, vxMax: 0.3,
            vyMin: -0.5, vyMax: -0.1,
            lifeMin: 40, lifeMax: 80,
            sizeMin: 1, sizeMax: 3,
            colors: ['#e8d5b7', '#c9a959', '#fff'],
            type: 'circle',
            spread: 0,
            gravity: -0.01
          });
          break;
      }
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].isDead()) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      p.draw(ctx);
    }
  }

  clear() {
    this.particles = [];
  }
}
