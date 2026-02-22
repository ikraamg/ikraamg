// Ensō Fighters — Character definitions
// Each character has a unique Zen-inspired fighting style

const Characters = [
  // === KŌAN — The Wandering Monk ===
  {
    id: 'koan',
    name: 'Kōan',
    title: 'The Wandering Monk',
    philosophy: '"What is the sound of one hand striking?"',
    hp: 100,
    speed: 3.5,
    jumpForce: -10.5,
    weight: 1,
    width: 40,
    height: 64,
    colors: {
      body: '#c47a2b',     // saffron robe
      skin: '#e8c9a0',
      legs: '#8b6914',
      eyes: '#1a1a2e',
      energy: '#ffd700',
      accent: '#ff8c00'
    },
    attacks: {
      combo: [
        {
          name: 'Palm Strike',
          damage: 8,
          knockback: 4,
          hitstun: 150,
          duration: 250,
          startup: 40,
          active: 80,
          cooldown: 200,
          hitbox: { x: 30, y: 15, w: 28, h: 30 },
          lunge: 2,
          effect: 'ink'
        },
        {
          name: 'Tiger Claw',
          damage: 10,
          knockback: 5,
          hitstun: 180,
          duration: 280,
          startup: 50,
          active: 70,
          cooldown: 220,
          hitbox: { x: 25, y: 10, w: 35, h: 35 },
          lunge: 3
        },
        {
          name: 'Dragon Fist',
          damage: 15,
          knockback: 8,
          hitstun: 250,
          duration: 350,
          startup: 80,
          active: 60,
          cooldown: 400,
          hitbox: { x: 20, y: 5, w: 40, h: 40 },
          lunge: 5,
          effect: 'ink'
        }
      ],
      special: {
        name: 'Enlightenment Palm',
        damage: 22,
        knockback: 12,
        hitstun: 350,
        duration: 500,
        startup: 100,
        active: 100,
        cooldown: 600,
        hitbox: { x: 15, y: 0, w: 50, h: 55 },
        lunge: 6,
        effect: 'ink',
        projectile: false
      }
    },
    draw(ctx, fighter) {
      const cx = fighter.x + fighter.width / 2;
      const cy = fighter.y;
      const c = fighter.colors;

      ctx.save();
      ctx.translate(cx, cy);
      if (fighter.facing === DIR.LEFT) ctx.scale(-1, 1);

      const bob = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 2 : 0;
      const atkLean = fighter.state === 'attacking' ? 3 : 0;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.ellipse(0, fighter.height, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Robe (body)
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.moveTo(-14, 15 + bob);
      ctx.lineTo(-18, fighter.height - 4);
      ctx.lineTo(18, fighter.height - 4);
      ctx.lineTo(14, 15 + bob);
      ctx.closePath();
      ctx.fill();

      // Robe sash
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 28 + bob);
      ctx.lineTo(12, 28 + bob);
      ctx.stroke();

      // Arms
      ctx.fillStyle = c.skin;
      const armY = 22 + bob;
      if (fighter.state === 'attacking') {
        // Extended punch arm
        ctx.fillRect(8 + atkLean, armY - 4, 24, 8);
        // Back arm
        ctx.fillRect(-15, armY - 3, 10, 7);
      } else if (fighter.guarding) {
        // Crossed arms
        ctx.fillRect(-5, armY - 6, 10, 8);
        ctx.fillRect(-3, armY - 4, 10, 8);
      } else {
        // Resting arms
        ctx.fillRect(10, armY - 3, 8, 7);
        ctx.fillRect(-18, armY - 3, 8, 7);
      }

      // Head
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(0, 8 + bob, 11, 0, Math.PI * 2);
      ctx.fill();

      // Bald head shine
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(-3, 4 + bob, 5, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = c.eyes;
      if (fighter.state === 'hitstun') {
        ctx.fillText('x', 2, 9 + bob);
        ctx.fillText('x', 7, 9 + bob);
      } else {
        ctx.fillRect(3, 6 + bob, 3, 3);
        ctx.fillRect(-1, 6 + bob, 3, 3);
      }

      // Legs
      const legOff = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 5 : 0;
      ctx.fillStyle = c.legs;
      ctx.fillRect(-9, fighter.height - 14, 8, 14 + legOff);
      ctx.fillRect(1, fighter.height - 14, 8, 14 - legOff);

      // Sandals
      ctx.fillStyle = '#654321';
      ctx.fillRect(-10, fighter.height - 2 + legOff, 10, 3);
      ctx.fillRect(0, fighter.height - 2 - legOff, 10, 3);

      // Special attack aura
      if (fighter.state === 'attacking' && fighter.currentAttack &&
          fighter.currentAttack.name === 'Enlightenment Palm') {
        ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.01) * 0.2;
        Utils.drawEnso(ctx, 8, 20, 25, c.energy, 3, Date.now() * 0.003);
        ctx.globalAlpha = 1;
      }

      // Guard ensō
      if (fighter.guarding) {
        ctx.globalAlpha = 0.4;
        Utils.drawEnso(ctx, 0, 30, 24, '#fff', 2, fighter.animFrame * 0.05);
      }

      ctx.restore();
    }
  },

  // === SŌRIN — The Bamboo Blade ===
  {
    id: 'sorin',
    name: 'Sōrin',
    title: 'The Bamboo Blade',
    philosophy: '"The reed bends but does not break."',
    hp: 90,
    speed: 4,
    jumpForce: -11,
    weight: 0.9,
    width: 38,
    height: 62,
    colors: {
      body: '#2d5a27',     // forest green
      skin: '#d4b896',
      legs: '#1a3a15',
      eyes: '#1a1a2e',
      energy: '#7fff00',
      accent: '#228b22'
    },
    attacks: {
      combo: [
        {
          name: 'Reed Slash',
          damage: 7,
          knockback: 3,
          hitstun: 120,
          duration: 200,
          startup: 30,
          active: 90,
          cooldown: 150,
          hitbox: { x: 25, y: 5, w: 35, h: 20 },
          lunge: 3
        },
        {
          name: 'Bamboo Strike',
          damage: 9,
          knockback: 5,
          hitstun: 160,
          duration: 240,
          startup: 40,
          active: 80,
          cooldown: 180,
          hitbox: { x: 20, y: 0, w: 40, h: 50 },
          lunge: 2
        },
        {
          name: 'Wind Cutter',
          damage: 14,
          knockback: 7,
          hitstun: 220,
          duration: 300,
          startup: 60,
          active: 70,
          cooldown: 350,
          hitbox: { x: 15, y: 0, w: 45, h: 55 },
          lunge: 4,
          effect: 'ink'
        }
      ],
      special: {
        name: 'Storm of Leaves',
        damage: 18,
        knockback: 10,
        hitstun: 300,
        duration: 450,
        startup: 80,
        active: 120,
        cooldown: 550,
        hitbox: { x: 10, y: 0, w: 55, h: 60 },
        lunge: 8,
        effect: 'ink'
      }
    },
    draw(ctx, fighter) {
      const cx = fighter.x + fighter.width / 2;
      const cy = fighter.y;
      const c = fighter.colors;

      ctx.save();
      ctx.translate(cx, cy);
      if (fighter.facing === DIR.LEFT) ctx.scale(-1, 1);

      const bob = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 2 : 0;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.ellipse(0, fighter.height, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body (slim tunic)
      ctx.fillStyle = c.body;
      ctx.fillRect(-10, 14 + bob, 20, 34);

      // Belt
      ctx.fillStyle = '#4a3728';
      ctx.fillRect(-11, 30 + bob, 22, 4);

      // Bamboo sword (always drawn)
      ctx.strokeStyle = '#8B7355';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      if (fighter.state === 'attacking') {
        // Sword swing arc
        const swingAngle = -0.8 + (fighter.attackTimer / 300) * 2.5;
        ctx.save();
        ctx.translate(6, 22 + bob);
        ctx.rotate(swingAngle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(35, -5);
        ctx.stroke();
        // Blade tip
        ctx.fillStyle = '#a0d050';
        ctx.fillRect(30, -7, 6, 4);
        ctx.restore();
      } else {
        // Resting position
        ctx.beginPath();
        ctx.moveTo(8, 25 + bob);
        ctx.lineTo(15, -5 + bob);
        ctx.stroke();
      }

      // Head
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(0, 8 + bob, 10, 0, Math.PI * 2);
      ctx.fill();

      // Hair (tied back)
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.arc(0, 5 + bob, 10, -Math.PI, 0);
      ctx.fill();
      // Hair tie
      ctx.fillRect(-2, -3 + bob, 4, 4);
      ctx.beginPath();
      ctx.moveTo(0, -3 + bob);
      ctx.lineTo(-8, -8 + bob);
      ctx.lineTo(-5, -2 + bob);
      ctx.stroke();

      // Eyes
      ctx.fillStyle = c.eyes;
      ctx.fillRect(3, 7 + bob, 3, 2);
      ctx.fillRect(-1, 7 + bob, 3, 2);

      // Arms
      ctx.fillStyle = c.skin;
      ctx.fillRect(10, 18 + bob, 7, 6);
      ctx.fillRect(-17, 18 + bob, 7, 6);

      // Legs
      const legOff = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 6 : 0;
      ctx.fillStyle = c.legs;
      ctx.fillRect(-9, fighter.height - 16, 7, 16 + legOff);
      ctx.fillRect(2, fighter.height - 16, 7, 16 - legOff);

      // Boots
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(-10, fighter.height - 3 + legOff, 9, 4);
      ctx.fillRect(1, fighter.height - 3 - legOff, 9, 4);

      // Guard effect
      if (fighter.guarding) {
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = c.energy;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 30, 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  },

  // === ISHI — The Stone Fist ===
  {
    id: 'ishi',
    name: 'Ishi',
    title: 'The Stone Fist',
    philosophy: '"Be as the mountain — unmoved."',
    hp: 130,
    speed: 2.5,
    jumpForce: -9,
    weight: 1.4,
    width: 48,
    height: 68,
    colors: {
      body: '#696969',     // stone gray
      skin: '#c4a882',
      legs: '#4a4a4a',
      eyes: '#1a1a2e',
      energy: '#b0b0b0',
      accent: '#808080'
    },
    attacks: {
      combo: [
        {
          name: 'Boulder Punch',
          damage: 12,
          knockback: 6,
          hitstun: 200,
          duration: 350,
          startup: 70,
          active: 100,
          cooldown: 300,
          hitbox: { x: 30, y: 10, w: 30, h: 35 },
          lunge: 1
        },
        {
          name: 'Earth Hammer',
          damage: 15,
          knockback: 8,
          hitstun: 260,
          duration: 400,
          startup: 90,
          active: 90,
          cooldown: 350,
          hitbox: { x: 20, y: 0, w: 40, h: 50 },
          lunge: 2,
          effect: 'ink'
        },
        {
          name: 'Avalanche Drop',
          damage: 20,
          knockback: 12,
          hitstun: 350,
          duration: 500,
          startup: 120,
          active: 80,
          cooldown: 500,
          hitbox: { x: 10, y: -5, w: 50, h: 60 },
          lunge: 3,
          effect: 'ink'
        }
      ],
      special: {
        name: 'Tectonic Slam',
        damage: 30,
        knockback: 15,
        hitstun: 400,
        duration: 600,
        startup: 150,
        active: 100,
        cooldown: 800,
        hitbox: { x: 0, y: 10, w: 60, h: 50 },
        lunge: 0,
        effect: 'ink'
      }
    },
    draw(ctx, fighter) {
      const cx = fighter.x + fighter.width / 2;
      const cy = fighter.y;
      const c = fighter.colors;

      ctx.save();
      ctx.translate(cx, cy);
      if (fighter.facing === DIR.LEFT) ctx.scale(-1, 1);

      const bob = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 1.5 : 0;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(0, fighter.height, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body (massive)
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.moveTo(-20, 16 + bob);
      ctx.lineTo(-22, fighter.height - 8);
      ctx.lineTo(22, fighter.height - 8);
      ctx.lineTo(20, 16 + bob);
      ctx.closePath();
      ctx.fill();

      // Stone pattern on body
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-15, 25 + bob);
      ctx.lineTo(5, 28 + bob);
      ctx.moveTo(-10, 35 + bob);
      ctx.lineTo(15, 33 + bob);
      ctx.stroke();

      // Rope belt
      ctx.strokeStyle = '#8B7355';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-20, 32 + bob);
      ctx.lineTo(20, 32 + bob);
      ctx.stroke();

      // Arms (huge)
      ctx.fillStyle = c.skin;
      if (fighter.state === 'attacking') {
        ctx.fillRect(14, 18 + bob, 26, 14);
        // Giant fist
        ctx.fillStyle = c.body;
        ctx.fillRect(34, 15 + bob, 14, 18);
        ctx.fillStyle = c.skin;
        ctx.fillRect(-20, 20 + bob, 10, 10);
      } else {
        ctx.fillRect(16, 20 + bob, 12, 12);
        ctx.fillRect(-22, 20 + bob, 12, 12);
      }

      // Head
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(0, 10 + bob, 13, 0, Math.PI * 2);
      ctx.fill();

      // Brow ridge
      ctx.fillStyle = '#a08060';
      ctx.fillRect(-10, 3 + bob, 20, 5);

      // Eyes
      ctx.fillStyle = c.eyes;
      ctx.fillRect(4, 8 + bob, 4, 3);
      ctx.fillRect(-3, 8 + bob, 4, 3);

      // Jaw
      ctx.fillStyle = c.skin;
      ctx.fillRect(-8, 16 + bob, 16, 4);

      // Legs (thick)
      const legOff = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 4 : 0;
      ctx.fillStyle = c.legs;
      ctx.fillRect(-14, fighter.height - 18, 12, 18 + legOff);
      ctx.fillRect(2, fighter.height - 18, 12, 18 - legOff);

      // Stone feet
      ctx.fillStyle = '#555';
      ctx.fillRect(-16, fighter.height - 3 + legOff, 14, 5);
      ctx.fillRect(0, fighter.height - 3 - legOff, 14, 5);

      // Guard: stone armor glow
      if (fighter.guarding) {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#888';
        ctx.fillRect(-22, 14 + bob, 44, fighter.height - 20);
        ctx.strokeStyle = '#aaa';
        ctx.lineWidth = 2;
        ctx.strokeRect(-22, 14 + bob, 44, fighter.height - 20);
      }

      ctx.restore();
    }
  },

  // === KASUMI — The Mist Walker ===
  {
    id: 'kasumi',
    name: 'Kasumi',
    title: 'The Mist Walker',
    philosophy: '"Form is emptiness; emptiness is form."',
    hp: 80,
    speed: 4.5,
    jumpForce: -12,
    weight: 0.75,
    width: 36,
    height: 60,
    colors: {
      body: '#4a5568',     // twilight blue-gray
      skin: '#f0d9b5',
      legs: '#2d3748',
      eyes: '#5b8fa8',
      energy: '#87ceeb',
      accent: '#b0c4de'
    },
    attacks: {
      combo: [
        {
          name: 'Mist Touch',
          damage: 6,
          knockback: 3,
          hitstun: 100,
          duration: 180,
          startup: 25,
          active: 90,
          cooldown: 120,
          hitbox: { x: 25, y: 12, w: 30, h: 25 },
          lunge: 4
        },
        {
          name: 'Phantom Step',
          damage: 8,
          knockback: 4,
          hitstun: 140,
          duration: 220,
          startup: 30,
          active: 80,
          cooldown: 160,
          hitbox: { x: 20, y: 8, w: 35, h: 30 },
          lunge: 6
        },
        {
          name: 'Void Strike',
          damage: 12,
          knockback: 6,
          hitstun: 200,
          duration: 280,
          startup: 50,
          active: 70,
          cooldown: 300,
          hitbox: { x: 15, y: 5, w: 40, h: 45 },
          lunge: 5,
          effect: 'ink'
        }
      ],
      special: {
        name: 'Heart Sutra',
        damage: 16,
        knockback: 9,
        hitstun: 280,
        duration: 400,
        startup: 60,
        active: 140,
        cooldown: 500,
        hitbox: { x: 5, y: 0, w: 50, h: 55 },
        lunge: 10,
        effect: 'ink'
      }
    },
    draw(ctx, fighter) {
      const cx = fighter.x + fighter.width / 2;
      const cy = fighter.y;
      const c = fighter.colors;

      ctx.save();
      ctx.translate(cx, cy);
      if (fighter.facing === DIR.LEFT) ctx.scale(-1, 1);

      const bob = fighter.state === 'walking' ? Math.sin(fighter.walkCycle * 1.2) * 2.5 : 0;
      const float = Math.sin(Date.now() * 0.003) * 2; // ethereal floating

      // Shadow (faint for floaty character)
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.beginPath();
      ctx.ellipse(0, fighter.height, 14, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flowing robes
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.moveTo(-12, 14 + bob + float);
      ctx.quadraticCurveTo(-16, fighter.height * 0.6, -14, fighter.height + float);
      ctx.lineTo(14, fighter.height + float);
      ctx.quadraticCurveTo(16, fighter.height * 0.6, 12, 14 + bob + float);
      ctx.closePath();
      ctx.fill();

      // Flowing sleeve trails
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.moveTo(-14, 20 + bob + float);
      ctx.quadraticCurveTo(-22, 35, -18, 45 + float);
      ctx.lineTo(-12, 30 + bob + float);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Head
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(0, 8 + bob + float, 9, 0, Math.PI * 2);
      ctx.fill();

      // Hair (long, flowing)
      ctx.fillStyle = '#1a1a2e';
      ctx.beginPath();
      ctx.arc(0, 5 + bob + float, 10, -Math.PI * 0.9, Math.PI * 0.1);
      ctx.fill();
      // Hair strands
      ctx.strokeStyle = '#1a1a2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 8 + bob + float);
      ctx.quadraticCurveTo(-12, 25, -10, 35 + bob + float);
      ctx.stroke();

      // Eyes (glowing)
      ctx.fillStyle = c.eyes;
      ctx.fillRect(2, 7 + bob + float, 3, 2);
      ctx.fillRect(-2, 7 + bob + float, 3, 2);

      // Arms
      ctx.fillStyle = c.skin;
      if (fighter.state === 'attacking') {
        ctx.fillRect(8, 18 + bob + float, 20, 5);
      } else {
        ctx.fillRect(8, 20 + bob + float, 6, 5);
        ctx.fillRect(-14, 20 + bob + float, 6, 5);
      }

      // Legs (barely visible under robes)
      const legOff = fighter.state === 'walking' ? Math.sin(fighter.walkCycle * 1.2) * 5 : 0;
      ctx.fillStyle = c.legs;
      ctx.fillRect(-7, fighter.height - 10 + float, 6, 10 + legOff);
      ctx.fillRect(1, fighter.height - 10 + float, 6, 10 - legOff);

      // Mist trail
      if (fighter.state === 'walking' || fighter.state === 'attacking') {
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = '#87ceeb';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(
            -fighter.facing * (8 + i * 6) + Utils.rand(-3, 3),
            fighter.height * 0.6 + Utils.rand(-5, 5),
            Utils.rand(4, 8), 0, Math.PI * 2
          );
          ctx.fill();
        }
      }

      // Guard: mist barrier
      if (fighter.guarding) {
        ctx.globalAlpha = 0.25;
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = c.energy;
          ctx.beginPath();
          ctx.arc(
            Utils.rand(-15, 15),
            Utils.rand(5, fighter.height - 5),
            Utils.rand(5, 12), 0, Math.PI * 2
          );
          ctx.fill();
        }
      }

      ctx.restore();
    }
  },

  // === ENSO — The Void Painter ===
  {
    id: 'enso',
    name: 'Ensō',
    title: 'The Void Painter',
    philosophy: '"In the circle, all things begin and end."',
    hp: 95,
    speed: 3.2,
    jumpForce: -10,
    weight: 1,
    width: 40,
    height: 64,
    colors: {
      body: '#1a1a2e',     // deep void
      skin: '#dcc8a0',
      legs: '#0f0f1a',
      eyes: '#c9a959',
      energy: '#e8d5b7',
      accent: '#c9a959'
    },
    attacks: {
      combo: [
        {
          name: 'Ink Stroke',
          damage: 9,
          knockback: 4,
          hitstun: 160,
          duration: 260,
          startup: 45,
          active: 85,
          cooldown: 200,
          hitbox: { x: 28, y: 10, w: 30, h: 30 },
          lunge: 2,
          effect: 'ink'
        },
        {
          name: 'Calligraphy Slash',
          damage: 11,
          knockback: 6,
          hitstun: 190,
          duration: 300,
          startup: 55,
          active: 75,
          cooldown: 250,
          hitbox: { x: 20, y: 5, w: 38, h: 40 },
          lunge: 3,
          effect: 'ink'
        },
        {
          name: 'Circle of Void',
          damage: 16,
          knockback: 9,
          hitstun: 270,
          duration: 380,
          startup: 75,
          active: 90,
          cooldown: 400,
          hitbox: { x: 10, y: 0, w: 45, h: 55 },
          lunge: 2,
          effect: 'ink'
        }
      ],
      special: {
        name: 'Great Ensō',
        damage: 20,
        knockback: 11,
        hitstun: 330,
        duration: 550,
        startup: 90,
        active: 130,
        cooldown: 650,
        hitbox: { x: -10, y: -10, w: 60, h: 70 },
        lunge: 0,
        effect: 'ink'
      }
    },
    draw(ctx, fighter) {
      const cx = fighter.x + fighter.width / 2;
      const cy = fighter.y;
      const c = fighter.colors;

      ctx.save();
      ctx.translate(cx, cy);
      if (fighter.facing === DIR.LEFT) ctx.scale(-1, 1);

      const bob = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 2 : 0;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(0, fighter.height, 17, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dark robe
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.moveTo(-14, 14 + bob);
      ctx.lineTo(-16, fighter.height - 2);
      ctx.lineTo(16, fighter.height - 2);
      ctx.lineTo(14, 14 + bob);
      ctx.closePath();
      ctx.fill();

      // Ensō symbol on robe
      ctx.globalAlpha = 0.3;
      Utils.drawEnso(ctx, 0, 35 + bob, 10, c.energy, 2, 0.5);
      ctx.globalAlpha = 1;

      // Brush (weapon)
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 3;
      if (fighter.state === 'attacking') {
        // Sweeping brush stroke
        ctx.beginPath();
        ctx.moveTo(5, 15 + bob);
        ctx.lineTo(30, 10 + bob);
        ctx.stroke();
        // Brush tip ink
        ctx.fillStyle = c.eyes;
        ctx.beginPath();
        ctx.arc(31, 10 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(10, 18 + bob);
        ctx.lineTo(18, 0 + bob);
        ctx.stroke();
      }

      // Head
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(0, 8 + bob, 10, 0, Math.PI * 2);
      ctx.fill();

      // Hat (ink painter hat)
      ctx.fillStyle = '#1a1a2e';
      ctx.beginPath();
      ctx.moveTo(-14, 6 + bob);
      ctx.lineTo(0, -6 + bob);
      ctx.lineTo(14, 6 + bob);
      ctx.closePath();
      ctx.fill();

      // Eyes (golden)
      ctx.fillStyle = c.eyes;
      ctx.fillRect(3, 7 + bob, 3, 3);
      ctx.fillRect(-2, 7 + bob, 3, 3);

      // Arms
      ctx.fillStyle = c.body;
      ctx.fillRect(11, 18 + bob, 8, 6);
      ctx.fillRect(-16, 18 + bob, 8, 6);

      // Legs
      const legOff = fighter.state === 'walking' ? Math.sin(fighter.walkCycle) * 5 : 0;
      ctx.fillStyle = c.legs;
      ctx.fillRect(-8, fighter.height - 14, 7, 14 + legOff);
      ctx.fillRect(1, fighter.height - 14, 7, 14 - legOff);

      // Special: giant ensō drawn in air
      if (fighter.state === 'attacking' && fighter.currentAttack &&
          fighter.currentAttack.name === 'Great Ensō') {
        ctx.globalAlpha = 0.6;
        const progress = 1 - (fighter.attackTimer / fighter.currentAttack.duration);
        ctx.strokeStyle = c.energy;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 25, 30, 0, Math.PI * 2 * progress);
        ctx.stroke();
      }

      // Guard
      if (fighter.guarding) {
        ctx.globalAlpha = 0.4;
        Utils.drawEnso(ctx, 0, 30, 22, c.energy, 3, Date.now() * 0.002);
      }

      ctx.restore();
    }
  }
];
