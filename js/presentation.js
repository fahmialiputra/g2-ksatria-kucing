/**
 * Interactive Presentation Module for Petualangan Ksatria Kucing (Kelas 2 SD)
 * Features 5 core curriculum slides (Pengulangan, Pola, Pengenalan Variabel,
 * Variabel yang Berubah, Variabel Statis & Dinamis) with 75-80% visual infographics,
 * Floating Navigation Dock, Voice-Over narration, and live interactive Mini-Labs.
 */
const Presentation = {
    currentSlideIndex: 0,
    simState: {
        loopCount: 3,
        loopStepUnit: 1,
        loopMode: "steps",
        patternIndex: 0,
        patternHint: "Pilih gambar yang mengisi kotak (?)!",
        varBoxes: [
            { label: "Koin", val: "5", icon: "coin" },
            { label: "Apel", val: "3", icon: "apple" },
            { label: "Nama", val: "Milo", icon: "user" },
        ],
        varHighlight: "Koin",
        mutFruit: 3,
        mutEnergy: 22,
        mutLastDelta: "+1",
        mutLastLabel: "Pungut Apel",
        staticHeroName: "Milo",
        staticMaxBag: 3,
        dynamicHpBefore: 24,
        dynamicHp: 24,
        dynamicCoinsBefore: 2,
        dynamicCoins: 2,
        dynamicEvent: "Siap Beraksi",
    },

    init() {
        this.renderStepper();
        this.renderSlide();
        this.renderFloatingDock();
    },

    renderStepper() {
        const stepper = document.getElementById("presentation-stepper");
        if (!stepper) return;
        Dom.clear(stepper);

        const icons = ["loop", "star", "backpack", "energy", "shield"];
        GameData.slides.forEach((slide, idx) => {
            const isActive = idx === this.currentSlideIndex;
            const chip = Dom.el(
                "button",
                {
                    className: `stepper-chip ${isActive ? "active" : ""}`,
                    onclick: () => {
                        AudioManager.playClick();
                        AudioManager.stopSpeaking();
                        this.currentSlideIndex = idx;
                        this.renderStepper();
                        this.renderSlide();
                        this.renderFloatingDock();
                    },
                },
                [Sprites.icon(icons[idx] || "star", 16), Dom.el("span", {}, `${slide.id}. ${slide.category}`)],
            );
            stepper.appendChild(chip);
        });
    },

    renderFloatingDock() {
        let dock = document.getElementById("presentation-floating-dock");
        if (!dock) {
            dock = Dom.el("nav", { id: "presentation-floating-dock", className: "presentation-floating-dock" });
            const secPres = document.getElementById("section-presentation");
            if (secPres) secPres.appendChild(dock);
        }
        Dom.clear(dock);

        const isFirst = this.currentSlideIndex === 0;
        const isLast = this.currentSlideIndex === GameData.slides.length - 1;
        const currentSlide = GameData.slides[this.currentSlideIndex];

        const prevBtn = Dom.el(
            "button",
            {
                className: "btn btn-outline dock-nav-btn",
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
                },
            },
            [Sprites.icon("arrow-left", 16), Dom.el("span", {}, "Sebelumnya")],
        );

        const narrateBtn = Dom.el(
            "button",
            {
                className: "btn btn-secondary dock-narrate-btn",
                onclick: () => {
                    if (currentSlide) AudioManager.speakText(currentSlide.narration);
                },
            },
            [Sprites.icon("volume-on", 18), Dom.el("span", {}, "Dengar Suara")],
        );

        const indicator = Dom.el("div", { className: "dock-page-indicator" }, [
            Dom.el("strong", {}, `Topik ${this.currentSlideIndex + 1}`),
            Dom.el("span", {}, ` / ${GameData.slides.length}`),
        ]);

        const nextBtn = Dom.el(
            "button",
            {
                className: "btn btn-primary dock-nav-btn",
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
                        App.switchView("game");
                    }
                },
            },
            [Dom.el("span", {}, isLast ? "Mulai Petualangan" : "Selanjutnya"), Sprites.icon("arrow-right", 16)],
        );

        dock.append(prevBtn, narrateBtn, indicator, nextBtn);
    },

    renderSlide() {
        const container = document.getElementById("slide-content-area");
        if (!container) return;
        Dom.clear(container);

        const slide = GameData.slides[this.currentSlideIndex];
        if (!slide) return;

        const visualHero = this.buildSlideVisualHero(this.currentSlideIndex);

        // Compact icon chips (short visual-first cues)
        const pointsList = Dom.el("div", { className: "slide-points-list slide-points-compact-grid" });
        slide.points.forEach(pt => {
            const item = Dom.el("div", { className: "slide-point-card slide-point-chip" }, [
                Dom.el("div", { className: "slide-point-icon" }, [Sprites.icon(pt.icon, 20, "#f59e0b")]),
                Dom.el("div", { className: "slide-point-text" }, [
                    Dom.el("strong", {}, pt.label),
                    Dom.el("p", {}, pt.desc),
                ]),
            ]);
            pointsList.appendChild(item);
        });

        const leftCol = Dom.el("div", { className: "slide-col-theory" }, [
            Dom.el("div", { className: "slide-badge-pill" }, slide.badge),
            Dom.el("h2", { className: "slide-main-title" }, slide.title),
            Dom.el("p", { className: "slide-lead-narration" }, slide.narration),
            visualHero,
            pointsList,
            Dom.el("div", { className: "slide-summary-callout" }, [
                Sprites.icon("check", 18, "#10b981"),
                Dom.el("span", {}, slide.summary),
            ]),
        ]);

        const rightCol = Dom.el("div", { className: "slide-col-lab" }, [this.buildMiniLab(slide.labType)]);

        const slideCard = Dom.el("div", { className: "presentation-card" }, [
            Dom.el("div", { className: "slide-two-col" }, [leftCol, rightCol]),
        ]);

        container.appendChild(slideCard);
        this.renderFloatingDock();
    },

    buildSlideVisualHero(idx) {
        const heroBox = Dom.el("div", { className: "slide-visual-hero-card" });
        const gameImg = (assetKey, size = 34) =>
            Dom.el("img", {
                src: Sprites.resolveGameAssetHref(assetKey),
                alt: assetKey,
                width: size,
                height: size,
                className: "pres-game-asset-thumb",
            });
        if (idx === 0) {
            // 1. Pengulangan
            heroBox.append(
                Sprites.visualLoopSteps(3, "Maju", 1, 3, 320, 74, {
                    heroAsset: "ksatria",
                    tileAsset: "rumput",
                    itemAsset: "koin",
                }),
                Dom.el("div", { className: "visual-hero-row" }, [
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("ksatria", 34),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Ulangi 3× Maju"),
                            Dom.el("span", { className: "badge-plus" }, "3 Langkah Rapi"),
                        ]),
                    ]),
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("serang", 34),
                        gameImg("slime", 30),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Ulangi 4× Tebas"),
                            Dom.el("span", { className: "badge-target" }, "Serang Slime"),
                        ]),
                    ]),
                ]),
            );
        } else if (idx === 1) {
            // 2. Pola
            heroBox.append(
                Sprites.visualPatternSequence(
                    ["Apel", "Koin", "Apel", "Koin", "Apel", "?"],
                    5,
                    "Aturan: Apel - Koin bergantian",
                    320,
                    84,
                ),
                Dom.el("div", { className: "visual-hero-row" }, [
                    Dom.el("div", { className: "visual-pattern-block block-odd" }, [
                        Dom.el("strong", {}, "Pola Bilangan (<= 30)"),
                        Dom.el("div", { className: "pattern-tokens" }, [
                            Dom.el("span", { className: "coin-token" }, "3"),
                            Dom.el("span", { className: "coin-token" }, "6"),
                            Dom.el("span", { className: "coin-token" }, "9"),
                        ]),
                    ]),
                    Dom.el("div", { className: "visual-pattern-block block-even" }, [
                        Dom.el("strong", {}, "Pola Musuh & Item"),
                        Dom.el("div", { className: "pattern-tokens" }, [
                            gameImg("slime", 26),
                            gameImg("goblin", 26),
                            gameImg("golem", 26),
                        ]),
                    ]),
                ]),
            );
        } else if (idx === 2) {
            // 3. Pengenalan Variabel
            heroBox.append(
                Sprites.visualVariableContainers(
                    [
                        { label: "Koin", val: "5", icon: "coin", assetKey: "koin" },
                        { label: "Apel", val: "3", icon: "apple", assetKey: "apel" },
                        { label: "Nama", val: "Milo", icon: "user", assetKey: "ksatria" },
                    ],
                    "Koin",
                    320,
                    78,
                ),
                Dom.el("div", { className: "visual-hero-row" }, [
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("tas", 32),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Pita Label = Nama"),
                            Dom.el("span", { className: "badge-target" }, "Tas Apel"),
                        ]),
                    ]),
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("koin", 30),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Isi Kotak = Nilai"),
                            Dom.el("span", { className: "badge-plus" }, "Contoh: 5 Koin"),
                        ]),
                    ]),
                ]),
            );
        } else if (idx === 3) {
            // 4. Variabel yang Berubah
            heroBox.append(
                Sprites.visualVariableMutation("Apel", 2, "+1", 3, "Pungut", 320, 72, {
                    assetKey: "apel",
                    actorAsset: "ksatria",
                }),
                Dom.el("div", { className: "visual-hero-row" }, [
                    Dom.el("div", { className: "visual-action-pill pill-apple" }, [
                        gameImg("apel", 30),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Ambil Item"),
                            Dom.el("span", { className: "badge-plus" }, "+1 Nilai Wadah"),
                        ]),
                    ]),
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("pedagang", 32),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Belanja Bekal"),
                            Dom.el("span", { className: "badge-minus" }, "−4 Koin"),
                        ]),
                    ]),
                ]),
            );
        } else {
            // 5. Variabel Statis dan Variabel Dinamis
            heroBox.append(
                Sprites.visualStaticVsDynamic(
                    { label: "Batas Tas", before: "3", after: "3", assetKey: "tas" },
                    { label: "HP Ksatria", before: "24", after: "18", assetKey: "ramuan" },
                    "Duel Goblin",
                    320,
                    78,
                ),
                Dom.el("div", { className: "visual-hero-row" }, [
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("perisai", 30),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Statis: Terkunci"),
                            Dom.el("span", { className: "badge-target" }, "Nama & Batas Tas"),
                        ]),
                    ]),
                    Dom.el("div", { className: "visual-action-pill" }, [
                        gameImg("goblin", 30),
                        Dom.el("div", { className: "pill-text" }, [
                            Dom.el("strong", {}, "Dinamis: Berubah"),
                            Dom.el("span", { className: "badge-plus" }, "HP, Energi & Koin"),
                        ]),
                    ]),
                ]),
            );
        }
        return heroBox;
    },

    buildMiniLab(labType) {
        const state = this.simState;
        const lab = Dom.el("div", { className: "mini-lab-box" });
        const addTitle = (icon, title, description) => {
            lab.append(
                Dom.el("h3", { className: "mini-lab-title" }, [
                    Sprites.icon(icon, 20, "#f59e0b"),
                    Dom.el("span", {}, title),
                ]),
                Dom.el("p", { className: "mini-lab-desc" }, description),
            );
        };
        const action = (label, icon, callback) =>
            Dom.el(
                "button",
                {
                    className: "btn btn-outline",
                    type: "button",
                    onclick: () => {
                        callback();
                        this.renderSlide();
                    },
                },
                [Sprites.icon(icon, 16), Dom.el("span", {}, label)],
            );

        if (labType === "loop_sim") {
            const total = state.loopCount * state.loopStepUnit;
            const modeLabel = state.loopMode === "attack" ? "Tebas" : "Maju";
            addTitle(
                "loop",
                "Mini-Lab: Pengulangan (Ulangi N×)",
                "Ubah jumlah pengulangan untuk melihat total gerakan ksatria.",
            );
            lab.append(
                Sprites.visualLoopSteps(state.loopCount, modeLabel, state.loopStepUnit, total, 290, 74),
                Dom.el("div", { className: "sim-btn-group" }, [
                    action("Ulangi 2× (Maju 2)", "right", () => {
                        state.loopMode = "steps";
                        state.loopCount = 2;
                        state.loopStepUnit = 2;
                        AudioManager.playStep("P1");
                    }),
                    action("Ulangi 4× (Maju 1)", "loop", () => {
                        state.loopMode = "steps";
                        state.loopCount = 4;
                        state.loopStepUnit = 1;
                        AudioManager.playPop();
                    }),
                    action("Ulangi 5× (Tebas 3)", "sword", () => {
                        state.loopMode = "attack";
                        state.loopCount = 5;
                        state.loopStepUnit = 3;
                        AudioManager.playSwordSwing();
                    }),
                ]),
            );
            return lab;
        }

        if (labType === "pattern_sim") {
            const patterns = [
                { tokens: ["Apel", "Koin", "Apel", "Koin", "Apel", "?"], ans: "Koin", rule: "Apel lalu Koin" },
                { tokens: ["2", "4", "6", "8", "?"], ans: "10", rule: "Tambah +2 tiap langkah" },
                { tokens: ["Kanan", "Atas", "Kanan", "Atas", "?"], ans: "Kanan", rule: "Kanan lalu Atas" },
            ];
            const current = patterns[state.patternIndex % patterns.length];
            addTitle("star", "Mini-Lab: Tebak Pola Berulang", state.patternHint);
            lab.append(
                Sprites.visualPatternSequence(current.tokens, current.tokens.length - 1, current.rule, 290, 80),
                Dom.el("div", { className: "sim-btn-group" }, [
                    ...(current.tokens[0] === "Apel"
                        ? [
                              action("Jawab: Koin", "coin", () => {
                                  state.patternHint = "Benar! Setelah Apel kembali Koin.";
                                  AudioManager.playSuccess();
                              }),
                              action("Jawab: Apel", "apple", () => {
                                  state.patternHint = "Belum tepat, amati aturan selang-selingnya.";
                                  AudioManager.playError();
                              }),
                          ]
                        : current.tokens[0] === "2"
                          ? [
                                action("Jawab: 10", "coin", () => {
                                    state.patternHint = "Benar! 8 + 2 = 10.";
                                    AudioManager.playSuccess();
                                }),
                                action("Jawab: 9", "coin", () => {
                                    state.patternHint = "Belum tepat, polanya selalu bertambah +2.";
                                    AudioManager.playError();
                                }),
                            ]
                          : [
                                action("Jawab: Kanan", "right", () => {
                                    state.patternHint = "Benar! Setelah Atas belok ke Kanan.";
                                    AudioManager.playSuccess();
                                }),
                                action("Jawab: Atas", "up", () => {
                                    state.patternHint = "Belum tepat, lihat panah sebelum ?.";
                                    AudioManager.playError();
                                }),
                            ]),
                    action("Ganti Pola Lain", "loop", () => {
                        state.patternIndex = (state.patternIndex + 1) % patterns.length;
                        state.patternHint = "Pilih jawaban untuk tanda tanya (?)!";
                        AudioManager.playClick();
                    }),
                ]),
            );
            return lab;
        }

        if (labType === "variable_intro_sim") {
            addTitle(
                "backpack",
                "Mini-Lab: Wadah Variabel Berlabel",
                "Klik tombol untuk melihat label luar dan mengubah isi dalam wadah.",
            );
            lab.append(
                Sprites.visualVariableContainers(state.varBoxes, state.varHighlight, 290, 78),
                Dom.el("div", { className: "sim-btn-group" }, [
                    action("Isi Koin = 8", "coin", () => {
                        state.varHighlight = "Koin";
                        state.varBoxes[0].val = "8";
                        AudioManager.playCoinPickup();
                        App.showToast("Variabel Koin = 8");
                    }),
                    action("Isi Apel = 4", "apple", () => {
                        state.varHighlight = "Apel";
                        state.varBoxes[1].val = "4";
                        AudioManager.playPop();
                        App.showToast("Variabel Apel = 4");
                    }),
                    action("Ganti Nama: Luna", "user", () => {
                        state.varHighlight = "Nama";
                        state.varBoxes[2].val = state.varBoxes[2].val === "Milo" ? "Luna" : "Milo";
                        AudioManager.playClick();
                    }),
                ]),
            );
            return lab;
        }

        if (labType === "variable_change_sim") {
            addTitle(
                "energy",
                "Mini-Lab: Variabel yang Berubah",
                "Lakukan aksi untuk mengubah nilai variabel Apel & Energi.",
            );
            lab.append(
                Sprites.visualVariableMutation(
                    "Apel",
                    state.mutFruit,
                    state.mutLastDelta,
                    state.mutFruit,
                    state.mutLastLabel,
                    290,
                    72,
                    { assetKey: "apel", actorAsset: "ksatria" },
                ),
                Sprites.visualEnergyBar(state.mutEnergy, 30, 290, 36),
                Dom.el("div", { className: "sim-btn-group" }, [
                    action("Pungut Apel (+1)", "apple", () => {
                        if (state.mutFruit < 5) {
                            state.mutFruit += 1;
                            state.mutLastDelta = "+1";
                            state.mutLastLabel = "Pungut Apel";
                            AudioManager.playCoinPickup();
                        } else App.showToast("Tas Apel sudah penuh (5).");
                    }),
                    action("Makan Apel (+6 Energi)", "heart", () => {
                        if (state.mutFruit > 0) {
                            state.mutFruit -= 1;
                            state.mutEnergy = Math.min(30, state.mutEnergy + 6);
                            state.mutLastDelta = "-1";
                            state.mutLastLabel = "Makan Apel";
                            AudioManager.playAppleEat();
                        } else App.showToast("Ambil apel dahulu.");
                    }),
                    action("Lari 2 Detik (−4 Energi)", "right", () => {
                        state.mutEnergy = Math.max(4, state.mutEnergy - 4);
                        AudioManager.playStep("P1");
                    }),
                ]),
            );
            return lab;
        }

        // static_dynamic_sim
        addTitle(
            "shield",
            "Mini-Lab: Variabel Statis vs Dinamis",
            "Perhatikan nilai yang terkunci tetap vs nilai yang berubah.",
        );
        lab.append(
            Sprites.visualStaticVsDynamic(
                {
                    label: `Batas Tas (${state.staticHeroName})`,
                    before: String(state.staticMaxBag),
                    after: String(state.staticMaxBag),
                },
                {
                    label: "Koin Terkumpul",
                    before: String(state.dynamicCoinsBefore),
                    after: String(state.dynamicCoins),
                },
                state.dynamicEvent,
                290,
                78,
            ),
            Dom.el("div", { className: "sim-btn-group" }, [
                action("Pungut +2 Koin", "coin", () => {
                    state.dynamicCoinsBefore = state.dynamicCoins;
                    state.dynamicCoins += 2;
                    state.dynamicEvent = "Pungut Koin (Statis Tetap 3)";
                    AudioManager.playCoinPickup();
                    App.showToast(`Koin Dinamis jadi ${state.dynamicCoins}, Batas Tas Statis tetap 3!`);
                }),
                action("Atur Ulang", "loop", () => {
                    state.dynamicCoinsBefore = 2;
                    state.dynamicCoins = 2;
                    state.dynamicEvent = "Siap Beraksi";
                    AudioManager.playClick();
                }),
            ]),
        );
        return lab;
    },
};
