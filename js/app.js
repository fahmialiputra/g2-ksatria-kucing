/**
 * Screen navigation, settings, progress, and modal coordination.
 */
const App = {
    activeScreen: "screen-title",
    activeTab: "game",
    progress: {
        coins: 5,
        unlockedLevels: 1,
        highestQuizScore: 0,
        hasReadPresentation: false,
        upgrades: [],
        playerCount: 1,
        twoPlayerLayout: "side-by-side",
        timerMinutes: 5,
        targetStages: 5,
        difficultyStars: 1,
        controlMode: "touch",
        gameMode: "time_trial",
        coopMode: false,
        p2Type: "human",
    },

    init() {
        this.loadProgress();
        Game.playerCount = this.progress.playerCount;
        Game.twoPlayerLayout = this.progress.twoPlayerLayout;
        Game.p2Type = this.progress.p2Type || "human";
        this.mountVisualOrnaments();
        this.decorateNavigationButtons();
        this.updateFullscreenButton();
        this.setupGlobalAudioUnlock();
        this.registerServiceWorker();
        this.setupGlobalEvents();
        const mode = new URLSearchParams(window.location.search).get("mode");
        if (["game", "presentation", "quiz"].includes(mode)) {
            this.startActivity(mode);
        } else if (mode === "worksheet") {
            this.showScreen("screen-main-menu");
            this.openWorksheetOverlay();
        } else {
            this.showScreen("screen-title");
        }
    },

    mountVisualOrnaments() {
        const titleBackdrop = document.getElementById("title-scenic-backdrop");
        if (titleBackdrop && !titleBackdrop.hasChildNodes()) {
            titleBackdrop.appendChild(Sprites.parallaxForest());
        }
        const titleHero = document.getElementById("title-hero-illustration");
        if (titleHero && !titleHero.hasChildNodes()) {
            titleHero.appendChild(Sprites.titleHeroIllustration(190));
        }
        const gateBackdrop = document.getElementById("forest-gate-backdrop");
        if (gateBackdrop && !gateBackdrop.hasChildNodes()) {
            gateBackdrop.appendChild(Sprites.forestGateBackdrop());
        }
        const gateEmblem = document.getElementById("gate-emblem-icon");
        if (gateEmblem && !gateEmblem.hasChildNodes()) {
            gateEmblem.appendChild(Sprites.forestGateEmblem(72));
        }
        const shopBackdrop = document.getElementById("shop-forest-backdrop");
        if (shopBackdrop && !shopBackdrop.hasChildNodes()) {
            shopBackdrop.appendChild(Sprites.forestTrailBackdrop());
        }
        const merchantVisual = document.getElementById("merchant-visual");
        if (merchantVisual && !merchantVisual.hasChildNodes()) {
            merchantVisual.appendChild(Sprites.merchantPovScene());
        }
        const shopTitleIcon = document.getElementById("shop-title-icon");
        if (shopTitleIcon && !shopTitleIcon.hasChildNodes()) {
            shopTitleIcon.appendChild(Sprites.icon("shop", 24, "#f59e0b"));
        }
        const shopPouchIcon = document.getElementById("shop-pouch-icon");
        if (shopPouchIcon && !shopPouchIcon.hasChildNodes()) {
            shopPouchIcon.appendChild(Sprites.coinPouch(26));
        }
        const notebookIcon = document.getElementById("notebook-icon-holder");
        if (notebookIcon && !notebookIcon.hasChildNodes()) {
            notebookIcon.appendChild(Sprites.icon("quill", 22, "#92400e"));
        }
        const timerIcon = document.getElementById("header-timer-icon");
        if (timerIcon && !timerIcon.hasChildNodes()) {
            timerIcon.appendChild(Sprites.icon("timer", 16, "#34d399"));
        }
    },

    setupGlobalAudioUnlock() {
        const unlock = () => AudioManager.init();
        window.addEventListener("pointerdown", unlock, { once: true });
        window.addEventListener("keydown", unlock, { once: true });
    },

    decorateNavigationButtons() {
        const icons = {
            "btn-menu-game": "play",
            "btn-menu-shop": "shop",
            "btn-menu-settings": "compass",
            "btn-menu-presentation": "book",
            "btn-menu-quiz": "quiz",
            "btn-menu-worksheet": "printer",
            "btn-header-home": "arrow-left",
        };
        Object.entries(icons).forEach(([id, icon]) => {
            const button = document.getElementById(id);
            if (button && !button.querySelector("svg")) button.prepend(Sprites.icon(icon, 24));
        });
    },

    registerServiceWorker() {
        if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
            navigator.serviceWorker.register("./sw.js").catch(error => {
                console.warn("Ksatria Kucing: service worker tidak dapat didaftarkan.", error);
            });
        }
    },

    loadProgress() {
        try {
            const saved = localStorage.getItem("ksatria_kucing_grade2_progress");
            if (!saved) return;
            const parsed = JSON.parse(saved);
            if (!parsed || typeof parsed !== "object") return;
            this.progress.coins = Number.isFinite(Number(parsed.coins)) ? Math.max(0, Number(parsed.coins)) : 5;
            this.progress.unlockedLevels = Number.isFinite(Number(parsed.unlockedLevels))
                ? Math.min(6, Math.max(1, Number(parsed.unlockedLevels)))
                : 1;
            this.progress.highestQuizScore = Number.isFinite(Number(parsed.highestQuizScore))
                ? Math.min(100, Math.max(0, Number(parsed.highestQuizScore)))
                : 0;
            this.progress.hasReadPresentation = Boolean(parsed.hasReadPresentation);
            this.progress.upgrades = Array.isArray(parsed.upgrades)
                ? parsed.upgrades.filter(upgrade => typeof upgrade === "string")
                : [];
            this.progress.playerCount = Number(parsed.playerCount) === 2 ? 2 : 1;
            this.progress.twoPlayerLayout =
                parsed.twoPlayerLayout === "stacked-mirror" ? "stacked-mirror" : "side-by-side";
            this.progress.timerMinutes = Number.isFinite(Number(parsed.timerMinutes))
                ? Math.min(30, Math.max(3, Number(parsed.timerMinutes)))
                : 5;
            this.progress.targetStages = Number.isFinite(Number(parsed.targetStages))
                ? Math.min(10, Math.max(3, Number(parsed.targetStages)))
                : 5;
            this.progress.difficultyStars = Number.isFinite(Number(parsed.difficultyStars))
                ? Math.min(5, Math.max(1, Number(parsed.difficultyStars)))
                : 1;
            this.progress.gameMode = ["time_trial", "stage_run", "endless"].includes(parsed.gameMode)
                ? parsed.gameMode
                : "time_trial";
            this.progress.coopMode = Boolean(parsed.coopMode);
            this.progress.p2Type = parsed.p2Type === "cpu" ? "cpu" : "human";
            Game.p2Type = this.progress.p2Type;
            this.progress.controlMode = parsed.controlMode === "gamepad" ? "gamepad" : "touch";
            Game.controlMode = this.progress.controlMode;
        } catch (error) {
            console.warn("Ksatria Kucing: progres tersimpan tidak dapat dibaca.", error);
        }
    },

    saveProgress() {
        try {
            localStorage.setItem("ksatria_kucing_grade2_progress", JSON.stringify(this.progress));
        } catch (error) {
            console.warn("Ksatria Kucing: progres tidak dapat disimpan.", error);
            this.showToast("Progres tidak dapat disimpan di perangkat ini.");
        }
    },

    saveQuizProgress(score) {
        if (score > this.progress.highestQuizScore) {
            this.progress.highestQuizScore = score;
            this.saveProgress();
        }
    },

    syncGlobalFullscreenPlacement(dockInStackedHeader = false) {
        const button = document.getElementById("btn-fullscreen-global");
        const rightTools = document.getElementById("header-right-tools");
        if (!button) return;
        if (dockInStackedHeader && rightTools) {
            if (button.parentElement !== rightTools) rightTools.appendChild(button);
            button.classList.add("is-header-docked");
        } else {
            if (button.parentElement !== document.body) document.body.prepend(button);
            button.classList.remove("is-header-docked");
        }
    },

    resetActivityHeaderLayout() {
        const activityScreen = document.getElementById("screen-activity");
        if (activityScreen) {
            activityScreen.classList.remove("layout-2p-stacked-mirror", "layout-2p-side-by-side");
        }
        const appHeader = document.querySelector(".app-header");
        if (appHeader) {
            appHeader.classList.remove("header-layout-stacked-mirror", "header-layout-side-by-side");
        }
        this.syncGlobalFullscreenPlacement(false);
    },

    showScreen(screenId) {
        this.activeScreen = screenId;
        ["screen-title", "screen-main-menu", "screen-shop", "screen-activity"].forEach(id => {
            const screen = document.getElementById(id);
            if (screen) screen.style.display = id === screenId ? "flex" : "none";
        });
        if (screenId !== "screen-activity") {
            this.resetActivityHeaderLayout();
        }
    },

    goToMainMenu() {
        if (window.Game && Game.gameMode === "endless") {
            Game.saveCurrentEndlessSession();
        }
        AudioManager.playPop();
        AudioManager.stopSpeaking();
        Game.stopTimer();
        this.hideModal();
        this.hideWorksheetOverlay();
        this.showScreen("screen-main-menu");
    },

    requestBack() {
        if (this.activeScreen !== "screen-activity" || this.activeTab !== "game") {
            this.goToMainMenu();
            return;
        }
        this.showModal(
            "Hentikan sesi game?",
            "Kemajuan pada sesi ini akan berakhir jika kamu kembali ke menu.",
            () => this.goToMainMenu(),
            "Hentikan sesi",
            "Lanjut bermain",
        );
        document.getElementById("btn-modal-secondary")?.focus();
    },

    startActivity(tabName, options = null) {
        AudioManager.playPop();
        if (tabName === "worksheet") {
            this.openWorksheetOverlay();
            return;
        }
        this.showScreen("screen-activity");
        this.switchView(tabName, options);
    },

    switchView(tabName, options = null) {
        if (!["game", "presentation", "quiz"].includes(tabName)) return;
        this.activeTab = tabName;
        AudioManager.stopSpeaking();
        const tabs = [
            { key: "game", id: "section-game" },
            { key: "presentation", id: "section-presentation" },
            { key: "quiz", id: "section-quiz" },
        ];
        tabs.forEach(({ key, id }) => {
            const section = document.getElementById(id);
            if (section) section.style.display = tabName === key ? "flex" : "none";
        });
        const gameStats = document.getElementById("game-header-stats");
        if (gameStats) gameStats.style.display = tabName === "game" ? "flex" : "none";
        const timerChip = document.getElementById("header-general-timer");
        if (timerChip) timerChip.style.display = tabName === "game" ? "inline-flex" : "none";
        if (tabName !== "game") {
            Game.stopTimer();
            this.resetActivityHeaderLayout();
        }
        if (tabName === "game") {
            Game.init(
                options || {
                    mode: this.progress.gameMode,
                    coop: this.progress.coopMode,
                    timerMinutes: this.progress.timerMinutes,
                    targetStages: this.progress.targetStages,
                    difficultyStars: this.progress.difficultyStars,
                },
            );
        } else if (tabName === "presentation") {
            Presentation.init();
        } else if (tabName === "quiz") {
            Quiz.init();
        }
    },

    showShop() {
        AudioManager.playPop();
        Game.stopTimer();
        this.mountVisualOrnaments();
        this.showScreen("screen-shop");
        this.renderShopItemsList(document.getElementById("tent-shop-list"));
        const balance = document.getElementById("shop-balance");
        if (balance) balance.textContent = `Koin: ${this.progress.coins}`;
        const quote = document.querySelector(".merchant-quote");
        if (quote) {
            quote.textContent =
                '"Selamat datang di mejaku, Ksatria Rimba! Perlu bekal atau ransel yang lebih lapang untuk menembus labirin?"';
        }
    },

    renderShopItemsList(container) {
        if (!container) return;
        Dom.clear(container);
        GameData.shopUpgrades.forEach(item => {
            const isOwned = this.progress.upgrades.includes(item.id);
            const canAfford = this.progress.coins >= item.cost;
            container.appendChild(
                Dom.el("article", { className: `shop-item-row shop-stall-card ${isOwned ? "owned" : ""}` }, [
                    Dom.el("div", { className: "stall-item-badge" }, [Sprites.icon(item.icon, 26, "#f59e0b")]),
                    Dom.el("div", { className: "stall-item-info" }, [
                        Dom.el("strong", { className: "stall-item-name" }, item.name),
                        Dom.el("small", { className: "stall-item-desc" }, item.desc),
                    ]),
                    Dom.el("div", { className: "stall-item-action" }, [
                        isOwned
                            ? Dom.el("div", { className: "stall-stamp-owned" }, [
                                  Sprites.icon("check", 15, "#10b981"),
                                  Dom.el("span", {}, "Dimiliki"),
                              ])
                            : Dom.el(
                                  "button",
                                  {
                                      className: `btn ${canAfford ? "btn-primary" : "btn-outline"} btn-shop-buy`,
                                      disabled: !canAfford,
                                      onclick: () => this.purchaseUpgrade(item),
                                  },
                                  [Sprites.icon("coin", 15, "#fde047"), Dom.el("span", {}, `${item.cost} Koin`)],
                              ),
                    ]),
                ]),
            );
        });
    },

    purchaseUpgrade(item) {
        if (this.progress.upgrades.includes(item.id)) return;
        if (this.progress.coins < item.cost) {
            AudioManager.playError();
            this.showToast("Koin belum cukup.");
            const quote = document.querySelector(".merchant-quote");
            if (quote) {
                quote.textContent =
                    '"Koin emasmu belum cukup, Ksatria. Petik apel dan kumpulkan koin di kebun labirin ya!"';
            }
            return;
        }
        this.progress.coins -= item.cost;
        this.progress.upgrades.push(item.id);
        this.saveProgress();
        AudioManager.playSuccess();
        this.showShop();
        const quote = document.querySelector(".merchant-quote");
        if (quote) {
            quote.textContent = `"Pilihan yang hebat, Ksatria! ${item.name} akan membuat langkahmu di hutan makin tangguh!"`;
        }
        this.showToast(`Berhasil membeli ${item.name}.`);
        Game.refreshBonuses();
    },

    openSettings() {
        const updatePlayerButtonsState = () => {
            playerButtons.forEach((btn, idx) => {
                const count = idx + 1;
                const isSelected = Game.playerCount === count;
                btn.className = `toggle-pill-btn notebook-toggle-pill ${isSelected ? "selected" : ""}`;
                btn.setAttribute("aria-pressed", String(isSelected));
                Dom.clear(btn);
                btn.append(
                    Sprites.icon(count === 1 ? "user" : "users", 16, isSelected ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, count === 1 ? "1 Ksatria" : "2 Ksatria"),
                );
            });
        };

        let layoutGroup = null;
        let p2TypeGroup = null;
        const playerButtons = [1, 2].map(count =>
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${Game.playerCount === count ? "selected" : ""}`,
                    "aria-pressed": String(Game.playerCount === count),
                    onclick: () => {
                        Game.playerCount = count;
                        this.progress.playerCount = count;
                        this.saveProgress();
                        updatePlayerButtonsState();
                        if (layoutGroup) {
                            layoutGroup.style.display = count === 2 ? "" : "none";
                        }
                        if (p2TypeGroup) {
                            p2TypeGroup.style.display = count === 2 ? "" : "none";
                        }
                        if (this.activeTab === "game" && Game.isPlaying) Game.render();
                    },
                },
                [
                    Sprites.icon(
                        count === 1 ? "user" : "users",
                        16,
                        count === Game.playerCount ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, count === 1 ? "1 Ksatria" : "2 Ksatria"),
                ],
            ),
        );

        let layoutButtons = [];
        const updateLayoutButtonsState = () => {
            layoutButtons.forEach(btn => {
                const layout = btn.dataset.layout;
                const isSelected = this.progress.twoPlayerLayout === layout;
                btn.className = `toggle-pill-btn notebook-toggle-pill ${isSelected ? "selected" : ""}`;
                btn.setAttribute("aria-pressed", String(isSelected));
                Dom.clear(btn);
                btn.append(
                    Sprites.icon(
                        layout === "side-by-side" ? "compass" : "flag",
                        16,
                        isSelected ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, layout === "side-by-side" ? "Bersebelahan" : "Atas-Bawah (Mirrored)"),
                );
            });
        };

        layoutButtons = [
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${this.progress.twoPlayerLayout === "side-by-side" ? "selected" : ""}`,
                    dataset: { layout: "side-by-side" },
                    "aria-pressed": String(this.progress.twoPlayerLayout === "side-by-side"),
                    onclick: () => {
                        this.progress.twoPlayerLayout = "side-by-side";
                        this.progress.playerCount = 2;
                        Game.playerCount = 2;
                        Game.twoPlayerLayout = "side-by-side";
                        this.saveProgress();
                        updatePlayerButtonsState();
                        updateLayoutButtonsState();
                        if (this.activeTab === "game" && Game.isPlaying) Game.render();
                    },
                },
                [
                    Sprites.icon(
                        "compass",
                        16,
                        this.progress.twoPlayerLayout === "side-by-side" ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, "Bersebelahan"),
                ],
            ),
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${this.progress.twoPlayerLayout === "stacked-mirror" ? "selected" : ""}`,
                    dataset: { layout: "stacked-mirror" },
                    "aria-pressed": String(this.progress.twoPlayerLayout === "stacked-mirror"),
                    onclick: () => {
                        this.progress.twoPlayerLayout = "stacked-mirror";
                        this.progress.playerCount = 2;
                        Game.playerCount = 2;
                        Game.twoPlayerLayout = "stacked-mirror";
                        this.saveProgress();
                        updatePlayerButtonsState();
                        updateLayoutButtonsState();
                        if (this.activeTab === "game" && Game.isPlaying) Game.render();
                    },
                },
                [
                    Sprites.icon(
                        "flag",
                        16,
                        this.progress.twoPlayerLayout === "stacked-mirror" ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, "Atas-Bawah (Mirrored)"),
                ],
            ),
        ];

        let p2TypeButtons = [];
        const updateP2TypeButtonsState = () => {
            p2TypeButtons.forEach(btn => {
                const type = btn.dataset.p2Type;
                const isSelected = (this.progress.p2Type || "human") === type;
                btn.className = `toggle-pill-btn notebook-toggle-pill ${isSelected ? "selected" : ""}`;
                btn.setAttribute("aria-pressed", String(isSelected));
                Dom.clear(btn);
                btn.append(
                    Sprites.icon(type === "human" ? "users" : "bolt", 16, isSelected ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, type === "human" ? "2 Pemain Manusia" : "1 Pemain + CPU/AI"),
                );
            });
        };

        p2TypeButtons = [
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${(this.progress.p2Type || "human") === "human" ? "selected" : ""}`,
                    dataset: { p2Type: "human" },
                    "aria-pressed": String((this.progress.p2Type || "human") === "human"),
                    onclick: () => {
                        this.progress.p2Type = "human";
                        Game.p2Type = "human";
                        this.saveProgress();
                        updateP2TypeButtonsState();
                    },
                },
                [
                    Sprites.icon("users", 16, (this.progress.p2Type || "human") === "human" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "2 Pemain Manusia"),
                ],
            ),
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${this.progress.p2Type === "cpu" ? "selected" : ""}`,
                    dataset: { p2Type: "cpu" },
                    "aria-pressed": String(this.progress.p2Type === "cpu"),
                    onclick: () => {
                        this.progress.p2Type = "cpu";
                        Game.p2Type = "cpu";
                        this.saveProgress();
                        updateP2TypeButtonsState();
                    },
                },
                [
                    Sprites.icon("bolt", 16, this.progress.p2Type === "cpu" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "1 Pemain + CPU/AI"),
                ],
            ),
        ];

        const updateControlButtonsState = () => {
            controlButtons.forEach(btn => {
                const mode = btn.dataset.controlMode;
                const isSelected = (Game.controlMode || "touch") === mode;
                btn.className = `toggle-pill-btn notebook-toggle-pill ${isSelected ? "selected" : ""}`;
                btn.setAttribute("aria-pressed", String(isSelected));
                Dom.clear(btn);
                btn.append(
                    Sprites.icon(mode === "touch" ? "user" : "compass", 16, isSelected ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, mode === "touch" ? "Sentuh Layar" : "Gamepad Virtual"),
                );
            });
        };

        const controlButtons = [
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${(Game.controlMode || "touch") === "touch" ? "selected" : ""}`,
                    dataset: { controlMode: "touch" },
                    "aria-pressed": String((Game.controlMode || "touch") === "touch"),
                    onclick: () => {
                        this.progress.controlMode = "touch";
                        Game.setControlMode("touch");
                        this.saveProgress();
                        updateControlButtonsState();
                    },
                },
                [
                    Sprites.icon("user", 16, (Game.controlMode || "touch") === "touch" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "Sentuh Layar"),
                ],
            ),
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${Game.controlMode === "gamepad" ? "selected" : ""}`,
                    dataset: { controlMode: "gamepad" },
                    "aria-pressed": String(Game.controlMode === "gamepad"),
                    onclick: () => {
                        this.progress.controlMode = "gamepad";
                        Game.setControlMode("gamepad");
                        this.saveProgress();
                        updateControlButtonsState();
                    },
                },
                [
                    Sprites.icon("compass", 16, Game.controlMode === "gamepad" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "Gamepad Virtual"),
                ],
            ),
        ];

        let soundBtn;
        const updateSoundButton = () => {
            if (!soundBtn) return;
            const isMuted = AudioManager.isMuted;
            Dom.clear(soundBtn);
            soundBtn.append(
                Sprites.icon(isMuted ? "volume-on" : "volume-off", 18),
                Dom.el("span", {}, `${isMuted ? "Aktifkan" : "Matikan"} Suara`),
            );
        };

        soundBtn = Dom.el(
            "button",
            {
                className: "btn btn-outline settings-action notebook-btn-action",
                onclick: () => {
                    AudioManager.toggleMute();
                    updateSoundButton();
                },
            },
            [
                Sprites.icon(AudioManager.isMuted ? "volume-on" : "volume-off", 18),
                Dom.el("span", {}, `${AudioManager.isMuted ? "Aktifkan" : "Matikan"} Suara`),
            ],
        );

        // Range sliders for in-place updates without modal reconstruction
        const timerLabel = Dom.el(
            "span",
            { className: "slider-value-badge stepper-value-label" },
            `${this.progress.timerMinutes || 5} Menit`,
        );
        const timerSlider = Dom.el("input", {
            type: "range",
            className: "settings-range-slider",
            min: "3",
            max: "30",
            step: "1",
            value: String(this.progress.timerMinutes || 5),
            "aria-label": "Durasi Timer Tantangan (Time Trial)",
            oninput: e => {
                const val = Math.min(30, Math.max(3, Number(e.target.value) || 5));
                this.progress.timerMinutes = val;
                this.saveProgress();
                timerLabel.textContent = `${val} Menit`;
            },
        });

        const stageLabel = Dom.el(
            "span",
            { className: "slider-value-badge stepper-value-label" },
            `${this.progress.targetStages || 5} Stage`,
        );
        const stageSlider = Dom.el("input", {
            type: "range",
            className: "settings-range-slider",
            min: "3",
            max: "10",
            step: "1",
            value: String(this.progress.targetStages || 5),
            "aria-label": "Jumlah Target Stage (Stage Run)",
            oninput: e => {
                const val = Math.min(10, Math.max(3, Number(e.target.value) || 5));
                this.progress.targetStages = val;
                this.saveProgress();
                stageLabel.textContent = `${val} Stage`;
            },
        });

        const body = Dom.el("div", { className: "settings-panel settings-notebook-page" }, [
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("user", 16, "#92400e"),
                    Dom.el("strong", {}, "Jumlah Ksatria"),
                ]),
                Dom.el("div", { className: "player-selector-row" }, playerButtons),
            ]),
            (layoutGroup = Dom.el(
                "div",
                {
                    className: "settings-group notebook-entry notebook-entry--layout",
                    style: Game.playerCount === 2 ? "" : "display: none;",
                },
                [
                    Dom.el("div", { className: "notebook-entry-header" }, [
                        Sprites.icon("users", 16, "#92400e"),
                        Dom.el("strong", {}, "Tata Letak 2 Pemain"),
                    ]),
                    Dom.el("div", { className: "player-selector-row" }, layoutButtons),
                ],
            )),
            (p2TypeGroup = Dom.el(
                "div",
                {
                    className: "settings-group notebook-entry notebook-entry--p2type",
                    style: Game.playerCount === 2 ? "" : "display: none;",
                },
                [
                    Dom.el("div", { className: "notebook-entry-header" }, [
                        Sprites.icon("bolt", 16, "#92400e"),
                        Dom.el("strong", {}, "Pengendali Ksatria 2 (P2)"),
                    ]),
                    Dom.el("div", { className: "player-selector-row" }, p2TypeButtons),
                ],
            )),
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("compass", 16, "#92400e"),
                    Dom.el("strong", {}, "Mode Kontrol Karakter"),
                ]),
                Dom.el("div", { className: "player-selector-row control-mode-selector-row" }, controlButtons),
            ]),
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon(AudioManager.isMuted ? "volume-off" : "volume-on", 16, "#92400e"),
                    Dom.el("strong", {}, "Suara Hutan & Efek"),
                ]),
                soundBtn,
            ]),
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("compass", 16, "#92400e"),
                    Dom.el("strong", {}, "Posisi Panel Kontrol"),
                ]),
                Dom.el(
                    "button",
                    {
                        className: "btn btn-outline settings-action notebook-btn-action",
                        onclick: () => {
                            this.showToast(
                                Game.resetDockPositions()
                                    ? "Posisi dock dikembalikan."
                                    : "Posisi dock tidak dapat diatur ulang.",
                            );
                        },
                    },
                    [Sprites.icon("compass", 18), Dom.el("span", {}, "Atur ulang posisi dock")],
                ),
            ]),
            // Durasi Timer (3 - 30 Menit) - Slider
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("timer", 16, "#92400e"),
                    Dom.el("strong", {}, "Durasi Timer Tantangan (Time Trial)"),
                ]),
                Dom.el("div", { className: "slider-control-row stepper-control-row" }, [timerSlider, timerLabel]),
            ]),
            // Jumlah Target Stage (3 - 10) - Slider
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("flag", 16, "#92400e"),
                    Dom.el("strong", {}, "Jumlah Target Stage (Stage Run)"),
                ]),
                Dom.el("div", { className: "slider-control-row stepper-control-row" }, [stageSlider, stageLabel]),
            ]),
            // Tingkat Kesulitan Labirin (Sistem Rating Bintang 1 - 5)
            Dom.el("div", { className: "settings-group notebook-entry difficulty-rating-group" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("star", 16, "#92400e"),
                    Dom.el("strong", {}, "Tingkat Kesulitan Labirin (Sistem Rating 1 - 5)"),
                ]),
                this.buildDifficultyRatingWidget(),
            ]),
        ]);
        this.showModal("Pengaturan", body, null, "Tutup Pengaturan", null, null, "settings");
    },

    buildDifficultyRatingWidget() {
        const tiers = {
            1: {
                title: "Tingkat 1: Pemula (Bintang 1 dari 5)",
                desc: "Jelajah santai, rintangan ringan, apel berlimpah, dan pemakaian energi paling hemat (45%).",
            },
            2: {
                title: "Tingkat 2: Penjelajah (Bintang 2 dari 5)",
                desc: "Slime Rimba muncul, kelokan labirin bertambah, dan pemakaian energi hemat (58%).",
            },
            3: {
                title: "Tingkat 3: Ksatria Tangguh (Bintang 3 dari 5)",
                desc: "Goblin Pencuri berkeliaran, sungai berkelok, dan pemakaian energi sedang (72%).",
            },
            4: {
                title: "Tingkat 4: Pahlawan Rimba (Bintang 4 dari 5)",
                desc: "Golem Akar Purba menjaga gerbang dengan pemakaian energi lebih tinggi (86%).",
            },
            5: {
                title: "Tingkat 5: Legenda Hutan Ajaib (Bintang 5 dari 5)",
                desc: "Tantangan ekstrem! Musuh terkuat berpatroli dengan pemakaian energi penuh (100%).",
            },
        };

        const container = Dom.el("div", { className: "difficulty-rating-widget" });
        const currentStars = Math.max(1, Math.min(5, Number(this.progress.difficultyStars) || 1));

        // Interactive Star Rating Track
        const track = Dom.el("div", {
            className: "rating-stars-track",
            role: "slider",
            tabIndex: 0,
            "aria-valuemin": "1",
            "aria-valuemax": "5",
            "aria-valuenow": String(currentStars),
            "aria-label": `Tingkat Kesulitan Labirin: ${currentStars} Bintang`,
        });

        const starButtons = [];
        const tierTitleEl = Dom.el("strong", { className: "rating-tier-title" }, tiers[currentStars].title);
        const tierDetailEl = Dom.el("span", { className: "rating-tier-detail" }, tiers[currentStars].desc);

        const updateStarsVisual = stars => {
            const clampedStars = Math.max(1, Math.min(5, Number(stars) || 1));
            starButtons.forEach((btn, idx) => {
                const starVal = idx + 1;
                const isLit = starVal <= clampedStars;
                btn.classList.toggle("active", isLit);
                btn.setAttribute("aria-pressed", String(isLit));
                btn.title = `${starVal} Bintang: ${tiers[starVal].title}`;
                btn.setAttribute("aria-label", `${starVal} Bintang: ${tiers[starVal].title}`);
                Dom.clear(btn);
                btn.appendChild(Sprites.icon("star", 28, isLit ? "#f59e0b" : "#cbd5e1"));
            });
            track.setAttribute("aria-valuenow", String(clampedStars));
            track.setAttribute("aria-label", `Tingkat Kesulitan Labirin: ${clampedStars} Bintang`);
            tierTitleEl.textContent = tiers[clampedStars].title;
            tierDetailEl.textContent = tiers[clampedStars].desc;

            // Update external difficulty tags/banners across UI
            document.querySelectorAll(".gamemode-difficulty-banner, [data-stat='difficulty']").forEach(banner => {
                const strong = banner.matches("strong") ? banner : banner.querySelector("strong");
                if (strong) strong.textContent = `Bintang ${clampedStars}`;
                const small = banner.querySelector("small");
                if (small) small.textContent = `(${tiers[clampedStars].title.split(":")[1]?.trim() || "Pemula"})`;
            });
        };

        const setRating = star => {
            const clamped = Math.max(1, Math.min(5, Number(star) || 1));
            const changed = clamped !== this.progress.difficultyStars;
            this.progress.difficultyStars = clamped;
            Game.difficultyStars = clamped;
            updateStarsVisual(clamped);
            if (!changed) return;
            this.saveProgress();
            AudioManager.playMenuClick();
            if (Game.isPlaying && typeof Game.updateStats === "function") {
                Game.updateStats();
            }
        };

        for (let star = 1; star <= 5; star++) {
            const isLit = star <= currentStars;
            const btn = Dom.el(
                "button",
                {
                    type: "button",
                    className: `rating-star-btn rating-star-glyph ${isLit ? "active" : ""}`,
                    dataset: { starIndex: String(star) },
                    "aria-label": `${star} Bintang: ${tiers[star].title}`,
                    "aria-pressed": String(isLit),
                    title: `${star} Bintang: ${tiers[star].title}`,
                },
                [Sprites.icon("star", 28, isLit ? "#f59e0b" : "#cbd5e1")],
            );
            btn.addEventListener("click", e => {
                e.stopPropagation();
                setRating(star);
            });
            starButtons.push(btn);
            track.appendChild(btn);
        }

        const getStarFromX = clientX => {
            let bestStar = 1;
            let minDist = Infinity;
            starButtons.forEach((btn, idx) => {
                const rect = btn.getBoundingClientRect();
                const center = rect.left + rect.width / 2;
                const dist = Math.abs(clientX - center);
                if (dist < minDist) {
                    minDist = dist;
                    bestStar = idx + 1;
                }
            });
            return bestStar;
        };

        let isPointerTracking = false;
        track.addEventListener("pointerdown", e => {
            isPointerTracking = true;
            try {
                track.setPointerCapture(e.pointerId);
            } catch (_) {}
            const targetStar = getStarFromX(e.clientX);
            setRating(targetStar);
        });

        track.addEventListener("pointermove", e => {
            if (!isPointerTracking) return;
            const targetStar = getStarFromX(e.clientX);
            if (targetStar !== this.progress.difficultyStars) {
                setRating(targetStar);
            }
        });

        const stopTracking = e => {
            if (!isPointerTracking) return;
            isPointerTracking = false;
            try {
                track.releasePointerCapture(e.pointerId);
            } catch (_) {}
        };
        track.addEventListener("pointerup", stopTracking);
        track.addEventListener("pointercancel", stopTracking);

        track.addEventListener("keydown", e => {
            if (document.activeElement !== track) return;
            if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                e.stopPropagation();
                setRating((this.progress.difficultyStars || 1) + 1);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                e.stopPropagation();
                setRating((this.progress.difficultyStars || 1) - 1);
            }
        });

        const descCard = Dom.el("div", { className: "rating-tier-desc" }, [
            Dom.el("div", { className: "rating-tier-title-row" }, [Sprites.icon("star", 16, "#f59e0b"), tierTitleEl]),
            tierDetailEl,
        ]);

        container.append(track, descCard);
        return container;
    },

    openGameModeOverlay() {
        let selectedMode = this.progress.gameMode || "time_trial";
        let playerCount = Game.playerCount || this.progress.playerCount || 1;
        let isCoop = Boolean(this.progress.coopMode && playerCount === 2);
        let p2Type = this.progress.p2Type || "human";

        const renderOverlayContent = () => {
            // 1. Player Count & 2P Options Selector
            const isTwoPlayer = playerCount === 2;
            const playerCountButtons = [
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `toggle-pill-btn ${!isTwoPlayer ? "selected" : ""}`,
                        "aria-pressed": String(!isTwoPlayer),
                        onclick: () => {
                            playerCount = 1;
                            Game.playerCount = 1;
                            this.progress.playerCount = 1;
                            this.saveProgress();
                            modalContent();
                        },
                    },
                    [Sprites.icon("user", 16, !isTwoPlayer ? "#fef08a" : "currentColor"), Dom.el("span", {}, "1 Pemain Solo")],
                ),
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `toggle-pill-btn ${isTwoPlayer ? "selected" : ""}`,
                        "aria-pressed": String(isTwoPlayer),
                        onclick: () => {
                            playerCount = 2;
                            Game.playerCount = 2;
                            this.progress.playerCount = 2;
                            this.saveProgress();
                            modalContent();
                        },
                    },
                    [Sprites.icon("users", 16, isTwoPlayer ? "#fef08a" : "currentColor"), Dom.el("span", {}, "2 Pemain")],
                ),
            ];

            let twoPlayerSection = null;
            if (isTwoPlayer) {
                // Sub-mode: Versus vs Co-op
                const formatButtons = [
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${!isCoop ? "selected" : ""}`,
                            "aria-pressed": String(!isCoop),
                            onclick: () => {
                                isCoop = false;
                                this.progress.coopMode = false;
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("compass", 15, !isCoop ? "#fef08a" : "currentColor"), Dom.el("span", {}, "Versus (2 Arena)")],
                    ),
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${isCoop ? "selected" : ""}`,
                            "aria-pressed": String(isCoop),
                            onclick: () => {
                                isCoop = true;
                                this.progress.coopMode = true;
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("users", 15, isCoop ? "#fef08a" : "currentColor"), Dom.el("span", {}, "Co-op (1 Arena)")],
                    ),
                ];

                // P2 Controller: Human vs CPU
                const p2TypeButtons = [
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${p2Type === "human" ? "selected" : ""}`,
                            "aria-pressed": String(p2Type === "human"),
                            onclick: () => {
                                p2Type = "human";
                                this.progress.p2Type = "human";
                                Game.p2Type = "human";
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("users", 15, p2Type === "human" ? "#fef08a" : "currentColor"), Dom.el("span", {}, "P2 Manusia")],
                    ),
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${p2Type === "cpu" ? "selected" : ""}`,
                            "aria-pressed": String(p2Type === "cpu"),
                            onclick: () => {
                                p2Type = "cpu";
                                this.progress.p2Type = "cpu";
                                Game.p2Type = "cpu";
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("bolt", 15, p2Type === "cpu" ? "#fef08a" : "currentColor"), Dom.el("span", {}, "P2 CPU / AI")],
                    ),
                ];

                twoPlayerSection = Dom.el("div", { className: "gamemode-2p-config-box" }, [
                    Dom.el("div", { className: "config-row" }, [
                        Dom.el("strong", { className: "config-row-label" }, "Format 2 Pemain:"),
                        Dom.el("div", { className: "player-selector-row" }, formatButtons),
                    ]),
                    Dom.el("div", { className: "config-row" }, [
                        Dom.el("strong", { className: "config-row-label" }, "Pengendali Pemain 2:"),
                        Dom.el("div", { className: "player-selector-row" }, p2TypeButtons),
                    ]),
                ]);
            }

            // 2. Adventure Game Modes
            const modeCards = [
                {
                    id: "time_trial",
                    title: "Mode Time Trial",
                    desc: `Selesaikan stage sebanyak mungkin dalam durasi waktu global (${this.progress.timerMinutes || 5} Menit).`,
                    icon: "timer",
                },
                {
                    id: "stage_run",
                    title: "Mode Stage Run",
                    desc: `Selesaikan ${this.progress.targetStages || 5} stage target secepat mungkin.`,
                    icon: "flag",
                },
                {
                    id: "endless",
                    title: "Endless Mode",
                    desc: "Bertahan hidup selama mungkin! Akses Toko Endless, hadapi monster rimba, evolusi senjata & portal save.",
                    icon: "bolt",
                },
            ].map(mode => {
                const isSelected = selectedMode === mode.id;
                return Dom.el(
                    "button",
                    {
                        className: `mode-selection-card ${isSelected ? "selected" : ""}`,
                        type: "button",
                        onclick: () => {
                            selectedMode = mode.id;
                            this.progress.gameMode = mode.id;
                            this.saveProgress();
                            modalContent();
                        },
                    },
                    [
                        Dom.el("div", { className: "mode-card-header" }, [
                            Sprites.icon(mode.icon, 22, isSelected ? "#fef08a" : "#10b981"),
                            Dom.el("strong", { className: "mode-card-title" }, mode.title),
                        ]),
                        Dom.el("p", { className: "mode-card-desc" }, mode.desc),
                    ],
                );
            });

            // 3. Difficulty Indicator Banner
            const diffBanner = Dom.el("div", { className: "gamemode-difficulty-banner" }, [
                Sprites.icon("star", 18, "#f59e0b"),
                Dom.el("span", {}, "Tingkat Kesulitan: "),
                Dom.el("strong", {}, `Bintang ${this.progress.difficultyStars || 1}`),
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "btn btn-outline",
                        style: "margin-left: auto; padding: 4px 10px; font-size: 0.75rem;",
                        onclick: () => {
                            this.hideModal();
                            this.openSettings();
                        },
                    },
                    "Ubah di Pengaturan",
                ),
            ]);

            return Dom.el("div", { className: "gamemode-modal-body" }, [
                Dom.el("div", { className: "gamemode-section-box" }, [
                    Dom.el("div", { className: "notebook-entry-header" }, [
                        Sprites.icon("users", 16, "#92400e"),
                        Dom.el("strong", {}, "Pilihan Ksatria"),
                    ]),
                    Dom.el("div", { className: "player-selector-row" }, playerCountButtons),
                    twoPlayerSection,
                ]),
                Dom.el("div", { className: "gamemode-section-box" }, [
                    Dom.el("div", { className: "notebook-entry-header" }, [
                        Sprites.icon("flag", 16, "#92400e"),
                        Dom.el("strong", {}, "Pilih Mode Permainan"),
                    ]),
                    Dom.el("div", { className: "gamemode-cards-grid" }, modeCards),
                ]),
                diffBanner,
            ]);
        };

        const modalContent = () => {
            const container = renderOverlayContent();
            this.showModal(
                "Pilih Mode Petualangan",
                container,
                () => {
                    if (selectedMode === "endless") {
                        const category = Game.playerCount === 2 ? (isCoop ? "coop" : "versus") : "solo";
                        this.openEndlessSessionOverlay(category, {
                            coop: isCoop,
                            p2Type: p2Type,
                            timerMinutes: this.progress.timerMinutes,
                            targetStages: this.progress.targetStages,
                            difficultyStars: this.progress.difficultyStars,
                        });
                    } else {
                        this.startActivity("game", {
                            mode: selectedMode,
                            coop: isCoop,
                            p2Type: p2Type,
                            timerMinutes: this.progress.timerMinutes,
                            targetStages: this.progress.targetStages,
                            difficultyStars: this.progress.difficultyStars,
                        });
                    }
                },
                "Mulai Petualangan",
                "Batal",
                null,
                "gamemode",
            );
        };

        modalContent();
    },

    openEndlessSessionOverlay(initialCategory = "solo", baseOptions = {}) {
        let currentCategory = ["solo", "versus", "coop"].includes(initialCategory) ? initialCategory : "solo";
        let activeTab = "continue";

        const renderOverlay = () => {
            const allSaves = GameData.getSessionSaves();
            const slotList = allSaves[currentCategory] || [null, null, null];
            const hasAnySaved = slotList.some(s => s !== null);
            if (!hasAnySaved && activeTab === "continue") {
                activeTab = "new";
            }

            // Category Tabs
            const categoryLabels = {
                solo: "1 Pemain (Solo/CPU)",
                versus: "2 Pemain Versus",
                coop: "2 Pemain Co-op",
            };

            const categoryTabs = ["solo", "versus", "coop"].map(cat =>
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `toggle-pill-btn ${currentCategory === cat ? "selected" : ""}`,
                        "aria-pressed": String(currentCategory === cat),
                        onclick: () => {
                            currentCategory = cat;
                            modalContent();
                        },
                    },
                    [
                        Sprites.icon(cat === "solo" ? "user" : "users", 15, currentCategory === cat ? "#fef08a" : "currentColor"),
                        Dom.el("span", {}, categoryLabels[cat]),
                    ],
                ),
            );

            // Tab Continue vs New
            const tabContinue = Dom.el(
                "button",
                {
                    className: `endless-choice-btn ${activeTab === "continue" ? "selected" : ""}`,
                    type: "button",
                    onclick: () => {
                        activeTab = "continue";
                        modalContent();
                    },
                },
                [
                    Sprites.icon("loop", 20, activeTab === "continue" ? "#10b981" : "#94a3b8"),
                    Dom.el("strong", {}, "Lanjutkan Sesi"),
                    Dom.el("small", { style: "color: #94a3b8;" }, "3 Slot Penyimpanan"),
                ],
            );

            const tabNew = Dom.el(
                "button",
                {
                    className: `endless-choice-btn ${activeTab === "new" ? "selected" : ""}`,
                    type: "button",
                    onclick: () => {
                        activeTab = "new";
                        modalContent();
                    },
                },
                [
                    Sprites.icon("play", 20, activeTab === "new" ? "#38bdf8" : "#94a3b8"),
                    Dom.el("strong", {}, "Buat Sesi Baru"),
                    Dom.el("small", { style: "color: #94a3b8;" }, "Pilih Slot 1, 2, atau 3"),
                ],
            );

            const choiceRow = Dom.el("div", { className: "endless-session-choice-row" }, [tabContinue, tabNew]);

            const slotCards = [0, 1, 2].map(slotIdx => {
                const data = slotList[slotIdx];
                const isEmpty = !data;

                if (activeTab === "continue") {
                    return Dom.el(
                        "div",
                        {
                            className: `save-slot-card ${isEmpty ? "is-empty" : ""}`,
                        },
                        [
                            Dom.el("div", { className: "slot-header" }, [
                                Dom.el("span", { className: "slot-title" }, `Slot ${slotIdx + 1}`),
                                Dom.el("span", { className: "slot-badge" }, isEmpty ? "Kosong" : `Stage ${data.stageNumber || data.stage || 1}`),
                            ]),
                            isEmpty
                                ? Dom.el(
                                      "p",
                                      { style: "font-size: 0.8rem; color: #64748b; margin: 8px 0;" },
                                      "Belum ada sesi tersimpan di slot ini.",
                                  )
                                : Dom.el("div", { className: "slot-details" }, [
                                      Dom.el(
                                          "span",
                                          {},
                                          `Ksatria P1: Lv.${(data.player1State && data.player1State.charLevel) || 1} ${data.player1State && data.player1State.evolved ? "(Evolusi)" : ""}`,
                                      ),
                                      data.player2State
                                          ? Dom.el(
                                                "span",
                                                {},
                                                `Ksatria P2: Lv.${data.player2State.charLevel || 1} ${data.player2State.evolved ? "(Evolusi)" : ""}`,
                                            )
                                          : null,
                                      (() => {
                                          const p1Coins =
                                              data.player1State && data.player1State.sessionCoins !== undefined
                                                  ? data.player1State.sessionCoins
                                                  : data.coopSessionCoins ?? data.coins ?? 0;
                                          const p2Coins =
                                              data.player2State && data.player2State.sessionCoins !== undefined
                                                  ? data.player2State.sessionCoins
                                                  : null;
                                          const summary =
                                              data.player2State && p2Coins !== null
                                                  ? `Koin Toko P1: ${p1Coins} | P2: ${p2Coins} • Musuh Tier: ${data.enemyCycleTier || 1}`
                                                  : `Koin Toko: ${p1Coins} • Musuh Tier: ${data.enemyCycleTier || 1}`;
                                          return Dom.el("span", {}, summary);
                                      })(),
                                      Dom.el("small", { style: "color: #94a3b8;" }, `Tersimpan: ${data.savedAtLabel || "Baru saja"}`),
                                      Dom.el("div", { style: "display: flex; gap: 8px; margin-top: 8px;" }, [
                                          Dom.el(
                                              "button",
                                              {
                                                  className: "btn btn-primary",
                                                  style: "flex: 1; min-height: 38px;",
                                                  onclick: () => {
                                                      this.hideModal();
                                                      const isCoop = currentCategory === "coop";
                                                      const isVersus = currentCategory === "versus";
                                                      const pCount = isCoop || isVersus ? 2 : 1;
                                                      Game.playerCount = pCount;
                                                      this.progress.playerCount = pCount;
                                                      this.progress.coopMode = isCoop;
                                                      this.startActivity("game", {
                                                          ...baseOptions,
                                                          mode: "endless",
                                                          coop: isCoop,
                                                          p2Type: baseOptions.p2Type || this.progress.p2Type || "human",
                                                          endlessCategory: currentCategory,
                                                          endlessSlotIndex: slotIdx,
                                                          endlessSavedData: data,
                                                      });
                                                  },
                                              },
                                              "Lanjutkan Sesi Ini",
                                          ),
                                          Dom.el(
                                              "button",
                                              {
                                                  className: "btn btn-outline",
                                                  style: "padding: 6px 12px; color: #ef4444; border-color: rgba(239, 68, 68, 0.4);",
                                                  title: "Hapus Sesi Tersimpan",
                                                  onclick: e => {
                                                      e.stopPropagation();
                                                      this.showModal(
                                                          `Hapus Slot ${slotIdx + 1}?`,
                                                          `Data Stage ${data.stageNumber || 1} di Slot ${slotIdx + 1} (${categoryLabels[currentCategory]}) akan dihapus permanen.`,
                                                          () => {
                                                              GameData.deleteSessionSlot(currentCategory, slotIdx);
                                                              this.showToast(`Slot ${slotIdx + 1} berhasil dihapus.`);
                                                              modalContent();
                                                          },
                                                          "Ya, Hapus Slot",
                                                          "Batal",
                                                      );
                                                  },
                                              },
                                              [Sprites.icon("trash", 16, "#ef4444")],
                                          ),
                                      ]),
                                  ]),
                        ],
                    );
                } else {
                    return Dom.el(
                        "div",
                        {
                            className: `save-slot-card ${isEmpty ? "is-empty" : ""}`,
                        },
                        [
                            Dom.el("div", { className: "slot-header" }, [
                                Dom.el("span", { className: "slot-title" }, `Slot ${slotIdx + 1}`),
                                Dom.el("span", { className: "slot-badge" }, isEmpty ? "Siap Dipakai" : "Sudah Terisi"),
                            ]),
                            Dom.el(
                                "p",
                                { style: "font-size: 0.8rem; color: #cbd5e1; margin: 8px 0;" },
                                isEmpty
                                    ? "Slot kosong. Klik untuk memulai petualangan baru di sini!"
                                    : `Berisi sesi Stage ${data.stageNumber || data.stage || 1}. Klik jika ingin menimpa slot ini.`,
                            ),
                            Dom.el(
                                "button",
                                {
                                    className: `btn ${isEmpty ? "btn-primary" : "btn-outline"}`,
                                    style: "margin-top: 6px; width: 100%; min-height: 38px;",
                                    onclick: () => {
                                        const startNew = () => {
                                            this.hideModal();
                                            const isCoop = currentCategory === "coop";
                                            const isVersus = currentCategory === "versus";
                                            const pCount = isCoop || isVersus ? 2 : 1;
                                            Game.playerCount = pCount;
                                            this.progress.playerCount = pCount;
                                            this.progress.coopMode = isCoop;
                                            this.startActivity("game", {
                                                ...baseOptions,
                                                mode: "endless",
                                                coop: isCoop,
                                                p2Type: baseOptions.p2Type || this.progress.p2Type || "human",
                                                endlessCategory: currentCategory,
                                                endlessSlotIndex: slotIdx,
                                                endlessSavedData: null,
                                            });
                                        };

                                        if (!isEmpty) {
                                            this.showModal(
                                                `Timpa Slot ${slotIdx + 1}?`,
                                                `Slot ${slotIdx + 1} sudah berisi data Stage ${data.stageNumber || 1}. Apakah kamu yakin ingin menimpanya dengan sesi baru?`,
                                                startNew,
                                                "Ya, Timpa Slot",
                                                "Batal",
                                            );
                                        } else {
                                            startNew();
                                        }
                                    },
                                },
                                isEmpty ? "Mulai di Slot Ini" : "Timpa & Mulai di Slot Ini",
                            ),
                        ],
                    );
                }
            });

            const slotsContainer = Dom.el("div", { className: "save-slots-grid" }, slotCards);

            return Dom.el("div", { className: "endless-session-selector" }, [
                Dom.el("div", { className: "notebook-entry-header", style: "margin-bottom: 8px;" }, [
                    Sprites.icon("compass", 16, "#92400e"),
                    Dom.el("strong", {}, "Kategori Mode Permainan"),
                ]),
                Dom.el("div", { className: "player-selector-row", style: "margin-bottom: 14px;" }, categoryTabs),
                choiceRow,
                slotsContainer,
            ]);
        };

        const modalContent = () => {
            const container = renderOverlay();
            this.showModal(
                "Sesi Mode Tanpa Akhir (Endless)",
                container,
                null,
                null,
                "Kembali ke Mode",
                () => this.openGameModeOverlay(),
                "saveslot",
            );
        };

        modalContent();
    },

    openWorksheetOverlay() {
        Worksheet.init();
        const overlay = document.getElementById("worksheet-overlay");
        if (overlay) {
            overlay.classList.add("active");
            const closeButton = overlay.querySelector("button");
            if (closeButton) closeButton.focus();
        }
    },

    hideWorksheetOverlay() {
        const overlay = document.getElementById("worksheet-overlay");
        if (overlay) overlay.classList.remove("active");
    },

    async toggleFullscreen() {
        AudioManager.playPop();
        try {
            if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
            else await document.exitFullscreen();
        } catch (error) {
            console.warn("Ksatria Kucing: mode layar penuh tidak tersedia.", error);
            this.showToast("Layar penuh tidak tersedia pada perangkat ini.");
        }
    },

    updateFullscreenButton() {
        const button = document.getElementById("btn-fullscreen-global");
        if (!button) return;
        const isFullscreen = Boolean(document.fullscreenElement);
        Dom.clear(button);
        button.appendChild(Sprites.icon(isFullscreen ? "exit-fullscreen" : "fullscreen", 21));
        button.setAttribute("aria-label", isFullscreen ? "Keluar dari layar penuh" : "Aktifkan layar penuh");
        button.setAttribute("aria-pressed", String(isFullscreen));
        button.title = isFullscreen ? "Keluar dari layar penuh" : "Layar penuh";
    },

    showModal(
        title,
        content,
        onOk = null,
        okText = "Tutup",
        secondaryText = null,
        onSecondary = null,
        variant = "prompt",
        options = {},
    ) {
        Game.clearInputs();
        const overlay = document.getElementById("modal-overlay");
        const titleEl = document.getElementById("modal-title");
        const bodyEl = document.getElementById("modal-body");
        const okBtn = document.getElementById("btn-modal-ok");
        const secBtn = document.getElementById("btn-modal-secondary");
        const closeBtn = document.getElementById("btn-modal-close-x");
        if (!overlay || !titleEl || !bodyEl || !okBtn) return;
        const modalBox = document.getElementById("modal-box");
        const validKinds = ["settings", "gamemode", "evolution", "gameover", "shop", "saveslot", "prompt"];
        const modalKind = validKinds.includes(variant) ? variant : "prompt";
        overlay.dataset.modalKind = modalKind;

        if (options && options.lockDismissal) {
            overlay.dataset.lockDismissal = "true";
            if (closeBtn) closeBtn.style.display = "none";
        } else {
            delete overlay.dataset.lockDismissal;
            if (closeBtn) closeBtn.style.display = "";
        }

        if (modalBox) {
            validKinds.forEach(kind => modalBox.classList.remove(`modal-box--${kind}`));
            modalBox.classList.add(`modal-box--${modalKind}`);
        }
        const modalIcon = document.getElementById("notebook-icon-holder");
        if (modalIcon) {
            Dom.clear(modalIcon);
            let iconName = "quill";
            let iconColor = "#fef3c7";
            if (modalKind === "settings") {
                iconName = "compass";
                iconColor = "#28523b";
            } else if (modalKind === "gamemode") {
                iconName = "flag";
                iconColor = "#fef3c7";
            } else if (modalKind === "evolution") {
                iconName = "sparkle";
                iconColor = "#fde047";
            } else if (modalKind === "gameover") {
                iconName = "flag";
                iconColor = "#f87171";
            } else if (modalKind === "shop") {
                iconName = "backpack";
                iconColor = "#f59e0b";
            } else if (modalKind === "saveslot") {
                iconName = "compass";
                iconColor = "#38bdf8";
            }
            modalIcon.appendChild(Sprites.icon(iconName, 22, iconColor));
        }
        titleEl.textContent = title;
        Dom.clear(bodyEl);
        if (typeof content === "string") bodyEl.appendChild(Dom.el("p", {}, content));
        else if (content instanceof Node) bodyEl.appendChild(content);

        Dom.clear(okBtn);
        if (okText) {
            okBtn.style.display = "inline-flex";
            okBtn.textContent = okText;
            okBtn.onclick = () => {
                this.hideModal();
                if (onOk) onOk();
            };
        } else {
            okBtn.style.display = "none";
        }

        if (secBtn) {
            secBtn.style.display = secondaryText ? "inline-flex" : "none";
            if (secondaryText) {
                secBtn.textContent = secondaryText;
                secBtn.onclick = () => {
                    this.hideModal();
                    if (onSecondary) onSecondary();
                };
            }
        }
        overlay.classList.add("active");
        const firstButton = bodyEl.querySelector("button");
        (firstButton || okBtn).focus();
    },

    hideModal() {
        const overlay = document.getElementById("modal-overlay");
        const closeBtn = document.getElementById("btn-modal-close-x");
        if (overlay) {
            overlay.classList.remove("active");
            delete overlay.dataset.lockDismissal;
        }
        if (closeBtn) closeBtn.style.display = "";
    },

    showToast(message) {
        const container = document.getElementById("toast-container");
        if (!container) return;
        const toast = Dom.el("div", { className: "app-toast" }, message);
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add("fade-out");
            setTimeout(() => toast.remove(), 300);
        }, 2800);
    },

    setupGlobalEvents() {
        const movementKeys = {
            ArrowUp: ["P1", "UP"],
            ArrowDown: ["P1", "DOWN"],
            ArrowLeft: ["P1", "LEFT"],
            ArrowRight: ["P1", "RIGHT"],
            KeyW: ["P2", "UP"],
            KeyS: ["P2", "DOWN"],
            KeyA: ["P2", "LEFT"],
            KeyD: ["P2", "RIGHT"],
        };
        window.addEventListener("keydown", event => {
            const modal = document.getElementById("modal-overlay");
            const worksheetOverlay = document.getElementById("worksheet-overlay");
            if (event.key === "Escape") {
                if (modal && modal.classList.contains("active") && modal.dataset.lockDismissal !== "true") {
                    this.hideModal();
                    return;
                }
                if (worksheetOverlay && worksheetOverlay.classList.contains("active")) {
                    this.hideWorksheetOverlay();
                    return;
                }
                if (window.Game && Game.Players) {
                    Object.values(Game.Players).forEach(p => {
                        if (p.isShopOpen) Game.closeEndlessShop(p);
                        if (p.isBagOpen) Game.closeBagOverlay(p);
                    });
                }
                return;
            }
            if (event.key === "F11") {
                event.preventDefault();
                this.toggleFullscreen();
                return;
            }
            if (modal && modal.classList.contains("active")) return;
            if (this.activeScreen !== "screen-activity" || this.activeTab !== "game") return;
            if (event.code === "KeyF") {
                event.preventDefault();
                Game.attackSword("P1");
                return;
            }
            if (
                (event.code === "Digit0" ||
                    event.code === "Numpad0" ||
                    event.code === "Slash" ||
                    event.code === "KeyM") &&
                Game.playerCount === 2
            ) {
                event.preventDefault();
                Game.attackSword("P2");
                return;
            }
            if (event.code === "KeyE" && Game.gameMode === "endless" && Game.Players.P1) {
                event.preventDefault();
                if (Game.Players.P1.isShopOpen) {
                    Game.closeEndlessShop(Game.Players.P1);
                } else if (Game.Players.P1.nearMerchant) {
                    Game.openEndlessShop("P1");
                } else {
                    this.showToast("Dekati Pedagang Rimba di dekat titik awal untuk membuka toko!");
                }
                return;
            }
            if (
                event.code === "KeyO" &&
                Game.gameMode === "endless" &&
                Game.playerCount === 2 &&
                Game.Players.P2 &&
                !Game.Players.P2.isCpu
            ) {
                event.preventDefault();
                if (Game.Players.P2.isShopOpen) {
                    Game.closeEndlessShop(Game.Players.P2);
                } else if (Game.Players.P2.nearMerchant) {
                    Game.openEndlessShop("P2");
                } else {
                    this.showToast("P2 harus mendekati Pedagang Rimba di dekat titik awal!");
                }
                return;
            }
            const direction = movementKeys[event.code];
            if (direction && (direction[0] === "P1" || Game.playerCount === 2)) {
                event.preventDefault();
                Game.setPlayerKey(direction[0], direction[1], true);
            }
        });
        window.addEventListener("keyup", event => {
            const direction = movementKeys[event.code];
            if (direction) Game.setPlayerKey(direction[0], direction[1], false);
        });
        window.addEventListener("blur", () => Game.clearInputs());
        window.addEventListener("resize", () => {
            if (Game.isPlaying) {
                Game.syncViewportLayout();
            }
        });
        window.addEventListener("orientationchange", () => {
            if (Game.isPlaying) {
                setTimeout(() => Game.syncViewportLayout(), 60);
            }
        });
        document.getElementById("btn-fullscreen-global")?.addEventListener("click", () => this.toggleFullscreen());
        const modal = document.getElementById("modal-overlay");
        if (modal) {
            modal.addEventListener("click", event => {
                if (event.target === modal && modal.dataset.lockDismissal !== "true") {
                    this.hideModal();
                }
            });
        }
        document.addEventListener("fullscreenchange", () => this.updateFullscreenButton());
    },
};

if (typeof window !== "undefined") {
    window.App = App;
}

window.addEventListener("DOMContentLoaded", () => App.init());
