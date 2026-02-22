// Ensō Fighters — Collision detection (hitbox system)
const Collision = {
  // Check if an attack hitbox connects with a target's hurtbox
  checkAttackHit(attacker, target) {
    if (!attacker.activeHitbox || target.invincible) return null;

    const hitbox = attacker.getWorldHitbox();
    const hurtbox = target.getHurtbox();

    if (Utils.rectOverlap(hitbox, hurtbox)) {
      return {
        attacker,
        target,
        hitbox,
        damage: attacker.activeHitbox.damage,
        knockback: attacker.activeHitbox.knockback || KNOCKBACK_BASE,
        hitstun: attacker.activeHitbox.hitstun || HITSTUN_BASE,
        direction: attacker.facing,
        hitX: (hitbox.x + hitbox.w / 2 + hurtbox.x + hurtbox.w / 2) / 2,
        hitY: (hitbox.y + hitbox.h / 2 + hurtbox.y + hurtbox.h / 2) / 2
      };
    }
    return null;
  },

  // Check projectile vs fighter
  checkProjectileHit(projectile, target) {
    if (target.invincible || projectile.owner === target) return null;

    const pBox = {
      x: projectile.x, y: projectile.y,
      w: projectile.width, h: projectile.height
    };
    const hurtbox = target.getHurtbox();

    if (Utils.rectOverlap(pBox, hurtbox)) {
      return {
        projectile,
        target,
        damage: projectile.damage,
        knockback: projectile.knockback || KNOCKBACK_BASE * 0.8,
        hitstun: projectile.hitstun || HITSTUN_BASE * 0.7,
        direction: projectile.vx > 0 ? DIR.RIGHT : DIR.LEFT,
        hitX: (pBox.x + pBox.w / 2 + hurtbox.x + hurtbox.w / 2) / 2,
        hitY: (pBox.y + pBox.h / 2 + hurtbox.y + hurtbox.h / 2) / 2
      };
    }
    return null;
  },

  // Resolve a hit
  resolveHit(hit, particles, camera, audioManager) {
    const { target, damage, knockback, hitstun, direction, hitX, hitY } = hit;

    if (target.guarding) {
      // Blocked — reduced damage, less knockback, no hitstun
      target.hp -= damage * GUARD_DAMAGE_MULT;
      target.energy -= 5;
      Physics.applyKnockback(target, direction, knockback * 0.3, -1);
      particles.inkSplash(hitX, hitY, 4);
      if (audioManager) audioManager.play('guard');
    } else {
      // Clean hit
      target.hp -= damage;
      target.stunTimer = hitstun;
      target.state = 'hitstun';
      Physics.applyKnockback(target, direction, knockback, -knockback * 0.5);

      // Hit effects
      particles.hitSpark(hitX, hitY, 10);
      particles.inkSplash(hitX, hitY, 6);
      camera.addShake(damage * 0.4);
      if (audioManager) audioManager.play('hit');

      // Combo tracking
      if (hit.attacker) {
        hit.attacker.comboCount++;
        hit.attacker.lastHitTime = Date.now();
      }
    }

    target.hp = Math.max(0, target.hp);

    if (target.hp <= 0) {
      target.state = 'ko';
      target.ko = true;
      particles.spiritFlare(target.x + target.width / 2, target.y + target.height / 2, 20);
      camera.addShake(8);
      if (audioManager) audioManager.play('ko');
    }
  }
};
