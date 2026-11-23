/**
 * A fresh, randomized quiz on 5 game variables with 9:1 visual context presentation.
 * (90% Visual Infographic Diagram Context : 10% Concise Prompt Text)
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
        const container = document.getElementById("quiz-content-area");
        if (!container) return;
        Dom.clear(container);

        const questions = this.questions;
        if (this.currentIndex >= questions.length) {
            this.renderResult(container);
            return;
        }

        const q = questions[this.currentIndex];

        const headerRow = Dom.el("div", { className: "quiz-header-row" }, [
            Dom.el("div", { className: "quiz-progress-badge" }, [
                Sprites.icon("quiz", 18, "#f59e0b"),
                Dom.el("span", {}, `Soal ${this.currentIndex + 1} dari ${questions.length} • ${q.category}`),
            ]),
            Dom.el("div", { className: "quiz-score-pill" }, [
                Sprites.icon("star", 18, "#fbbf24"),
                Dom.el("span", {}, `Skor: ${this.score} Poin`),
            ]),
        ]);

        // Visual Context Banner + Child-Friendly Question Prompt + Illustrated Options
        const visualDiagram = this.buildQuestionVisualDiagram(q);
        const visualStage = Dom.el("div", { className: "quiz-visual-stage-9to1" }, [visualDiagram]);

        const questionBox = Dom.el("div", { className: "quiz-question-box" }, [
            Dom.el("h3", { className: "quiz-question-h3-concise" }, q.question),
            q.visualHint
                ? Dom.el("div", { className: "quiz-visual-caption-bar" }, [
                      Sprites.icon("info", 16, "#38bdf8"),
                      Dom.el("span", { className: "quiz-visual-hint-text" }, `Cara Cek: ${q.visualHint}`),
                  ])
                : null,
        ].filter(Boolean));

        const optionsGrid = Dom.el("div", { className: "quiz-options-grid" });
        q.options.forEach((optText, idx) => {
            let stateClass = "";
            if (this.isAnswered) {
                if (idx === q.correctIndex) stateClass = "correct";
                else if (idx === this.selectedOption) stateClass = "wrong";
            }

            const optionVisual =
                typeof Sprites.resolveQuizOptionVisual === "function"
                    ? Sprites.resolveQuizOptionVisual(optText, q)
                    : null;

            const optBtn = Dom.el(
                "button",
                {
                    className: `quiz-option-btn ${optionVisual ? "quiz-option-btn--visual" : ""} ${stateClass}`.trim(),
                    disabled: this.isAnswered,
                    onclick: () => this.handleAnswer(idx),
                },
                [
                    Dom.el("span", { className: "quiz-opt-letter" }, String.fromCharCode(65 + idx)),
                    optionVisual
                        ? Dom.el("span", { className: "quiz-opt-thumb-box", "aria-hidden": "true" }, [optionVisual])
                        : null,
                    Dom.el("span", { className: "quiz-opt-text" }, optText),
                ].filter(Boolean),
            );
            optionsGrid.appendChild(optBtn);
        });

        const cardChildren = [headerRow, visualStage, questionBox, optionsGrid];

        if (this.isAnswered) {
            const isCorrect = this.selectedOption === q.correctIndex;
            const feedbackBox = Dom.el(
                "div",
                {
                    className: `quiz-feedback-box ${isCorrect ? "feedback-correct" : "feedback-wrong"}`,
                },
                [
                    Dom.el("div", { className: "feedback-title-row" }, [
                        Sprites.icon(isCorrect ? "check" : "close", 20),
                        Dom.el(
                            "strong",
                            {},
                            isCorrect ? "Jawaban Tepat! (+10 Poin & +1 Koin)" : "Belum Tepat, Ayo Pelajari:",
                        ),
                    ]),
                    Dom.el("p", {}, q.explanation),
                    Dom.el(
                        "button",
                        {
                            className: "btn btn-primary",
                            onclick: () => {
                                AudioManager.playPop();
                                this.currentIndex++;
                                this.selectedOption = null;
                                this.isAnswered = false;
                                this.renderQuestion();
                            },
                        },
                        [
                            Dom.el(
                                "span",
                                {},
                                this.currentIndex + 1 < questions.length ? "Soal Berikutnya" : "Lihat Hasil Kuis",
                            ),
                            Sprites.icon("arrow-right", 16),
                        ],
                    ),
                ],
            );
            cardChildren.push(feedbackBox);
        }

        container.appendChild(Dom.el("div", { className: "quiz-card-container quiz-card-9to1" }, cardChildren));
    },

    buildQuestionVisualDiagram(q) {
        if (q.visualData && Sprites.visualQuizContextDiagram) {
            return Sprites.visualQuizContextDiagram(q.visualData, 640, 210);
        }
        return Sprites.visualLoopSteps(3, "Maju", 1, 3, 620, 74);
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
        const starRow = Dom.el("div", { className: "quiz-stars-row" });
        for (let i = 1; i <= 3; i++) {
            starRow.appendChild(Sprites.icon(i <= starsCount ? "star" : "star-empty", 42, "#fbbf24"));
        }

        const resultCard = Dom.el("div", { className: "quiz-card-container quiz-result-center" }, [
            Sprites.catKnight("red", "victory", 96),
            starRow,
            Dom.el("h2", {}, `Skor Akhir Kuis: ${this.score} / 100`),
            Dom.el(
                "p",
                {},
                this.score >= 80
                    ? "Hebat! Kamu menguasai Pengulangan, Pola, Pengenalan Variabel, Variabel Berubah, serta Statis & Dinamis."
                    : "Bagus! Ulangi kuis untuk berlatih soal acak baru dari ke-5 topik.",
            ),
            Dom.el("div", { className: "quiz-result-actions" }, [
                Dom.el(
                    "button",
                    {
                        className: "btn btn-outline",
                        onclick: () => {
                            AudioManager.playPop();
                            this.init();
                        },
                    },
                    [Sprites.icon("loop", 16), Dom.el("span", {}, "Ulangi Kuis")],
                ),
                Dom.el(
                    "button",
                    {
                        className: "btn btn-primary",
                        onclick: () => {
                            AudioManager.playPop();
                            App.switchView("game");
                        },
                    },
                    [Sprites.icon("play", 16), Dom.el("span", {}, "Mainkan Game Petualangan")],
                ),
            ]),
        ]);

        container.appendChild(resultCard);
    },
};
