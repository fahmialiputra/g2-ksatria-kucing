/**
 * Screen navigation, settings, progress, and modal coordination.
 */
const App = {
    activeScreen: "screen-title",
    activeTab: "game",
    TEACHER_UNLOCK_KEY: "ksatria_kucing_teacher_unlocked_v1",
    _teacherToolsUnlocked: false,
    progress: {
        schemaVersion: 4,
        appVersion: "2.37.0",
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
        glossary: {
            players: ["base"],
            enemies: [],
        },
    },

    init() {
        this.loadProgress();
        this.syncTeacherToolsFromSession();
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
        if (mode === "game") {
            this.startActivity("game");
        } else if (["presentation", "quiz"].includes(mode) && this.isTeacherToolsUnlocked()) {
            this.startActivity(mode);
        } else if (mode === "worksheet" && this.isTeacherToolsUnlocked()) {
            this.showScreen("screen-main-menu");
            this.openWorksheetOverlay();
        } else if (["presentation", "quiz", "worksheet"].includes(mode)) {
            this.showScreen("screen-main-menu");
        } else {
            this.showScreen("screen-title");
        }
    },

    isTeacherToolsUnlocked() {
        return Boolean(this._teacherToolsUnlocked);
    },

    syncTeacherToolsFromSession() {
        let unlocked = false;
        try {
            unlocked = window.sessionStorage?.getItem(this.TEACHER_UNLOCK_KEY) === "1";
        } catch (_err) {
            unlocked = false;
        }
        this.setTeacherToolsUnlocked(unlocked, false);
    },

    setTeacherToolsUnlocked(unlocked, showNotice = false) {
        const nextState = Boolean(unlocked);
        this._teacherToolsUnlocked = nextState;
        try {
            if (window.sessionStorage) {
                if (nextState) window.sessionStorage.setItem(this.TEACHER_UNLOCK_KEY, "1");
                else window.sessionStorage.removeItem(this.TEACHER_UNLOCK_KEY);
            }
        } catch (_err) {
            // Ignore storage access restriction in hardened private contexts.
        }
        if (document.body) {
            document.body.classList.toggle("teacher-tools-unlocked", nextState);
        }
        ["btn-menu-presentation", "btn-menu-quiz", "btn-menu-worksheet"].forEach(id => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.hidden = !nextState;
            btn.setAttribute("aria-hidden", String(!nextState));
        });
        if (!nextState) {
            const worksheetOverlay = document.getElementById("worksheet-overlay");
            if (worksheetOverlay && worksheetOverlay.classList.contains("active")) {
                this.hideWorksheetOverlay();
            }
            if (this.activeScreen === "screen-activity" && ["presentation", "quiz"].includes(this.activeTab)) {
                this.showScreen("screen-main-menu");
            }
        }
        if (showNotice) {
            this.showToast(
                nextState
                    ? "Fitur Materi, Kuis & Worksheet dibuka."
                    : "Fitur Materi, Kuis & Worksheet disembunyikan.",
            );
        }
    },

    toggleTeacherTools() {
        AudioManager.playPop();
        this.setTeacherToolsUnlocked(!this.isTeacherToolsUnlocked(), true);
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
            "btn-menu-glossary": "book",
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
            navigator.serviceWorker
                .register("./sw.js")
                .then(reg => {
                    reg.addEventListener("updatefound", () => {
                        const newWorker = reg.installing;
                        if (!newWorker) return;
                        newWorker.addEventListener("statechange", () => {
                            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                                this.showToast("Pembaruan aplikasi siap. Data simpanan tetap aman.");
                            }
                        });
                    });
                })
                .catch(error => {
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
            const targetSchema = (window.GameData && GameData.SAVE_SCHEMA_VERSION) || 4;
            const targetAppVer = (window.GameData && GameData.APP_VERSION) || "2.12.0";
            const prevSchema = Number(parsed.schemaVersion) || 1;

            this.progress.schemaVersion = targetSchema;
            this.progress.appVersion = targetAppVer;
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
            const rawGlossary = parsed.glossary && typeof parsed.glossary === "object" ? parsed.glossary : {};
            const pDisc = Array.isArray(rawGlossary.players)
                ? rawGlossary.players.filter(id => typeof id === "string")
                : [];
            if (!pDisc.includes("base")) pDisc.unshift("base");
            const eDisc = Array.isArray(rawGlossary.enemies)
                ? rawGlossary.enemies.filter(id => typeof id === "string")
                : [];
            this.progress.glossary = {
                players: [...new Set(pDisc)],
                enemies: [...new Set(eDisc)],
            };

            // Persist migrated schema silently without overwriting user progress values
            if (prevSchema < targetSchema || parsed.appVersion !== targetAppVer) {
                this.saveProgress();
            }
        } catch (error) {
            console.warn("Ksatria Kucing: progres tersimpan tidak dapat dibaca.", error);
        }
    },

    saveProgress() {
        try {
            this.progress.schemaVersion = (window.GameData && GameData.SAVE_SCHEMA_VERSION) || 4;
            this.progress.appVersion = (window.GameData && GameData.APP_VERSION) || "2.12.0";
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
        if (["presentation", "quiz", "worksheet"].includes(tabName) && !this.isTeacherToolsUnlocked()) {
            return;
        }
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
        const now = performance.now();
        if (this._isPurchasingUpgrade || (this._lastUpgradeBuyAt && now - this._lastUpgradeBuyAt < 320)) return;
        if (this.progress.upgrades.includes(item.id)) return;
        this._isPurchasingUpgrade = true;
        this._lastUpgradeBuyAt = now;
        try {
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
        } finally {
            this._isPurchasingUpgrade = false;
        }
    },

    recordGlossaryDiscovery(kind, entryId) {
        if (!entryId || (kind !== "players" && kind !== "enemies")) return false;
        if (!this.progress.glossary || typeof this.progress.glossary !== "object") {
            this.progress.glossary = { players: ["base"], enemies: [] };
        }
        const list = Array.isArray(this.progress.glossary[kind])
            ? this.progress.glossary[kind]
            : (this.progress.glossary[kind] = []);
        if (list.includes(entryId)) return false;
        list.push(entryId);
        this.saveProgress();
        return true;
    },

    openGlossary() {
        AudioManager.playPop();
        const catalog = typeof GameData !== "undefined" && typeof GameData.getGlossaryEntries === "function"
            ? GameData.getGlossaryEntries()
            : { players: [], enemies: [], all: [] };
        const glossaryState = this.progress.glossary || { players: ["base"], enemies: [] };
        const discoveredSet = new Set([
            "base",
            ...(Array.isArray(glossaryState.players) ? glossaryState.players : []),
            ...(Array.isArray(glossaryState.enemies) ? glossaryState.enemies : []),
        ]);

        let activeFilter = "all";
        let selectedEntryId = catalog.all[0] ? catalog.all[0].id : null;

        const renderGlossaryModal = () => {
            const totalCount = catalog.all.length;
            const foundCount = catalog.all.filter(item => discoveredSet.has(item.id)).length;
            const pct = totalCount > 0 ? Math.round((foundCount / totalCount) * 100) : 0;

            const filteredList =
                activeFilter === "player"
                    ? catalog.players
                    : activeFilter === "enemy"
                      ? catalog.enemies
                      : catalog.all;

            if (!filteredList.some(item => item.id === selectedEntryId)) {
                selectedEntryId = filteredList[0] ? filteredList[0].id : null;
            }
            const selectedEntry = filteredList.find(item => item.id === selectedEntryId) || filteredList[0] || null;
            const isSelectedDiscovered = selectedEntry ? discoveredSet.has(selectedEntry.id) : false;

            const progressSummary = Dom.el("div", { className: "glossary-progress-bar-box" }, [
                Dom.el("div", { className: "glossary-progress-top" }, [
                    Dom.el("strong", {}, `Progres Temuan: ${foundCount} / ${totalCount} Karakter`),
                    Dom.el("span", { className: "glossary-progress-pct" }, `${pct}%`),
                ]),
                Dom.el(
                    "div",
                    {
                        className: "glossary-progress-track",
                        role: "progressbar",
                        "aria-valuemin": "0",
                        "aria-valuemax": String(totalCount),
                        "aria-valuenow": String(foundCount),
                    },
                    [
                        Dom.el("span", {
                            className: "glossary-progress-fill",
                            style: `width: ${pct}%;`,
                        }),
                    ],
                ),
            ]);

            const filterTabs = [
                { id: "all", label: `Semua (${catalog.all.length})` },
                { id: "player", label: `Ksatria (${catalog.players.length})` },
                { id: "enemy", label: `Musuh & Boss (${catalog.enemies.length})` },
            ].map(tab =>
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `toggle-pill-btn ${activeFilter === tab.id ? "selected" : ""}`,
                        "aria-pressed": String(activeFilter === tab.id),
                        onclick: () => {
                            activeFilter = tab.id;
                            renderGlossaryModal();
                        },
                    },
                    tab.label,
                ),
            );

            const renderEntryVisual = (entry, size = 44, unlocked = true) => {
                const wrap = Dom.el("div", {
                    className: `glossary-sprite-wrap ${unlocked ? "" : "is-locked"}`,
                });
                if (entry.category === "player") {
                    wrap.appendChild(
                        Sprites.catKnight("blue", "idle", size, "down", "small", 0, entry.weaponClass || null),
                    );
                } else {
                    wrap.appendChild(
                        Sprites.enemySprite(entry.enemyType, "down", "idle", size, entry.evoStage || 0),
                    );
                }
                return wrap;
            };

            const cardsGrid = Dom.el(
                "div",
                { className: "glossary-cards-grid ui-scroll-hidden" },
                filteredList.map(entry => {
                    const unlocked = discoveredSet.has(entry.id);
                    const isSelected = selectedEntry && selectedEntry.id === entry.id;
                    return Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `glossary-entry-card ${unlocked ? "is-unlocked" : "is-locked"} ${isSelected ? "is-selected" : ""}`,
                            "aria-pressed": String(isSelected),
                            onclick: () => {
                                selectedEntryId = entry.id;
                                renderGlossaryModal();
                            },
                        },
                        [
                            renderEntryVisual(entry, 40, unlocked),
                            Dom.el("div", { className: "glossary-card-meta" }, [
                                Dom.el("strong", { className: "glossary-card-name" }, unlocked ? entry.name : "??? (Belum Ditemukan)"),
                                Dom.el(
                                    "span",
                                    { className: `glossary-card-badge ${entry.isBoss ? "is-boss" : entry.category}` },
                                    unlocked ? entry.subtitle : entry.category === "player" ? "Ksatria Terkunci" : "Musuh Terkunci",
                                ),
                            ]),
                        ],
                    );
                }),
            );

            const detailPanel = selectedEntry
                ? Dom.el("div", { className: `glossary-detail-panel ui-scroll-hidden ${isSelectedDiscovered ? "is-unlocked" : "is-locked"}` }, [
                      Dom.el("div", { className: "glossary-detail-header" }, [
                          renderEntryVisual(selectedEntry, 56, isSelectedDiscovered),
                          Dom.el("div", { className: "glossary-detail-titles" }, [
                              Dom.el("strong", {}, isSelectedDiscovered ? selectedEntry.name : "Karakter Belum Ditemukan"),
                              Dom.el("small", {}, isSelectedDiscovered ? selectedEntry.subtitle : selectedEntry.unlockHint),
                          ]),
                      ]),
                      ...(isSelectedDiscovered
                          ? [
                                Dom.el("p", { className: "glossary-detail-desc" }, selectedEntry.desc),
                                Dom.el("div", { className: "glossary-detail-stats" }, [
                                    Dom.el("span", { className: "g-stat-chip" }, `HP: ${selectedEntry.stats.hp}`),
                                    Dom.el("span", { className: "g-stat-chip" }, `ATK: ${selectedEntry.stats.atk}`),
                                    Dom.el("span", { className: "g-stat-chip" }, `DEF: ${selectedEntry.stats.def}`),
                                    Dom.el("span", { className: "g-stat-chip" }, `SPD: ${selectedEntry.stats.speed}`),
                                ]),
                                Dom.el("div", { className: "glossary-detail-rows" }, [
                                    Dom.el("div", { className: "g-detail-row" }, [
                                        Dom.el("strong", {}, "Serangan: "),
                                        Dom.el("span", {}, selectedEntry.attackDesc),
                                    ]),
                                    Dom.el("div", { className: "g-detail-row" }, [
                                        Dom.el("strong", {}, `Skill (${selectedEntry.skillName}): `),
                                        Dom.el("span", {}, selectedEntry.skillDesc),
                                    ]),
                                    Dom.el("div", { className: "g-detail-row g-detail-counter" }, [
                                        Dom.el("strong", {}, "Counter-Type: "),
                                        Dom.el("span", {}, selectedEntry.counterHint),
                                    ]),
                                ]),
                            ]
                          : [
                                Dom.el(
                                    "p",
                                    { className: "glossary-detail-desc" },
                                    `Cara Membuka: ${selectedEntry.unlockHint}`,
                                ),
                            ]),
                  ])
                : null;

            const filterRow = Dom.el("div", { className: "glossary-filter-row ui-scroll-hidden ui-scroll-x" }, filterTabs);
            if (window.Game && typeof Game.bindIndependentScroll === "function") {
                Game.bindIndependentScroll(filterRow, { axis: "x", fadeHost: filterRow });
                Game.bindIndependentScroll(cardsGrid, { axis: "y", fadeHost: cardsGrid });
                if (detailPanel) Game.bindIndependentScroll(detailPanel, { axis: "y", fadeHost: detailPanel });
            }

            const bodyNode = Dom.el("div", { className: "glossary-modal-container" }, [
                progressSummary,
                filterRow,
                cardsGrid,
                detailPanel,
            ]);

            this.showModal("Glossarium Chars", bodyNode, null, null, "Tutup", null, "glossary");
        };

        renderGlossaryModal();
    },

    async triggerPwaInstall() {
        const promptEvent = window.deferredPWAInstallPrompt;
        if (!promptEvent || typeof promptEvent.prompt !== "function") {
            this.showToast("Aplikasi sudah terpasang atau browser belum siap.");
            return false;
        }
        try {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice && choice.outcome === "accepted") {
                window.deferredPWAInstallPrompt = null;
                this.showToast("Aplikasi Ksatria Kucing sedang dipasang.");
                return true;
            }
        } catch (err) {
            console.warn("[PWA] Install prompt cancelled or unavailable:", err);
        }
        return false;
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
                        15,
                        isSelected ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, layout === "side-by-side" ? "Sebelah" : "Mirrored"),
                );
            });
        };

        layoutButtons = [
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${this.progress.twoPlayerLayout === "side-by-side" ? "selected" : ""}`,
                    dataset: { layout: "side-by-side" },
                    title: "Layar Bersebelahan",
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
                        15,
                        this.progress.twoPlayerLayout === "side-by-side" ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, "Sebelah"),
                ],
            ),
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${this.progress.twoPlayerLayout === "stacked-mirror" ? "selected" : ""}`,
                    dataset: { layout: "stacked-mirror" },
                    title: "Layar Atas-Bawah (Mirrored)",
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
                        15,
                        this.progress.twoPlayerLayout === "stacked-mirror" ? "#fef08a" : "currentColor",
                    ),
                    Dom.el("span", {}, "Mirrored"),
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
                    Sprites.icon(type === "human" ? "users" : "bolt", 15, isSelected ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, type === "human" ? "Manusia" : "CPU / AI"),
                );
            });
        };

        p2TypeButtons = [
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${(this.progress.p2Type || "human") === "human" ? "selected" : ""}`,
                    dataset: { p2Type: "human" },
                    title: "2 Pemain Manusia",
                    "aria-pressed": String((this.progress.p2Type || "human") === "human"),
                    onclick: () => {
                        this.progress.p2Type = "human";
                        Game.p2Type = "human";
                        this.saveProgress();
                        updateP2TypeButtonsState();
                    },
                },
                [
                    Sprites.icon("users", 15, (this.progress.p2Type || "human") === "human" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "Manusia"),
                ],
            ),
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${this.progress.p2Type === "cpu" ? "selected" : ""}`,
                    dataset: { p2Type: "cpu" },
                    title: "1 Pemain + CPU/AI",
                    "aria-pressed": String(this.progress.p2Type === "cpu"),
                    onclick: () => {
                        this.progress.p2Type = "cpu";
                        Game.p2Type = "cpu";
                        this.saveProgress();
                        updateP2TypeButtonsState();
                    },
                },
                [
                    Sprites.icon("bolt", 15, this.progress.p2Type === "cpu" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "CPU / AI"),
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
                    Sprites.icon(mode === "touch" ? "user" : "compass", 15, isSelected ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, mode === "touch" ? "Sentuh" : "Gamepad"),
                );
            });
        };

        const controlButtons = [
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${(Game.controlMode || "touch") === "touch" ? "selected" : ""}`,
                    dataset: { controlMode: "touch" },
                    title: "Sentuh Layar",
                    "aria-pressed": String((Game.controlMode || "touch") === "touch"),
                    onclick: () => {
                        this.progress.controlMode = "touch";
                        Game.setControlMode("touch");
                        this.saveProgress();
                        updateControlButtonsState();
                    },
                },
                [
                    Sprites.icon("user", 15, (Game.controlMode || "touch") === "touch" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "Sentuh"),
                ],
            ),
            Dom.el(
                "button",
                {
                    className: `toggle-pill-btn notebook-toggle-pill ${Game.controlMode === "gamepad" ? "selected" : ""}`,
                    dataset: { controlMode: "gamepad" },
                    title: "Gamepad Virtual",
                    "aria-pressed": String(Game.controlMode === "gamepad"),
                    onclick: () => {
                        this.progress.controlMode = "gamepad";
                        Game.setControlMode("gamepad");
                        this.saveProgress();
                        updateControlButtonsState();
                    },
                },
                [
                    Sprites.icon("compass", 15, Game.controlMode === "gamepad" ? "#fef08a" : "currentColor"),
                    Dom.el("span", {}, "Gamepad"),
                ],
            ),
        ];

        let soundBtn;
        const updateSoundButton = () => {
            if (!soundBtn) return;
            const isMuted = AudioManager.isMuted;
            Dom.clear(soundBtn);
            soundBtn.append(
                Sprites.icon(isMuted ? "volume-on" : "volume-off", 16),
                Dom.el("span", {}, isMuted ? "Suara: Mati" : "Suara: Aktif"),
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
                Sprites.icon(AudioManager.isMuted ? "volume-on" : "volume-off", 16),
                Dom.el("span", {}, AudioManager.isMuted ? "Suara: Mati" : "Suara: Aktif"),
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
                    Sprites.icon("user", 15, "#92400e"),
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
                        Sprites.icon("users", 15, "#92400e"),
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
                        Sprites.icon("bolt", 15, "#92400e"),
                        Dom.el("strong", {}, "Pengendali P2"),
                    ]),
                    Dom.el("div", { className: "player-selector-row" }, p2TypeButtons),
                ],
            )),
            Dom.el("div", { className: "settings-group notebook-entry" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("compass", 15, "#92400e"),
                    Dom.el("strong", {}, "Kontrol Karakter"),
                ]),
                Dom.el("div", { className: "player-selector-row control-mode-selector-row" }, controlButtons),
            ]),
            Dom.el("div", { className: "settings-group notebook-entry notebook-entry--quick-actions" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon(AudioManager.isMuted ? "volume-off" : "volume-on", 15, "#92400e"),
                    Dom.el("strong", {}, "Suara & Panel Kontrol"),
                ]),
                Dom.el("div", { className: "settings-actions-row" }, [
                    soundBtn,
                    Dom.el(
                        "button",
                        {
                            className: "btn btn-outline settings-action notebook-btn-action",
                            title: "Kembalikan posisi panel kontrol ke bawaan",
                            onclick: () => {
                                this.showToast(
                                    Game.resetDockPositions()
                                        ? "Posisi dock dikembalikan."
                                        : "Posisi dock tidak dapat diatur ulang.",
                                );
                            },
                        },
                        [Sprites.icon("compass", 16), Dom.el("span", {}, "Reset Dock")],
                    ),
                    window.deferredPWAInstallPrompt
                        ? Dom.el(
                              "button",
                              {
                                  id: "btn-settings-install-pwa",
                                  className: "btn btn-outline settings-action notebook-btn-action",
                                  title: "Pasang aplikasi Ksatria Kucing ke perangkat",
                                  onclick: async btnEv => {
                                      const installed = await this.triggerPwaInstall();
                                      if (installed && btnEv && btnEv.currentTarget) {
                                          btnEv.currentTarget.style.display = "none";
                                      }
                                  },
                              },
                              [Sprites.icon("star", 16), Dom.el("span", {}, "Pasang App")],
                          )
                        : null,
                ]),
            ]),
            Dom.el("div", { className: "settings-group notebook-entry notebook-entry--sliders" }, [
                Dom.el("div", { className: "settings-slider-item" }, [
                    Dom.el("div", { className: "notebook-entry-header" }, [
                        Sprites.icon("timer", 14, "#92400e"),
                        Dom.el("strong", {}, "Timer (Time Trial)"),
                        timerLabel,
                    ]),
                    Dom.el("div", { className: "slider-control-row stepper-control-row" }, [timerSlider]),
                ]),
                Dom.el("div", { className: "settings-slider-item" }, [
                    Dom.el("div", { className: "notebook-entry-header" }, [
                        Sprites.icon("flag", 14, "#92400e"),
                        Dom.el("strong", {}, "Target Stage"),
                        stageLabel,
                    ]),
                    Dom.el("div", { className: "slider-control-row stepper-control-row" }, [stageSlider]),
                ]),
            ]),
            // Tingkat Kesulitan Labirin (Sistem Rating Bintang 1 - 5)
            Dom.el("div", { className: "settings-group notebook-entry difficulty-rating-group" }, [
                Dom.el("div", { className: "notebook-entry-header" }, [
                    Sprites.icon("star", 15, "#92400e"),
                    Dom.el("strong", {}, "Kesulitan Labirin (1 - 5)"),
                ]),
                this.buildDifficultyRatingWidget(),
            ]),
        ]);
        this.showModal("Pengaturan", body, null, "Tutup Pengaturan", null, null, "settings");
    },

    buildDifficultyRatingWidget() {
        const tiers = {
            1: {
                title: "Tingkat 1: Pemula",
                desc: "Santai, apel melimpah, energi hemat (45%).",
            },
            2: {
                title: "Tingkat 2: Penjelajah",
                desc: "Slime muncul, labirin lebih berliku, energi 58%.",
            },
            3: {
                title: "Tingkat 3: Ksatria Tangguh",
                desc: "Goblin berkeliaran, sungai berliku, energi 72%.",
            },
            4: {
                title: "Tingkat 4: Pahlawan Rimba",
                desc: "Golem Purba menjaga gerbang, energi 86%.",
            },
            5: {
                title: "Tingkat 5: Legenda Hutan",
                desc: "Tantangan ekstrem! Musuh terkuat, energi 100%.",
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
                    [Sprites.icon("user", 15, !isTwoPlayer ? "#fef08a" : "currentColor"), Dom.el("span", {}, "1 Pemain Solo")],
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
                    [Sprites.icon("users", 15, isTwoPlayer ? "#fef08a" : "currentColor"), Dom.el("span", {}, "2 Pemain")],
                ),
            ];

            let twoPlayerSection = null;
            if (isTwoPlayer) {
                const formatButtons = [
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${!isCoop ? "selected" : ""}`,
                            title: "Versus (2 Arena terpisah)",
                            "aria-pressed": String(!isCoop),
                            onclick: () => {
                                isCoop = false;
                                this.progress.coopMode = false;
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("compass", 14, !isCoop ? "#fef08a" : "currentColor"), Dom.el("span", {}, "Versus")],
                    ),
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${isCoop ? "selected" : ""}`,
                            title: "Co-op (1 Arena bersama)",
                            "aria-pressed": String(isCoop),
                            onclick: () => {
                                isCoop = true;
                                this.progress.coopMode = true;
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("users", 14, isCoop ? "#fef08a" : "currentColor"), Dom.el("span", {}, "Co-op")],
                    ),
                ];

                const p2TypeButtons = [
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${p2Type === "human" ? "selected" : ""}`,
                            title: "Pemain 2 dikendalikan Manusia",
                            "aria-pressed": String(p2Type === "human"),
                            onclick: () => {
                                p2Type = "human";
                                this.progress.p2Type = "human";
                                Game.p2Type = "human";
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("users", 14, p2Type === "human" ? "#fef08a" : "currentColor"), Dom.el("span", {}, "P2 Manusia")],
                    ),
                    Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `toggle-pill-btn ${p2Type === "cpu" ? "selected" : ""}`,
                            title: "Pemain 2 dikendalikan CPU / AI",
                            "aria-pressed": String(p2Type === "cpu"),
                            onclick: () => {
                                p2Type = "cpu";
                                this.progress.p2Type = "cpu";
                                Game.p2Type = "cpu";
                                this.saveProgress();
                                modalContent();
                            },
                        },
                        [Sprites.icon("bolt", 14, p2Type === "cpu" ? "#fef08a" : "currentColor"), Dom.el("span", {}, "P2 CPU")],
                    ),
                ];

                twoPlayerSection = Dom.el("div", { className: "gamemode-2p-config-box" }, [
                    Dom.el("div", { className: "config-row" }, [
                        Dom.el("strong", { className: "config-row-label" }, "Format:"),
                        Dom.el("div", { className: "player-selector-row" }, formatButtons),
                    ]),
                    Dom.el("div", { className: "config-row" }, [
                        Dom.el("strong", { className: "config-row-label" }, "Pemain 2:"),
                        Dom.el("div", { className: "player-selector-row" }, p2TypeButtons),
                    ]),
                ]);
            }

            // 2. Adventure Game Modes
            const modeCards = [
                {
                    id: "time_trial",
                    title: "Time Trial",
                    shortDesc: `Kejar stage terbanyak (${this.progress.timerMinutes || 5} Menit).`,
                    desc: `Selesaikan stage sebanyak mungkin dalam durasi waktu global (${this.progress.timerMinutes || 5} Menit).`,
                    icon: "timer",
                },
                {
                    id: "stage_run",
                    title: "Stage Run",
                    shortDesc: `Taklukkan ${this.progress.targetStages || 5} stage secepatnya.`,
                    desc: `Selesaikan ${this.progress.targetStages || 5} stage target secepat mungkin.`,
                    icon: "flag",
                },
                {
                    id: "endless",
                    title: "Endless Mode",
                    shortDesc: "Bertahan, sewa Mercenary, evolusi & auto-save.",
                    desc: "Bertahan hidup selama mungkin! Kunjungi Mercenary Rimba, hadapi monster rimba, evolusi senjata & auto-save stage.",
                    icon: "bolt",
                },
            ].map(mode => {
                const isSelected = selectedMode === mode.id;
                return Dom.el(
                    "button",
                    {
                        className: `mode-selection-card ${isSelected ? "selected" : ""}`,
                        type: "button",
                        title: mode.desc,
                        "aria-pressed": String(isSelected),
                        onclick: () => {
                            selectedMode = mode.id;
                            this.progress.gameMode = mode.id;
                            this.saveProgress();
                            modalContent();
                        },
                    },
                    [
                        Dom.el("div", { className: "mode-card-header" }, [
                            Sprites.icon(mode.icon, 20, isSelected ? "#fef08a" : "#10b981"),
                            Dom.el("strong", { className: "mode-card-title" }, mode.title),
                        ]),
                        Dom.el("p", { className: "mode-card-desc" }, mode.shortDesc),
                    ],
                );
            });

            // 3. Difficulty Indicator & Glossary Quick Link Banner
            const diffBanner = Dom.el("div", { className: "gamemode-difficulty-banner" }, [
                Sprites.icon("star", 16, "#f59e0b"),
                Dom.el("span", {}, "Kesulitan: "),
                Dom.el("strong", {}, `Bintang ${this.progress.difficultyStars || 1}`),
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "btn btn-outline gamemode-diff-edit-btn",
                        onclick: () => {
                            this.hideModal(false);
                            this.openSettings();
                        },
                    },
                    "Ubah",
                ),
                Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "btn btn-outline gamemode-diff-edit-btn",
                        onclick: () => {
                            this.hideModal(false);
                            this.openGlossary();
                        },
                    },
                    "Glossarium Chars",
                ),
            ]);

            return Dom.el("div", { className: "gamemode-modal-body" }, [
                Dom.el("div", { className: "gamemode-section-box gamemode-section-box--players" }, [
                    Dom.el("div", { className: "gamemode-player-bar" }, [
                        Dom.el("div", { className: "gamemode-section-label" }, [
                            Sprites.icon("users", 15, "#a7f3d0"),
                            Dom.el("strong", {}, "Ksatria"),
                        ]),
                        Dom.el("div", { className: "player-selector-row" }, playerCountButtons),
                    ]),
                    twoPlayerSection,
                ]),
                Dom.el("div", { className: "gamemode-section-box gamemode-section-box--modes" }, [
                    Dom.el("div", { className: "gamemode-section-label" }, [
                        Sprites.icon("flag", 15, "#a7f3d0"),
                        Dom.el("strong", {}, "Mode Permainan"),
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
                solo: "1P Solo",
                versus: "2P Versus",
                coop: "2P Co-op",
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
                        Sprites.icon(cat === "solo" ? "user" : "users", 14, currentCategory === cat ? "#fef08a" : "currentColor"),
                        Dom.el("span", {}, categoryLabels[cat]),
                    ],
                ),
            );

            // Tab Continue vs New (compact horizontal buttons)
            const tabContinue = Dom.el(
                "button",
                {
                    className: `endless-choice-btn ${activeTab === "continue" ? "selected" : ""}`,
                    type: "button",
                    "aria-pressed": String(activeTab === "continue"),
                    onclick: () => {
                        activeTab = "continue";
                        modalContent();
                    },
                },
                [
                    Sprites.icon("loop", 16, activeTab === "continue" ? "#34d399" : "#94a3b8"),
                    Dom.el("strong", {}, "Lanjutkan Sesi"),
                ],
            );

            const tabNew = Dom.el(
                "button",
                {
                    className: `endless-choice-btn ${activeTab === "new" ? "selected" : ""}`,
                    type: "button",
                    "aria-pressed": String(activeTab === "new"),
                    onclick: () => {
                        activeTab = "new";
                        modalContent();
                    },
                },
                [
                    Sprites.icon("play", 16, activeTab === "new" ? "#38bdf8" : "#94a3b8"),
                    Dom.el("strong", {}, "Buat Sesi Baru"),
                ],
            );

            const choiceRow = Dom.el("div", { className: "endless-session-choice-row" }, [tabContinue, tabNew]);

            const slotCards = [0, 1, 2].map(slotIdx => {
                const data = slotList[slotIdx];
                const isEmpty = !data;
                const p1StageVal = (data && data.player1State && data.player1State.stage) || (data && (data.stageNumber || data.stage)) || 1;
                const p2StageVal = (data && data.player2State && data.player2State.stage) || (data && (data.stageNumber || data.stage)) || 1;
                const isSplitVersusStage = Boolean(
                    !isEmpty &&
                    currentCategory === "versus" &&
                    data.player1State &&
                    data.player2State &&
                    p1StageVal !== p2StageVal,
                );
                const slotBadgeLabel = isEmpty
                    ? "Kosong"
                    : isSplitVersusStage
                      ? `P1 Stg ${p1StageVal} • P2 Stg ${p2StageVal}`
                      : `Stage ${data.stageNumber || data.stage || 1}`;

                if (activeTab === "continue") {
                    return Dom.el(
                        "div",
                        {
                            className: `save-slot-card ${isEmpty ? "is-empty" : ""}`,
                        },
                        [
                            Dom.el("div", { className: "slot-header" }, [
                                Dom.el("span", { className: "slot-title" }, `Slot ${slotIdx + 1}`),
                                Dom.el("span", { className: "slot-badge" }, slotBadgeLabel),
                            ]),
                            isEmpty
                                ? Dom.el(
                                      "p",
                                      { className: "slot-empty-msg" },
                                      "Belum ada sesi tersimpan.",
                                  )
                                : Dom.el("div", { className: "slot-details" }, [
                                      Dom.el(
                                          "span",
                                          {},
                                          (isSplitVersusStage ? `P1 Stg ${p1StageVal} ` : "P1 ") +
                                              `Lv.${(data.player1State && data.player1State.charLevel) || 1}${data.player1State && data.player1State.evolved ? " (Evo)" : ""}` +
                                              (data.player2State
                                                  ? ` • ${isSplitVersusStage ? `P2 Stg ${p2StageVal} ` : "P2 "}Lv.${data.player2State.charLevel || 1}${data.player2State.evolved ? " (Evo)" : ""}`
                                                  : ""),
                                      ),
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
                                                  ? `Koin P1:${p1Coins} P2:${p2Coins} • Tier ${data.enemyCycleTier || 1}`
                                                  : `Koin: ${p1Coins} • Musuh Tier ${data.enemyCycleTier || 1}`;
                                          return Dom.el("span", {}, summary);
                                      })(),
                                      Dom.el("small", { className: "slot-saved-at" }, data.savedAtLabel || "Baru saja"),
                                      Dom.el("div", { className: "slot-actions-row" }, [
                                          Dom.el(
                                              "button",
                                              {
                                                  type: "button",
                                                  className: "btn btn-primary slot-primary-btn",
                                                  onclick: () => {
                                                      this.hideModal(false);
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
                                              "Lanjutkan",
                                          ),
                                          Dom.el(
                                              "button",
                                              {
                                                  type: "button",
                                                  className: "btn btn-outline slot-delete-btn",
                                                  title: "Hapus Sesi Tersimpan",
                                                  "aria-label": `Hapus Slot ${slotIdx + 1}`,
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
                                              [Sprites.icon("trash", 15, "#f87171")],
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
                                Dom.el("span", { className: "slot-badge" }, slotBadgeLabel),
                            ]),
                            Dom.el(
                                "p",
                                { className: "slot-empty-msg" },
                                isEmpty
                                    ? "Siap untuk petualangan baru."
                                    : `Terisi (${slotBadgeLabel}). Timpa slot?`,
                            ),
                            Dom.el(
                                "button",
                                {
                                    type: "button",
                                    className: `btn ${isEmpty ? "btn-primary" : "btn-outline"} slot-primary-btn`,
                                    onclick: () => {
                                        const startNew = () => {
                                            this.hideModal(false);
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
                                                `Slot ${slotIdx + 1} sudah berisi data Stage ${data.stageNumber || 1}. Timpa dengan sesi baru?`,
                                                startNew,
                                                "Ya, Timpa Slot",
                                                "Batal",
                                            );
                                        } else {
                                            startNew();
                                        }
                                    },
                                },
                                isEmpty ? "Mulai Slot Ini" : "Timpa Slot Ini",
                            ),
                        ],
                    );
                }
            });

            const slotsContainer = Dom.el("div", { className: "save-slots-grid" }, slotCards);
            const categoryTabsRow = Dom.el(
                "div",
                { className: "player-selector-row endless-category-tabs ui-scroll-hidden ui-scroll-x" },
                categoryTabs,
            );
            if (window.Game && typeof Game.bindIndependentScroll === "function") {
                Game.bindIndependentScroll(categoryTabsRow, { axis: "x", fadeHost: categoryTabsRow });
            }

            return Dom.el("div", { className: "endless-session-selector" }, [
                categoryTabsRow,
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
        if (!this.isTeacherToolsUnlocked()) {
            return;
        }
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
        const footerEl = document.getElementById("modal-footer");
        if (!overlay || !titleEl || !bodyEl || !okBtn) return;
        this._onModalDismiss = options && typeof options.onDismiss === "function" ? options.onDismiss : null;
        const modalBox = document.getElementById("modal-box");
        const validKinds = ["settings", "gamemode", "evolution", "gameover", "shop", "saveslot", "glossary", "prompt"];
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
            } else if (modalKind === "glossary") {
                iconName = "book";
                iconColor = "#a7f3d0";
            }
            modalIcon.appendChild(Sprites.icon(iconName, 22, iconColor));
        }
        titleEl.textContent = title;
        Dom.clear(bodyEl);
        bodyEl.classList.add("ui-scroll-hidden");
        bodyEl.scrollTop = 0;
        if (typeof content === "string") bodyEl.appendChild(Dom.el("p", {}, content));
        else if (content instanceof Node) bodyEl.appendChild(content);
        if (window.Game && typeof Game.bindIndependentScroll === "function") {
            Game.bindIndependentScroll(bodyEl, { axis: "y", fadeHost: bodyEl });
            if (typeof requestAnimationFrame === "function") {
                requestAnimationFrame(() => Game.syncScrollFadeState(bodyEl, bodyEl));
            }
        }

        Dom.clear(okBtn);
        if (okText) {
            okBtn.style.display = "inline-flex";
            okBtn.textContent = okText;
            okBtn.onclick = () => {
                this._onModalDismiss = null;
                this.hideModal(false);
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
                    this._onModalDismiss = null;
                    this.hideModal(false);
                    if (onSecondary) onSecondary();
                };
            }
        }
        if (footerEl) {
            footerEl.style.display = okText || secondaryText ? "" : "none";
        }
        overlay.classList.add("active");
        const firstButton = bodyEl.querySelector("button");
        (firstButton || okBtn || closeBtn).focus();
    },

    hideModal(triggerDismiss = true) {
        const overlay = document.getElementById("modal-overlay");
        const closeBtn = document.getElementById("btn-modal-close-x");
        if (overlay) {
            overlay.classList.remove("active");
            delete overlay.dataset.lockDismissal;
        }
        if (closeBtn) closeBtn.style.display = "";
        const dismissFn = this._onModalDismiss;
        this._onModalDismiss = null;
        if (triggerDismiss && typeof dismissFn === "function") {
            dismissFn();
        }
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

    bindHeaderTouchAction(element, handler) {
        if (!element || typeof handler !== "function" || element.dataset.headerTouchBound === "1") return element;
        element.dataset.headerTouchBound = "1";
        element.onclick = null;
        const starts = new Map();
        let suppressClickUntil = 0;
        let lastFiredAt = 0;
        const fire = event => {
            const now = performance.now();
            if (now - lastFiredAt < 260) return;
            lastFiredAt = now;
            handler(event);
        };
        element.addEventListener("pointerdown", event => {
            if (event.button !== undefined && event.button !== 0) return;
            event.stopPropagation();
            starts.set(event.pointerId !== undefined ? event.pointerId : "mouse", {
                x: event.clientX,
                y: event.clientY,
            });
        });
        element.addEventListener("pointerup", event => {
            const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
            const start = starts.get(pid);
            starts.delete(pid);
            if (!start) return;
            if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 18) {
                event.stopPropagation();
                suppressClickUntil = performance.now() + 550;
                fire(event);
            }
        });
        element.addEventListener("pointercancel", event => {
            const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
            starts.delete(pid);
        });
        element.addEventListener("click", event => {
            event.stopPropagation();
            if (performance.now() < suppressClickUntil) {
                event.preventDefault();
                return;
            }
            fire(event);
        });
        return element;
    },

    bindSecretGestureTrigger(element, callback, { tapCount = 5, tapWindowMs = 2200, holdMs = 1800, canTrigger = null } = {}) {
        if (!element || typeof callback !== "function" || element.dataset.secretGestureBound === "1") return element;
        element.dataset.secretGestureBound = "1";
        let activeHold = null;
        let tapTimestamps = [];
        let lastTriggerAt = 0;

        const clearHold = () => {
            if (!activeHold) return;
            if (activeHold.timer) window.clearTimeout(activeHold.timer);
            if (activeHold.hintTimer) window.clearTimeout(activeHold.hintTimer);
            activeHold = null;
            element.classList.remove("gesture-holding");
        };

        const fireGesture = () => {
            lastTriggerAt = performance.now();
            tapTimestamps = [];
            try {
                if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
                    navigator.vibrate(25);
                }
            } catch (err) {
                console.debug("Ksatria Kucing: getaran perangkat tidak tersedia:", err);
            }
            callback();
        };

        element.addEventListener("pointerdown", event => {
            if (event.button !== undefined && event.button !== 0) return;
            if (typeof canTrigger === "function" && !canTrigger()) return;
            if (activeHold) return;
            const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
            const startX = event.clientX;
            const startY = event.clientY;
            const hintTimer = window.setTimeout(() => {
                if (activeHold && activeHold.id === pid) {
                    element.classList.add("gesture-holding");
                }
            }, 220);
            const timer = window.setTimeout(() => {
                if (!activeHold || activeHold.id !== pid) return;
                if (typeof canTrigger === "function" && !canTrigger()) {
                    clearHold();
                    return;
                }
                clearHold();
                if (performance.now() - lastTriggerAt >= 550) {
                    fireGesture();
                }
            }, holdMs);
            activeHold = { id: pid, x: startX, y: startY, timer, hintTimer };
        });

        element.addEventListener("pointermove", event => {
            if (!activeHold) return;
            const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
            if (activeHold.id !== pid) return;
            if (Math.hypot(event.clientX - activeHold.x, event.clientY - activeHold.y) > 16) {
                clearHold();
            }
        });

        const handlePointerRelease = event => {
            if (!activeHold) return;
            const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
            if (activeHold.id !== pid) return;
            const startX = activeHold.x;
            const startY = activeHold.y;
            clearHold();
            if (typeof canTrigger === "function" && !canTrigger()) return;
            if (Math.hypot(event.clientX - startX, event.clientY - startY) > 18) return;
            const now = performance.now();
            if (now - lastTriggerAt < 550) return;
            tapTimestamps = tapTimestamps.filter(t => now - t <= tapWindowMs);
            tapTimestamps.push(now);
            if (tapTimestamps.length >= tapCount) {
                fireGesture();
            }
        };

        element.addEventListener("pointerup", handlePointerRelease);
        element.addEventListener("pointercancel", event => {
            if (!activeHold) return;
            const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
            if (activeHold.id === pid) clearHold();
        });
        return element;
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
            if (
                !event.repeat &&
                event.ctrlKey &&
                event.altKey &&
                !event.metaKey &&
                !event.shiftKey &&
                (event.code === "KeyP" || String(event.key || "").toLowerCase() === "p")
            ) {
                event.preventDefault();
                this.toggleTeacherTools();
                return;
            }
            if (
                !event.repeat &&
                event.ctrlKey &&
                event.altKey &&
                !event.metaKey &&
                !event.shiftKey &&
                (event.code === "KeyG" || String(event.key || "").toLowerCase() === "g")
            ) {
                event.preventDefault();
                if (window.Game && typeof Game.toggleEndlessAutoUnlock === "function") {
                    Game.toggleEndlessAutoUnlock();
                }
                return;
            }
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
                        if (p.isStatusOpen) Game.closeStatusOverlay(p);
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
                Game.attackSword(Game.getControlTargetOwner ? Game.getControlTargetOwner("P1") : "P1");
                return;
            }
            if (event.code === "KeyG" && Game.gameMode === "endless") {
                event.preventDefault();
                Game.useEvolutionSkill(Game.getControlTargetOwner ? Game.getControlTargetOwner("P1") : "P1");
                return;
            }
            if (event.code === "KeyR" && Game.gameMode === "endless") {
                event.preventDefault();
                if (typeof Game.useEvolutionSecondarySkill === "function") {
                    Game.useEvolutionSecondarySkill(Game.getControlTargetOwner ? Game.getControlTargetOwner("P1") : "P1");
                }
                return;
            }
            if (
                !event.repeat &&
                (event.code === "Tab" ||
                    (event.code === "KeyP" && !event.ctrlKey && !event.altKey && !event.metaKey)) &&
                Game.gameMode === "endless" &&
                Game.endlessSoloPartner
            ) {
                event.preventDefault();
                if (typeof Game.switchSoloPov === "function") {
                    Game.switchSoloPov();
                }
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
            if (
                (event.code === "KeyK" || event.code === "Period") &&
                Game.gameMode === "endless" &&
                Game.playerCount === 2 &&
                Game.Players.P2 &&
                !Game.Players.P2.isCpu
            ) {
                event.preventDefault();
                Game.useEvolutionSkill("P2");
                return;
            }
            if (
                (event.code === "KeyU" || event.code === "Comma") &&
                Game.gameMode === "endless" &&
                Game.playerCount === 2 &&
                Game.Players.P2 &&
                !Game.Players.P2.isCpu
            ) {
                event.preventDefault();
                if (typeof Game.useEvolutionSecondarySkill === "function") {
                    Game.useEvolutionSecondarySkill("P2");
                }
                return;
            }
            if (event.code === "KeyE" && Game.gameMode === "endless" && Game.Players.P1) {
                event.preventDefault();
                const ownerId = Game.getControlTargetOwner ? Game.getControlTargetOwner("P1") : "P1";
                const buyerActor = Game.Players[ownerId] || Game.Players.P1;
                if (Game.Players.P1.isShopOpen) {
                    Game.closeEndlessShop(Game.Players.P1);
                } else if (buyerActor && buyerActor.nearMerchant) {
                    Game.openEndlessShop(ownerId);
                } else {
                    this.showToast("Dekati Mercenary di dekat titik awal untuk berbelanja!");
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
                    this.showToast("P2 harus mendekati Mercenary di dekat titik awal!");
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
        this.bindHeaderTouchAction(document.getElementById("btn-header-home"), () => this.requestBack());
        this.bindHeaderTouchAction(document.getElementById("btn-fullscreen-global"), () => this.toggleFullscreen());
        this.bindSecretGestureTrigger(document.getElementById("title-hero-illustration"), () => this.toggleTeacherTools());
        this.bindSecretGestureTrigger(document.getElementById("gate-emblem-icon"), () => this.toggleTeacherTools());
        this.bindSecretGestureTrigger(
            document.getElementById("header-general-timer"),
            () => {
                if (window.Game && typeof Game.toggleEndlessAutoUnlock === "function") {
                    Game.toggleEndlessAutoUnlock();
                }
            },
            {
                canTrigger: () =>
                    this.activeScreen === "screen-activity" &&
                    this.activeTab === "game" &&
                    Boolean(window.Game && Game.gameMode === "endless" && Game.isPlaying),
            },
        );
        const modal = document.getElementById("modal-overlay");
        if (modal) {
            modal.addEventListener("click", event => {
                if (event.target === modal && modal.dataset.lockDismissal !== "true") {
                    this.hideModal();
                }
            });
        }
        document.addEventListener("fullscreenchange", () => this.updateFullscreenButton());

        // Suppress OS/browser default touch gestures, context menus, selection, and hide touch pointer
        const isEditableTarget = target =>
            Boolean(target && target.closest && target.closest("input, textarea, select, [contenteditable='true']"));
        const isScrollableContainerTarget = target =>
            Boolean(
                target &&
                    target.closest &&
                    target.closest(
                        ".modal-body, #modal-body, .endless-shop-scroll-body, .endless-shop-history-list, .bag-modal-body, .bag-popup-body, .player-status-body, .status-rpg-body, .strategic-tactics-popover, .strategy-wheel-scroll-body, .glossary-cards-grid, .glossary-detail-panel, .worksheet-scroll-container, .save-slot-list, .presentation-workspace, .quiz-workspace, [data-independent-scroll]",
                    ),
            );
        const isUiInteractiveTarget = target =>
            Boolean(
                target &&
                    target.closest &&
                    target.closest(
                        ".app-header, #btn-header-home, #btn-fullscreen-global, #header-general-timer, .modal-overlay, .bag-overlay-backdrop, .status-overlay-backdrop, .endless-shop-backdrop, .bag-custom-modal, .player-status-panel, .status-rpg-card, .endless-shop-modal, .strategic-tactics-wrap, .strategic-tactics-popover, .strategy-wheel-wrap, .strategy-wheel-trigger, .strategy-wheel-backdrop, .strategy-wheel-popover, .strategy-wheel-scroll-body, .control-dock, .player-retry-overlay, .merchant-interact-btn, .save-portal-interact-btn, .pov-switch-floating-btn, .viewport-interact-stack, .player-stat-set, button",
                    ),
            );
        const touchHitsProtectedUi = event => {
            const list =
                event.changedTouches && event.changedTouches.length
                    ? Array.from(event.changedTouches).map(t => t && t.target)
                    : [event.target];
            return list.some(
                t => isEditableTarget(t) || isScrollableContainerTarget(t) || isUiInteractiveTarget(t),
            );
        };

        document.addEventListener("contextmenu", event => {
            if (!isEditableTarget(event.target)) {
                event.preventDefault();
            }
        });
        document.addEventListener("selectstart", event => {
            if (!isEditableTarget(event.target)) {
                event.preventDefault();
            }
        });
        document.addEventListener("dragstart", event => {
            if (!isEditableTarget(event.target)) {
                event.preventDefault();
            }
        });
        document.addEventListener(
            "dblclick",
            event => {
                if (!isEditableTarget(event.target)) {
                    event.preventDefault();
                }
            },
            { passive: false },
        );
        ["gesturestart", "gesturechange", "gestureend"].forEach(evtName => {
            document.addEventListener(
                evtName,
                event => {
                    event.preventDefault();
                },
                { passive: false },
            );
        });

        const setTouchInputMode = enabled => {
            if (!document.body) return;
            document.body.classList.toggle("is-touch-input", Boolean(enabled));
        };
        document.addEventListener("touchstart", () => setTouchInputMode(true), { passive: true, capture: true });
        document.addEventListener(
            "pointerdown",
            event => {
                if (event.pointerType === "touch") {
                    setTouchInputMode(true);
                } else if (
                    event.pointerType === "mouse" &&
                    !(event.sourceCapabilities && event.sourceCapabilities.firesTouchEvents)
                ) {
                    setTouchInputMode(false);
                }
            },
            { passive: true, capture: true },
        );
        document.addEventListener(
            "pointermove",
            event => {
                if (
                    event.pointerType === "mouse" &&
                    event.buttons === 0 &&
                    !(event.sourceCapabilities && event.sourceCapabilities.firesTouchEvents)
                ) {
                    setTouchInputMode(false);
                }
            },
            { passive: true, capture: true },
        );

        const activityScreen = document.getElementById("screen-activity");
        if (activityScreen) {
            activityScreen.addEventListener(
                "touchstart",
                event => {
                    if (touchHitsProtectedUi(event)) return;
                    const changed =
                        event.changedTouches && event.changedTouches.length
                            ? Array.from(event.changedTouches)
                            : [{ target: event.target }];
                    const hitsViewportStage = changed.some(
                        t =>
                            t &&
                            t.target &&
                            t.target.closest &&
                            t.target.closest(".maze-canvas, .maze-stage, .player-viewport"),
                    );
                    const multiOnCanvas =
                        event.touches &&
                        event.touches.length > 1 &&
                        Array.from(event.touches).every(
                            t =>
                                t &&
                                t.target &&
                                t.target.closest &&
                                t.target.closest(".maze-canvas, .maze-stage, .player-viewport") &&
                                !isUiInteractiveTarget(t.target) &&
                                !isScrollableContainerTarget(t.target),
                        );
                    if (hitsViewportStage || multiOnCanvas) {
                        if (event.cancelable) event.preventDefault();
                    }
                },
                { passive: false },
            );
            activityScreen.addEventListener(
                "touchmove",
                event => {
                    if (touchHitsProtectedUi(event)) return;
                    if (event.cancelable) event.preventDefault();
                },
                { passive: false },
            );
        }
    },
};

if (typeof window !== "undefined") {
    window.App = App;
}

window.addEventListener("DOMContentLoaded", () => App.init());
