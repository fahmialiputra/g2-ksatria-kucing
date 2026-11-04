class PlayerState {
  constructor(id, color, level, maze, bonuses) {
    this.id = id;
    this.color = color;
    this.level = level;
    this.maze = maze;
    this.x = (maze.start.x + 0.5) * 42;
    this.y = (maze.start.y + 0.5) * 42;
    this.camera = { x: this.x, y: this.y };
    this.maxEnergy = bonuses.maxEnergy;
    this.energy = this.maxEnergy;
    this.maxFruit = bonuses.maxFruit;
    this.fruit = 0;
    this.coins = 0;
    this.items = { fruits: structuredClone(maze.fruits), coins: structuredClone(maze.coins) };
    this.input = { x: 0, y: 0 };
    this.keys = new Set();
    this.depleted = false;
    this.transitioning = false;
    this.notice = '';
    this.noticeUntil = 0;
    this.lastPortalNotice = 0;
    this.respawnTimers = [];
    this.facing = 'down';
    this.lastRenderedFacing = 'down';
    this.lastRenderedState = 'idle';
    this.lastRenderedBackpack = 'small';
  }
}

const Game = {
  playerCount: 1,
  Players: {},
  timerSeconds: 0,
  timerInterval: null,
  isPlaying: false,

  getBackpackTier() {
    const upgrades = (window.App && App.progress && App.progress.upgrades) || [];
    if (upgrades.includes('backpack_tier3')) return 'large';
    if (upgrades.includes('backpack_tier2')) return 'medium';
    return 'small';
  },

  getUpgradeBonuses() {
    const upgrades = (window.App && App.progress.upgrades) || [];
    const owned = GameData.shopUpgrades.filter((item) => upgrades.includes(item.id));
    return {
      maxEnergy: 100 + owned.reduce((sum, item) => sum + (item.bonusMaxEnergy || 0), 0),
      maxFruit: 3 + owned.reduce((sum, item) => sum + (item.bonusFruitCapacity || 0), 0),
      fruitEnergy: 25
    };
  },

  refreshBonuses() {
    const bonuses = this.getUpgradeBonuses();
    const backpackTier = this.getBackpackTier();
    Object.values(this.Players).forEach((player) => {
      player.maxEnergy = bonuses.maxEnergy;
      player.energy = Math.min(player.energy, player.maxEnergy);
      player.maxFruit = bonuses.maxFruit;
      if (player.marker) {
        Dom.clear(player.marker);
        player.marker.appendChild(Sprites.catKnight(player.color, player.lastRenderedState || 'idle', 38, player.facing, backpackTier));
        player.lastRenderedBackpack = backpackTier;
      }
    });
    this.updateStats();
  },

  init() {
    this.stopTimer();
    this.playerCount = (window.App && App.progress && App.progress.playerCount === 2) ? 2 : (this.playerCount === 2 ? 2 : 1);
    this.timerSeconds = 0;
    this.isPlaying = true;
    this.createPlayers();
    this.render();
    this.timerInterval = window.setInterval(() => {
      this.timerSeconds += 1;
      this.updateStats();
    }, 1000);
  },

  createPlayers() {
    const bonuses = this.getUpgradeBonuses();
    const colors = { P1: 'red', P2: 'blue' };
    this.Players = {};
    ['P1', 'P2'].slice(0, this.playerCount).forEach((id) => {
      const maze = GameData.generateThemedMaze(1);
      this.Players[id] = new PlayerState(id, colors[id], 1, maze, bonuses);
    });
  },

  render() {
    const section = document.getElementById('section-game');
    if (!section) return;
    Object.values(this.Players).forEach((player) => {
      if (player.frameId) cancelAnimationFrame(player.frameId);
    });
    Dom.clear(section);

    if (this.playerCount === 2 && !this.Players.P2) {
      this.createPlayers();
    } else if (this.playerCount === 1 && this.Players.P2) {
      this.createPlayers();
    }

    const isTwoPlayer = this.playerCount === 2;
    const isStackedMirror = isTwoPlayer && Boolean(window.App && App.progress && App.progress.twoPlayerLayout === 'stacked-mirror');

    const activityScreen = document.getElementById('screen-activity');
    if (activityScreen) {
      activityScreen.classList.toggle('layout-2p-stacked-mirror', isStackedMirror);
      activityScreen.classList.toggle('layout-2p-side-by-side', isTwoPlayer && !isStackedMirror);
    }
    const appHeader = document.querySelector('.app-header');
    if (appHeader) {
      appHeader.classList.toggle('header-layout-stacked-mirror', isStackedMirror);
      appHeader.classList.toggle('header-layout-side-by-side', isTwoPlayer && !isStackedMirror);
    }

    const content = Dom.el('div', { className: 'game-content-area', id: 'game-content-area' });
    const arena = Dom.el('div', {
      className: isTwoPlayer
        ? `arena-split-container ${isStackedMirror ? 'split-stacked-mirror' : 'split-side-by-side'}`
        : 'arena-solo-container'
    });
    Object.values(this.Players).forEach((player) => arena.appendChild(this.renderPlayer(player)));
    content.appendChild(arena);
    section.appendChild(content);
    this.renderHeaderStats();
    Object.values(this.Players).forEach((player) => this.renderWorld(player));
  },

  renderHeaderStats() {
    const header = document.getElementById('game-header-stats');
    if (!header) return;
    Dom.clear(header);
    const backpackTier = this.getBackpackTier();
    Object.values(this.Players).forEach((player) => {
      header.appendChild(Dom.el('div', {
        className: `player-stat-set player-stat-${player.color}`,
        dataset: { owner: player.id }
      }, [
        Dom.el('span', { className: 'player-badge-pill' }, [
          Sprites.catKnight(player.color, 'idle', 18, 'down', backpackTier),
          Dom.el('strong', {}, this.playerCount === 2 ? player.id : 'Ksatria')
        ]),
        Dom.el('span', { className: 'stat-chip player-level' }, [
          Sprites.icon('flag', 15),
          Dom.el('strong', { dataset: { stat: 'level' } }, `Level ${player.level}`)
        ]),
        Dom.el('span', { className: 'stat-chip player-coins' }, [
          Sprites.icon('coin', 15),
          Dom.el('strong', { dataset: { stat: 'coins' } }, `${player.coins}/${player.maze.coinsRequired}`)
        ]),
        Dom.el('span', { className: 'stat-chip player-fruit' }, [
          Sprites.icon('apple', 15),
          Dom.el('strong', { dataset: { stat: 'fruit' } }, `${player.fruit}/${player.maxFruit}`)
        ])
      ]));
    });
    this.updateStats();
  },

  updateStats() {
    const timer = document.getElementById('game-timer');
    if (timer) timer.textContent = this.formatTime(this.timerSeconds);
    Object.values(this.Players).forEach((player) => {
      const stats = document.querySelector(`.player-stat-set[data-owner="${player.id}"]`);
      if (!stats) return;
      stats.querySelector('[data-stat="level"]').textContent = `Level ${player.level}`;
      stats.querySelector('[data-stat="coins"]').textContent = `${player.coins}/${player.maze.coinsRequired}`;
      stats.querySelector('[data-stat="fruit"]').textContent = `${player.fruit}/${player.maxFruit}`;
      const energy = player.energyHud;
      if (energy) {
        const ratio = Math.max(0, Math.min(1, player.energy / player.maxEnergy));
        energy.fill.style.transform = `scaleX(${ratio})`;
        energy.bar.setAttribute('aria-valuenow', String(Math.round(player.energy)));
        energy.value.textContent = `${Math.ceil(player.energy)} / ${player.maxEnergy}`;
        energy.bar.classList.toggle('energy-low', ratio <= 0.25 && ratio > 0.1);
        energy.bar.classList.toggle('energy-critical', ratio <= 0.1);
        energy.warning.textContent = player.depleted
          ? 'Energi habis'
          : ratio <= 0.1
            ? 'Energi kritis'
            : ratio <= 0.25 ? 'Energi lemah' : '';
      }
      if (player.eatButton) {
        player.eatButton.disabled = player.fruit === 0 || player.energy >= player.maxEnergy || player.depleted;
        player.eatButton.setAttribute('aria-label', `Makan buah, tersedia ${player.fruit}`);
        player.eatButton.querySelector('[data-fruit-count]').textContent = String(player.fruit);
      }
      if (player.feedback) {
        player.feedback.textContent = performance.now() < player.noticeUntil ? player.notice : '';
      }
    });
  },

  formatTime(totalSeconds) {
    return `${Math.floor(totalSeconds / 60).toString().padStart(2, '0')}:${(totalSeconds % 60).toString().padStart(2, '0')}`;
  },

  renderPlayer(player) {
    const viewport = Dom.el('section', {
      className: `player-viewport viewport-${player.color}`,
      'aria-label': `Arena ${player.id}, level ${player.level}`
    });
    const stage = Dom.el('div', { className: 'maze-stage' });
    const canvas = Dom.el('canvas', {
      className: 'maze-canvas',
      role: 'img',
      'aria-label': `${player.maze.theme.name}, Level ${player.level}; kamera mengikuti ${player.id}`
    });
    const backpackTier = this.getBackpackTier();
    player.lastRenderedFacing = player.facing;
    player.lastRenderedState = 'idle';
    player.lastRenderedBackpack = backpackTier;
    const marker = Dom.el('div', {
      className: 'maze-player',
      'aria-label': `Ksatria ${player.id}`
    }, Sprites.catKnight(player.color, 'idle', 38, player.facing, backpackTier));
    const energyHud = Dom.el('div', {
      className: 'player-energy-hud',
      role: 'group',
      'aria-label': `Energi ${player.id}`
    });
    const energyValue = Dom.el('span', { className: 'energy-value' }, `${player.maxEnergy} / ${player.maxEnergy}`);
    const energyBar = Dom.el('div', {
      className: 'energy-bar',
      role: 'progressbar',
      'aria-label': 'Energi',
      'aria-valuemin': '0',
      'aria-valuemax': String(player.maxEnergy),
      'aria-valuenow': String(player.maxEnergy)
    });
    const energyFill = Dom.el('span', { className: 'energy-bar-fill' });
    energyBar.appendChild(energyFill);
    const energyWarning = Dom.el('span', { className: 'energy-warning', 'aria-live': 'polite' });
    energyHud.append(energyValue, energyBar, energyWarning);
    const feedback = Dom.el('div', {
      className: 'player-feedback',
      role: 'status',
      'aria-live': 'polite'
    });
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D tidak tersedia untuk arena Ksatria Kucing.');
    stage.append(canvas, marker, energyHud, feedback);
    player.stage = stage;
    player.marker = marker;
    player.canvas = canvas;
    player.context = context;
    player.energyHud = { bar: energyBar, fill: energyFill, value: energyValue, warning: energyWarning };
    player.feedback = feedback;
    const dock = this.renderControlDock(player, viewport);
    player.dock = dock;
    viewport.append(stage, dock);
    player.viewport = viewport;
    return viewport;
  },

  renderControlDock(player, viewport) {
    const dock = Dom.el('div', {
      className: 'control-dock dock-pinned',
      dataset: { owner: player.id }
    });
    const handle = Dom.el('button', {
      className: 'dock-handle',
      type: 'button',
      'aria-label': `Geser panel kontrol ${player.id}`,
      title: 'Geser panel kontrol'
    }, Sprites.icon('compass', 16));
    this.attachDockDrag(player, dock, handle, viewport);
    const stick = Dom.el('button', {
      className: 'analog-stick',
      type: 'button',
      'aria-label': `Joystick analog ${player.id}; tombol panah atau WASD juga dapat digunakan`
    }, Dom.el('span', { className: 'analog-stick-knob' }));
    this.bindJoystick(player, stick);
    const eatButton = Dom.el('button', {
      className: 'action-btn eat-fruit-button',
      type: 'button',
      disabled: true,
      onclick: () => this.eatFruit(player.id)
    }, [
      Sprites.icon('apple', 19),
      Dom.el('span', {}, 'Makan'),
      Dom.el('strong', { dataset: { fruitCount: '' } }, '0')
    ]);
    player.eatButton = eatButton;
    dock.append(
      handle,
      Dom.el('span', { className: 'dock-player-label' }, this.playerCount === 2 ? player.id : 'Gerak'),
      stick,
      eatButton
    );
    return dock;
  },

  attachDockDrag(player, dock, handle, viewport) {
    const storageKey = `ksatria-kucing-dock-${player.id}`;
    const clampPosition = (left, top) => ({
      left: Math.max(8, Math.min(viewport.clientWidth - dock.offsetWidth - 8, left)),
      top: Math.max(8, Math.min(viewport.clientHeight - dock.offsetHeight - 8, top))
    });
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        dock.classList.add('dock-moved');
        dock.style.left = `${saved.left}px`;
        dock.style.top = `${saved.top}px`;
      }
    } catch (error) {
      console.warn('Ksatria Kucing: posisi dock tidak dapat dibaca.', error);
    }

    let pointer = null;
    handle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      const rect = dock.getBoundingClientRect();
      pointer = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top };
      dock.classList.add('is-dragging', 'dock-moved');
    });
    handle.addEventListener('pointermove', (event) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      const bounds = viewport.getBoundingClientRect();
      const position = clampPosition(event.clientX - bounds.left - pointer.x, event.clientY - bounds.top - pointer.y);
      dock.style.left = `${position.left}px`;
      dock.style.top = `${position.top}px`;
    });
    const finishDrag = (event) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      pointer = null;
      dock.classList.remove('is-dragging');
      const rect = dock.getBoundingClientRect();
      const bounds = viewport.getBoundingClientRect();
      try {
        localStorage.setItem(storageKey, JSON.stringify({ left: rect.left - bounds.left, top: rect.top - bounds.top }));
      } catch (error) {
        console.warn('Ksatria Kucing: posisi dock tidak dapat disimpan.', error);
      }
    };
    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);
    handle.addEventListener('lostpointercapture', finishDrag);
  },

  resetDockPositions() {
    try {
      ['P1', 'P2'].forEach((id) => localStorage.removeItem(`ksatria-kucing-dock-${id}`));
      Object.values(this.Players).forEach((player) => {
        if (!player.dock) return;
        player.dock.classList.remove('dock-moved');
        player.dock.style.left = '';
        player.dock.style.top = '';
      });
      return true;
    } catch (error) {
      console.warn('Ksatria Kucing: posisi dock tidak dapat diatur ulang.', error);
      return false;
    }
  },

  bindJoystick(player, stick) {
    const knob = stick.querySelector('.analog-stick-knob');
    const updateInput = (event) => {
      if (document.getElementById('modal-overlay')?.classList.contains('active')) return;
      const rect = stick.getBoundingClientRect();
      const radius = Math.max(1, rect.width * 0.34);
      let x = (event.clientX - (rect.left + rect.width / 2)) / radius;
      let y = (event.clientY - (rect.top + rect.height / 2)) / radius;
      const length = Math.hypot(x, y);
      if (length > 1) {
        x /= length;
        y /= length;
      }
      const isMirroredP1 = player.id === 'P1' && Boolean(
        window.App && App.progress && App.progress.twoPlayerLayout === 'stacked-mirror' && Game.playerCount === 2
      );
      if (isMirroredP1) {
        x = -x;
        y = -y;
      }
      player.input = { x, y };
      knob.style.transform = `translate(-50%, -50%) translate(${x * radius}px, ${y * radius}px)`;
    };
    stick.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      stick.setPointerCapture(event.pointerId);
      updateInput(event);
    });
    stick.addEventListener('pointermove', (event) => {
      if (stick.hasPointerCapture(event.pointerId)) updateInput(event);
    });
    const release = (event) => {
      if (stick.hasPointerCapture(event.pointerId)) stick.releasePointerCapture(event.pointerId);
      player.input = { x: 0, y: 0 };
      knob.style.transform = '';
    };
    stick.addEventListener('pointerup', release);
    stick.addEventListener('pointercancel', release);
    stick.addEventListener('lostpointercapture', release);
  },

  setPlayerKey(owner, direction, pressed) {
    const player = this.Players[owner];
    if (!player || player.depleted || !this.isPlaying) return;
    if (pressed) player.keys.add(direction);
    else player.keys.delete(direction);
  },

  clearInputs() {
    Object.values(this.Players).forEach((player) => {
      player.keys.clear();
      player.input = { x: 0, y: 0 };
      const knob = player.dock?.querySelector('.analog-stick-knob');
      if (knob) knob.style.transform = '';
    });
  },

  renderWorld(player, timestamp = 0) {
    if (!this.isPlaying || !player.canvas.isConnected) return;
    const canvas = player.canvas;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      player.frameId = requestAnimationFrame((time) => this.renderWorld(player, time));
      return;
    }
    const delta = player.lastFrame ? Math.min((timestamp - player.lastFrame) / 1000, 0.05) : 0;
    player.lastFrame = timestamp;
    this.updatePlayer(player, delta);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const context = player.context;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cameraEase = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.2;
    player.camera.x += (player.x - player.camera.x) * cameraEase;
    player.camera.y += (player.y - player.camera.y) * cameraEase;
    const offsetX = player.camera.x - rect.width / 2;
    const offsetY = player.camera.y - rect.height / 2;
    context.clearRect(0, 0, rect.width, rect.height);
    this.drawParallax(context, rect.width, rect.height, offsetX, offsetY);
    context.save();
    context.translate(-offsetX, -offsetY);
    this.drawWorldTiles(context, player, offsetX, offsetY, rect.width, rect.height);
    this.drawWorldItems(context, player);
    this.drawPortal(context, player);
    context.restore();
    this.updateStats();
    player.frameId = requestAnimationFrame((time) => this.renderWorld(player, time));
  },

  updatePlayer(player, delta) {
    if (!delta || player.depleted || player.transitioning) return;
    const keyX = Number(player.keys.has('RIGHT')) - Number(player.keys.has('LEFT'));
    const keyY = Number(player.keys.has('DOWN')) - Number(player.keys.has('UP'));
    let inputX = player.input.x + keyX;
    let inputY = player.input.y + keyY;
    const inputLength = Math.hypot(inputX, inputY);
    if (inputLength > 1) {
      inputX /= inputLength;
      inputY /= inputLength;
    }
    if (inputLength > 0.08) {
      if (Math.abs(inputX) > Math.abs(inputY) * 0.8) {
        player.facing = inputX > 0 ? 'right' : 'left';
      } else {
        player.facing = inputY < 0 ? 'up' : 'down';
      }
    }
    let x = player.x;
    let y = player.y;
    if (inputLength > 0.08) {
      const distance = 105 * delta;
      const nextX = x + inputX * distance;
      const nextY = y + inputY * distance;
      if (this.canOccupy(player.maze, nextX, y)) x = nextX;
      if (this.canOccupy(player.maze, x, nextY)) y = nextY;
    }
    const moved = Math.hypot(x - player.x, y - player.y) > 0.01;
    player.x = x;
    player.y = y;
    player.energy = Math.max(0, player.energy - (moved ? 2 : 0.2) * delta);
    player.marker.classList.toggle('is-moving', moved);

    const state = moved ? 'walk' : 'idle';
    const backpack = this.getBackpackTier();
    if (player.facing !== player.lastRenderedFacing || state !== player.lastRenderedState || backpack !== player.lastRenderedBackpack) {
      player.lastRenderedFacing = player.facing;
      player.lastRenderedState = state;
      player.lastRenderedBackpack = backpack;
      Dom.clear(player.marker);
      player.marker.appendChild(Sprites.catKnight(player.color, state, 38, player.facing, backpack));
    }
    if (player.energy === 0) {
      this.depletePlayer(player);
      return;
    }
    this.collectItems(player);
    this.checkPortal(player);
  },

  canOccupy(maze, x, y) {
    const radius = 11;
    const tile = 42;
    return [
      [x - radius, y - radius],
      [x + radius, y - radius],
      [x - radius, y + radius],
      [x + radius, y + radius]
    ].every(([px, py]) => {
      const col = Math.floor(px / tile);
      const row = Math.floor(py / tile);
      return col >= 0 && row >= 0 && col < maze.gridSize && row < maze.gridSize
        && Boolean(maze.walkable[row * maze.gridSize + col]);
    });
  },

  collectItems(player) {
    const withinReach = (item) => Math.hypot(
      player.x - (item.x + 0.5) * 42,
      player.y - (item.y + 0.5) * 42
    ) < 17;
    const coinIndex = player.items.coins.findIndex(withinReach);
    if (coinIndex >= 0) {
      player.items.coins.splice(coinIndex, 1);
      player.coins += 1;
      AudioManager.playCoinPickup();
    }
    const fruitIndex = player.items.fruits.findIndex(withinReach);
    if (fruitIndex >= 0) {
      if (player.fruit < player.maxFruit) {
        player.items.fruits.splice(fruitIndex, 1);
        player.fruit += 1;
        AudioManager.playAppleEat();
        this.scheduleFruitRespawn(player);
      } else {
        this.showPlayerNotice(player, 'Tas buah penuh. Makan satu buah dahulu.');
      }
    }
  },

  eatFruit(owner) {
    const player = this.Players[owner];
    if (!player || !this.isPlaying || player.depleted || !player.fruit || player.energy >= player.maxEnergy) return;
    player.fruit -= 1;
    player.energy = Math.min(player.maxEnergy, player.energy + this.getUpgradeBonuses().fruitEnergy);
    AudioManager.playAppleEat();
    this.updateStats();
  },

  scheduleFruitRespawn(player) {
    const timer = window.setTimeout(() => {
      if (!this.isPlaying || !player.canvas?.isConnected || !player.maze) return;
      const occupied = new Set([
        `${Math.floor(player.x / 42)},${Math.floor(player.y / 42)}`,
        `${player.maze.start.x},${player.maze.start.y}`,
        `${player.maze.goal.x},${player.maze.goal.y}`,
        ...player.items.fruits.map((item) => `${item.x},${item.y}`),
        ...player.items.coins.map((item) => `${item.x},${item.y}`)
      ]);
      const cells = [];
      for (let i = 0; i < player.maze.walkable.length; i += 1) {
        if (player.maze.walkable[i] && !occupied.has(`${i % player.maze.gridSize},${Math.floor(i / player.maze.gridSize)}`)) {
          cells.push(i);
        }
      }
      if (!cells.length) return;
      const index = cells[Math.floor(Math.random() * cells.length)];
      player.items.fruits.push({
        x: index % player.maze.gridSize,
        y: Math.floor(index / player.maze.gridSize),
        bornAt: performance.now()
      });
    }, 9000);
    player.respawnTimers.push(timer);
  },

  drawParallax(context, width, height, offsetX, offsetY) {
    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#142f25');
    gradient.addColorStop(1, '#1f392b');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    for (let layer = 0; layer < 3; layer += 1) {
      const factor = 0.12 + layer * 0.1;
      const spacing = 170 - layer * 28;
      const driftX = -((offsetX * factor) % spacing);
      const driftY = -((offsetY * factor) % spacing);
      context.fillStyle = ['rgba(92,132,88,.10)', 'rgba(125,154,96,.09)', 'rgba(192,174,113,.07)'][layer];
      for (let x = driftX - spacing; x < width + spacing; x += spacing) {
        for (let y = driftY - spacing; y < height + spacing; y += spacing) {
          context.beginPath();
          context.ellipse(x + spacing / 2, y + spacing / 2, spacing * 0.38, spacing * 0.22, 0, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  },

  drawWorldTiles(context, player, offsetX, offsetY, width, height) {
    const maze = player.maze;
    const size = maze.gridSize;
    const tile = 42;
    const startX = Math.max(0, Math.floor(offsetX / tile) - 1);
    const startY = Math.max(0, Math.floor(offsetY / tile) - 1);
    const endX = Math.min(size, Math.ceil((offsetX + width) / tile) + 1);
    const endY = Math.min(size, Math.ceil((offsetY + height) / tile) + 1);
    const hash = (x, y) => (Math.imul(x + player.level * 17, 374761393) + Math.imul(y + 23, 668265263)) >>> 0;
    for (let y = startY; y < endY; y += 1) {
      for (let x = startX; x < endX; x += 1) {
        const index = y * size + x;
        const worldX = x * tile;
        const worldY = y * tile;
        const random = hash(x, y);
        if (maze.walkable[index]) {
          context.fillStyle = maze.theme.ground;
          context.fillRect(worldX, worldY, tile + 1, tile + 1);
          if (random % 5 === 0) {
            context.fillStyle = 'rgba(215,194,133,.18)';
            context.beginPath();
            context.ellipse(worldX + 10 + (random % 17), worldY + 12 + (random % 13), 3, 1.5, 0.7, 0, Math.PI * 2);
            context.fill();
          }
        } else {
          context.fillStyle = maze.theme.wall;
          context.beginPath();
          context.arc(worldX + 21, worldY + 21, 21, 0, Math.PI * 2);
          context.fill();
          context.fillStyle = 'rgba(10,31,21,.24)';
          context.beginPath();
          context.arc(worldX + 22, worldY + 25, 16, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
    context.lineCap = 'round';
    context.lineWidth = 9;
    context.strokeStyle = maze.theme.trim;
    context.beginPath();
    for (let y = startY; y < endY; y += 1) {
      for (let x = startX; x < endX; x += 1) {
        const index = y * size + x;
        if (!maze.walkable[index]) continue;
        const px = x * tile;
        const py = y * tile;
        if (x === 0 || !maze.walkable[index - 1]) { context.moveTo(px, py + 4); context.lineTo(px, py + tile - 4); }
        if (x === size - 1 || !maze.walkable[index + 1]) { context.moveTo(px + tile, py + 4); context.lineTo(px + tile, py + tile - 4); }
        if (y === 0 || !maze.walkable[index - size]) { context.moveTo(px + 4, py); context.lineTo(px + tile - 4, py); }
        if (y === size - 1 || !maze.walkable[index + size]) { context.moveTo(px + 4, py + tile); context.lineTo(px + tile - 4, py + tile); }
      }
    }
    context.stroke();
  },

  drawWorldItems(context, player) {
    const drawItem = (item, type) => {
      const age = item.bornAt ? Math.min(1, (performance.now() - item.bornAt) / 360) : 1;
      const x = (item.x + 0.5) * 42;
      const y = (item.y + 0.5) * 42;
      context.save();
      context.globalAlpha = age;
      context.translate(x, y);
      context.scale(0.7 + age * 0.3, 0.7 + age * 0.3);
      if (type === 'fruit') {
        context.fillStyle = '#e64f42';
        context.beginPath();
        context.arc(0, 0, 11, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = '#91b85f';
        context.beginPath();
        context.ellipse(5, -7, 5, 2.5, -0.6, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillStyle = '#f3c95d';
        context.strokeStyle = '#fff0a8';
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, 0, 9, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      }
      context.restore();
    };
    player.items.fruits.forEach((item) => drawItem(item, 'fruit'));
    player.items.coins.forEach((item) => drawItem(item, 'coin'));
  },

  drawPortal(context, player) {
    const x = (player.maze.goal.x + 0.5) * 42;
    const y = (player.maze.goal.y + 0.5) * 42;
    const open = player.coins >= player.maze.coinsRequired;
    context.save();
    context.translate(x, y);
    context.shadowColor = open ? '#9df5b2' : '#f5bc57';
    context.shadowBlur = open ? 22 : 10;
    context.strokeStyle = open ? '#a7f3b4' : '#e5b253';
    context.lineWidth = 5;
    context.beginPath();
    context.ellipse(0, 0, 12, 17, 0, Math.PI, 0);
    context.lineTo(12, 8);
    context.quadraticCurveTo(0, 20, -12, 8);
    context.closePath();
    context.stroke();
    context.fillStyle = open ? 'rgba(94,234,130,.42)' : 'rgba(243,185,76,.28)';
    context.fill();
    context.restore();
  },

  checkPortal(player) {
    const portalX = (player.maze.goal.x + 0.5) * 42;
    const portalY = (player.maze.goal.y + 0.5) * 42;
    if (Math.hypot(player.x - portalX, player.y - portalY) > 20 || player.transitioning) return;
    if (player.coins >= player.maze.coinsRequired) {
      this.advanceLevel(player);
    } else if (performance.now() - player.lastPortalNotice > 1600) {
      player.lastPortalNotice = performance.now();
      this.showPlayerNotice(player, `Portal perlu ${player.maze.coinsRequired - player.coins} koin lagi.`);
      AudioManager.playBump();
    }
  },

  showPlayerNotice(player, message) {
    player.notice = message;
    player.noticeUntil = performance.now() + 2200;
  },

  async advanceLevel(player) {
    player.transitioning = true;
    player.viewport.classList.add('level-transition');
    AudioManager.playVictoryFanfare();
    await new Promise((resolve) => window.setTimeout(resolve, 360));
    if (!this.isPlaying) return;
    player.level += 1;
    player.maze = GameData.generateThemedMaze(player.level);
    this.resetPlayerAtLevel(player, false);
    player.viewport.classList.remove('level-transition');
    player.transitioning = false;
    player.canvas.setAttribute('aria-label', `${player.maze.theme.name}, Level ${player.level}; kamera mengikuti ${player.id}`);
    this.updateStats();
  },

  resetPlayerAtLevel(player, retry) {
    player.respawnTimers.forEach((timer) => window.clearTimeout(timer));
    player.respawnTimers = [];
    player.x = (player.maze.start.x + 0.5) * 42;
    player.y = (player.maze.start.y + 0.5) * 42;
    player.camera = { x: player.x, y: player.y };
    player.coins = 0;
    player.fruit = 0;
    player.items = { fruits: structuredClone(player.maze.fruits), coins: structuredClone(player.maze.coins) };
    player.energy = retry ? player.maxEnergy : Math.min(player.maxEnergy, Math.max(1, player.energy));
    player.keys.clear();
    player.input = { x: 0, y: 0 };
    player.depleted = false;
    player.notice = '';
    player.lastFrame = 0;
    if (player.retryOverlay) {
      player.retryOverlay.remove();
      player.retryOverlay = null;
    }
  },

  depletePlayer(player) {
    if (player.depleted) return;
    player.depleted = true;
    player.keys.clear();
    player.input = { x: 0, y: 0 };
    player.retryOverlay = Dom.el('div', { className: 'player-retry-overlay' }, [
      Sprites.catKnight(player.color, 'tired', 64),
      Dom.el('strong', {}, `Energi ${player.id} habis`),
      Dom.el('button', {
        className: 'btn btn-primary',
        type: 'button',
        onclick: () => this.retryPlayer(player.id)
      }, 'Ulangi level')
    ]);
    player.viewport.appendChild(player.retryOverlay);
    AudioManager.playError();
  },

  retryPlayer(owner) {
    const player = this.Players[owner];
    if (!player || !this.isPlaying) return;
    player.maze = GameData.generateThemedMaze(player.level);
    this.resetPlayerAtLevel(player, true);
    player.canvas.setAttribute('aria-label', `${player.maze.theme.name}, Level ${player.level}; kamera mengikuti ${player.id}`);
    this.updateStats();
  },

  stopTimer() {
    this.isPlaying = false;
    if (this.timerInterval) {
      window.clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    Object.values(this.Players).forEach((player) => {
      if (player.frameId) cancelAnimationFrame(player.frameId);
      player.frameId = null;
      player.respawnTimers.forEach((timer) => window.clearTimeout(timer));
      player.keys.clear();
      player.input = { x: 0, y: 0 };
    });
  }
};
