/**
 * Screen navigation, settings, progress, and modal coordination.
 */
const App = {
  activeScreen: 'screen-title',
  activeTab: 'game',
  progress: {
    coins: 5,
    unlockedLevels: 1,
    highestQuizScore: 0,
    hasReadPresentation: false,
    upgrades: [],
    playerCount: 1,
    twoPlayerLayout: 'side-by-side'
  },

  init() {
    this.loadProgress();
    Game.playerCount = this.progress.playerCount;
    this.mountVisualOrnaments();
    this.decorateNavigationButtons();
    this.updateFullscreenButton();
    this.setupGlobalAudioUnlock();
    this.registerServiceWorker();
    this.setupGlobalEvents();
    const mode = new URLSearchParams(window.location.search).get('mode');
    if (['game', 'presentation', 'quiz'].includes(mode)) {
      this.startActivity(mode);
    } else if (mode === 'worksheet') {
      this.showScreen('screen-main-menu');
      this.openWorksheetOverlay();
    } else {
      this.showScreen('screen-title');
    }
  },

  mountVisualOrnaments() {
    const titleBackdrop = document.getElementById('title-scenic-backdrop');
    if (titleBackdrop && !titleBackdrop.hasChildNodes()) {
      titleBackdrop.appendChild(Sprites.parallaxForest());
    }
    const titleHero = document.getElementById('title-hero-illustration');
    if (titleHero && !titleHero.hasChildNodes()) {
      titleHero.appendChild(Sprites.titleHeroIllustration(190));
    }
    const gateBackdrop = document.getElementById('forest-gate-backdrop');
    if (gateBackdrop && !gateBackdrop.hasChildNodes()) {
      gateBackdrop.appendChild(Sprites.forestGateBackdrop());
    }
    const gateEmblem = document.getElementById('gate-emblem-icon');
    if (gateEmblem && !gateEmblem.hasChildNodes()) {
      gateEmblem.appendChild(Sprites.forestGateEmblem(72));
    }
    const shopBackdrop = document.getElementById('shop-forest-backdrop');
    if (shopBackdrop && !shopBackdrop.hasChildNodes()) {
      shopBackdrop.appendChild(Sprites.forestTrailBackdrop());
    }
    const merchantVisual = document.getElementById('merchant-visual');
    if (merchantVisual && !merchantVisual.hasChildNodes()) {
      merchantVisual.appendChild(Sprites.merchantPovScene());
    }
    const shopTitleIcon = document.getElementById('shop-title-icon');
    if (shopTitleIcon && !shopTitleIcon.hasChildNodes()) {
      shopTitleIcon.appendChild(Sprites.icon('shop', 24, '#f59e0b'));
    }
    const shopPouchIcon = document.getElementById('shop-pouch-icon');
    if (shopPouchIcon && !shopPouchIcon.hasChildNodes()) {
      shopPouchIcon.appendChild(Sprites.coinPouch(26));
    }
    const notebookIcon = document.getElementById('notebook-icon-holder');
    if (notebookIcon && !notebookIcon.hasChildNodes()) {
      notebookIcon.appendChild(Sprites.icon('quill', 22, '#92400e'));
    }
    const timerIcon = document.getElementById('header-timer-icon');
    if (timerIcon && !timerIcon.hasChildNodes()) {
      timerIcon.appendChild(Sprites.icon('timer', 16, '#34d399'));
    }
  },

  setupGlobalAudioUnlock() {
    const unlock = () => AudioManager.init();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  },

  decorateNavigationButtons() {
    const icons = {
      'btn-menu-game': 'play',
      'btn-menu-shop': 'shop',
      'btn-menu-settings': 'compass',
      'btn-menu-presentation': 'book',
      'btn-menu-quiz': 'quiz',
      'btn-menu-worksheet': 'printer',
      'btn-header-home': 'arrow-left'
    };
    Object.entries(icons).forEach(([id, icon]) => {
      const button = document.getElementById(id);
      if (button && !button.querySelector('svg')) button.prepend(Sprites.icon(icon, 24));
    });
  },

  registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch((error) => {
        console.warn('Ksatria Kucing: service worker tidak dapat didaftarkan.', error);
      });
    }
  },

  loadProgress() {
    try {
      const saved = localStorage.getItem('ksatria_kucing_grade2_progress');
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return;
      this.progress.coins = Number.isFinite(Number(parsed.coins)) ? Math.max(0, Number(parsed.coins)) : 5;
      this.progress.unlockedLevels = Number.isFinite(Number(parsed.unlockedLevels))
        ? Math.min(6, Math.max(1, Number(parsed.unlockedLevels)))
        : 1;
      this.progress.highestQuizScore = Number.isFinite(Number(parsed.highestQuizScore))
        ? Math.min(100, Math.max(0, Number(parsed.highestQuizScore)))
        : 0;
      this.progress.hasReadPresentation = Boolean(parsed.hasReadPresentation);
      this.progress.upgrades = Array.isArray(parsed.upgrades)
        ? parsed.upgrades.filter((upgrade) => typeof upgrade === 'string')
        : [];
      this.progress.playerCount = Number(parsed.playerCount) === 2 ? 2 : 1;
      this.progress.twoPlayerLayout = parsed.twoPlayerLayout === 'stacked-mirror' ? 'stacked-mirror' : 'side-by-side';
    } catch (error) {
      console.warn('Ksatria Kucing: progres tersimpan tidak dapat dibaca.', error);
    }
  },

  saveProgress() {
    try {
      localStorage.setItem('ksatria_kucing_grade2_progress', JSON.stringify(this.progress));
    } catch (error) {
      console.warn('Ksatria Kucing: progres tidak dapat disimpan.', error);
      this.showToast('Progres tidak dapat disimpan di perangkat ini.');
    }
  },

  saveQuizProgress(score) {
    if (score > this.progress.highestQuizScore) {
      this.progress.highestQuizScore = score;
      this.saveProgress();
    }
  },

  showScreen(screenId) {
    this.activeScreen = screenId;
    ['screen-title', 'screen-main-menu', 'screen-shop', 'screen-activity'].forEach((id) => {
      const screen = document.getElementById(id);
      if (screen) screen.style.display = id === screenId ? 'flex' : 'none';
    });
  },

  goToMainMenu() {
    AudioManager.playPop();
    AudioManager.stopSpeaking();
    Game.stopTimer();
    this.hideModal();
    this.hideWorksheetOverlay();
    this.showScreen('screen-main-menu');
  },

  requestBack() {
    if (this.activeScreen !== 'screen-activity' || this.activeTab !== 'game') {
      this.goToMainMenu();
      return;
    }
    this.showModal(
      'Hentikan sesi game?',
      'Kemajuan pada sesi ini akan berakhir jika kamu kembali ke menu.',
      () => this.goToMainMenu(),
      'Hentikan sesi',
      'Lanjut bermain'
    );
    document.getElementById('btn-modal-secondary')?.focus();
  },

  startActivity(tabName) {
    AudioManager.playPop();
    if (tabName === 'worksheet') {
      this.openWorksheetOverlay();
      return;
    }
    this.showScreen('screen-activity');
    this.switchView(tabName);
  },

  switchView(tabName) {
    if (!['game', 'presentation', 'quiz'].includes(tabName)) return;
    this.activeTab = tabName;
    AudioManager.stopSpeaking();
    const tabs = [
      { key: 'game', id: 'section-game' },
      { key: 'presentation', id: 'section-presentation' },
      { key: 'quiz', id: 'section-quiz' }
    ];
    tabs.forEach(({ key, id }) => {
      const section = document.getElementById(id);
      if (section) section.style.display = tabName === key ? 'flex' : 'none';
    });
    const gameStats = document.getElementById('game-header-stats');
    if (gameStats) gameStats.style.display = tabName === 'game' ? 'flex' : 'none';
    const timerChip = document.getElementById('header-general-timer');
    if (timerChip) timerChip.style.display = tabName === 'game' ? 'inline-flex' : 'none';
    if (tabName !== 'game') Game.stopTimer();
    if (tabName === 'game') Game.init();
    else if (tabName === 'presentation') Presentation.init();
    else if (tabName === 'quiz') Quiz.init();
  },

  showShop() {
    AudioManager.playPop();
    Game.stopTimer();
    this.mountVisualOrnaments();
    this.showScreen('screen-shop');
    this.renderShopItemsList(document.getElementById('tent-shop-list'));
    const balance = document.getElementById('shop-balance');
    if (balance) balance.textContent = `Koin: ${this.progress.coins}`;
    const quote = document.querySelector('.merchant-quote');
    if (quote) {
      quote.textContent = '"Selamat datang di mejaku, Ksatria Rimba! Perlu bekal atau ransel yang lebih lapang untuk menembus labirin?"';
    }
  },

  renderShopItemsList(container) {
    if (!container) return;
    Dom.clear(container);
    GameData.shopUpgrades.forEach((item) => {
      const isOwned = this.progress.upgrades.includes(item.id);
      const canAfford = this.progress.coins >= item.cost;
      container.appendChild(Dom.el('article', { className: `shop-item-row shop-stall-card ${isOwned ? 'owned' : ''}` }, [
        Dom.el('div', { className: 'stall-item-badge' }, [Sprites.icon(item.icon, 26, '#f59e0b')]),
        Dom.el('div', { className: 'stall-item-info' }, [
          Dom.el('strong', { className: 'stall-item-name' }, item.name),
          Dom.el('small', { className: 'stall-item-desc' }, item.desc)
        ]),
        Dom.el('div', { className: 'stall-item-action' }, [
          isOwned
            ? Dom.el('div', { className: 'stall-stamp-owned' }, [
                Sprites.icon('check', 15, '#10b981'),
                Dom.el('span', {}, 'Dimiliki')
              ])
            : Dom.el('button', {
                className: `btn ${canAfford ? 'btn-primary' : 'btn-outline'} btn-shop-buy`,
                disabled: !canAfford,
                onclick: () => this.purchaseUpgrade(item)
              }, [
                Sprites.icon('coin', 15, '#fde047'),
                Dom.el('span', {}, `${item.cost} Koin`)
              ])
        ])
      ]));
    });
  },

  purchaseUpgrade(item) {
    if (this.progress.upgrades.includes(item.id)) return;
    if (this.progress.coins < item.cost) {
      AudioManager.playError();
      this.showToast('Koin belum cukup.');
      const quote = document.querySelector('.merchant-quote');
      if (quote) {
        quote.textContent = '"Koin emasmu belum cukup, Ksatria. Petik apel dan kumpulkan koin di kebun labirin ya!"';
      }
      return;
    }
    this.progress.coins -= item.cost;
    this.progress.upgrades.push(item.id);
    this.saveProgress();
    AudioManager.playSuccess();
    this.showShop();
    const quote = document.querySelector('.merchant-quote');
    if (quote) {
      quote.textContent = `"Pilihan yang hebat, Ksatria! ${item.name} akan membuat langkahmu di hutan makin tangguh!"`;
    }
    this.showToast(`Berhasil membeli ${item.name}.`);
    Game.refreshBonuses();
  },

  openSettings() {
    const playerButtons = [1, 2].map((count) => Dom.el('button', {
      className: `toggle-pill-btn notebook-toggle-pill ${Game.playerCount === count ? 'selected' : ''}`,
      'aria-pressed': String(Game.playerCount === count),
      onclick: () => {
        Game.playerCount = count;
        this.progress.playerCount = count;
        this.saveProgress();
        this.openSettings();
        if (this.activeTab === 'game' && Game.isPlaying) Game.render();
      }
    }, [
      Sprites.icon(count === 1 ? 'user' : 'users', 16, count === Game.playerCount ? '#fef08a' : 'currentColor'),
      Dom.el('span', {}, count === 1 ? '1 Ksatria' : '2 Ksatria')
    ]));
    const muted = AudioManager.isMuted;
    const body = Dom.el('div', { className: 'settings-panel settings-notebook-page' }, [
      Dom.el('div', { className: 'settings-group notebook-entry' }, [
        Dom.el('div', { className: 'notebook-entry-header' }, [
          Sprites.icon('user', 16, '#92400e'),
          Dom.el('strong', {}, 'Jumlah Ksatria')
        ]),
        Dom.el('div', { className: 'player-selector-row' }, playerButtons)
      ]),
      Dom.el('div', { className: 'settings-group notebook-entry' }, [
        Dom.el('div', { className: 'notebook-entry-header' }, [
          Sprites.icon('users', 16, '#92400e'),
          Dom.el('strong', {}, 'Tata Letak 2 Pemain')
        ]),
        Dom.el('div', { className: 'player-selector-row' }, [
          Dom.el('button', {
            className: `toggle-pill-btn notebook-toggle-pill ${this.progress.twoPlayerLayout === 'side-by-side' ? 'selected' : ''}`,
            'aria-pressed': String(this.progress.twoPlayerLayout === 'side-by-side'),
            onclick: () => {
              this.progress.twoPlayerLayout = 'side-by-side';
              this.progress.playerCount = 2;
              Game.playerCount = 2;
              this.saveProgress();
              this.openSettings();
              if (this.activeTab === 'game' && Game.isPlaying) Game.render();
            }
          }, [
            Sprites.icon('compass', 16, this.progress.twoPlayerLayout === 'side-by-side' ? '#fef08a' : 'currentColor'),
            Dom.el('span', {}, 'Bersebelahan')
          ]),
          Dom.el('button', {
            className: `toggle-pill-btn notebook-toggle-pill ${this.progress.twoPlayerLayout === 'stacked-mirror' ? 'selected' : ''}`,
            'aria-pressed': String(this.progress.twoPlayerLayout === 'stacked-mirror'),
            onclick: () => {
              this.progress.twoPlayerLayout = 'stacked-mirror';
              this.progress.playerCount = 2;
              Game.playerCount = 2;
              this.saveProgress();
              this.openSettings();
              if (this.activeTab === 'game' && Game.isPlaying) Game.render();
            }
          }, [
            Sprites.icon('flag', 16, this.progress.twoPlayerLayout === 'stacked-mirror' ? '#fef08a' : 'currentColor'),
            Dom.el('span', {}, 'Atas-Bawah (Mirrored)')
          ])
        ])
      ]),
      Dom.el('div', { className: 'settings-group notebook-entry' }, [
        Dom.el('div', { className: 'notebook-entry-header' }, [
          Sprites.icon(muted ? 'volume-off' : 'volume-on', 16, '#92400e'),
          Dom.el('strong', {}, 'Suara Hutan & Efek')
        ]),
        Dom.el('button', {
          className: 'btn btn-outline settings-action notebook-btn-action',
          onclick: () => {
            AudioManager.toggleMute();
            this.openSettings();
          }
        }, [
          Sprites.icon(muted ? 'volume-on' : 'volume-off', 18),
          Dom.el('span', {}, `${muted ? 'Aktifkan' : 'Matikan'} Suara`)
        ])
      ]),
      Dom.el('div', { className: 'settings-group notebook-entry' }, [
        Dom.el('div', { className: 'notebook-entry-header' }, [
          Sprites.icon('compass', 16, '#92400e'),
          Dom.el('strong', {}, 'Posisi Panel Kontrol')
        ]),
        Dom.el('button', {
          className: 'btn btn-outline settings-action notebook-btn-action',
          onclick: () => {
            this.showToast(Game.resetDockPositions()
              ? 'Posisi dock dikembalikan.'
              : 'Posisi dock tidak dapat diatur ulang.');
          }
        }, [
          Sprites.icon('compass', 18),
          Dom.el('span', {}, 'Atur ulang posisi dock')
        ])
      ])
    ]);
    this.showModal('Pengaturan', body, null, 'Tutup Catatan');
  },

  openWorksheetOverlay() {
    Worksheet.init();
    const overlay = document.getElementById('worksheet-overlay');
    if (overlay) {
      overlay.classList.add('active');
      const closeButton = overlay.querySelector('button');
      if (closeButton) closeButton.focus();
    }
  },

  hideWorksheetOverlay() {
    const overlay = document.getElementById('worksheet-overlay');
    if (overlay) overlay.classList.remove('active');
  },

  async toggleFullscreen() {
    AudioManager.playPop();
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      console.warn('Ksatria Kucing: mode layar penuh tidak tersedia.', error);
      this.showToast('Layar penuh tidak tersedia pada perangkat ini.');
    }
  },

  updateFullscreenButton() {
    const button = document.getElementById('btn-fullscreen-global');
    if (!button) return;
    const isFullscreen = Boolean(document.fullscreenElement);
    Dom.clear(button);
    button.appendChild(Sprites.icon(isFullscreen ? 'exit-fullscreen' : 'fullscreen', 21));
    button.setAttribute('aria-label', isFullscreen ? 'Keluar dari layar penuh' : 'Aktifkan layar penuh');
    button.setAttribute('aria-pressed', String(isFullscreen));
    button.title = isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh';
  },

  showModal(title, content, onOk = null, okText = 'Tutup', secondaryText = null, onSecondary = null) {
    Game.clearInputs();
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const okBtn = document.getElementById('btn-modal-ok');
    const secBtn = document.getElementById('btn-modal-secondary');
    if (!overlay || !titleEl || !bodyEl || !okBtn) return;
    titleEl.textContent = title;
    Dom.clear(bodyEl);
    if (typeof content === 'string') bodyEl.appendChild(Dom.el('p', {}, content));
    else if (content instanceof Node) bodyEl.appendChild(content);
    Dom.clear(okBtn);
    okBtn.textContent = okText;
    okBtn.onclick = () => {
      this.hideModal();
      if (onOk) onOk();
    };
    if (secBtn) {
      secBtn.style.display = secondaryText ? 'inline-flex' : 'none';
      if (secondaryText) {
        secBtn.textContent = secondaryText;
        secBtn.onclick = () => {
          this.hideModal();
          if (onSecondary) onSecondary();
        };
      }
    }
    overlay.classList.add('active');
    const firstButton = bodyEl.querySelector('button');
    (firstButton || okBtn).focus();
  },

  hideModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('active');
  },

  showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = Dom.el('div', { className: 'app-toast' }, message);
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  },

  setupGlobalEvents() {
    const movementKeys = {
      ArrowUp: ['P1', 'UP'], ArrowDown: ['P1', 'DOWN'], ArrowLeft: ['P1', 'LEFT'],
      ArrowRight: ['P1', 'RIGHT'], KeyW: ['P2', 'UP'], KeyS: ['P2', 'DOWN'],
      KeyA: ['P2', 'LEFT'], KeyD: ['P2', 'RIGHT']
    };
    window.addEventListener('keydown', (event) => {
      const modal = document.getElementById('modal-overlay');
      const worksheetOverlay = document.getElementById('worksheet-overlay');
      if (event.key === 'Escape') {
        if (modal && modal.classList.contains('active')) this.hideModal();
        if (worksheetOverlay && worksheetOverlay.classList.contains('active')) this.hideWorksheetOverlay();
        return;
      }
      if (event.key === 'F11') {
        event.preventDefault();
        this.toggleFullscreen();
        return;
      }
      if (modal && modal.classList.contains('active')) return;
      if (this.activeScreen !== 'screen-activity' || this.activeTab !== 'game') return;
      const direction = movementKeys[event.code];
      if (direction && (direction[0] === 'P1' || Game.playerCount === 2)) {
        event.preventDefault();
        Game.setPlayerKey(direction[0], direction[1], true);
      }
    });
    window.addEventListener('keyup', (event) => {
      const direction = movementKeys[event.code];
      if (direction) Game.setPlayerKey(direction[0], direction[1], false);
    });
    window.addEventListener('blur', () => Game.clearInputs());
    document.getElementById('btn-fullscreen-global')?.addEventListener('click', () => this.toggleFullscreen());
    const modal = document.getElementById('modal-overlay');
    if (modal) modal.addEventListener('click', (event) => {
      if (event.target === modal) this.hideModal();
    });
    document.addEventListener('fullscreenchange', () => this.updateFullscreenButton());
  }
};

window.addEventListener('DOMContentLoaded', () => App.init());
