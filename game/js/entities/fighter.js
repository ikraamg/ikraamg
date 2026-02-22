// Ensō Fighters — Fighter entity
class Fighter {
  constructor(playerIndex, charData, x, y) {
    this.playerIndex = playerIndex;
    this.char = charData;
    this.name = charData.name;

    // Position & size
    this.x = x;
    this.y = y;
    this.width = charData.width || FIGHTER_WIDTH;
    this.height = charData.height || FIGHTER_HEIGHT;

    // Velocity
    this.vx = 0;
    this.vy = 0;

    // State
    this.state = 'idle'; // idle, walking, jumping, attacking, special, hitstun, ko, guarding
    this.facing = DIR.RIGHT;
    this.grounded = false;
    this.currentPlatform = null;
    this.dropThrough = false;

    // Stats
    this.hp = charData.hp || MAX_HP;
    this.maxHp = charData.hp || MAX_HP;
    this.energy = 0;
    this.maxEnergy = MAX_ENERGY;
    this.speed = charData.speed || FIGHTER_SPEED;
    this.jumpForce = charData.jumpForce || JUMP_FORCE;
    this.weight = charData.weight || 1;

    // Combat
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.currentAttack = null;
    this.activeHitbox = null;
    this.comboCount = 0;
    this.comboStep = 0;
    this.lastHitTime = 0;
    this.stunTimer = 0;
    this.invincible = false;
    this.invTimer = 0;
    this.guarding = false;
    this.ko = false;
    this.wins = 0;

    // Animation
    this.animFrame = 0;
    this.animTimer = 0;
    this.animSpeed = 8; // frames per anim tick
    this.walkCycle = 0;

    // Appearance (procedural)
    this.colors = charData.colors;
    this.drawChar = charData.draw; // custom draw function

    // Input state (filled by input manager)
    this.input = {
      left: false, right: false, up: false, down: false,
      attack: false, special: false, jump: false, guard: false,
      attackPressed: false, specialPressed: false, jumpPressed: false
    };
    this.prevInput = { ...this.input };

    // Respawn position
    this.spawnX = x;
    this.spawnY = y;
  }

  getHurtbox() {
    const shrink = 6;
    return {
      x: this.x + shrink,
      y: this.y + 4,
      w: this.width - shrink * 2,
      h: this.height - 4
    };
  }

  getWorldHitbox() {
    if (!this.activeHitbox) return { x: 0, y: 0, w: 0, h: 0 };
    const hb = this.activeHitbox;
    const offsetX = this.facing === DIR.RIGHT ? hb.offsetX : -(hb.offsetX + hb.w - this.width);
    return {
      x: this.x + offsetX,
      y: this.y + hb.offsetY,
      w: hb.w,
      h: hb.h
    };
  }

  handleInput(particles) {
    if (this.ko || this.state === 'hitstun') return;

    // Detect pressed (rising edge)
    this.input.attackPressed = this.input.attack && !this.prevInput.attack;
    this.input.specialPressed = this.input.special && !this.prevInput.special;
    this.input.jumpPressed = this.input.jump && !this.prevInput.jump;

    // Guard
    this.guarding = this.input.guard && this.grounded && this.state !== 'attacking';

    if (this.guarding) {
      this.state = 'guarding';
      this.vx *= 0.5;
      return;
    }

    // Movement
    if (this.state !== 'attacking') {
      if (this.input.left) {
        this.vx = -this.speed;
        this.facing = DIR.LEFT;
        if (this.grounded) this.state = 'walking';
      } else if (this.input.right) {
        this.vx = this.speed;
        this.facing = DIR.RIGHT;
        if (this.grounded) this.state = 'walking';
      } else if (this.grounded) {
        this.state = 'idle';
      }

      // Drop through platform
      this.dropThrough = this.input.down && this.grounded && this.currentPlatform && this.currentPlatform.oneWay;
      if (this.dropThrough) {
        this.y += 2;
        this.grounded = false;
      }
    }

    // Jump
    if (this.input.jumpPressed && this.grounded && this.state !== 'attacking') {
      this.vy = this.jumpForce;
      this.grounded = false;
      this.state = 'jumping';
      particles.dustCloud(this.x + this.width / 2, this.y + this.height, 3);
    }

    // Attack
    if (this.input.attackPressed && this.attackCooldown <= 0) {
      this.startAttack('basic', particles);
    }

    // Special attack
    if (this.input.specialPressed && this.attackCooldown <= 0 && this.energy >= 25) {
      this.startAttack('special', particles);
    }

    // Store previous input
    this.prevInput = { ...this.input };
  }

  startAttack(type, particles) {
    const attacks = this.char.attacks;
    let attack;

    if (type === 'basic') {
      // Combo chain
      const now = Date.now();
      if (now - this.lastHitTime < COMBO_WINDOW && this.comboStep < attacks.combo.length - 1) {
        this.comboStep++;
      } else {
        this.comboStep = 0;
      }
      attack = attacks.combo[this.comboStep];
    } else {
      attack = attacks.special;
      this.energy -= 25;
    }

    if (!attack) return;

    this.state = 'attacking';
    this.currentAttack = attack;
    this.attackTimer = attack.duration;
    this.attackCooldown = attack.cooldown || ATTACK_COOLDOWN;

    // Hitbox becomes active at startup frame
    setTimeout(() => {
      if (this.state === 'attacking' && this.currentAttack === attack) {
        this.activeHitbox = {
          offsetX: attack.hitbox.x,
          offsetY: attack.hitbox.y,
          w: attack.hitbox.w,
          h: attack.hitbox.h,
          damage: attack.damage,
          knockback: attack.knockback,
          hitstun: attack.hitstun
        };
        // Clear hitbox after active frames
        setTimeout(() => {
          this.activeHitbox = null;
        }, attack.active || 80);
      }
    }, attack.startup || 50);

    // Attack movement
    if (attack.lunge) {
      this.vx += this.facing * attack.lunge;
    }

    // Effects
    if (attack.effect === 'ink') {
      particles.inkSplash(
        this.x + this.width / 2 + this.facing * 20,
        this.y + this.height * 0.4,
        4
      );
    }
  }

  update(dt, platforms, particles) {
    // Timers
    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.state = this.grounded ? 'idle' : 'jumping';
        this.currentAttack = null;
        this.activeHitbox = null;
      }
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown -= dt;
    }

    if (this.stunTimer > 0) {
      this.stunTimer -= dt;
      if (this.stunTimer <= 0) {
        this.state = this.grounded ? 'idle' : 'jumping';
      }
    }

    if (this.invTimer > 0) {
      this.invTimer -= dt;
      if (this.invTimer <= 0) this.invincible = false;
    }

    // Energy regen
    if (this.state === 'idle' || this.state === 'walking') {
      this.energy = Math.min(this.maxEnergy, this.energy + ENERGY_REGEN);
    }

    // Combo timeout
    if (Date.now() - this.lastHitTime > COMBO_WINDOW * 2) {
      this.comboCount = 0;
    }

    // Physics
    Physics.applyGravity(this);
    Physics.applyFriction(this);
    Physics.applyVelocity(this);
    Physics.checkPlatformCollisions(this, platforms);

    // Animation
    this.animTimer++;
    if (this.animTimer >= this.animSpeed) {
      this.animTimer = 0;
      this.animFrame++;
    }
    if (this.state === 'walking') {
      this.walkCycle += 0.15;
    }
  }

  draw(ctx) {
    ctx.save();

    // Invincibility flicker
    if (this.invincible && Math.floor(this.invTimer / 30) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // KO fade
    if (this.ko) {
      ctx.globalAlpha = 0.4;
    }

    // Use character-specific draw function
    if (this.drawChar) {
      this.drawChar(ctx, this);
    } else {
      this.drawDefault(ctx);
    }

    ctx.restore();
  }

  drawDefault(ctx) {
    const cx = this.x + this.width / 2;
    const cy = this.y;
    const c = this.colors;

    ctx.save();
    ctx.translate(cx, cy);
    if (this.facing === DIR.LEFT) ctx.scale(-1, 1);

    // Body
    ctx.fillStyle = c.body;
    ctx.fillRect(-this.width / 2, 10, this.width, this.height - 16);

    // Head
    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.arc(0, 8, 10, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = c.eyes || '#1a1a2e';
    ctx.fillRect(2, 5, 3, 3);

    // Legs
    const legOff = this.state === 'walking' ? Math.sin(this.walkCycle) * 5 : 0;
    ctx.fillStyle = c.legs || c.body;
    ctx.fillRect(-8, this.height - 16, 7, 16 + legOff);
    ctx.fillRect(1, this.height - 16, 7, 16 - legOff);

    // Attack visual
    if (this.state === 'attacking' && this.activeHitbox) {
      ctx.strokeStyle = c.energy || '#fff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.6;
      const hb = this.activeHitbox;
      ctx.strokeRect(
        hb.offsetX - this.width / 2,
        hb.offsetY,
        hb.w, hb.h
      );
    }

    // Guard visual
    if (this.guarding) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.4;
      Utils.drawEnso(ctx, 0, this.height / 2, this.width * 0.7, c.energy || '#e8d5b7', 2, this.animFrame * 0.1);
    }

    ctx.restore();
  }

  reset(x, y) {
    this.x = x || this.spawnX;
    this.y = y || this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.maxHp;
    this.energy = 0;
    this.state = 'idle';
    this.ko = false;
    this.stunTimer = 0;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.activeHitbox = null;
    this.comboCount = 0;
    this.comboStep = 0;
    this.invincible = true;
    this.invTimer = 1500;
    this.guarding = false;
  }
}
