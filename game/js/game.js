// Ensō Fighters — Main Game Controller
(function() {
  'use strict';

  // Canvas setup
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // Systems
  const camera = new Camera();
  const particles = new ParticleSystem();
  const inputManager = new InputManager();
  const audioManager = new AudioManager();
  const mapRenderer = new MapRenderer();
  const hud = new HUD();
  const menus = new MenuSystem(inputManager, audioManager);

  // Game state
  let gameState = STATE.TITLE;
  let fighters = [];
  let projectiles = [];
  let currentMap = null;

  // Round state
  let roundNum = 1;
  let roundTime = 60;
  let roundActive = false;
  let roundEndTimer = 0;
  let matchOver = false;

  // Game loop timing
  let lastTime = 0;
  let accumulator = 0;
  let frameCount = 0;

  // Init
  function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Start audio on first interaction
    const startAudio = () => {
      audioManager.init();
      audioManager.resume();
      window.removeEventListener('click', startAudio);
      window.removeEventListener('touchstart', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('click', startAudio);
    window.addEventListener('touchstart', startAudio);
    window.addEventListener('keydown', startAudio);

    // Prevent context menu
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    // Start game loop
    requestAnimationFrame(gameLoop);
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    // Maintain aspect ratio
    const aspect = GAME_WIDTH / GAME_HEIGHT;
    let width = rect.width;
    let height = rect.height;

    if (width / height > aspect) {
      width = height * aspect;
    } else {
      height = width / aspect;
    }

    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
    ctx.imageSmoothingEnabled = false;
  }

  // ==================== GAME LOOP ====================
  function gameLoop(timestamp) {
    const dt = timestamp - lastTime;
    lastTime = timestamp;

    // Prevent spiral of death
    accumulator += Math.min(dt, 100);

    // Fixed timestep physics
    while (accumulator >= FIXED_TIMESTEP) {
      update(FIXED_TIMESTEP);
      accumulator -= FIXED_TIMESTEP;
    }

    // Render
    render(accumulator / FIXED_TIMESTEP);
    frameCount++;

    requestAnimationFrame(gameLoop);
  }

  // ==================== UPDATE ====================
  function update(dt) {
    // Transition check
    const transResult = menus.updateTransition();
    if (transResult) {
      changeState(transResult);
      return;
    }
    if (menus.transitioning) return;

    switch (gameState) {
      case STATE.TITLE:
        updateTitle();
        break;
      case STATE.CHAR_SELECT:
        updateCharSelect();
        break;
      case STATE.MAP_SELECT:
        updateMapSelect();
        break;
      case STATE.CONTROLS:
        updateControls();
        break;
      case STATE.FIGHTING:
        updateFighting(dt);
        break;
      case STATE.PAUSED:
        updatePaused();
        break;
      case STATE.RESULTS:
        updateResults();
        break;
    }
  }

  function updateTitle() {
    const next = menus.updateTitle();
    if (next) {
      menus.startTransition(next);
    }
  }

  function updateCharSelect() {
    const next = menus.updateCharSelect();
    if (next) {
      menus.startTransition(next);
    }
  }

  function updateMapSelect() {
    const next = menus.updateMapSelect();
    if (next === STATE.FIGHTING) {
      menus.startTransition(STATE.FIGHTING);
    } else if (next) {
      menus.startTransition(next);
    }
  }

  function updateControls() {
    const next = menus.updateControls();
    if (next) {
      menus.startTransition(next);
    }
  }

  function updatePaused() {
    const input = menus.getMenuInput(0);
    if (input.start) {
      gameState = STATE.FIGHTING;
      audioManager.play('confirm');
    }
  }

  function updateResults() {
    // Any attack to return to title
    for (let i = 0; i < menus.playerCount; i++) {
      const input = menus.getMenuInput(i);
      if (input.confirm || input.start) {
        audioManager.play('confirm');
        menus.reset();
        menus.startTransition(STATE.TITLE);
        return;
      }
    }
  }

  function updateFighting(dt) {
    // Pause check
    for (let i = 0; i < fighters.length; i++) {
      const rawInput = inputManager.getInput(i);
      if (rawInput.start && !fighters[i]._prevStart) {
        gameState = STATE.PAUSED;
        audioManager.play('select');
        fighters[i]._prevStart = true;
        return;
      }
      fighters[i]._prevStart = rawInput.start;
    }

    if (!roundActive) {
      // Round start countdown
      roundEndTimer -= dt;
      if (roundEndTimer <= 0 && !matchOver) {
        startRound();
      }
      return;
    }

    // Round timer
    roundTime -= dt / 1000;
    if (roundTime <= 0) {
      roundTime = 0;
      endRound();
      return;
    }

    // Update input for each fighter
    for (let i = 0; i < fighters.length; i++) {
      const input = inputManager.getInput(i);
      // If touch player is P1 on touch device
      if (inputManager.isTouchDevice && i === 0) {
        const touchInput = inputManager.getTouchInput();
        fighters[i].input = {
          left: input.left || touchInput.left,
          right: input.right || touchInput.right,
          up: input.up || touchInput.up,
          down: input.down || touchInput.down,
          attack: input.attack || touchInput.attack,
          special: input.special || touchInput.special,
          jump: input.jump || touchInput.jump,
          guard: input.guard || touchInput.guard
        };
      } else {
        fighters[i].input = input;
      }
    }

    // Update fighters
    for (const fighter of fighters) {
      fighter.handleInput(particles);
      fighter.update(dt, currentMap.platforms, particles);

      // Boundary check
      if (fighter.y > currentMap.height + 100) {
        // Fell off map — take damage and respawn
        fighter.hp -= 15;
        if (fighter.hp <= 0) {
          fighter.hp = 0;
          fighter.ko = true;
          fighter.state = 'ko';
          particles.spiritFlare(fighter.x + fighter.width / 2, currentMap.height, 15);
          audioManager.play('ko');
        } else {
          const spawn = currentMap.spawnPoints[fighter.playerIndex % currentMap.spawnPoints.length];
          fighter.x = spawn.x;
          fighter.y = spawn.y - 50;
          fighter.vx = 0;
          fighter.vy = 0;
          fighter.invincible = true;
          fighter.invTimer = 1500;
        }
      }

      // Side boundaries
      fighter.x = Utils.clamp(fighter.x, -20, currentMap.width - fighter.width + 20);
    }

    // Combat: check attack hits
    for (let i = 0; i < fighters.length; i++) {
      for (let j = 0; j < fighters.length; j++) {
        if (i === j) continue;
        const hit = Collision.checkAttackHit(fighters[i], fighters[j]);
        if (hit) {
          Collision.resolveHit(hit, particles, camera, audioManager);

          // Combo display
          if (fighters[i].comboCount >= 2) {
            hud.showCombo(i, fighters[i].comboCount,
              fighters[j].x + fighters[j].width / 2,
              fighters[j].y - 20
            );
          }
        }
      }
    }

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      projectiles[i].update();

      // Check projectile hits
      for (const fighter of fighters) {
        const hit = Collision.checkProjectileHit(projectiles[i], fighter);
        if (hit) {
          Collision.resolveHit(hit, particles, camera, audioManager);
          projectiles[i].alive = false;
        }
      }

      // Remove dead projectiles
      if (!projectiles[i].alive || projectiles[i].isOffScreen(currentMap.width, currentMap.height)) {
        projectiles.splice(i, 1);
      }
    }

    // Check for KOs
    const alive = fighters.filter(f => !f.ko);
    if (alive.length <= 1) {
      endRound();
      return;
    }

    // Camera
    camera.followFighters(alive);
    camera.update();

    // Particles
    particles.update();
    particles.updateAmbient(currentMap.type, currentMap.width, currentMap.height);

    // HUD
    hud.update(dt);
  }

  // ==================== ROUND MANAGEMENT ====================
  function initMatch() {
    currentMap = Maps[menus.mapSelection];
    mapRenderer.loadMap(currentMap);
    camera.setBounds(currentMap.width, currentMap.height);

    // Create fighters
    fighters = [];
    for (let i = 0; i < menus.playerCount; i++) {
      const charData = Characters[menus.charSelections[i]];
      const spawn = currentMap.spawnPoints[i % currentMap.spawnPoints.length];
      const fighter = new Fighter(i, charData, spawn.x, spawn.y);
      fighters.push(fighter);
    }

    roundNum = 1;
    matchOver = false;
    projectiles = [];
    particles.clear();

    // Pre-round delay
    roundActive = false;
    roundEndTimer = 2000;
    hud.setAnnounce('ROUND 1', '壱', 90);
    audioManager.play('roundStart');
    audioManager.startMusic(currentMap.type);
  }

  function startRound() {
    roundActive = true;
    roundTime = menus.roundTime;

    // Reset fighter positions
    for (let i = 0; i < fighters.length; i++) {
      const spawn = currentMap.spawnPoints[i % currentMap.spawnPoints.length];
      fighters[i].reset(spawn.x, spawn.y);
    }

    projectiles = [];
    hud.setAnnounce('FIGHT', '闘', 60);
    audioManager.play('roundStart');
  }

  function endRound() {
    roundActive = false;

    // Determine round winner (most HP)
    let bestHp = -1;
    let roundWinner = null;
    const alive = fighters.filter(f => !f.ko);

    if (alive.length === 1) {
      roundWinner = alive[0];
    } else if (alive.length > 1) {
      for (const f of alive) {
        if (f.hp > bestHp) {
          bestHp = f.hp;
          roundWinner = f;
        }
      }
    }

    if (roundWinner) {
      roundWinner.wins++;
      const roundKanji = ['壱', '弐', '参', '四', '五'];
      hud.setAnnounce(`P${roundWinner.playerIndex + 1} WINS`, roundKanji[roundNum - 1] || '勝', 120);

      // Check match win
      if (roundWinner.wins >= menus.roundsToWin) {
        matchOver = true;
        roundEndTimer = 3000;
        setTimeout(() => {
          if (matchOver) {
            audioManager.stopMusic();
            changeState(STATE.RESULTS);
          }
        }, 3000);
        return;
      }
    } else {
      hud.setAnnounce('DRAW', '引分', 120);
    }

    roundNum++;
    roundEndTimer = 2500;
  }

  // ==================== STATE CHANGES ====================
  function changeState(newState) {
    const prevState = gameState;
    gameState = newState;

    switch (newState) {
      case STATE.TITLE:
        menus.menuCursor = 0;
        audioManager.stopMusic();
        particles.clear();
        break;

      case STATE.CHAR_SELECT:
        menus.charConfirmed = [false, false, false, false];
        break;

      case STATE.FIGHTING:
        if (prevState === STATE.MAP_SELECT || prevState === STATE.TITLE) {
          initMatch();
        }
        break;

      case STATE.RESULTS:
        break;
    }
  }

  // ==================== RENDER ====================
  function render(interp) {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    switch (gameState) {
      case STATE.TITLE:
        menus.drawTitle(ctx);
        break;

      case STATE.CHAR_SELECT:
        menus.drawCharSelect(ctx);
        break;

      case STATE.MAP_SELECT:
        menus.drawMapSelect(ctx);
        break;

      case STATE.CONTROLS:
        menus.drawControls(ctx);
        break;

      case STATE.FIGHTING:
      case STATE.PAUSED:
        renderFight(ctx);
        if (gameState === STATE.PAUSED) {
          menus.drawPause(ctx);
        }
        break;

      case STATE.RESULTS:
        renderFight(ctx);
        const winner = fighters.reduce((best, f) =>
          (!best || f.wins > best.wins) ? f : best, null);
        menus.drawResults(ctx, fighters, winner);
        break;
    }

    // Transition overlay
    menus.drawTransition(ctx);
  }

  function renderFight(ctx) {
    // Apply camera
    camera.applyTransform(ctx);

    // Background
    mapRenderer.drawBackground(ctx);

    // Particles (behind fighters)
    particles.draw(ctx);

    // Projectiles
    for (const p of projectiles) {
      p.draw(ctx);
    }

    // Fighters (sorted by y for depth)
    const sortedFighters = [...fighters].sort((a, b) => a.y - b.y);
    for (const fighter of sortedFighters) {
      fighter.draw(ctx);
    }

    // Foreground effects
    mapRenderer.drawForeground(ctx);

    // Reset camera for HUD
    camera.resetTransform(ctx);

    // HUD (screen space)
    hud.draw(ctx, fighters, roundTime, roundNum, menus.roundsToWin);
  }

  // Start
  init();
})();
