/**
 * Printable A4 Batch Worksheet Module with 75:25 Split Block Layout.
 * Supports manual batch PDF generation (1-30 unique randomized sheets),
 * simplified school logo header ("Worksheet Coding"), genuine game assets,
 * and strict <= 30 numbers fitting 1 full A4 page per sheet.
 */
const Worksheet = {
    batchCount: 1,
    bundles: [],

    init() {
        this.render();
    },

    setBatchCount(nextVal) {
        const parsed = Math.max(1, Math.min(30, Math.round(Number(nextVal) || 1)));
        if (parsed === this.batchCount) return;
        this.batchCount = parsed;
        AudioManager.playClick();
        this.render();
    },

    shuffle() {
        AudioManager.playPop();
        this.render();
    },

    render() {
        const container = document.getElementById("worksheet-content-area");
        if (!container) return;
        Dom.clear(container);

        const count = Math.max(1, Math.min(30, Number(this.batchCount) || 1));
        this.batchCount = count;
        this.bundles = Array.from({ length: count }, () => GameData.generateWorksheetActivities());

        const batchInput = Dom.el("input", {
            id: "input-worksheet-batch",
            className: "worksheet-batch-input",
            type: "number",
            min: 1,
            max: 30,
            value: String(count),
            "aria-label": "Jumlah lembar worksheet dalam satu PDF",
            onchange: e => this.setBatchCount(e.target.value),
        });

        const toolbar = Dom.el("div", { className: "worksheet-toolbar no-print" }, [
            Dom.el("div", { className: "worksheet-toolbar-info" }, [
                Sprites.icon("printer", 24, "#f59e0b"),
                Dom.el("div", {}, [
                    Dom.el("h3", {}, "Worksheet Coding (Cetak Batch PDF A4)"),
                    Dom.el("p", {}, "5 Topik Acak dengan aset visual game & angka <= 30."),
                ]),
            ]),
            Dom.el("div", { className: "worksheet-toolbar-actions" }, [
                Dom.el("div", { className: "worksheet-batch-controls" }, [
                    Dom.el("span", { className: "worksheet-batch-label" }, "Jumlah Lembar:"),
                    Dom.el(
                        "button",
                        {
                            id: "btn-batch-dec",
                            className: "btn btn-outline worksheet-batch-step",
                            type: "button",
                            "aria-label": "Kurangi jumlah worksheet",
                            onclick: () => this.setBatchCount(this.batchCount - 1),
                        },
                        "−",
                    ),
                    batchInput,
                    Dom.el(
                        "button",
                        {
                            id: "btn-batch-inc",
                            className: "btn btn-outline worksheet-batch-step",
                            type: "button",
                            "aria-label": "Tambah jumlah worksheet",
                            onclick: () => this.setBatchCount(this.batchCount + 1),
                        },
                        "+",
                    ),
                ]),
                Dom.el(
                    "button",
                    {
                        id: "btn-shuffle-worksheet",
                        className: "btn btn-outline",
                        type: "button",
                        onclick: () => this.shuffle(),
                    },
                    [Sprites.icon("loop", 18), Dom.el("span", {}, "Acak Soal Baru")],
                ),
                Dom.el(
                    "button",
                    {
                        id: "btn-print-worksheet",
                        className: "btn btn-primary",
                        type: "button",
                        onclick: () => {
                            AudioManager.playPop();
                            window.print();
                        },
                    },
                    [
                        Sprites.icon("printer", 18),
                        Dom.el("span", {}, count > 1 ? `Cetak Paket PDF (${count} Lembar)` : "Cetak / Simpan PDF"),
                    ],
                ),
            ]),
        ]);

        const sheetsWrapper = Dom.el("div", {
            id: "worksheet-batch-stack",
            className: "worksheet-batch-stack",
            "data-batch-count": String(count),
        });

        this.bundles.forEach((activities, pageIdx) => {
            const sheet = Dom.el(
                "article",
                {
                    className: "a4-printable-sheet learning-worksheet-a4-full",
                    "data-sheet-index": String(pageIdx + 1),
                },
                [
                    Dom.el("header", { className: "worksheet-header-a4 worksheet-header-a4--simple" }, [
                        Dom.el("div", { className: "worksheet-header-left-logo" }, [
                            Dom.el("img", {
                                src: "./assets/icons/sadiq-sekolah.png",
                                alt: "Logo Sekolah",
                                className: "worksheet-school-logo-a4",
                            }),
                        ]),
                        Dom.el("h2", { className: "worksheet-title-center-a4" }, "Worksheet Coding"),
                        Dom.el("div", { className: "worksheet-student-box" }, [
                            Dom.el("span", {}, "Nama: _____________________"),
                            Dom.el("span", {}, "Kelas: __________"),
                        ]),
                    ]),

                    Dom.el(
                        "div",
                        { className: "worksheet-activities-grid-a4" },
                        activities.map((act, idx) => this.buildSplitBlock75to25(act, idx + 1)),
                    ),

                    Dom.el("footer", { className: "worksheet-footer-a4" }, [
                        Dom.el("span", {}, "SADIQ Belajar • Ksatria Kucing • Coding Fase A"),
                        Dom.el("span", {}, `Lembar ${pageIdx + 1} dari ${count}`),
                    ]),
                ],
            );
            sheetsWrapper.appendChild(sheet);
        });

        container.append(toolbar, sheetsWrapper);
    },

    buildSplitBlock75to25(act, displayOrder) {
        const diagram = Sprites.visualQuizContextDiagram(act.visualData, 540, 86);

        const leftQuestionArea = Dom.el("div", { className: "worksheet-block-left-75" }, [
            Dom.el("div", { className: "worksheet-act-header-a4" }, [
                Dom.el("div", { className: "act-title-box" }, [
                    Sprites.icon(act.icon || "star", 16, "#0f291e"),
                    Dom.el("strong", {}, `${displayOrder}. ${act.title}`),
                ]),
                Dom.el("span", { className: "act-instr-text" }, act.instruction),
            ]),
            Dom.el("div", { className: "worksheet-visual-center-a4" }, [diagram]),
            Dom.el("div", { className: "worksheet-single-prompt-a4" }, [
                Dom.el("span", { className: "prompt-text" }, act.prompt),
            ]),
        ]);

        let rightAnswerBody;
        if (act.answerType === "choices" && Array.isArray(act.choices)) {
            rightAnswerBody = Dom.el(
                "div",
                { className: "worksheet-choices-col-25" },
                act.choices.map(opt => {
                    const href = Sprites.resolveGameAssetHref ? Sprites.resolveGameAssetHref(opt) : null;
                    return Dom.el(
                        "span",
                        { className: "worksheet-choice-pill-a4" },
                        [
                            href
                                ? Dom.el("img", { src: href, alt: opt, className: "worksheet-choice-asset-icon" })
                                : null,
                            Dom.el("span", {}, opt),
                        ].filter(Boolean),
                    );
                }),
            );
        } else {
            rightAnswerBody = Dom.el("div", { className: "worksheet-answer-box-col-25" }, [
                Dom.el("span", { className: "worksheet-answer-line-a4" }, act.answerLabel || "_________"),
            ]);
        }

        const rightAnswerArea = Dom.el("div", { className: "worksheet-block-right-25" }, [
            Dom.el(
                "span",
                { className: "worksheet-answer-heading-25" },
                act.answerType === "choices" ? "Lingkari:" : "Jawaban:",
            ),
            rightAnswerBody,
        ]);

        return Dom.el(
            "section",
            {
                className: "worksheet-activity-a4 worksheet-activity-split-75-25",
                "data-topic": act.category,
            },
            [leftQuestionArea, rightAnswerArea],
        );
    },

    buildVisualActivity(icon, title, instruction, visualDiagram, prompts) {
        return Dom.el("section", { className: "worksheet-activity-a4" }, [
            Dom.el("div", { className: "worksheet-act-header-a4" }, [
                Dom.el("div", { className: "act-title-box" }, [
                    Sprites.icon(icon, 16, "#0f291e"),
                    Dom.el("strong", {}, title),
                ]),
                Dom.el("span", { className: "act-instr-text" }, instruction),
            ]),
            Dom.el("div", { className: "worksheet-visual-center-a4" }, [visualDiagram]),
            Dom.el(
                "div",
                { className: "worksheet-prompts-a4" },
                prompts.map((prompt, idx) =>
                    Dom.el("div", { className: "prompt-line-a4" }, [
                        Dom.el("span", { className: "prompt-num" }, `${String.fromCharCode(97 + idx)})`),
                        Dom.el("span", { className: "prompt-text" }, prompt),
                    ]),
                ),
            ),
        ]);
    },

    buildActivity(icon, title, instruction, prompts) {
        return this.buildVisualActivity(icon, title, instruction, Dom.el("div"), prompts);
    },
};
