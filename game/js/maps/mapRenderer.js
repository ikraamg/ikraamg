// Ensō Fighters — Map Renderer
// Draws beautiful Zen-themed backgrounds and platforms procedurally

class MapRenderer {
  constructor() {
    this.bgCanvas = null;  // Pre-rendered background
    this.bgCtx = null;
    this.currentMap = null;
    this.time = 0;
  }

  loadMap(mapData) {
    this.currentMap = mapData;

    // Pre-render static background
    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.width = mapData.width;
    this.bgCanvas.height = mapData.height;
    this.bgCtx = this.bgCanvas.getContext('2d');
    this.renderStaticBg(mapData);
  }

  renderStaticBg(map) {
    const ctx = this.bgCtx;
    const w = map.width;
    const h = map.height;

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    const skyColors = map.colors.sky;
    skyColors.forEach((c, i) => {
      skyGrad.addColorStop(i / (skyColors.length - 1), c);
    });
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Map-specific background elements
    switch (map.type) {
      case 'temple': this.drawTempleBg(ctx, w, h); break;
      case 'bamboo': this.drawBambooBg(ctx, w, h); break;
      case 'mountain': this.drawMountainBg(ctx, w, h); break;
      case 'garden': this.drawGardenBg(ctx, w, h); break;
      case 'void': this.drawVoidBg(ctx, w, h); break;
    }

    // Draw platforms
    for (const plat of map.platforms) {
      this.drawPlatform(ctx, plat, map);
    }
  }

  // --- Background artwork for each map ---

  drawTempleBg(ctx, w, h) {
    // Moon
    ctx.fillStyle = '#f0e6d3';
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(w * 0.75, 80, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Distant mountains
    ctx.fillStyle = '#2a1540';
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 350);
    ctx.quadraticCurveTo(150, 200, 300, 320);
    ctx.quadraticCurveTo(450, 180, 600, 300);
    ctx.quadraticCurveTo(800, 150, 1000, 280);
    ctx.lineTo(1200, 340);
    ctx.lineTo(1200, 460);
    ctx.lineTo(0, 460);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Temple silhouette (center)
    ctx.fillStyle = '#1a0f2e';
    ctx.globalAlpha = 0.6;
    // Temple roof tiers
    const tx = w / 2;
    for (let i = 0; i < 3; i++) {
      const ty = 250 - i * 45;
      const tw = 160 - i * 30;
      const th = 12;
      ctx.beginPath();
      ctx.moveTo(tx - tw / 2 - 15, ty + th);
      ctx.lineTo(tx - tw / 4, ty);
      ctx.lineTo(tx, ty - 5);
      ctx.lineTo(tx + tw / 4, ty);
      ctx.lineTo(tx + tw / 2 + 15, ty + th);
      ctx.closePath();
      ctx.fill();
      // Walls
      ctx.fillRect(tx - tw / 3, ty + th, tw * 0.66, 40);
    }
    ctx.globalAlpha = 1;

    // Cherry blossom trees (left and right)
    this.drawTree(ctx, 100, 380, '#4a2a2a', '#ffb7c5', 0.5);
    this.drawTree(ctx, 1080, 390, '#4a2a2a', '#ffc2d1', 0.5);

    // Torii gate hint
    ctx.strokeStyle = '#8b2500';
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(550, 360);
    ctx.lineTo(550, 460);
    ctx.moveTo(650, 360);
    ctx.lineTo(650, 460);
    ctx.moveTo(540, 370);
    ctx.lineTo(660, 370);
    ctx.moveTo(535, 362);
    ctx.lineTo(665, 362);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  drawBambooBg(ctx, w, h) {
    // Mist layers
    ctx.fillStyle = 'rgba(200, 220, 200, 0.15)';
    for (let i = 0; i < 5; i++) {
      const my = 200 + i * 40;
      ctx.beginPath();
      ctx.ellipse(w * (0.2 + i * 0.15), my, 200 + i * 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Background bamboo stalks
    for (let i = 0; i < 25; i++) {
      const bx = i * 60 + Utils.rand(-15, 15);
      const depth = Utils.rand(0.2, 0.6);
      ctx.strokeStyle = `rgba(74, 124, 89, ${depth})`;
      ctx.lineWidth = 3 + depth * 4;
      ctx.beginPath();
      ctx.moveTo(bx, h);
      ctx.lineTo(bx + Utils.rand(-5, 5), 30 + Utils.rand(0, 100));
      ctx.stroke();

      // Bamboo nodes
      for (let j = 0; j < 5; j++) {
        const ny = h - 80 * j;
        ctx.strokeStyle = `rgba(60, 100, 70, ${depth})`;
        ctx.lineWidth = depth * 6 + 2;
        ctx.beginPath();
        ctx.moveTo(bx - 3, ny);
        ctx.lineTo(bx + 3, ny);
        ctx.stroke();
      }

      // Leaves
      if (Math.random() < 0.4) {
        ctx.fillStyle = `rgba(80, 140, 80, ${depth * 0.7})`;
        for (let l = 0; l < 3; l++) {
          ctx.save();
          ctx.translate(bx + Utils.rand(-5, 5), Utils.rand(50, 200));
          ctx.rotate(Utils.rand(-0.5, 0.5));
          ctx.beginPath();
          ctx.ellipse(0, 0, 12, 3, Utils.rand(-1, 1), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Light rays
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#ffffcc';
    for (let i = 0; i < 4; i++) {
      const rx = Utils.rand(100, w - 100);
      ctx.beginPath();
      ctx.moveTo(rx - 5, 0);
      ctx.lineTo(rx + 15, 0);
      ctx.lineTo(rx + 30, h);
      ctx.lineTo(rx - 20, h);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawMountainBg(ctx, w, h) {
    // Far mountains
    ctx.fillStyle = '#6a7a8a';
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(0, 350);
    ctx.lineTo(200, 150);
    ctx.lineTo(350, 280);
    ctx.lineTo(500, 120);
    ctx.lineTo(700, 250);
    ctx.lineTo(850, 100);
    ctx.lineTo(1000, 300);
    ctx.lineTo(1000, 460);
    ctx.lineTo(0, 460);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Mid mountains
    ctx.fillStyle = '#5a6a7a';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.lineTo(150, 250);
    ctx.lineTo(300, 350);
    ctx.lineTo(500, 200);
    ctx.lineTo(700, 330);
    ctx.lineTo(900, 180);
    ctx.lineTo(1000, 380);
    ctx.lineTo(1000, 460);
    ctx.lineTo(0, 460);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Snow caps
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(480, 200);
    ctx.lineTo(500, 120);
    ctx.lineTo(520, 200);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(830, 180);
    ctx.lineTo(850, 100);
    ctx.lineTo(870, 180);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Sun
    ctx.fillStyle = '#fff8dc';
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(800, 60, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Pine trees on ledges
    this.drawPine(ctx, 120, 440, 0.6);
    this.drawPine(ctx, 870, 435, 0.7);
    this.drawPine(ctx, 50, 445, 0.4);
    this.drawPine(ctx, 940, 440, 0.5);
  }

  drawGardenBg(ctx, w, h) {
    // Raked sand patterns
    ctx.strokeStyle = '#c0b090';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 30; i++) {
      const y = 465 + i * 3;
      ctx.beginPath();
      for (let x = 0; x < w; x += 5) {
        const wave = Math.sin(x * 0.02 + i * 0.5) * 2;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Background wall
    ctx.fillStyle = '#c9b896';
    ctx.globalAlpha = 0.3;
    ctx.fillRect(0, 120, w, 8);
    ctx.globalAlpha = 1;

    // Wall texture
    ctx.strokeStyle = '#b0a080';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.2;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Moss rocks
    this.drawRock(ctx, 150, 440, 25, '#6a7a6a');
    this.drawRock(ctx, 500, 445, 18, '#5a6a5a');
    this.drawRock(ctx, 850, 438, 22, '#7a8a7a');

    // Bonsai tree
    this.drawBonsai(ctx, 550, 130);

    // Stone lantern background
    ctx.fillStyle = '#9a9a8a';
    ctx.globalAlpha = 0.4;
    ctx.fillRect(270, 200, 12, 30);
    ctx.fillRect(265, 195, 22, 8);
    ctx.fillRect(268, 230, 16, 6);
    ctx.fillRect(270, 200, 12, 30);
    // Same on right
    ctx.fillRect(818, 200, 12, 30);
    ctx.fillRect(813, 195, 22, 8);
    ctx.fillRect(816, 230, 16, 6);
    ctx.globalAlpha = 1;

    // Cherry blossom
    this.drawTree(ctx, 950, 200, '#5a3a2a', '#ffb7c5', 0.8);
  }

  drawVoidBg(ctx, w, h) {
    // Cosmic void with ensō patterns
    // Stars
    for (let i = 0; i < 80; i++) {
      const sx = Utils.rand(0, w);
      const sy = Utils.rand(0, h);
      const brightness = Utils.rand(0.2, 0.8);
      ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      ctx.fillRect(sx, sy, Utils.rand(1, 2), Utils.rand(1, 2));
    }

    // Ensō circles (background decorative)
    ctx.globalAlpha = 0.06;
    Utils.drawEnso(ctx, w / 2, h / 2, 180, '#c9a959', 4, 0.2);
    Utils.drawEnso(ctx, w / 2, h / 2, 120, '#e8d5b7', 3, 1.5);
    Utils.drawEnso(ctx, w / 2, h / 2, 60, '#fff', 2, 2.8);
    ctx.globalAlpha = 1;

    // Kanji watermarks
    ctx.globalAlpha = 0.04;
    Utils.drawKanji(ctx, '空', w * 0.3, h * 0.3, 80, '#e8d5b7');
    Utils.drawKanji(ctx, '無', w * 0.7, h * 0.6, 60, '#c9a959');
    Utils.drawKanji(ctx, '道', w * 0.5, h * 0.15, 50, '#fff');
    ctx.globalAlpha = 1;

    // Nebula wisps
    ctx.globalAlpha = 0.05;
    const nebGrad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, 300);
    nebGrad.addColorStop(0, '#4a2d6e');
    nebGrad.addColorStop(0.5, '#2d1b4e');
    nebGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = nebGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  // --- Helper draw functions ---

  drawTree(ctx, x, y, trunkColor, leafColor, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Trunk
    ctx.strokeStyle = trunkColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-10, -40, -20, -80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(15, -50, 25, -90);
    ctx.stroke();

    // Foliage / blossoms
    ctx.fillStyle = leafColor;
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 15; i++) {
      ctx.beginPath();
      ctx.arc(
        Utils.rand(-40, 40),
        Utils.rand(-120, -50),
        Utils.rand(5, 15),
        0, Math.PI * 2
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawPine(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Trunk
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(-3, -20, 6, 30);

    // Layers
    ctx.fillStyle = '#2a4a2a';
    for (let i = 0; i < 4; i++) {
      const ly = -25 - i * 18;
      const lw = 22 - i * 4;
      ctx.beginPath();
      ctx.moveTo(0, ly - 15);
      ctx.lineTo(-lw, ly);
      ctx.lineTo(lw, ly);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  drawRock(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.quadraticCurveTo(x - size * 0.8, y - size * 0.9, x, y - size * 0.7);
    ctx.quadraticCurveTo(x + size * 0.8, y - size * 0.9, x + size, y);
    ctx.closePath();
    ctx.fill();

    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.arc(x - size * 0.2, y - size * 0.4, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBonsai(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Pot
    ctx.fillStyle = '#6a4a3a';
    ctx.fillRect(-15, 0, 30, 12);
    ctx.fillRect(-18, -2, 36, 4);

    // Trunk
    ctx.strokeStyle = '#4a2a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -20, 5, -35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, -25);
    ctx.quadraticCurveTo(20, -30, 22, -28);
    ctx.stroke();

    // Foliage
    ctx.fillStyle = '#3a6a3a';
    ctx.beginPath();
    ctx.arc(5, -40, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, -32, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-5, -35, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // --- Platform rendering ---

  drawPlatform(ctx, plat, map) {
    if (plat.oneWay) {
      // One-way: thin wooden/stone platform
      ctx.fillStyle = map.colors.platformTop;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

      // Top edge highlight
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(plat.x, plat.y, plat.w, 2);

      // Wood grain / stone texture
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 1;
      for (let x = plat.x + 10; x < plat.x + plat.w; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, plat.y + 2);
        ctx.lineTo(x, plat.y + plat.h);
        ctx.stroke();
      }
    } else {
      // Solid: thick ground/wall
      const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
      grad.addColorStop(0, map.colors.groundTop);
      grad.addColorStop(1, map.colors.ground);
      ctx.fillStyle = grad;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

      // Top edge
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(plat.x, plat.y, plat.w, 3);

      // Texture dots
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      for (let i = 0; i < plat.w * plat.h / 200; i++) {
        ctx.fillRect(
          plat.x + Utils.rand(0, plat.w),
          plat.y + Utils.rand(0, plat.h),
          2, 2
        );
      }
    }
  }

  // --- Runtime rendering ---

  drawBackground(ctx) {
    if (this.bgCanvas) {
      ctx.drawImage(this.bgCanvas, 0, 0);
    }
  }

  drawForeground(ctx) {
    if (!this.currentMap) return;
    this.time++;

    // Animated foreground elements per map type
    switch (this.currentMap.type) {
      case 'temple':
        // Fireflies
        if (this.time % 3 === 0) {
          ctx.fillStyle = '#ffd700';
          for (let i = 0; i < 3; i++) {
            const fx = Math.sin(this.time * 0.01 + i * 2) * 200 + this.currentMap.width / 2;
            const fy = 300 + Math.cos(this.time * 0.015 + i * 3) * 80;
            ctx.globalAlpha = 0.3 + Math.sin(this.time * 0.05 + i) * 0.3;
            ctx.beginPath();
            ctx.arc(fx, fy, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        break;

      case 'void':
        // Pulsing ensō
        ctx.globalAlpha = 0.03 + Math.sin(this.time * 0.02) * 0.02;
        Utils.drawEnso(ctx,
          this.currentMap.width / 2,
          this.currentMap.height / 2,
          150 + Math.sin(this.time * 0.01) * 20,
          '#c9a959', 3,
          this.time * 0.005
        );
        ctx.globalAlpha = 1;
        break;
    }
  }
}
