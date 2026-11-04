/**
 * A fresh, randomized quiz on game variables and energy/coin patterns.
 */
const Quiz = {
  currentIndex: 0,
  score: 0,
  questions: [],
  selectedOption: null,
  isAnswered: false,

  init() {
    this.currentIndex = 0;
    this.score = 0;
    this.questions = GameData.generateQuizQuestions();
    this.selectedOption = null;
    this.isAnswered = false;
    this.renderQuestion();
  },

  renderQuestion() {
    const container = document.getElementById('quiz-content-area');
    if (!container) return;
    Dom.clear(container);

    const questions = this.questions;
    if (this.currentIndex >= questions.length) {
      this.renderResult(container);
      return;
    }

    const q = questions[this.currentIndex];

    const headerRow = Dom.el('div', { className: 'quiz-header-row' }, [
      Dom.el('div', { className: 'quiz-progress-badge' }, [
        Sprites.icon('quiz', 18, '#f59e0b'),
        Dom.el('span', {}, `Soal ${this.currentIndex + 1} dari ${questions.length} • ${q.category}`)
      ]),
      Dom.el('div', { className: 'quiz-score-pill' }, [
        Sprites.icon('star', 18, '#fbbf24'),
        Dom.el('span', {}, `Skor: ${this.score} Poin`)
      ])
    ]);

    const visualDiagram = this.buildQuestionVisualDiagram(q);
    const visualBanner = Dom.el('div', { className: 'quiz-visual-banner' }, [
      Sprites.catKnight('red', this.isAnswered ? 'victory' : 'idle', 56),
      Dom.el('div', { className: 'quiz-visual-content' }, [
        visualDiagram,
        Dom.el('div', { className: 'quiz-visual-hint-text' }, [
          Dom.el('small', {}, 'Petunjuk Visual:'),
          Dom.el('strong', {}, q.visualHint)
        ])
      ])
    ]);

    const questionTitle = Dom.el('h3', { className: 'quiz-question-h3' }, q.question);

    const optionsGrid = Dom.el('div', { className: 'quiz-options-grid' });
    q.options.forEach((optText, idx) => {
      let stateClass = '';
      if (this.isAnswered) {
        if (idx === q.correctIndex) stateClass = 'correct';
        else if (idx === this.selectedOption) stateClass = 'wrong';
      }

      const optBtn = Dom.el('button', {
        className: `quiz-option-btn ${stateClass}`,
        disabled: this.isAnswered,
        onclick: () => this.handleAnswer(idx)
      }, [
        Dom.el('span', { className: 'quiz-opt-letter' }, String.fromCharCode(65 + idx)),
        Dom.el('span', { className: 'quiz-opt-text' }, optText)
      ]);
      optionsGrid.appendChild(optBtn);
    });

    const cardChildren = [headerRow, visualBanner, questionTitle, optionsGrid];

    if (this.isAnswered) {
      const isCorrect = this.selectedOption === q.correctIndex;
      const feedbackBox = Dom.el('div', {
        className: `quiz-feedback-box ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`
      }, [
        Dom.el('div', { className: 'feedback-title-row' }, [
          Sprites.icon(isCorrect ? 'check' : 'close', 20),
          Dom.el('strong', {}, isCorrect ? 'Jawaban Tepat! (+10 Poin & +1 Koin)' : 'Belum Tepat, Ayo Pelajari:')
        ]),
        Dom.el('p', {}, q.explanation),
        Dom.el('button', {
          className: 'btn btn-primary',
          onclick: () => {
            AudioManager.playPop();
            this.currentIndex++;
            this.selectedOption = null;
            this.isAnswered = false;
            this.renderQuestion();
          }
        }, [
          Dom.el('span', {}, this.currentIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil Kuis'),
          Sprites.icon('arrow-right', 16)
        ])
      ]);
      cardChildren.push(feedbackBox);
    }

    container.appendChild(Dom.el('div', { className: 'quiz-card-container' }, cardChildren));
  },

  buildQuestionVisualDiagram(q) {
    const vd = q.visualData;
    if (!vd) return Dom.el('div', { className: 'quiz-diagram-fallback' });

    if (vd.type === 'energy') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Sprites.visualEnergyBar(vd.start, 100, 240, 34),
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Sprites.icon('arrow-right', 18, '#34d399'),
          Dom.el('span', { className: 'badge-minus' }, `−${vd.loss} Energi (Lari)`),
          Sprites.icon('arrow-right', 18, '#34d399'),
          Dom.el('span', { className: 'badge-target' }, '? Energi Tersisa')
        ])
      ]);
    }

    if (vd.type === 'idle') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Sprites.icon('timer', 24, '#38bdf8'),
          Dom.el('strong', {}, `Diam ${vd.seconds} Detik`),
          Dom.el('span', { className: 'badge-minus' }, `(${vd.intervals} × 5 detik = −? Energi)`)
        ])
      ]);
    }

    if (vd.type === 'run_loss') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Sprites.catKnight('red', 'walk', 32),
          Dom.el('strong', {}, `Lari ${vd.seconds} Detik`),
          Dom.el('span', { className: 'badge-minus' }, `(Setiap detik −2 Energi)`)
        ])
      ]);
    }

    if (vd.type === 'fruit_eat' || vd.type === 'fruit_eat_two') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Sprites.visualEnergyBar(vd.start, 100, 240, 34),
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Sprites.gridTile('apple', 28),
          Dom.el('span', { className: 'badge-plus' }, `+${vd.gain} Energi`),
          Sprites.icon('arrow-right', 18, '#34d399'),
          Dom.el('span', { className: 'badge-target' }, `Maksimal 100`)
        ])
      ]);
    }

    if (vd.type === 'fruit_count') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Sprites.visualBackpackApples(vd.before, 3, 240, 48),
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Dom.el('span', { className: 'badge-minus' }, `Makan 1 Apel (−1)`),
          Sprites.icon('arrow-right', 18, '#34d399'),
          Dom.el('span', { className: 'badge-target' }, `Sisa: ? Buah`)
        ])
      ]);
    }

    if (vd.type === 'coin_pattern') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Sprites.visualPortalCoins(vd.level, vd.req, vd.req, 260, 48)
      ]);
    }

    if (vd.type === 'coin_remaining') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Sprites.visualPortalCoins(1, vd.req, vd.gathered, 260, 48),
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Dom.el('span', {}, `Sudah ada: ${vd.gathered} koin`),
          Sprites.icon('arrow-right', 18, '#f59e0b'),
          Dom.el('span', { className: 'badge-target' }, `Kurang: ? Koin`)
        ])
      ]);
    }

    if (vd.type === 'energy_compare') {
      return Dom.el('div', { className: 'quiz-visual-diagram-box' }, [
        Dom.el('div', { className: 'quiz-diagram-arrow-row' }, [
          Dom.el('span', { className: 'badge-minus' }, `Lari: −${vd.moveLoss}`),
          Dom.el('span', {}, 'vs'),
          Dom.el('span', { className: 'badge-minus' }, `Diam: −${vd.restLoss}`),
          Sprites.icon('arrow-right', 18, '#34d399'),
          Dom.el('span', { className: 'badge-target' }, `Selisih: ?`)
        ])
      ]);
    }

    return Dom.el('div', { className: 'quiz-diagram-fallback' });
  },

  handleAnswer(idx) {
    if (this.isAnswered) return;
    this.selectedOption = idx;
    this.isAnswered = true;

    const q = this.questions[this.currentIndex];
    if (idx === q.correctIndex) {
      this.score += 10;
      App.progress.coins = (App.progress.coins || 0) + 1;
      App.saveProgress();
      AudioManager.playSuccess();
    } else {
      AudioManager.playError();
    }
    this.renderQuestion();
  },

  renderResult(container) {
    App.saveQuizProgress(this.score);
    AudioManager.playVictoryFanfare();

    const starsCount = this.score >= 80 ? 3 : this.score >= 50 ? 2 : 1;
    const starRow = Dom.el('div', { className: 'quiz-stars-row' });
    for (let i = 1; i <= 3; i++) {
      starRow.appendChild(Sprites.icon(i <= starsCount ? 'star' : 'star-empty', 42, '#fbbf24'));
    }

    const resultCard = Dom.el('div', { className: 'quiz-card-container quiz-result-center' }, [
      Sprites.catKnight('red', 'victory', 96),
      starRow,
      Dom.el('h2', {}, `Skor Akhir Kuis: ${this.score} / 100`),
      Dom.el('p', {}, this.score >= 80
        ? 'Luar biasa! Kamu memahami variabel energi, tas buah, dan pola koin untuk membuka portal.'
        : 'Kerja bagus! Coba lagi dengan soal baru tentang energi, buah, dan koin.'),
      Dom.el('div', { className: 'quiz-result-actions' }, [
        Dom.el('button', {
          className: 'btn btn-outline',
          onclick: () => {
            AudioManager.playPop();
            this.init();
          }
        }, [Sprites.icon('loop', 16), Dom.el('span', {}, 'Ulangi Kuis')]),
        Dom.el('button', {
          className: 'btn btn-primary',
          onclick: () => {
            AudioManager.playPop();
            App.switchView('game');
          }
        }, [Sprites.icon('play', 16), Dom.el('span', {}, 'Mainkan Game Petualangan')])
      ])
    ]);

    container.appendChild(resultCard);
  }
};
