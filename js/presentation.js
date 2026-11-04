/**
 * Interactive Presentation Module for Petualangan Ksatria Kucing (Kelas 2 SD)
 * Features 4 curriculum slides with Indonesian Voice-Over narration and live Mini-Labs.
 */
const Presentation = {
  currentSlideIndex: 0,
  simState: { energy: 72, maxEnergy: 100, fruit: 0, coins: 0, level: 1, requiredCoins: 5 },

  init() {
    this.renderStepper();
    this.renderSlide();
  },

  renderStepper() {
    const stepper = document.getElementById('presentation-stepper');
    if (!stepper) return;
    Dom.clear(stepper);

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
        }
      }, [
        Sprites.icon(['energy', 'apple', 'coin', 'timer'][idx], 16),
        Dom.el('span', {}, `Slide ${slide.id}: ${slide.badge.split(':')[1] || slide.badge}`)
      ]);
      stepper.appendChild(chip);
    });
  },

  renderSlide() {
    const container = document.getElementById('slide-content-area');
    if (!container) return;
    Dom.clear(container);

    const slide = GameData.slides[this.currentSlideIndex];
    if (!slide) return;

    // 75% Visual Infographic Hero Banner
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

    const narrateBtn = Dom.el('button', {
      className: 'btn btn-secondary btn-narrate',
      onclick: () => {
        AudioManager.speakText(slide.narration);
      }
    }, [
      Sprites.icon('volume-on', 18),
      Dom.el('span', {}, 'Dengarkan Suara Narator')
    ]);

    const leftCol = Dom.el('div', { className: 'slide-col-theory' }, [
      Dom.el('div', { className: 'slide-badge-pill' }, slide.badge),
      Dom.el('h2', { className: 'slide-main-title' }, slide.title),
      Dom.el('p', { className: 'slide-lead-narration' }, slide.narration),
      visualHero,
      narrateBtn,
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

    // Footer Navigation
    const prevBtn = Dom.el('button', {
      className: 'btn btn-outline',
      disabled: this.currentSlideIndex === 0,
      onclick: () => {
        if (this.currentSlideIndex > 0) {
          AudioManager.playClick();
          AudioManager.stopSpeaking();
          this.currentSlideIndex--;
          this.renderStepper();
          this.renderSlide();
        }
      }
    }, [
      Sprites.icon('arrow-left', 16),
      Dom.el('span', {}, 'Slide Sebelumnya')
    ]);

    const isLast = this.currentSlideIndex === GameData.slides.length - 1;
    const nextBtn = Dom.el('button', {
      className: 'btn btn-primary',
      onclick: () => {
        AudioManager.playPop();
        AudioManager.stopSpeaking();
        if (!isLast) {
          this.currentSlideIndex++;
          this.renderStepper();
          this.renderSlide();
        } else {
          App.progress.hasReadPresentation = true;
          App.saveProgress();
          App.switchView('game');
        }
      }
    }, [
      Dom.el('span', {}, isLast ? 'Mulai Petualangan Game' : 'Slide Selanjutnya'),
      Sprites.icon('arrow-right', 16)
    ]);

    const slideCard = Dom.el('div', { className: 'presentation-card' }, [
      Dom.el('div', { className: 'slide-two-col' }, [leftCol, rightCol]),
      Dom.el('div', { className: 'slide-footer-nav' }, [
        prevBtn,
        Dom.el('span', { className: 'slide-page-indicator' }, `Materi ${this.currentSlideIndex + 1} dari ${GameData.slides.length}`),
        nextBtn
      ])
    ]);

    container.appendChild(slideCard);
  },

  buildSlideVisualHero(idx) {
    const heroBox = Dom.el('div', { className: 'slide-visual-hero-card' });
    if (idx === 0) {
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
              Dom.el('strong', {}, 'Diam 5 Detik'),
              Dom.el('span', { className: 'badge-minus' }, '−1 Energi')
            ])
          ])
        ])
      );
    } else if (idx === 1) {
      heroBox.append(
        Sprites.visualBackpackApples(2, 3, 280, 56),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-action-pill pill-apple' }, [
            Sprites.gridTile('apple', 32),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, '1 Apel Segar'),
              Dom.el('span', { className: 'badge-plus' }, '+25 Energi')
            ])
          ]),
          Dom.el('div', { className: 'visual-action-pill' }, [
            Sprites.icon('backpack', 28, '#f59e0b'),
            Dom.el('div', { className: 'pill-text' }, [
              Dom.el('strong', {}, 'Kapasitas Tas'),
              Dom.el('span', {}, 'Maksimal 100')
            ])
          ])
        ])
      );
    } else if (idx === 2) {
      heroBox.append(
        Sprites.visualPortalCoins(1, 5, 3, 300, 56),
        Dom.el('div', { className: 'visual-hero-row' }, [
          Dom.el('div', { className: 'visual-pattern-block block-odd' }, [
            Dom.el('strong', {}, 'Level Ganjil (1, 3, 5)'),
            Dom.el('div', { className: 'pattern-tokens' }, [
              Dom.el('span', { className: 'coin-token' }, '3'),
              Dom.el('span', { className: 'coin-token' }, '5'),
              Dom.el('span', { className: 'coin-token' }, '7')
            ])
          ]),
          Dom.el('div', { className: 'visual-pattern-block block-even' }, [
            Dom.el('strong', {}, 'Level Genap (2, 4, 6)'),
            Dom.el('div', { className: 'pattern-tokens' }, [
              Dom.el('span', { className: 'coin-token' }, '4'),
              Dom.el('span', { className: 'coin-token' }, '6'),
              Dom.el('span', { className: 'coin-token' }, '8')
            ])
          ])
        ])
      );
    } else {
      heroBox.append(
        Dom.el('div', { className: 'visual-timeline-chart' }, [
          Dom.el('div', { className: 'timeline-track track-run' }, [
            Sprites.catKnight('red', 'walk', 34),
            Dom.el('strong', {}, 'Lari 5 Detik: '),
            Dom.el('span', { className: 'badge-minus' }, '−10 Energi')
          ]),
          Dom.el('div', { className: 'timeline-track track-idle' }, [
            Sprites.catKnight('red', 'idle', 34),
            Dom.el('strong', {}, 'Diam 5 Detik: '),
            Dom.el('span', { className: 'badge-minus' }, '−1 Energi')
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
      addTitle('energy', 'Mini-Lab: Variabel Energi', 'Bandingkan perubahan energi saat bergerak dan saat diam.');
      lab.append(
        Sprites.visualEnergyBar(state.energy, state.maxEnergy, 280, 38),
        Dom.el('div', { className: 'sim-var-boxes' }, [
          stat('timer', 'Gerak', '−2 / detik'),
          stat('timer', 'Diam', '−1 / 5 detik')
        ]),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action('Bergerak 5 detik', 'right', () => { state.energy = Math.max(0, state.energy - 10); AudioManager.playStep('P1'); }),
          action('Diam 5 detik', 'timer', () => { state.energy = Math.max(0, state.energy - 1); AudioManager.playClick(); }),
          action('Atur ulang', 'loop', () => { state.energy = 72; AudioManager.playClick(); })
        ])
      );
      return lab;
    }

    if (labType === 'fruit_sim') {
      addTitle('apple', 'Mini-Lab: Tas dan Buah', 'Pungut buah untuk menyimpannya. Tekan Makan untuk memulihkan energi.');
      lab.append(
        Sprites.visualBackpackApples(state.fruit, 3, 260, 50),
        Sprites.visualEnergyBar(state.energy, state.maxEnergy, 260, 36),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action('Pungut buah', 'apple', () => { state.fruit = Math.min(3, state.fruit + 1); AudioManager.playCoinPickup(); }),
          action('Makan (+25)', 'apple', () => {
            if (state.fruit > 0 && state.energy < state.maxEnergy) {
              state.fruit -= 1;
              state.energy = Math.min(state.maxEnergy, state.energy + 25);
              AudioManager.playAppleEat();
            } else App.showToast(state.fruit ? 'Energi sudah penuh.' : 'Pungut buah terlebih dahulu.');
          }),
          action('Atur ulang', 'loop', () => { state.energy = 72; state.fruit = 0; AudioManager.playClick(); })
        ])
      );
      return lab;
    }

    if (labType === 'coin_sim') {
      const requirement = state.requiredCoins;
      addTitle('coin', 'Mini-Lab: Koin dan Portal', 'Pola level ganjil meminta 3, 5, atau 7 koin; level genap meminta 4, 6, atau 8.');
      lab.append(
        Sprites.visualPortalCoins(state.level, requirement, state.coins, 280, 54),
        Dom.el('div', { className: 'sim-btn-group' }, [
          action('Ambil koin', 'coin', () => {
            state.coins += 1;
            AudioManager.playCoinPickup();
            if (state.coins >= requirement) App.showToast('Portal terbuka! Pola koin terpenuhi.');
          }),
          action('Level berikutnya', 'arrow-right', () => {
            if (state.coins < requirement) App.showToast(`Perlu ${requirement - state.coins} koin lagi.`);
            else {
              state.level += 1;
              state.coins = 0;
              const choices = state.level % 2 ? [3, 5, 7] : [4, 6, 8];
              state.requiredCoins = choices[Math.floor(Math.random() * choices.length)];
              AudioManager.playSuccess();
            }
          })
        ])
      );
      return lab;
    }

    addTitle('timer', 'Mini-Lab: Pola Pengurangan Energi', 'Gunakan pola waktu untuk memprediksi perubahan angka pada variabel energi.');
    lab.append(
      Sprites.visualEnergyBar(state.energy, state.maxEnergy, 280, 38),
      Dom.el('div', { className: 'sim-var-boxes' }, [
        stat('right', 'Bergerak 5 detik', '−10 energi'),
        stat('timer', 'Diam 5 detik', '−1 energi')
      ]),
      Dom.el('div', { className: 'sim-btn-group' }, [
        action('Uji pola bergerak', 'right', () => { state.energy = Math.max(0, state.energy - 10); AudioManager.playStep('P1'); }),
        action('Uji pola diam', 'timer', () => { state.energy = Math.max(0, state.energy - 1); AudioManager.playClick(); })
      ])
    );
    return lab;
  }
};
