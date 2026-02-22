// Ensō Fighters — HUD (Heads-Up Display)
class HUD {
  constructor() {
    this.announceText = '';
    this.announceTimer = 0;
    this.announceKanji = '';
    this.roundTimer = 0;
    this.maxRoundTime = 99;
    this.comboDisplays = [];
  }

  setAnnounce(text, kanji, duration) {
    this.announceText = text;
    this.announceKanji = kanji || '';
    this.announceTimer = duration || 120;
  }

  update(dt) {
    if (this.announceTimer > 0) {
      this.announceTimer--;
    }

    // Update combo displays
    for (let i = this.comboDisplays.length - 1; i >= 0; i--) {
      this.comboDisplays[i].timer--;
      if (this.comboDisplays[i].timer <= 0) {
        this.comboDisplays.splice(i, 1);
      }
    }
  }

  showCombo(playerIndex, count, x, y) {
    if (count < 2) return;
    this.comboDisplays.push({
      player: playerIndex,
      count,
      x, y,
      timer: 60
    });
  }

  draw(ctx, fighters, roundTime, roundNum, maxRounds) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0); // Screen space

    const barWidth = 180;
    const barHeight = 16;
    const padding = 20;
    const energyHeight = 6;

    for (let i = 0; i < fighters.length; i++) {
      const f = fighters[i];
      const isLeft = i % 2 === 0;
      const row = Math.floor(i / 2);
      const baseX = isLeft ? padding : GAME_WIDTH - padding - barWidth;
      const baseY = padding + row * 70;

      // Background panel
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(baseX - 5, baseY - 5, barWidth + 10, 55);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.strokeRect(baseX - 5, baseY - 5, barWidth + 10, 55);

      // Player name + character
      ctx.fillStyle = '#fff';
      ctx.font = '11px "Courier New", monospace';
      ctx.textAlign = isLeft ? 'left' : 'right';
      const nameX = isLeft ? baseX : baseX + barWidth;
      ctx.fillText(`P${i + 1} ${f.name}`, nameX, baseY + 10);

      // HP bar background
      const hpX = baseX;
      const hpY = baseY + 16;
      ctx.fillStyle = '#333';
      ctx.fillRect(hpX, hpY, barWidth, barHeight);

      // HP bar fill
      const hpRatio = Math.max(0, f.hp / f.maxHp);
      const hpColor = hpRatio > 0.5 ? '#4a7c59' :
                       hpRatio > 0.25 ? '#c9a959' : '#c94c4c';
      if (isLeft) {
        ctx.fillStyle = hpColor;
        ctx.fillRect(hpX, hpY, barWidth * hpRatio, barHeight);
      } else {
        ctx.fillStyle = hpColor;
        ctx.fillRect(hpX + barWidth * (1 - hpRatio), hpY, barWidth * hpRatio, barHeight);
      }

      // HP bar border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(hpX, hpY, barWidth, barHeight);

      // HP number
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(f.hp), hpX + barWidth / 2, hpY + 12);

      // Energy bar
      const enY = hpY + barHeight + 3;
      ctx.fillStyle = '#222';
      ctx.fillRect(hpX, enY, barWidth, energyHeight);
      ctx.fillStyle = f.colors.energy;
      ctx.globalAlpha = 0.8;
      const enRatio = f.energy / f.maxEnergy;
      if (isLeft) {
        ctx.fillRect(hpX, enY, barWidth * enRatio, energyHeight);
      } else {
        ctx.fillRect(hpX + barWidth * (1 - enRatio), enY, barWidth * enRatio, energyHeight);
      }
      ctx.globalAlpha = 1;

      // Win indicators
      const winY = enY + energyHeight + 4;
      for (let w = 0; w < maxRounds; w++) {
        const wx = isLeft ? hpX + w * 14 : hpX + barWidth - 10 - w * 14;
        if (w < f.wins) {
          ctx.fillStyle = '#ffd700';
          Utils.drawEnso(ctx, wx + 5, winY + 4, 5, '#ffd700', 2, w * 0.5);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.beginPath();
          ctx.arc(wx + 5, winY + 4, 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Center: Round timer
    const timerX = GAME_WIDTH / 2;
    const timerY = 35;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.arc(timerX, timerY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const timeLeft = Math.ceil(Math.max(0, roundTime));
    ctx.fillStyle = timeLeft <= 10 ? '#c94c4c' : '#fff';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(timeLeft, timerX, timerY);

    // Round indicator
    ctx.font = '10px "Courier New", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(`R${roundNum}`, timerX, timerY + 30);

    // Announce text
    if (this.announceTimer > 0) {
      const fadeIn = Math.min(1, (120 - this.announceTimer) / 15);
      const fadeOut = Math.min(1, this.announceTimer / 20);
      const alpha = Math.min(fadeIn, fadeOut);

      // Kanji (large, behind)
      if (this.announceKanji) {
        ctx.globalAlpha = alpha * 0.15;
        Utils.drawKanji(ctx, this.announceKanji, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 120, ZEN.spirit);
        ctx.globalAlpha = 1;
      }

      // Text
      ctx.globalAlpha = alpha;
      Utils.drawText(ctx, this.announceText, GAME_WIDTH / 2, GAME_HEIGHT / 2,
        32, '#fff', 'center', 'rgba(0,0,0,0.5)');
      ctx.globalAlpha = 1;
    }

    // Combo displays
    for (const combo of this.comboDisplays) {
      const alpha = Math.min(1, combo.timer / 20);
      ctx.globalAlpha = alpha;
      const floatY = combo.y - (60 - combo.timer) * 0.5;
      Utils.drawText(ctx, `${combo.count} HIT`, combo.x, floatY,
        18, '#ffd700', 'center', 'rgba(0,0,0,0.5)');
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }
}
