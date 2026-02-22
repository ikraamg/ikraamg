// Ensō Fighters — Menu system
class MenuSystem {
  constructor(inputManager, audioManager) {
    this.input = inputManager;
    this.audio = audioManager;

    // Menu state
    this.menuCursor = 0;
    this.menuItems = [];
    this.prevMenuInput = {};
    this.showHowToPlay = false;

    // Title screen
    this.titleAnim = 0;

    // Character select
    this.charSelections = [0, 1, 2, 3]; // default selections
    this.charConfirmed = [false, false, false, false];
    this.playerCount = 2;

    // Map select
    this.mapSelection = 0;

    // Controls menu
    this.controlsPlayer = 0;
    this.controlsAction = 0;
    this.remapping = false;
    this.controlActions = ['left', 'right', 'up', 'down', 'attack', 'special', 'jump', 'guard'];

    // Settings
    this.roundsToWin = 2;
    this.roundTime = 60; // seconds

    // Transition
    this.transition = 0;
    this.transitionTarget = null;
    this.transitioning = false;
  }

  startTransition(targetState) {
    this.transitioning = true;
    this.transition = 0;
    this.transitionTarget = targetState;
  }

  updateTransition() {
    if (!this.transitioning) return null;
    this.transition += 0.03;
    if (this.transition >= 1) {
      this.transitioning = false;
      this.transition = 0;
      return this.transitionTarget;
    }
    return null;
  }

  drawTransition(ctx) {
    if (!this.transitioning) return;
    // Ink wash transition
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = ZEN.ink;
    const progress = this.transition < 0.5
      ? Utils.easeInOut(this.transition * 2)
      : Utils.easeInOut(1 - (this.transition - 0.5) * 2);
    ctx.globalAlpha = progress;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.restore();
  }

  // Get rising edge for menu navigation
  getMenuInput(playerIndex) {
    const raw = this.input.getInput(playerIndex);
    const prev = this.prevMenuInput[playerIndex] || {};
    const result = {
      up: raw.up && !prev.up,
      down: raw.down && !prev.down,
      left: raw.left && !prev.left,
      right: raw.right && !prev.right,
      confirm: (raw.attack || raw.jump) && !(prev.attack || prev.jump),
      back: raw.guard && !prev.guard,
      start: raw.start && !prev.start
    };
    this.prevMenuInput[playerIndex] = { ...raw };
    return result;
  }

  // ==================== TITLE SCREEN ====================
  updateTitle() {
    this.titleAnim += 0.02;
    const input = this.getMenuInput(0);

    this.menuItems = ['Local Battle', 'Controls', 'How to Play'];

    if (input.up) {
      this.menuCursor = (this.menuCursor - 1 + this.menuItems.length) % this.menuItems.length;
      this.audio.play('select');
    }
    if (input.down) {
      this.menuCursor = (this.menuCursor + 1) % this.menuItems.length;
      this.audio.play('select');
    }

    if (input.back && this.showHowToPlay) {
      this.showHowToPlay = false;
      this.audio.play('back');
      return null;
    }

    if (input.confirm || input.start) {
      if (this.showHowToPlay) {
        this.showHowToPlay = false;
        this.audio.play('back');
        return null;
      }
      this.audio.play('confirm');
      switch (this.menuCursor) {
        case 0: return STATE.CHAR_SELECT;
        case 1: return STATE.CONTROLS;
        case 2:
          this.showHowToPlay = true;
          return null;
      }
    }

    return null;
  }

  drawTitle(ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    bgGrad.addColorStop(0, ZEN.void);
    bgGrad.addColorStop(0.6, ZEN.night);
    bgGrad.addColorStop(1, '#1a0f2e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Animated ensō behind title
    ctx.globalAlpha = 0.08;
    const ensoRadius = 130 + Math.sin(this.titleAnim) * 10;
    Utils.drawEnso(ctx, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, ensoRadius, ZEN.spirit, 6, this.titleAnim * 0.5);
    ctx.globalAlpha = 1;

    // Background kanji
    ctx.globalAlpha = 0.04;
    Utils.drawKanji(ctx, '円', GAME_WIDTH * 0.2, GAME_HEIGHT * 0.3, 100, ZEN.spirit);
    Utils.drawKanji(ctx, '相', GAME_WIDTH * 0.8, GAME_HEIGHT * 0.7, 80, ZEN.gold);
    ctx.globalAlpha = 1;

    // Title
    const titleY = 140 + Math.sin(this.titleAnim * 1.5) * 3;
    Utils.drawText(ctx, 'ENSŌ FIGHTERS', GAME_WIDTH / 2, titleY,
      42, ZEN.paper, 'center', ZEN.ink);

    // Subtitle
    ctx.globalAlpha = 0.6;
    Utils.drawText(ctx, 'Way of the Empty Hand', GAME_WIDTH / 2, titleY + 40,
      14, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    // Kanji subtitle
    ctx.globalAlpha = 0.3;
    Utils.drawKanji(ctx, '空手の道', GAME_WIDTH / 2, titleY + 65, 20, ZEN.gold);
    ctx.globalAlpha = 1;

    // Menu items
    const menuStartY = 300;
    for (let i = 0; i < this.menuItems.length; i++) {
      const y = menuStartY + i * 40;
      const selected = i === this.menuCursor;

      if (selected) {
        // Selection indicator (ensō)
        ctx.globalAlpha = 0.4 + Math.sin(this.titleAnim * 3) * 0.2;
        Utils.drawEnso(ctx, GAME_WIDTH / 2 - 100, y, 10, ZEN.gold, 2, this.titleAnim);
        Utils.drawEnso(ctx, GAME_WIDTH / 2 + 100, y, 10, ZEN.gold, 2, -this.titleAnim);
        ctx.globalAlpha = 1;

        Utils.drawText(ctx, this.menuItems[i], GAME_WIDTH / 2, y,
          22, ZEN.gold, 'center');
      } else {
        ctx.globalAlpha = 0.5;
        Utils.drawText(ctx, this.menuItems[i], GAME_WIDTH / 2, y,
          18, ZEN.cloud, 'center');
        ctx.globalAlpha = 1;
      }
    }

    // Footer
    ctx.globalAlpha = 0.3;
    Utils.drawText(ctx, 'Keyboard / Gamepad / Touch', GAME_WIDTH / 2, GAME_HEIGHT - 40,
      11, ZEN.cloud, 'center');
    Utils.drawText(ctx, 'P1: WASD + JKL;  •  P2: Arrows + Num1230', GAME_WIDTH / 2, GAME_HEIGHT - 22,
      10, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    // How to Play overlay
    if (this.showHowToPlay) {
      ctx.fillStyle = 'rgba(15, 15, 26, 0.92)';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      Utils.drawText(ctx, 'HOW TO PLAY', GAME_WIDTH / 2, 50, 24, ZEN.paper, 'center');
      ctx.globalAlpha = 0.15;
      Utils.drawKanji(ctx, '道', GAME_WIDTH / 2, 55, 60, ZEN.gold);
      ctx.globalAlpha = 1;

      const lines = [
        ['MOVEMENT',   'Left/Right to walk, Up to jump, Down to drop through platforms'],
        ['ATTACK',     'Press Attack for combos — chain hits within the combo window'],
        ['SPECIAL',    'Costs 25 energy — powerful moves that deal heavy damage'],
        ['GUARD',      'Hold Guard to block — reduces damage but drains energy'],
        ['ENERGY',     'Regenerates while idle or walking — spend wisely'],
        ['WIN',        'Deplete opponent HP to 0 — best of N rounds wins the match'],
        ['CONTROLS',   'P1: WASD + J(atk) K(spc) L(jmp) ;(grd)'],
        ['',           'P2: Arrows + Num1(atk) Num2(spc) Num3(jmp) Num0(grd)'],
        ['GAMEPADS',   'Connect controllers — auto-detected for P3/P4'],
        ['TOUCH',      'On-screen D-pad and action buttons on mobile'],
      ];

      for (let i = 0; i < lines.length; i++) {
        const y = 100 + i * 38;
        if (lines[i][0]) {
          Utils.drawText(ctx, lines[i][0], GAME_WIDTH / 2 - 220, y, 13, ZEN.gold, 'left');
        }
        ctx.globalAlpha = 0.7;
        Utils.drawText(ctx, lines[i][1], GAME_WIDTH / 2 - 130, y, 11, ZEN.cloud, 'left');
        ctx.globalAlpha = 1;
      }

      ctx.globalAlpha = 0.4;
      Utils.drawText(ctx, 'Press any button to close', GAME_WIDTH / 2, GAME_HEIGHT - 30, 12, ZEN.cloud, 'center');
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // ==================== CHARACTER SELECT ====================
  updateCharSelect() {
    // Get all player inputs once
    const inputs = [];
    for (let i = 0; i < this.playerCount; i++) {
      inputs.push(this.getMenuInput(i));
    }

    for (let i = 0; i < this.playerCount; i++) {
      const input = inputs[i];

      if (!this.charConfirmed[i]) {
        if (input.left) {
          this.charSelections[i] = (this.charSelections[i] - 1 + Characters.length) % Characters.length;
          this.audio.play('select');
        }
        if (input.right) {
          this.charSelections[i] = (this.charSelections[i] + 1) % Characters.length;
          this.audio.play('select');
        }
        if (input.confirm) {
          this.charConfirmed[i] = true;
          this.audio.play('confirm');
        }
      } else {
        if (input.back) {
          this.charConfirmed[i] = false;
          this.audio.play('back');
        }
      }
    }

    // P1 controls: adjust player count
    if (!this.charConfirmed[0]) {
      if (inputs[0].up) {
        this.playerCount = Math.min(MAX_PLAYERS, this.playerCount + 1);
        this.audio.play('select');
      }
      if (inputs[0].down) {
        this.playerCount = Math.max(2, this.playerCount - 1);
        this.audio.play('select');
      }
    }

    // Check if all confirmed
    let allConfirmed = true;
    for (let i = 0; i < this.playerCount; i++) {
      if (!this.charConfirmed[i]) allConfirmed = false;
    }
    if (allConfirmed) {
      return STATE.MAP_SELECT;
    }

    // Back to title (P1 back when not confirmed)
    if (!this.charConfirmed[0] && inputs[0].back) {
      this.audio.play('back');
      return STATE.TITLE;
    }

    return null;
  }

  drawCharSelect(ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Background
    ctx.fillStyle = ZEN.night;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Header
    Utils.drawText(ctx, 'SELECT YOUR FIGHTER', GAME_WIDTH / 2, 40, 24, ZEN.paper, 'center');
    ctx.globalAlpha = 0.3;
    Utils.drawKanji(ctx, '選', GAME_WIDTH / 2, 42, 60, ZEN.gold);
    ctx.globalAlpha = 1;

    // Player count
    Utils.drawText(ctx, `Players: ${this.playerCount}  (P1 Up/Down)`, GAME_WIDTH / 2, 70, 12, ZEN.cloud, 'center');

    // Character panels
    const panelW = 160;
    const panelH = 340;
    const totalW = this.playerCount * panelW + (this.playerCount - 1) * 20;
    const startX = (GAME_WIDTH - totalW) / 2;

    for (let i = 0; i < this.playerCount; i++) {
      const px = startX + i * (panelW + 20);
      const py = 95;
      const charIdx = this.charSelections[i];
      const char = Characters[charIdx];
      const confirmed = this.charConfirmed[i];

      // Panel bg
      ctx.fillStyle = confirmed ? 'rgba(74, 124, 89, 0.3)' : 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(px, py, panelW, panelH);
      ctx.strokeStyle = confirmed ? ZEN.bamboo : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = confirmed ? 2 : 1;
      ctx.strokeRect(px, py, panelW, panelH);

      // Player label
      ctx.fillStyle = char.colors.energy;
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`P${i + 1}`, px + panelW / 2, py + 20);

      // Character preview (draw the character centered)
      ctx.save();
      ctx.translate(px + panelW / 2, py + 80);
      ctx.scale(1.8, 1.8);
      // Create a mock fighter for drawing
      const mockFighter = {
        x: -20, y: -32, width: 40, height: 64,
        facing: DIR.RIGHT, state: 'idle',
        colors: char.colors, walkCycle: 0,
        animFrame: 0, guarding: false,
        attackTimer: 0, activeHitbox: null,
        currentAttack: null
      };
      if (char.draw) {
        char.draw(ctx, mockFighter);
      }
      ctx.restore();

      // Navigation arrows
      if (!confirmed) {
        ctx.fillStyle = ZEN.cloud;
        ctx.font = '20px serif';
        ctx.textAlign = 'center';
        ctx.fillText('◀', px + 15, py + 85);
        ctx.fillText('▶', px + panelW - 15, py + 85);
      }

      // Character name
      Utils.drawText(ctx, char.name, px + panelW / 2, py + 165, 18, ZEN.paper, 'center');

      // Title
      ctx.globalAlpha = 0.6;
      Utils.drawText(ctx, char.title, px + panelW / 2, py + 185, 10, ZEN.cloud, 'center');
      ctx.globalAlpha = 1;

      // Stats bars
      const statsY = py + 205;
      const statsW = panelW - 30;
      const statsX = px + 15;

      this.drawStatBar(ctx, 'HP',    statsX, statsY, statsW, char.hp / 130);
      this.drawStatBar(ctx, 'SPD',   statsX, statsY + 20, statsW, char.speed / 5);
      this.drawStatBar(ctx, 'PWR',   statsX, statsY + 40, statsW,
        char.attacks.combo[0].damage / 15);
      this.drawStatBar(ctx, 'JMP',   statsX, statsY + 60, statsW,
        Math.abs(char.jumpForce) / 13);

      // Philosophy quote
      ctx.globalAlpha = 0.4;
      ctx.font = '9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = ZEN.cloud;
      const quote = char.philosophy;
      // Word wrap
      const words = quote.split(' ');
      let line = '';
      let lineY = py + 290;
      for (const word of words) {
        if ((line + word).length > 22) {
          ctx.fillText(line, px + panelW / 2, lineY);
          line = word + ' ';
          lineY += 12;
        } else {
          line += word + ' ';
        }
      }
      ctx.fillText(line, px + panelW / 2, lineY);
      ctx.globalAlpha = 1;

      // Confirmed overlay
      if (confirmed) {
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = ZEN.bamboo;
        ctx.fillRect(px, py, panelW, panelH);
        ctx.globalAlpha = 1;
        Utils.drawText(ctx, 'READY', px + panelW / 2, py + panelH - 15,
          14, ZEN.bamboo, 'center');
      }
    }

    // Footer instructions
    ctx.globalAlpha = 0.4;
    Utils.drawText(ctx, 'Left/Right: Choose  •  Attack/Jump: Confirm  •  Guard: Back',
      GAME_WIDTH / 2, GAME_HEIGHT - 20, 11, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawStatBar(ctx, label, x, y, w, ratio) {
    ctx.font = '9px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = ZEN.cloud;
    ctx.fillText(label, x, y + 9);

    const barX = x + 30;
    const barW = w - 30;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(barX, y + 2, barW, 8);
    ctx.fillStyle = ZEN.gold;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(barX, y + 2, barW * Utils.clamp(ratio, 0, 1), 8);
    ctx.globalAlpha = 1;
  }

  // ==================== MAP SELECT ====================
  updateMapSelect() {
    const input = this.getMenuInput(0);

    if (input.left) {
      this.mapSelection = (this.mapSelection - 1 + Maps.length) % Maps.length;
      this.audio.play('select');
    }
    if (input.right) {
      this.mapSelection = (this.mapSelection + 1) % Maps.length;
      this.audio.play('select');
    }
    if (input.up) {
      this.roundsToWin = Math.min(5, this.roundsToWin + 1);
      this.audio.play('select');
    }
    if (input.down) {
      this.roundsToWin = Math.max(1, this.roundsToWin - 1);
      this.audio.play('select');
    }
    if (input.confirm) {
      this.audio.play('confirm');
      return STATE.FIGHTING;
    }
    if (input.back) {
      this.audio.play('back');
      // Reset char selections
      this.charConfirmed = [false, false, false, false];
      return STATE.CHAR_SELECT;
    }
    return null;
  }

  drawMapSelect(ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = ZEN.night;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    Utils.drawText(ctx, 'SELECT ARENA', GAME_WIDTH / 2, 40, 24, ZEN.paper, 'center');

    // Map preview cards
    const cardW = 140;
    const cardH = 90;
    const totalW = Maps.length * cardW + (Maps.length - 1) * 15;
    const startX = (GAME_WIDTH - totalW) / 2;

    for (let i = 0; i < Maps.length; i++) {
      const map = Maps[i];
      const cx = startX + i * (cardW + 15);
      const cy = 80;
      const selected = i === this.mapSelection;

      // Card background (mini preview)
      const skyColors = map.colors.sky;
      const grad = ctx.createLinearGradient(cx, cy, cx, cy + cardH);
      skyColors.forEach((c, j) => {
        grad.addColorStop(j / (skyColors.length - 1), c);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(cx, cy, cardW, cardH);

      // Mini platform preview
      ctx.fillStyle = map.colors.groundTop;
      for (const plat of map.platforms) {
        const scale = cardW / map.width;
        ctx.fillRect(
          cx + plat.x * scale,
          cy + plat.y * (cardH / map.height),
          plat.w * scale,
          Math.max(2, plat.h * (cardH / map.height))
        );
      }

      // Selection border
      if (selected) {
        ctx.strokeStyle = ZEN.gold;
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - 2, cy - 2, cardW + 4, cardH + 4);
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, cy, cardW, cardH);
        ctx.globalAlpha = 0.6;
      }

      // Map name
      Utils.drawText(ctx, map.name, cx + cardW / 2, cy + cardH + 18, 12, ZEN.paper, 'center');

      // Kanji subtitle
      ctx.globalAlpha = 0.3;
      Utils.drawKanji(ctx, map.subtitle, cx + cardW / 2, cy + cardH + 35, 14, ZEN.cloud);
      ctx.globalAlpha = 1;
    }

    // Selected map details
    const selectedMap = Maps[this.mapSelection];
    const detailY = 250;

    // Larger preview
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(GAME_WIDTH / 2 - 200, detailY, 400, 180);

    const skyColors = selectedMap.colors.sky;
    const previewGrad = ctx.createLinearGradient(
      GAME_WIDTH / 2 - 200, detailY,
      GAME_WIDTH / 2 - 200, detailY + 180
    );
    skyColors.forEach((c, i) => {
      previewGrad.addColorStop(i / (skyColors.length - 1), c);
    });
    ctx.fillStyle = previewGrad;
    ctx.fillRect(GAME_WIDTH / 2 - 200, detailY, 400, 180);

    // Platforms in preview
    ctx.fillStyle = selectedMap.colors.groundTop;
    for (const plat of selectedMap.platforms) {
      const scaleX = 400 / selectedMap.width;
      const scaleY = 180 / selectedMap.height;
      ctx.fillRect(
        GAME_WIDTH / 2 - 200 + plat.x * scaleX,
        detailY + plat.y * scaleY,
        plat.w * scaleX,
        Math.max(2, plat.h * scaleY)
      );
    }

    ctx.strokeStyle = ZEN.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(GAME_WIDTH / 2 - 200, detailY, 400, 180);

    // Settings
    const setY = detailY + 200;
    Utils.drawText(ctx, `Best of ${this.roundsToWin * 2 - 1}  (Up/Down to change)`,
      GAME_WIDTH / 2, setY, 14, ZEN.cloud, 'center');

    // Footer
    ctx.globalAlpha = 0.4;
    Utils.drawText(ctx, 'Left/Right: Map  •  Confirm: Fight  •  Guard: Back',
      GAME_WIDTH / 2, GAME_HEIGHT - 20, 11, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // ==================== CONTROLS ====================
  updateControls() {
    if (this.remapping) return null; // Wait for remap to complete

    const input = this.getMenuInput(0);

    if (input.up) {
      this.controlsAction = (this.controlsAction - 1 + this.controlActions.length) % this.controlActions.length;
      this.audio.play('select');
    }
    if (input.down) {
      this.controlsAction = (this.controlsAction + 1) % this.controlActions.length;
      this.audio.play('select');
    }
    if (input.left) {
      this.controlsPlayer = (this.controlsPlayer - 1 + MAX_PLAYERS) % MAX_PLAYERS;
      this.audio.play('select');
    }
    if (input.right) {
      this.controlsPlayer = (this.controlsPlayer + 1) % MAX_PLAYERS;
      this.audio.play('select');
    }

    if (input.confirm) {
      // Start remapping
      const mapping = this.input.mappings[this.controlsPlayer];
      if (mapping.type === 'keyboard') {
        this.remapping = true;
        this.audio.play('confirm');
        this.input.waitForKey().then(result => {
          mapping.keys[this.controlActions[this.controlsAction]] = result.code;
          this.input.saveMappings();
          this.remapping = false;
        });
      } else if (mapping.type === 'gamepad') {
        if (this.controlsAction >= 4) { // Only action buttons, not directions
          this.remapping = true;
          this.audio.play('confirm');
          this.input.waitForGamepadButton(mapping.index).then(result => {
            const actionName = this.controlActions[this.controlsAction];
            mapping.buttons[actionName] = result.button;
            this.input.saveMappings();
            this.remapping = false;
          });
        }
      }
    }

    // Cycle input type with Start
    if (input.start) {
      const mapping = this.input.mappings[this.controlsPlayer];
      const types = ['keyboard', 'gamepad', 'touch', 'mouse'];
      const currentIdx = types.indexOf(mapping.type);
      const nextType = types[(currentIdx + 1) % types.length];

      // Switch mapping type
      if (nextType === 'keyboard') {
        this.input.mappings[this.controlsPlayer] = JSON.parse(
          JSON.stringify(this.input.defaultMappings[this.controlsPlayer < 2 ? this.controlsPlayer : 0])
        );
      } else if (nextType === 'gamepad') {
        this.input.mappings[this.controlsPlayer] = JSON.parse(
          JSON.stringify(this.input.defaultMappings[2])
        );
        this.input.mappings[this.controlsPlayer].index = this.controlsPlayer;
      } else {
        this.input.mappings[this.controlsPlayer] = { type: nextType };
      }
      this.input.saveMappings();
      this.audio.play('select');
    }

    if (input.back) {
      this.audio.play('back');
      return STATE.TITLE;
    }

    return null;
  }

  drawControls(ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = ZEN.night;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    Utils.drawText(ctx, 'CONTROLS', GAME_WIDTH / 2, 35, 24, ZEN.paper, 'center');

    // Player tabs
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const tx = GAME_WIDTH / 2 - 150 + i * 80;
      const selected = i === this.controlsPlayer;
      ctx.fillStyle = selected ? 'rgba(201, 169, 89, 0.3)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(tx, 60, 70, 28);
      ctx.strokeStyle = selected ? ZEN.gold : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeRect(tx, 60, 70, 28);
      Utils.drawText(ctx, `P${i + 1}`, tx + 35, 74, 14,
        selected ? ZEN.gold : ZEN.cloud, 'center');
    }

    const mapping = this.input.mappings[this.controlsPlayer];

    // Input type
    Utils.drawText(ctx, `Type: ${mapping.type.toUpperCase()}  (Press Start to change)`,
      GAME_WIDTH / 2, 110, 12, ZEN.cloud, 'center');

    // Action bindings
    const listX = GAME_WIDTH / 2;
    const listStartY = 145;

    for (let i = 0; i < this.controlActions.length; i++) {
      const y = listStartY + i * 35;
      const action = this.controlActions[i];
      const selected = i === this.controlsAction;

      // Background
      if (selected) {
        ctx.fillStyle = 'rgba(201, 169, 89, 0.15)';
        ctx.fillRect(listX - 180, y - 12, 360, 30);
      }

      // Action name
      Utils.drawText(ctx, action.toUpperCase(), listX - 80, y + 3, 14,
        selected ? ZEN.gold : ZEN.cloud, 'right');

      // Current binding
      let bindingText = '---';
      if (mapping.type === 'keyboard' && mapping.keys) {
        bindingText = this.input.getKeyName(mapping.keys[action] || '');
      } else if (mapping.type === 'gamepad') {
        if (i < 4) {
          bindingText = `Axis ${i < 2 ? 'H' : 'V'}`;
        } else if (mapping.buttons) {
          bindingText = `Btn ${mapping.buttons[action] !== undefined ? mapping.buttons[action] : '?'}`;
        }
      } else if (mapping.type === 'touch') {
        bindingText = 'Touch';
      } else if (mapping.type === 'mouse') {
        const mouseLabels = {
          left: 'A', right: 'D', up: 'W', down: 'S',
          attack: 'LMB', special: 'RMB', jump: 'Space', guard: 'MMB'
        };
        bindingText = mouseLabels[action] || action;
      }

      Utils.drawText(ctx, bindingText, listX + 80, y + 3, 14,
        selected ? '#fff' : ZEN.cloud, 'left');

      // Remapping indicator
      if (selected && this.remapping) {
        Utils.drawText(ctx, '[ Press a key... ]', listX + 80, y + 3, 14,
          '#c94c4c', 'left');
      }
    }

    // Reset option
    ctx.globalAlpha = 0.5;
    Utils.drawText(ctx, 'Press Enter to rebind  •  Guard: Back  •  Start: Change input type',
      GAME_WIDTH / 2, GAME_HEIGHT - 50, 10, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    // Gamepad info
    const connectedPads = this.input.getConnectedGamepads();
    Utils.drawText(ctx, `Gamepads: ${connectedPads.length} connected`,
      GAME_WIDTH / 2, GAME_HEIGHT - 25, 10,
      connectedPads.length > 0 ? ZEN.bamboo : ZEN.stone, 'center');

    ctx.restore();
  }

  // ==================== RESULTS ====================
  drawResults(ctx, fighters, winner) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Overlay
    ctx.fillStyle = 'rgba(15, 15, 26, 0.85)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Ensō behind winner
    ctx.globalAlpha = 0.1;
    Utils.drawEnso(ctx, GAME_WIDTH / 2, GAME_HEIGHT / 2, 120, ZEN.gold, 5, Date.now() * 0.001);
    ctx.globalAlpha = 1;

    if (winner) {
      Utils.drawText(ctx, `P${winner.playerIndex + 1} ${winner.name}`, GAME_WIDTH / 2, 180,
        36, ZEN.gold, 'center', ZEN.ink);
      Utils.drawText(ctx, 'VICTORY', GAME_WIDTH / 2, 230,
        28, ZEN.paper, 'center');

      // Winner kanji
      ctx.globalAlpha = 0.15;
      Utils.drawKanji(ctx, '勝', GAME_WIDTH / 2, 280, 100, ZEN.gold);
      ctx.globalAlpha = 1;

      // Draw winner character
      ctx.save();
      ctx.translate(GAME_WIDTH / 2, 350);
      ctx.scale(2.5, 2.5);
      const mockFighter = {
        x: -20, y: -32, width: winner.width, height: winner.height,
        facing: DIR.RIGHT, state: 'idle',
        colors: winner.colors, walkCycle: 0,
        animFrame: 0, guarding: false,
        attackTimer: 0, activeHitbox: null,
        currentAttack: null
      };
      if (winner.char.draw) {
        winner.char.draw(ctx, mockFighter);
      }
      ctx.restore();
    } else {
      Utils.drawText(ctx, 'DRAW', GAME_WIDTH / 2, 200, 36, ZEN.cloud, 'center');
    }

    // Score summary
    const scoreY = 430;
    for (let i = 0; i < fighters.length; i++) {
      const f = fighters[i];
      const x = GAME_WIDTH / 2 - 150 + i * (300 / (fighters.length - 1 || 1));
      Utils.drawText(ctx, `P${i + 1}`, x, scoreY, 14, ZEN.cloud, 'center');
      Utils.drawText(ctx, `${f.wins} wins`, x, scoreY + 20, 12, ZEN.gold, 'center');
    }

    ctx.globalAlpha = 0.5;
    Utils.drawText(ctx, 'Press Attack to continue', GAME_WIDTH / 2, GAME_HEIGHT - 30,
      14, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // ==================== PAUSE ====================
  drawPause(ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = 'rgba(15, 15, 26, 0.7)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    Utils.drawKanji(ctx, '止', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, 80, ZEN.spirit);

    Utils.drawText(ctx, 'PAUSED', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20,
      28, ZEN.paper, 'center');

    ctx.globalAlpha = 0.5;
    Utils.drawText(ctx, 'Press Start to resume', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 60,
      14, ZEN.cloud, 'center');
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  reset() {
    this.charConfirmed = [false, false, false, false];
    this.menuCursor = 0;
  }
}
