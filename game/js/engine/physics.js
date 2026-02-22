// Ensō Fighters — Physics engine
const Physics = {
  applyGravity(entity) {
    if (!entity.grounded) {
      entity.vy += GRAVITY;
    }
  },

  applyFriction(entity) {
    if (entity.grounded) {
      entity.vx *= GROUND_FRICTION;
    } else {
      entity.vx *= AIR_FRICTION;
    }
  },

  applyVelocity(entity) {
    entity.x += entity.vx;
    entity.y += entity.vy;
  },

  checkPlatformCollisions(entity, platforms) {
    entity.grounded = false;

    for (const plat of platforms) {
      // Skip one-way platforms if moving upward
      if (plat.oneWay && entity.vy < 0) continue;

      // Skip if pressing down on one-way platform
      if (plat.oneWay && entity.dropThrough) continue;

      const entityBottom = entity.y + entity.height;
      const entityPrevBottom = entityBottom - entity.vy;

      // Check if entity is above or at platform level
      if (entity.x + entity.width > plat.x &&
          entity.x < plat.x + plat.w) {
        // Landing on top
        if (entityPrevBottom <= plat.y + 2 && entityBottom >= plat.y) {
          entity.y = plat.y - entity.height;
          entity.vy = 0;
          entity.grounded = true;
          entity.currentPlatform = plat;
        }
        // Non-one-way platform collisions (walls and ceilings)
        else if (!plat.oneWay) {
          // Hitting ceiling
          if (entity.y < plat.y + plat.h && entity.y + entity.height > plat.y + plat.h &&
              entity.vy < 0) {
            entity.y = plat.y + plat.h;
            entity.vy = 0;
          }
          // Side collisions
          if (entityBottom > plat.y + 4 && entity.y < plat.y + plat.h - 4) {
            // From left
            if (entity.x + entity.width > plat.x && entity.x < plat.x &&
                entity.vx > 0) {
              entity.x = plat.x - entity.width;
              entity.vx = 0;
            }
            // From right
            if (entity.x < plat.x + plat.w && entity.x + entity.width > plat.x + plat.w &&
                entity.vx < 0) {
              entity.x = plat.x + plat.w;
              entity.vx = 0;
            }
          }
        }
      }
    }

    // Ground boundary
    return entity.grounded;
  },

  applyKnockback(entity, dirX, force, upForce) {
    entity.vx = dirX * force;
    entity.vy = upForce || -force * 0.6;
    entity.grounded = false;
  }
};
