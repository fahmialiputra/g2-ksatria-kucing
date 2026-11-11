/**
 * Interactive Presentation Module for Petualangan Ksatria Kucing (Kelas 2 SD)
 * Features 5 curriculum slides with Indonesian Voice-Over narration, Floating Navigation Dock,
 * and live interactive Mini-Labs for all 5 variable types.
 */
const Presentation = {
  currentSlideIndex: 0,
  simState: {
    energy: 72,
    maxEnergy: 100,
    fruit: 1,
    coins: 2,
    level: 1,
    requiredCoins: 5,
    isSwitchActive: true,
    heroStats: { level: 2, hp: 118, maxHp: 118, energy: 90, atk: 18, def: 7 },
    slimeStats: { level: 1, hp: 45, maxHp: 45, energy: 50, atk: 12, def: 2 }
  },

  init() {
    this.renderStepper();
    this.renderSlide();
    this.renderFloatingDock();
  },

  renderStepper() {
    const stepper = document.getElementById('presentation-stepper');
    if (!stepper) return;
    Dom.clear(stepper);

    const icons = ['energy', 'coin', 'bolt', 'backpack', 'users'];
    GameData.slides.forEach((slide, idx) => {
      const isActive = idx === this.currentSlideIndex;
      const chip = Dom.el('button', {
        className: `stepper-chip ${isActive ? 'active' : ''}`,
        onclick: () => {
          AudioManager.playClick();
          AudioManager.stopSpeaking();
          this.currentSlideIndex = idx;
          this.renderStepper();
          this.renderSlide();
          this.renderFloatingDock();
        }
      }, [
        Sprites.icon(icons[idx] || 'star', 16),
        Dom.el('span', {}, `Slide ${slide.id}: ${slide.badge.split(':')[1] || slide.badge}`)
      ]);
      stepper.appendChild(chip);
    });
  },

  renderFloatingDock() {
    let dock = document.getElementById('presentation-floating-dock');
    if (!dock) {
      dock = Dom.el('nav', { id: 'presentation-floating-dock', className: 'presentation-floating-dock' });
      const secPres = document.getElementById('section-presentation');
      if (secPres) secPres.appendChild(dock);
    }
    Dom.clear(dock);

    const isFirst = this.currentSlideIndex === 0;
    const isLast = this.currentSlideIndex === GameData.slides.length - 1;
    const currentSlide = GameData.slides[this.currentSlideIndex];

    const prevBtn = Dom.el('button', {
      className: 'btn btn-outline dock-nav-btn',
      disabled: isFirst,
      onclick: () => {
        if (this.currentSlideIndex > 0) {
          AudioManager.playClick();
          AudioManager.stopSpeaking();
          this.currentSlideIndex--;
          this.renderStepper();
          this.renderSlide();
          this.renderFloatingDock();
        }
      }
    }, [
      Sprites.icon('arrow-left', 16),
      Dom.el('span', {}, 'Sebelumnya')
    ]);

    const narrateBtn = Dom.el('button', {
      className: 'btn btn-secondary dock-narrate-btn',
      onclick: () => {
        if (currentSlide) AudioManager.speakText(currentSlide.narration);
      }
    }, [
      Sprites.icon('volume-on', 18),
      Dom.el('span', {}, 'Dengar Suara')
    ]);

    const indicator = Dom.el('div', { className: 'dock-page-indicator' }, [
      Dom.el('strong', {}, `Materi ${this.currentSlideIndex + 1}`),
      Dom.el('span', {}, ` dari ${GameData.slides.length}`)
    ]);

    const nextBtn = Dom.el('button', {
      className: 'btn btn-primary dock-nav-btn',
      onclick: () => {
        AudioManager.playPop();
        AudioManager.stopSpeaking();
        if (!isLast) {
          this.currentSlideIndex++;
          this.renderStepper();
          this.renderSlide();
          this.renderFloatingDock();
        } else {
          App.progress.hasReadPresentation = true;
          App.saveProgress();
          App.switchView('game');
        }
      }
    }, [
      Dom.el('span', {}, isLast ? 'Mulai Petualangan' : 'Selanjutnya'),
      Sprites.icon('arrow-right', 16)
    ]);

    dock.append(prevBtn, narrateBtn, indicator, nextBtn);
  },

  renderSlide() {
    const container = document.getElementById('slide-content-area');
    if (!container) return;
    Dom.clear(container);

    const slide = GameData.slides[this.currentSlideIndex];
    if (!slide) return;

    // 80% Visual Infographic Hero Banner
    const visualHero = this.buildSlideVisualHero(this.currentSlideIndex);

    // Left Column: Concept Theory & Visual Diagrams
    const pointsList = Dom.el('div', { className: 'slide-points-list' });
    slide.points.forEach((pt) => {
      const item = Dom.el('div', { className: 'slide-point-card' }, [
        Dom.el('div', { className: 'slide-point-icon' }, [Sprites.icon(pt.icon, 22, '#f59e0b')]),
        Dom.el('div', { className: 'slide-point-text' }, [
          Dom.el('strong', {}, pt.label),
          Dom.el('p', {}, pt.desc)
        ])
      ]);
      pointsList.appendChild(item);
    });

    const leftCol = Dom.el('div', { className: 'slide-col-theory' }, [
      Dom.el('div', { className: 'slide-badge-pill' }, slide.badge),
      Dom.el('h2', { className: 'slide-main-title' }, slide.title),
      Dom.el('p', { className: 'slide-lead-narration' }, slide.narration),
      visualHero,
      pointsList,
      Dom.el('div', { className: 'slide-summary-callout' }, [
        Sprites.icon('check', 20, '#10b981'),
        Dom.el('span', {}, slide.summary)
      ])
    ]);

    // Right Column: Interactive Mini-Lab
    const rightCol = Dom.el('div', { className: 'slide-col-lab' }, [
      this.buildMiniLab(slide.labType)
    ]);

    const slideCard = Dom.el('div', { className: 'presentation-card' }, [
      Dom.el('div', { className: 'slide-two-col' }, [leftCol, rightCol])
    ]);

    container.appendChild(slideCard);
    this.renderFloatingDock();
  },

  buildSlideVisualHero(idx) {
    const heroBox = Dom.el('div', { className: 'slide-visual-hero-card' });
    if (idx === 0) {
      // 1. Variabel Energi (Waktu)
      heroBox.append(
        Sprites.visualEnergyBar(72, 100, 320, 42),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.catKnight('red', 'walk', 38),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Lari 1 Detik'),
              Dom.el('span', { className: 'badge-minus' }, '−2 Energi')
            ])
          ]),
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.catKnight('red', 'idle', 38),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Istirahat Santai'),
              Dom.el('span', { className: 'badge-plus' }, 'Hemat Tenaga')
            ])
          ])
        ])
      );
    } else if (idx === 1) {
      // 2. Pola Koin (Progres)
      heroBox.append(
        Sprites.visualPortalCoins(1, 5, 2, 300, 56),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-pattern-block block-odd' }, [
            Dom.el('strong', {}, 'Progres Koin Menuju Target'),
            Dom.el('div', { className: 'pattern-tokens' }, [
              Dom.el('span', { className: 'coin-token' }, '1/5'),
              Dom.el('span', { className: 'coin-token' }, '2/5'),
              Dom.el('span', { className: 'coin-token' }, '5/5 TERBUKA')
            ])
          ])
        ])
      );
    } else if (idx === 2) {
      // 3. Saklar Ajaib (Aktif / Tidak Aktif)
      heroBox.append(
        Sprites.visualSwitchIndicator(this.simState.isSwitchActive, 320, 56, 'Perisai Pelindung'),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.icon('bolt', 24, '#10b981'),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Keadaan 1: Aktif'),
              Dom.el('span', { className: 'badge-plus' }, 'Menyala Bersinar')
            ])
          ]),
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.icon('shield', 24, '#64748b'),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Keadaan 2: Tidak Aktif'),
              Dom.el('span', { className: 'badge-minus' }, 'Padam / Redup')
            ])
          ])
        ])
      );
    } else if (idx === 3) {
      // 4. Tas Petualang (Kejadian)
      heroBox.append(
        Sprites.visualBackpackApples(2, 3, 280, 56),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-action-pill pill-apple' }, [
            Sprites.itemIcon('buah-apel', 32),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Kejadian: Pungut Apel'),
              Dom.el('span', { className: 'badge-plus' }, '+1 Buah di Tas')
            ])
          ]),
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.icon('heart', 24, '#ef4444'),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Kejadian: Makan Apel'),
              Dom.el('span', { className: 'badge-plus' }, '+25 Energi Ksatria')
            ])
          ])
        ])
      );
    } else {
      // 5. Status Karakter (Variabel Gabungan)
      heroBox.append(
        Sprites.visualCompositeStatus(true, 2, 118, 118, 90, 18, 7, 'Ksatria Kucing', 320, 78),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.icon('users', 24, '#38bdf8'),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Variabel Gabungan'),
              Dom.el('span', {}, 'HP, Energi, Level & ATK')
            ])
          ])
        ])
      );
    }
    return heroBox;
  },

  buildMiniLab(labType) {
    const state = this.simState;
    const lab = Dom.el('div', { className: 'mini-lab-box' });
    const addTitle = (icon, title, description) => {
      lab.append(
        Dom.el('h3', { className: 'mini-lab-title' }, [Sprites.icon(icon, 20, '#f59e0b'), Dom.el('span', {}, title)]),
        Dom.el('p', { className: 'mini-lab-desc' }, description)
      );
    };
    const stat = (icon, label, value) => Dom.el('div', { className: 'sim-var-chip' }, [
      Sprites.icon(icon, 20),
      Dom.el('div', {}, [Dom.el('small', {}, label), Dom.el('strong', {}, value)])
    ]);
    const action = (label, icon, callback) => Dom.el('button', {
      className: 'btn btn-outline',
      type: 'button',
      onclick: () => { callback(); this.renderSlide(); }
    }, [Sprites.icon(icon, 16), Dom.el('span', {}, label)]);

    if (labType === 'energy_sim') {
      addTitle('energy', 'Mini-Lab: Variabel Energi (Waktu)', 'Bandingkan perubahan nilai variabel energi seiring berjalannya waktu.');
      lab.append(
        Sprites.visualEnergyBar(state.energy, state.maxEnergy, 280, 38),
        Dom.el('div', { className: 'sim-var-boxes' }, [
          stat('timer', 'Lari 1s', '−2 energi'),
          stat('timer', 'Istirahat 1s', '+5 energi santai')
        ]),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action('Lari 5 detik', 'right', () => {
            state.energy = Math.max(0, state.energy - 10);
            AudioManager.playStep('P1');
          }),
          action('Istirahat 2 detik', 'timer', () => {
            state.energy = Math.min(state.maxEnergy, state.energy + 10);
            AudioManager.playClick();
          }),
          action('Atur ulang', 'loop', () => {
            state.energy = 72;
            AudioManager.playClick();
          })
        ])
      );
      return lab;
    }

    if (labType === 'coin_sim') {
      const requirement = state.requiredCoins;
      addTitle('coin', 'Mini-Lab: Pola Koin (Progres)', 'Kumpulkan koin langkah demi langkah hingga variabel progres memenuhi target portal.');
      lab.append(
        Sprites.visualPortalCoins(state.level, requirement, state.coins, 280, 54),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action('Ambil +1 Koin', 'coin', () => {
            state.coins += 1;
            AudioManager.playCoinPickup();
            if (state.coins >= requirement) App.showToast('Portal Terbuka! Target koin tercapai.');
          }),
          action('Pola Baru', 'arrow-right', () => {
            state.level += 1;
            state.coins = 0;
            const choices = state.level % 2 ? [3, 5, 7] : [4, 6, 8];
            state.requiredCoins = choices[Math.floor(Math.random() * choices.length)];
            AudioManager.playSuccess();
          })
        ])
      );
      return lab;
    }

    if (labType === 'switch_sim') {
      addTitle('bolt', 'Mini-Lab: Saklar Ajaib (Aktif / Tidak Aktif)', 'Sentuh tombol saklar untuk mengamati perubahan dua nilai (Menyala vs Padam).');
      lab.append(
        Sprites.visualSwitchIndicator(state.isSwitchActive, 280, 56, 'Perisai Ajaib'),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action(state.isSwitchActive ? 'Tekan Saklar (Padamkan)' : 'Tekan Saklar (Nyalakan)', 'bolt', () => {
            state.isSwitchActive = !state.isSwitchActive;
            AudioManager.playClick();
            App.showToast(`Saklar diubah menjadi: ${state.isSwitchActive ? 'AKTIF (Menyala)' : 'TIDAK AKTIF (Padam)'}`);
          })
        ])
      );
      return lab;
    }

    if (labType === 'fruit_sim') {
      addTitle('backpack', 'Mini-Lab: Tas Petualang (Kejadian)', 'Isi variabel tas berubah saat terjadi kejadian memungut atau memakan buah.');
      lab.append(
        Sprites.visualBackpackApples(state.fruit, 3, 260, 50),
        Sprites.visualEnergyBar(state.energy, state.maxEnergy, 260, 36),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action('Kejadian: Pungut Buah', 'apple', () => {
            if (state.fruit < 3) {
              state.fruit += 1;
              AudioManager.playCoinPickup();
            } else App.showToast('Tas sudah penuh.');
          }),
          action('Kejadian: Makan Apel (+25)', 'heart', () => {
            if (state.fruit > 0 && state.energy < state.maxEnergy) {
              state.fruit -= 1;
              state.energy = Math.min(state.maxEnergy, state.energy + 25);
              AudioManager.playAppleEat();
            } else App.showToast(state.fruit ? 'Energi sudah penuh.' : 'Pungut buah terlebih dahulu.');
          }),
          action('Atur ulang', 'loop', () => {
            state.energy = 72;
            state.fruit = 1;
            AudioManager.playClick();
          })
        ])
      );
      return lab;
    }

    // composite_status_sim
    addTitle('users', 'Mini-Lab: Status Karakter (Variabel Gabungan)', 'Satu kartu profil gabungan menampung variabel HP, Energi, Level, Serangan, dan Bertahan.');
    const hero = state.heroStats;
    lab.append(
      Sprites.visualCompositeStatus(true, hero.level, hero.hp, hero.maxHp, hero.energy, hero.atk, hero.def, 'Ksatria Kucing', 280, 78),
      Dom.el('div', { className: 'sim-btn-group' }, [
        action('Naikkan Level Ksatria', 'star', () => {
          hero.level += 1;
          hero.maxHp += 18;
          hero.hp = hero.maxHp;
          hero.atk += 4;
          hero.def += 3;
          AudioManager.playLevelUp();
          App.showToast(`Variabel gabungan bertambah! Level ${hero.level}`);
        }),
        action('Ksatria Terkena Serangan (-15)', 'sword', () => {
          hero.hp = Math.max(10, hero.hp - 15);
          AudioManager.playEnemyHit();
        }),
        action('Atur ulang', 'loop', () => {
          state.heroStats = { level: 2, hp: 118, maxHp: 118, energy: 90, atk: 18, def: 7 };
          AudioManager.playClick();
        })
      ])
    );
    return lab;
  }
};
