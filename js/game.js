class PlayerState {
    constructor(id, color, level, maze, bonuses) {
        this.id = id;
        this.color = color;
        this.level = level;
        this.maze = maze;
        this.x = (maze.start.x + 0.5) * 42;
        this.y = (maze.start.y + 0.5) * 42;
        this.camera = { x: this.x, y: this.y };
        this.baseEnergy = 100;
        this.bonusStats = {
            hp: 0,
            energy: Math.max(0, bonuses.maxEnergy - this.baseEnergy),
            atk: 0,
            def: 0,
            speed: 0,
        };
        this.maxEnergy = this.baseEnergy + this.bonusStats.energy;
        this.energy = this.maxEnergy;
        this.maxFruit = bonuses.maxFruit;
        this.fruit = 0;
        this.coins = 0;
        this.items = { fruits: structuredClone(maze.fruits), coins: structuredClone(maze.coins), drops: [] };
        this.input = { x: 0, y: 0 };
        this.keys = new Set();
        this.depleted = false;
        this.transitioning = false;
        this.notice = "";
        this.noticeUntil = 0;
        this.lastPortalNotice = -2000;
        this.respawnTimers = [];
        this.facing = "down";
        this.lastRenderedFacing = "down";
        this.lastRenderedState = "idle";
        this.lastRenderedBackpack = "small";
        this.animTimer = 0;
        this.animFrame = 0;
        this.lastRenderedFrame = 0;
        this.activeStickPointerId = null;
        this.touchMovePointerId = null;
        this.lastTouchPos = null;

        // RPG Progression & Stats (Point 4)
        this.charLevel = 1;
        this.exp = 0;
        this.baseHp = 100;
        this.baseAtk = 14;
        this.baseDef = 4;
        this.maxHp = this.baseHp;
        this.hp = 100;
        this.atk = this.baseAtk;
        this.def = this.baseDef;
        this.energyEfficiency = 1.0;
        this.isAttacking = false;
        this.attackBlocked = false;
        this.attackUntil = 0;
        this.isDowned = false; // Co-op Sekarat state

        // Evolution & Status Effects
        this.evolved = false;
        this.weaponClass = null;
        this.evoBonuses = { hp: 0, atk: 0, def: 0 };
        this._evolutionPromptedAt15 = false;
        this.parryChance = 0;
        this.statusImmune = false;
        this.slowAttackUntil = 0;
        this.poisonTimer = 0;
        this.poisonTicks = 0;
        this.poisonDps = 0;
        this.rootUntil = 0;
        this.dizzyUntil = 0;
        this.paralyzeUntil = 0;
        this.skillReadyAt = 0;
        this.reflectUntil = 0;
        this.skillSpeedBoostUntil = 0;

        // Hint Tracking (Point 2)
        this.stageTime = 0;
        this.lastHintMinute = 0;
        this.hintArrowActive = false;
        this.hintBubbleText = "";
        this.hintBubbleUntil = 0;

        // Active Buffs & Bag (Point 3: Bag starts completely empty)
        this.activeBuffs = {
            atkUntil: 0,
            defUntil: 0,
            speedUntil: 0,
            regenUntil: 0,
            atkSpeedUntil: 0,
            skillCooldownUntil: 0,
            neutralizeCounterUntil: 0,
        };
        this.regenTimer = 0;
        this.activeItemTimers = {};
        this.activeTimerDock = null;
        this.bagCapacityBonus = 0;
        this.bag = {
            "buah-apel": 0,
            "madu-emas": 0,
            "ramuan-kuat": 0,
            "perisai-kayu": 0,
            "embun-angin": 0,
            "bubuk-tidur": 0,
            "jaring-akar": 0,
            "bunga-kebangkitan": 0,
            "kristal-angin": 0,
            "kantong-rimba": 0,
            "jantung-rimba": 0,
            "inti-aether": 0,
            "batu-asah": 0,
            "pelat-zirah": 0,
            "elixir-vitalitas": 0,
            "elixir-energi": 0,
            "elixir-amarah": 0,
            "elixir-benteng": 0,
            "elixir-ksatria-abadi": 0,
            "jimat-kecepatan-abadi": 0,
            "ramuan-pulih-kecil": 0,
            "ramuan-pulih-sedang": 0,
            "ramuan-pulih-besar": 0,
            "ramuan-pulih-penuh": 0,
            "embun-regenerasi": 0,
            "tonik-kilat": 0,
            "kristal-fokus": 0,
            "jimat-penyeimbang": 0,
            "bom-kabut-keliru": 0,
            "botol-racun-rimba": 0,
            "seruling-hipnotis": 0,
        };
        this.isBagOpen = false;
        this.isStatusOpen = false;
        this.statusBackdrop = null;
        this.isShopOpen = false;
        this.shopBackdrop = null;
        this.lastFullBagNoticeAt = 0;
        this.lastBagToggleAt = 0;
        this.lastAttackTriggerAt = 0;
        this.lastEatTriggerAt = 0;

        // Upgrades, Shop & Session Stats
        this.enemies = [];
        this.totalCoinsEarned = 0;
        this.nearSavePortal = false;
        this.isCpu = false;
        this.enemiesDefeatedCount = 0;
        this.applesEatenCount = 0;
        this.sessionCoins = 0;
        this.shopUpgrades = {
            appleBasket: 0,
            bagCapacity: 0,
            statHp: 0,
            statEnergy: 0,
            statAtk: 0,
            statDef: 0,
        };
        this.itemUpgrades = {
            speed: 0,
            bagCapacity: 0,
            hp: 0,
            energy: 0,
            atk: 0,
            def: 0,
            atkSpeed: 0,
            skillHaste: 0,
        };
        this.upgradeHistory = [];
        this.nearMerchant = false;
        this.lastSavePortalTrigger = 0;
        this.cpuDecisionTimer = 0;
        this.cpuCurrentTarget = null;
        this.projectiles = [];
        this.cachedViewportWidth = 0;
        this.cachedViewportHeight = 0;
        this.viewOffsetX = 0;
        this.viewOffsetY = 0;
        this.viewWidth = 0;
        this.viewHeight = 0;
        this.hudRefs = null;
        this.lastAutoAimAt = 0;
        this.lastMovedState = false;
    }
}

const Game = {
    ITEM_DROP_CHANCE_BY_DIFFICULTY: [0.7, 0.6, 0.5, 0.4, 0.3],
    DIFFICULTY_ENERGY_DRAIN_MULTIPLIERS: [0.45, 0.58, 0.72, 0.86, 1.0],
    playerCount: 1,
    twoPlayerLayout: "side-by-side",
    controlMode: "touch",
    p2Type: "human",
    coopSessionCoins: 0,
    Players: {},
    timerSeconds: 0,
    timerInterval: null,
    sessionToken: 0,
    isPlaying: false,
    gameMode: "time_trial",
    coopMode: false,
    targetStages: 5,
    timerLimitMinutes: 5,
    difficultyStars: 1,
    enemies: [],
    sharedEnemies: [],
    sharedProjectiles: [],
    skillTelegraphs: [],
    combatPopups: [],
    _rafId: null,
    _lastStatsSyncAt: 0,
    _statsDirty: false,
    _timerEl: null,
    _reducedMotion: false,
    _perfListenersBound: false,
    _resizeObserver: null,
    _endlessSaveTimer: null,
    _endlessSavePending: false,
    _parallaxGradientCache: null,
    _fastTapStates: new WeakMap(),
    _fastTapGlobalGuard: { until: 0, x: 0, y: 0, bound: false },
    sharedBag: {
        "buah-apel": 0,
        "madu-emas": 0,
        "ramuan-kuat": 0,
        "perisai-kayu": 0,
        "embun-angin": 0,
        "bubuk-tidur": 0,
        "jaring-akar": 0,
        "bunga-kebangkitan": 0,
        "kristal-angin": 0,
        "kantong-rimba": 0,
        "jantung-rimba": 0,
        "inti-aether": 0,
        "batu-asah": 0,
        "pelat-zirah": 0,
        "elixir-vitalitas": 0,
        "elixir-energi": 0,
        "elixir-amarah": 0,
        "elixir-benteng": 0,
        "elixir-ksatria-abadi": 0,
        "jimat-kecepatan-abadi": 0,
        "ramuan-pulih-kecil": 0,
        "ramuan-pulih-sedang": 0,
        "ramuan-pulih-besar": 0,
        "ramuan-pulih-penuh": 0,
        "embun-regenerasi": 0,
        "tonik-kilat": 0,
        "kristal-fokus": 0,
        "jimat-penyeimbang": 0,
        "bom-kabut-keliru": 0,
        "botol-racun-rimba": 0,
        "seruling-hipnotis": 0,
    },
    sharedBagCapacityBonus: 0,
    sharedMaze: null,
    sharedItems: null,
    itemImageCache: new Map(),
    enemyTintedCanvasCache: new Map(),
    dropGlowCanvasCache: new Map(),

    getDifficultyEnergyMultiplier() {
        const diff = Math.max(1, Math.min(5, Number(this.difficultyStars) || 1));
        return this.DIFFICULTY_ENERGY_DRAIN_MULTIPLIERS[diff - 1] ?? 1.0;
    },

    initPerformanceListeners() {
        if (this._perfListenersBound || typeof window === "undefined") return;
        this._perfListenersBound = true;
        if (typeof window.matchMedia === "function") {
            const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
            this._reducedMotion = Boolean(mq && mq.matches);
            const onMqChange = e => {
                this._reducedMotion = Boolean(e && e.matches);
            };
            if (mq && typeof mq.addEventListener === "function") {
                mq.addEventListener("change", onMqChange);
            } else if (mq && typeof mq.addListener === "function") {
                mq.addListener(onMqChange);
            }
        }
        window.addEventListener("resize", () => this.invalidateViewportRects());
        window.addEventListener("pagehide", () => this.flushEndlessSave());
        if (typeof document !== "undefined") {
            document.addEventListener("visibilitychange", () => {
                if (document.visibilityState === "hidden") {
                    this.flushEndlessSave();
                }
            });
        }
    },

    invalidateViewportRects() {
        this._parallaxGradientCache = null;
        Object.values(this.Players || {}).forEach(p => {
            if (p) {
                p.cachedViewportWidth = 0;
                p.cachedViewportHeight = 0;
            }
        });
    },

    markStatsDirty() {
        this._statsDirty = true;
    },

    scheduleEndlessSave(delayMs = 1500) {
        if (this.gameMode !== "endless") return;
        this._endlessSavePending = true;
        if (this._endlessSaveTimer || typeof window === "undefined") return;
        this._endlessSaveTimer = window.setTimeout(() => {
            this._endlessSaveTimer = null;
            if (this._endlessSavePending) {
                this._endlessSavePending = false;
                this.saveCurrentEndlessSession();
            }
        }, delayMs);
    },

    flushEndlessSave() {
        if (this._endlessSaveTimer && typeof window !== "undefined") {
            window.clearTimeout(this._endlessSaveTimer);
            this._endlessSaveTimer = null;
        }
        if (this._endlessSavePending) {
            this._endlessSavePending = false;
            this.saveCurrentEndlessSession();
        }
    },

    releaseMazeCache(maze) {
        if (!maze || !maze.cachedCanvas) return;
        try {
            maze.cachedCanvas.width = 0;
            maze.cachedCanvas.height = 0;
        } catch (_) {}
        maze.cachedCanvas = null;
    },

    getEnemies(player) {
        if (this.coopMode) {
            if (!Array.isArray(this.sharedEnemies)) this.sharedEnemies = [];
            return this.sharedEnemies;
        }
        if (player) {
            if (!Array.isArray(player.enemies)) player.enemies = [];
            return player.enemies;
        }
        return Array.isArray(this.enemies) ? this.enemies : [];
    },

    getProjectiles(player) {
        if (this.coopMode) {
            if (!Array.isArray(this.sharedProjectiles)) this.sharedProjectiles = [];
            return this.sharedProjectiles;
        }
        if (player) {
            if (!Array.isArray(player.projectiles)) player.projectiles = [];
            return player.projectiles;
        }
        return Array.isArray(this.sharedProjectiles) ? this.sharedProjectiles : [];
    },

    clearProjectiles(targetPlayer = null) {
        if (targetPlayer && !this.coopMode) {
            targetPlayer.projectiles = [];
            return;
        }
        this.sharedProjectiles = [];
        Object.values(this.Players).forEach(p => {
            if (p) p.projectiles = [];
        });
    },

    isProjectileTilePassable(maze, x, y) {
        if (!maze || !maze.walkable) return true;
        const tileSize = 42;
        const size = maze.gridSize;
        const tx = Math.floor(x / tileSize);
        const ty = Math.floor(y / tileSize);
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
        const idx = ty * size + tx;
        const tile = maze.tiles ? maze.tiles[idx] : null;
        if (tile && (tile.outside || tile.type === "void")) return false;
        if (maze.walkable[idx]) {
            return !(tile && tile.solid);
        }
        if (!tile) return false;
        return (
            tile.type === "river" ||
            tile.type === "river-branch" ||
            tile.type === "bridge" ||
            tile.object === "lubang"
        );
    },

    ensureFastTapGlobalClickGuard() {
        if (this._fastTapGlobalGuard.bound || typeof document === "undefined") return;
        this._fastTapGlobalGuard.bound = true;
        document.addEventListener(
            "click",
            event => {
                const g = this._fastTapGlobalGuard;
                const now = performance.now();
                if (now >= g.until) return;
                // Preserve keyboard-initiated synthetic clicks (Enter/Space have detail === 0 and zero coordinates)
                if (event.detail === 0 && event.clientX === 0 && event.clientY === 0) return;
                if (Math.hypot((event.clientX || 0) - g.x, (event.clientY || 0) - g.y) <= 44) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
                }
            },
            true,
        );
    },

    bindFastTap(element, handler, { allowScroll = false, stopPropagation = true, dedupeMs = 260 } = {}) {
        if (!element || typeof handler !== "function") return element;
        this.ensureFastTapGlobalClickGuard();
        const state = {
            lastTouchTime: 0,
            suppressNextClickUntil: 0,
            activePointers: new Set(),
            scrollStart: null,
            inFlight: false,
        };
        this._fastTapStates.set(element, state);

        const invokeOnce = event => {
            if (state.inFlight) return;
            const now = performance.now();
            if (now - state.lastTouchTime < dedupeMs) return;
            state.lastTouchTime = now;
            state.suppressNextClickUntil = now + 900;
            this._fastTapGlobalGuard.until = now + 520;
            this._fastTapGlobalGuard.x = event && Number.isFinite(event.clientX) ? event.clientX : 0;
            this._fastTapGlobalGuard.y = event && Number.isFinite(event.clientY) ? event.clientY : 0;
            state.inFlight = true;
            try {
                handler(event);
            } finally {
                state.inFlight = false;
            }
        };

        const hasPointerEvents = typeof window !== "undefined" && "PointerEvent" in window;

        if (allowScroll) {
            element.addEventListener("pointerdown", event => {
                if ((event.button !== undefined && event.button !== 0) || element.disabled) return;
                state.scrollStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
            });
            element.addEventListener("pointerup", event => {
                const start = state.scrollStart;
                state.scrollStart = null;
                if (!start || start.id !== event.pointerId || element.disabled) return;
                if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 14) {
                    if (stopPropagation) event.stopPropagation();
                    invokeOnce(event);
                }
            });
            element.addEventListener("pointercancel", () => {
                state.scrollStart = null;
            });
        } else {
            const triggerImmediate = event => {
                if ((event.button !== undefined && event.button !== 0) || element.disabled) return;
                if (stopPropagation) event.stopPropagation();
                if (event.cancelable) event.preventDefault();
                const pid = event.pointerId !== undefined ? event.pointerId : "touch";
                state.activePointers.add(pid);
                invokeOnce(event);
            };
            const releaseImmediate = event => {
                const pid = event && event.pointerId !== undefined ? event.pointerId : "touch";
                if (state.activePointers.delete(pid) || state.activePointers.size > 0) {
                    if (event && event.type && event.type.startsWith("touch")) state.activePointers.clear();
                    state.suppressNextClickUntil = performance.now() + 650;
                }
            };
            if (hasPointerEvents) {
                element.addEventListener("pointerdown", triggerImmediate);
                element.addEventListener("pointerup", releaseImmediate);
                element.addEventListener("pointercancel", releaseImmediate);
            } else {
                element.addEventListener("touchstart", triggerImmediate, { passive: false });
                element.addEventListener("touchend", releaseImmediate);
                element.addEventListener("touchcancel", releaseImmediate);
            }
        }

        element.addEventListener("click", event => {
            if (element.disabled) return;
            if (stopPropagation) event.stopPropagation();
            const now = performance.now();
            if (
                state.activePointers.size > 0 ||
                now < state.suppressNextClickUntil ||
                (event.detail > 0 && now - state.lastTouchTime < Math.max(dedupeMs, 420))
            ) {
                event.preventDefault();
                return;
            }
            invokeOnce(event);
        });
        return element;
    },

    createWorldItemsFromMaze(maze) {
        return {
            fruits: structuredClone((maze && maze.fruits) || []),
            coins: structuredClone((maze && maze.coins) || []),
            drops: [],
        };
    },

    getWorldItems(player) {
        if (this.coopMode) {
            if (!this.sharedItems) {
                this.sharedItems = this.createWorldItemsFromMaze(this.sharedMaze || (player && player.maze));
            }
            if (!Array.isArray(this.sharedItems.drops)) this.sharedItems.drops = [];
            return this.sharedItems;
        }
        if (player) {
            if (!player.items) {
                player.items = this.createWorldItemsFromMaze(player.maze);
            }
            if (!Array.isArray(player.items.drops)) player.items.drops = [];
            return player.items;
        }
        return { fruits: [], coins: [], drops: [] };
    },

    getCoopTeamCoins() {
        return Object.values(this.Players).reduce((sum, p) => sum + ((p && p.coins) || 0), 0);
    },

    getStageCoinsCollected(player) {
        if (this.coopMode) return this.getCoopTeamCoins();
        return player ? player.coins || 0 : 0;
    },

    getItemSpriteImage(itemId) {
        if (!itemId || typeof Image === "undefined") return null;
        if (this.itemImageCache.has(itemId)) {
            return this.itemImageCache.get(itemId);
        }
        const img = new Image();
        img.src = `assets/items/${itemId}.svg`;
        this.itemImageCache.set(itemId, img);
        return img;
    },

    preloadItemSprites() {
        if (typeof Image === "undefined" || typeof GameData === "undefined" || !GameData.ITEM_CATALOG) return;
        Object.keys(GameData.ITEM_CATALOG).forEach(id => this.getItemSpriteImage(id));
        this.getItemSpriteImage("koin-emas");
        this.getItemSpriteImage("panah-ksatria");
        this.getItemSpriteImage("batu-goblin");
    },

    createEmptyBag() {
        return {
            "buah-apel": 0,
            "madu-emas": 0,
            "ramuan-kuat": 0,
            "perisai-kayu": 0,
            "embun-angin": 0,
            "bubuk-tidur": 0,
            "jaring-akar": 0,
            "bunga-kebangkitan": 0,
            "kristal-angin": 0,
            "kantong-rimba": 0,
            "jantung-rimba": 0,
            "inti-aether": 0,
            "batu-asah": 0,
            "pelat-zirah": 0,
            "elixir-vitalitas": 0,
            "elixir-energi": 0,
            "elixir-amarah": 0,
            "elixir-benteng": 0,
            "elixir-ksatria-abadi": 0,
            "jimat-kecepatan-abadi": 0,
            "ramuan-pulih-kecil": 0,
            "ramuan-pulih-sedang": 0,
            "ramuan-pulih-besar": 0,
            "ramuan-pulih-penuh": 0,
            "embun-regenerasi": 0,
            "tonik-kilat": 0,
            "kristal-fokus": 0,
            "jimat-penyeimbang": 0,
            "bom-kabut-keliru": 0,
            "botol-racun-rimba": 0,
            "seruling-hipnotis": 0,
        };
    },

    getBagCapacity(player) {
        if (this.coopMode) {
            const p1Bonus = (this.Players.P1 && this.Players.P1.bagCapacityBonus) || 0;
            const p2Bonus = (this.Players.P2 && this.Players.P2.bagCapacityBonus) || 0;
            return 24 + this.sharedBagCapacityBonus + p1Bonus + p2Bonus;
        }
        return 12 + (player.bagCapacityBonus || 0);
    },

    getEffectiveTwoPlayerLayout() {
        if (this.playerCount !== 2) return "solo";
        return this.twoPlayerLayout || (window.App && App.progress && App.progress.twoPlayerLayout) || "side-by-side";
    },

    isPlayerViewportMirrored(player) {
        return Boolean(
            player &&
                player.id === "P1" &&
                this.playerCount === 2 &&
                this.getEffectiveTwoPlayerLayout() === "stacked-mirror",
        );
    },

    getDockStorageKey(player) {
        const modeKey = this.playerCount === 2 ? this.getEffectiveTwoPlayerLayout() : "solo";
        return `ksatria-kucing-dock-${modeKey}-${player.id}`;
    },

    getBackpackTier() {
        const upgrades = (window.App && App.progress && App.progress.upgrades) || [];
        if (upgrades.includes("backpack_tier3")) return "large";
        if (upgrades.includes("backpack_tier2")) return "medium";
        return "small";
    },

    getUpgradeBonuses() {
        const upgrades = (window.App && App.progress.upgrades) || [];
        const owned = GameData.shopUpgrades.filter(item => upgrades.includes(item.id));
        return {
            maxEnergy: 100 + owned.reduce((sum, item) => sum + (item.bonusMaxEnergy || 0), 0),
            maxFruit: 3 + owned.reduce((sum, item) => sum + (item.bonusFruitCapacity || 0), 0),
            fruitEnergy: 25,
        };
    },

    recalculatePlayerStats(player) {
        const bonuses = player.bonusStats || {};
        player.maxHp = (player.baseHp || 100) + (bonuses.hp || 0);
        player.maxEnergy = (player.baseEnergy || 100) + (bonuses.energy || 0);
        player.atk = (player.baseAtk || 14) + (bonuses.atk || 0);
        player.def = (player.baseDef || 4) + (bonuses.def || 0);
    },

    recalculateAllUpgradesAndStats(player) {
        if (!player) return;
        const meta = this.getUpgradeBonuses();
        const shop = player.shopUpgrades || (player.shopUpgrades = {
            appleBasket: 0,
            bagCapacity: 0,
            statHp: 0,
            statEnergy: 0,
            statAtk: 0,
            statDef: 0,
        });
        const items = player.itemUpgrades || (player.itemUpgrades = {
            speed: 0,
            bagCapacity: 0,
            hp: 0,
            energy: 0,
            atk: 0,
            def: 0,
            atkSpeed: 0,
            skillHaste: 0,
        });
        const evo = player.evoBonuses || (player.evoBonuses = { hp: 0, atk: 0, def: 0 });
        player.bonusStats = {
            hp: (shop.statHp || 0) * 20 + (items.hp || 0) + (evo.hp || 0),
            energy:
                Math.max(0, meta.maxEnergy - (player.baseEnergy || 100)) +
                (shop.statEnergy || 0) * 15 +
                (items.energy || 0),
            atk: (shop.statAtk || 0) * 4 + (items.atk || 0) + (evo.atk || 0),
            def: (shop.statDef || 0) * 3 + (items.def || 0) + (evo.def || 0),
            speed: Number((items.speed || 0).toFixed(4)),
            atkSpeed: Math.min(0.6, Number((items.atkSpeed || 0).toFixed(4))),
            skillHaste: Math.min(0.45, Number((items.skillHaste || 0).toFixed(4))),
        };
        this.recalculatePlayerStats(player);
        player.maxFruit = meta.maxFruit + (shop.appleBasket || 0) * 2;
        player.bagCapacityBonus = (shop.bagCapacity || 0) * 2 + (items.bagCapacity || 0);
        player.hp = Math.min(player.hp ?? player.maxHp, player.maxHp);
        player.energy = Math.min(player.energy ?? player.maxEnergy, player.maxEnergy);
        if (player.fruit !== undefined) {
            player.fruit = Math.min(Math.max(0, player.fruit), player.maxFruit);
        }
    },

    getActiveBuffMultiplier(player, stat, now = performance.now()) {
        if (!player.activeBuffs || (player.activeBuffs[`${stat}Until`] || 0) <= now) return 1;
        const item = Object.values(GameData.ITEM_CATALOG).find(spec => spec.buffType === stat);
        return item && item.buffMult !== undefined ? item.buffMult : 1;
    },

    formatPlayerStat(player, stat) {
        const baseFields = { hp: "baseHp", energy: "baseEnergy", atk: "baseAtk", def: "baseDef" };
        const defaults = { hp: 100, energy: 100, atk: 14, def: 4 };
        const base = player[baseFields[stat]] || defaults[stat] || 0;
        const bonus = player.bonusStats && player.bonusStats[stat] ? player.bonusStats[stat] : 0;
        const multiplier = this.getActiveBuffMultiplier(player, stat);
        const activeBonus = multiplier > 1 ? ` (+${Math.round((multiplier - 1) * 100)}% aktif)` : "";
        if (stat === "speed") {
            const permanent = Math.round(((player.bonusStats && player.bonusStats.speed) || 0) * 100);
            const timed = this.getActiveBuffMultiplier(player, "speed");
            return `0% + ${permanent}%${timed > 1 ? ` (+${Math.round((timed - 1) * 100)}% aktif)` : ""}`;
        }
        return `${base} + ${bonus}${activeBonus}`;
    },

    restorePlayerSessionStats(player, saved) {
        player.charLevel = saved.charLevel || 1;
        player.exp = saved.exp || 0;
        player.evolved = Boolean(saved.evolved);
        player.weaponClass = saved.weaponClass || null;
        player._evolutionPromptedAt15 = Boolean(saved._evolutionPromptedAt15);
        player.shopUpgrades = structuredClone(saved.shopUpgrades || player.shopUpgrades);
        const savedEvo = player.weaponClass && GameData.PLAYER_EVOLUTIONS ? GameData.PLAYER_EVOLUTIONS[player.weaponClass] : null;
        if (saved.evoBonuses) {
            player.evoBonuses = { hp: 0, atk: 0, def: 0, ...saved.evoBonuses };
        } else if (player.evolved && savedEvo) {
            player.evoBonuses = {
                hp: savedEvo.bonusHp || 10,
                atk: savedEvo.bonusAtk || 5,
                def: savedEvo.bonusDef || 2,
            };
        } else {
            player.evoBonuses = { hp: 0, atk: 0, def: 0 };
        }

        const savedBonus = saved.bonusStats || {};
        const shopCapBonus = ((player.shopUpgrades && player.shopUpgrades.bagCapacity) || 0) * 2;
        if (saved.itemUpgrades) {
            player.itemUpgrades = {
                speed: 0,
                bagCapacity: 0,
                hp: 0,
                energy: 0,
                atk: 0,
                def: 0,
                atkSpeed: 0,
                skillHaste: 0,
                ...saved.itemUpgrades,
            };
        } else {
            player.itemUpgrades = {
                speed: Number(savedBonus.speed || 0),
                bagCapacity: Math.max(0, Number(saved.bagCapacityBonus || 0) - shopCapBonus),
                hp: 0,
                energy: 0,
                atk: 0,
                def: 0,
                atkSpeed: 0,
                skillHaste: 0,
            };
        }

        player.baseHp = saved.baseHp ?? Math.max(100, (saved.maxHp ?? 100) - (savedBonus.hp || 0));
        player.baseEnergy = saved.baseEnergy ?? 100;
        player.baseAtk = saved.baseAtk ?? Math.max(14, (saved.atk ?? 14) - (savedBonus.atk || 0));
        player.baseDef = saved.baseDef ?? Math.max(4, (saved.def ?? 4) - (savedBonus.def || 0));
        if (saved.fruit !== undefined) player.fruit = Math.max(0, Number(saved.fruit) || 0);
        this.recalculateAllUpgradesAndStats(player);
        player.hp = Math.min(saved.hp ?? player.maxHp, player.maxHp);
        player.energy = Math.min(saved.energy ?? player.maxEnergy, player.maxEnergy);
        if (saved.activeBuffRemainingMs) {
            const now = performance.now();
            player.activeBuffs = {
                atkUntil: saved.activeBuffRemainingMs.atk > 0 ? now + saved.activeBuffRemainingMs.atk : 0,
                defUntil: saved.activeBuffRemainingMs.def > 0 ? now + saved.activeBuffRemainingMs.def : 0,
                speedUntil: saved.activeBuffRemainingMs.speed > 0 ? now + saved.activeBuffRemainingMs.speed : 0,
                regenUntil: saved.activeBuffRemainingMs.regen > 0 ? now + saved.activeBuffRemainingMs.regen : 0,
                atkSpeedUntil: saved.activeBuffRemainingMs.atkSpeed > 0 ? now + saved.activeBuffRemainingMs.atkSpeed : 0,
                skillCooldownUntil: saved.activeBuffRemainingMs.skillCooldown > 0 ? now + saved.activeBuffRemainingMs.skillCooldown : 0,
                neutralizeCounterUntil: saved.activeBuffRemainingMs.neutralizeCounter > 0 ? now + saved.activeBuffRemainingMs.neutralizeCounter : 0,
            };
            const buffIdMap = {
                atk: "ramuan-kuat",
                def: "perisai-kayu",
                speed: "embun-angin",
                regen: "embun-regenerasi",
                atkSpeed: "tonik-kilat",
                skillCooldown: "kristal-fokus",
                neutralizeCounter: "jimat-penyeimbang",
            };
            player.activeItemTimers = {};
            Object.entries(buffIdMap).forEach(([k, itemId]) => {
                const remMs = Number(saved.activeBuffRemainingMs[k]) || 0;
                const spec = GameData.ITEM_CATALOG[itemId];
                if (remMs > 0 && spec) {
                    const durMs = (spec.duration || 20) * 1000;
                    player.activeItemTimers[itemId] = {
                        itemId,
                        startedAt: now - Math.max(0, durMs - remMs),
                        expiresAt: now + remMs,
                        durationMs: Math.max(durMs, remMs),
                        kind: "buff",
                    };
                }
            });
        }
        player.regenTimer = 0;
        if (player.evolved && player.weaponClass && window.App && typeof App.recordGlossaryDiscovery === "function") {
            App.recordGlossaryDiscovery("players", player.weaponClass);
        }
        player.skillReadyAt = saved.skillRemainingMs > 0 ? performance.now() + saved.skillRemainingMs : 0;
        player.reflectUntil = 0;
        player.skillSpeedBoostUntil = 0;
        player.parryChance = saved.parryChance || 0;
        player.statusImmune = Boolean(saved.statusImmune);
        if (savedEvo) {
            player.attackCooldown = savedEvo.attackCooldown || 320;
            player.attackRange = savedEvo.attackRange || 1;
            player.attackArea = savedEvo.attackArea || "single_front";
            player.aggroOnHit = Boolean(savedEvo.aggroOnHit);
        }
        player.energyEfficiency = this.getExpectedEnergyEfficiency(player.charLevel, player.evolved);
        player.upgradeHistory = Array.isArray(saved.upgradeHistory) ? structuredClone(saved.upgradeHistory) : [];
        player.totalCoinsEarned = saved.totalCoinsEarned ?? saved.sessionCoins ?? player.totalCoinsEarned ?? 0;
        player.enemiesDefeatedCount = saved.enemiesDefeatedCount ?? player.enemiesDefeatedCount ?? 0;
        player.applesEatenCount = saved.applesEatenCount ?? player.applesEatenCount ?? 0;
        this.syncEvolutionReady(player);
    },

    refreshBonuses() {
        const backpackTier = this.getBackpackTier();
        Object.values(this.Players).forEach(player => {
            this.recalculateAllUpgradesAndStats(player);
            if (player.marker) {
                Dom.clear(player.marker);
                player.marker.appendChild(
                    Sprites.catKnight(
                        player.color,
                        player.lastRenderedState || "idle",
                        38,
                        player.facing,
                        backpackTier,
                        player.lastRenderedFrame || 0,
                        player.weaponClass,
                    ),
                );
                if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
                if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
                player.lastRenderedBackpack = backpackTier;
            }
        });
        this.updateStats();
    },

    init(options = {}) {
        this.initPerformanceListeners();
        this.stopTimer();
        const requestedPlayerCount =
            options.playerCount !== undefined
                ? options.playerCount
                : window.App && App.progress && App.progress.playerCount !== undefined
                  ? App.progress.playerCount
                  : this.playerCount;
        this.playerCount = requestedPlayerCount === 2 ? 2 : 1;
        this.gameMode = options.mode || (window.App && App.progress && App.progress.gameMode) || "time_trial";
        this.coopMode = Boolean(options.coop && this.playerCount === 2);
        this.timerLimitMinutes = options.timerMinutes || (window.App && App.progress && App.progress.timerMinutes) || 5;
        this.targetStages = options.targetStages || (window.App && App.progress && App.progress.targetStages) || 5;
        this.difficultyStars = Math.max(
            1,
            Math.min(5, Number(options.difficultyStars || (window.App && App.progress && App.progress.difficultyStars) || 1)),
        );
        this.timerSeconds = 0;
        this.sessionToken = (this.sessionToken || 0) + 1;
        this.isPlaying = true;
        this.enemies = [];
        this.sharedEnemies = [];
        this.sharedProjectiles = [];
        this.skillTelegraphs = [];
        this.combatPopups = [];
        this.sharedItems = null;
        this.preloadItemSprites();

        // Endless Save Mode tracking
        this.p2Type = options.p2Type || (window.App && App.progress && App.progress.p2Type) || this.p2Type || "human";
        this.endlessCategory = options.endlessCategory || options.endlessSubMode || (this.playerCount === 2 ? (this.coopMode ? "coop" : "versus") : "solo");
        this.endlessSlotIndex = options.endlessSlotIndex !== undefined ? options.endlessSlotIndex : 0;
        this.endlessSavedData = options.endlessSavedData || null;
        if (this.endlessSavedData && this.endlessSavedData.coopSessionCoins !== undefined) {
            this.coopSessionCoins = this.endlessSavedData.coopSessionCoins;
        }

        try {
            const savedMode = localStorage.getItem("ksatria-kucing-control-mode");
            if (savedMode === "touch" || savedMode === "gamepad") {
                this.controlMode = savedMode;
            }
        } catch (_) {}
        this.createPlayers();
        this.render();
        this.syncControlModeUI();
        this.timerInterval = window.setInterval(() => {
            this.timerSeconds += 1;
            this.updateStats();

            // Time trial check
            if (this.gameMode === "time_trial" && this.timerSeconds >= this.timerLimitMinutes * 60) {
                this.finishTimeTrial();
            }
        }, 1000);
    },

    serializeSessionData() {
        const p1 = this.Players.P1;
        const stageNum = p1 ? (p1.level || 1) : 1;
        const tierSpan = (typeof GameData !== "undefined" && GameData.ENEMY_TIER_STAGE_SPAN) || 3;
        const tierInfo =
            typeof GameData !== "undefined" && typeof GameData.getEnemyTierInfo === "function"
                ? GameData.getEnemyTierInfo(stageNum)
                : {
                      cycleTier: (Math.floor(Math.max(0, stageNum - 1) / tierSpan) % 5) + 1,
                      evoStage: Math.min(2, Math.floor(Math.floor(Math.max(0, stageNum - 1) / tierSpan) / 5)),
                  };
        const cycleTier = tierInfo.cycleTier;
        const evoStage = tierInfo.evoStage;

        const now = performance.now();
        const sessionData = {
            schemaVersion: (typeof GameData !== "undefined" && GameData.SAVE_SCHEMA_VERSION) || 4,
            appVersion: (typeof GameData !== "undefined" && GameData.APP_VERSION) || "2.12.0",
            stageNumber: stageNum,
            enemyCycleTier: cycleTier,
            enemyEvoStage: evoStage,
            coins: (window.App && App.progress && App.progress.coins) || 0,
            coopSessionCoins: this.coopSessionCoins || 0,
            sharedBag: this.coopMode ? structuredClone(this.sharedBag || {}) : null,
            sharedBagCapacityBonus: this.coopMode ? Number(this.sharedBagCapacityBonus || 0) : 0,
            difficultyStars: this.difficultyStars,
            gameMode: this.gameMode,
            coopMode: this.coopMode,
            p2Type: this.p2Type,
            savedAt: Date.now(),
            savedAtLabel: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        const serializeOnePlayer = (p, includeCpu = false) => {
            const buffs = p.activeBuffs || {};
            const state = {
                charLevel: p.charLevel || 1,
                exp: p.exp || 0,
                evolved: Boolean(p.evolved),
                weaponClass: p.weaponClass || null,
                _evolutionPromptedAt15: Boolean(p._evolutionPromptedAt15),
                hp: p.hp,
                maxHp: p.maxHp,
                atk: p.atk,
                def: p.def,
                baseHp: p.baseHp,
                baseEnergy: p.baseEnergy,
                baseAtk: p.baseAtk,
                baseDef: p.baseDef,
                fruit: p.fruit || 0,
                maxFruit: p.maxFruit || 3,
                bonusStats: structuredClone(p.bonusStats || {}),
                evoBonuses: structuredClone(p.evoBonuses || { hp: 0, atk: 0, def: 0 }),
                itemUpgrades: structuredClone(
                    p.itemUpgrades || { speed: 0, bagCapacity: 0, hp: 0, energy: 0, atk: 0, def: 0, atkSpeed: 0, skillHaste: 0 },
                ),
                bagCapacityBonus: p.bagCapacityBonus || 0,
                energy: p.energy,
                maxEnergy: p.maxEnergy,
                sessionCoins: p.sessionCoins || 0,
                totalCoinsEarned: p.totalCoinsEarned || 0,
                enemiesDefeatedCount: p.enemiesDefeatedCount || 0,
                applesEatenCount: p.applesEatenCount || 0,
                shopUpgrades: structuredClone(p.shopUpgrades || {}),
                upgradeHistory: structuredClone(p.upgradeHistory || []),
                parryChance: p.parryChance || 0,
                statusImmune: Boolean(p.statusImmune),
                activeBuffRemainingMs: {
                    atk: Math.max(0, Math.round((buffs.atkUntil || 0) - now)),
                    def: Math.max(0, Math.round((buffs.defUntil || 0) - now)),
                    speed: Math.max(0, Math.round((buffs.speedUntil || 0) - now)),
                    regen: Math.max(0, Math.round((buffs.regenUntil || 0) - now)),
                    atkSpeed: Math.max(0, Math.round((buffs.atkSpeedUntil || 0) - now)),
                    skillCooldown: Math.max(0, Math.round((buffs.skillCooldownUntil || 0) - now)),
                    neutralizeCounter: Math.max(0, Math.round((buffs.neutralizeCounterUntil || 0) - now)),
                },
                skillRemainingMs: Math.max(0, Math.round((p.skillReadyAt || 0) - now)),
                bag: structuredClone(p.bag || {}),
            };
            if (includeCpu) state.isCpu = Boolean(p.isCpu);
            return state;
        };

        if (p1) {
            sessionData.player1State = serializeOnePlayer(p1, false);
        }

        if (this.Players.P2) {
            sessionData.player2State = serializeOnePlayer(this.Players.P2, true);
        }

        return sessionData;
    },

    saveCurrentEndlessSession() {
        if (this.gameMode !== "endless") return;
        const sessionData = this.serializeSessionData();
        const category = this.endlessCategory || (this.playerCount === 2 ? (this.coopMode ? "coop" : "versus") : "solo");
        GameData.saveSessionSlot(category, this.endlessSlotIndex, sessionData);
    },

    enemyImageCache: new Map(),

    getEnemySpriteImage(enemyType, state = "idle", facing = "down", evoStage = 0) {
        const validDir = ["down", "up", "right", "left"].includes(facing) ? facing : "down";
        const validState = ["idle", "walk", "attack"].includes(state) ? state : "idle";
        let folder = enemyType;
        if (evoStage === 1) {
            folder = `${enemyType}-evo1`;
        } else if (evoStage >= 2) {
            folder = `${enemyType}-evo2`;
        }
        const key = `${folder}_${validState}_${validDir}`;
        if (this.enemyImageCache.has(key)) {
            return this.enemyImageCache.get(key);
        }
        const img = new Image();
        img.src = `assets/enemies/${folder}/${validState}-${validDir}.svg`;
        this.enemyImageCache.set(key, img);
        return img;
    },

    findSafeAdjacentSpawn(maze, startX, startY) {
        if (!maze) return { x: startX, y: startY };
        const size = maze.gridSize;
        // Priority 1: Check 4 direct cardinal neighbors [right, left, down, up]
        const directions = [
            { x: startX + 1, y: startY },
            { x: startX - 1, y: startY },
            { x: startX, y: startY + 1 },
            { x: startX, y: startY - 1 },
        ];
        for (const dir of directions) {
            if (dir.x > 0 && dir.x < size - 1 && dir.y > 0 && dir.y < size - 1) {
                const idx = dir.y * size + dir.x;
                const isNonRiver =
                    !maze.tiles ||
                    (maze.tiles[idx].type !== "river" &&
                        maze.tiles[idx].category !== "f" &&
                        maze.tiles[idx].category !== "g");
                const isWalkable = Boolean(maze.walkable[idx]);
                const canOccupy = this.canOccupy(maze, (dir.x + 0.5) * 42, (dir.y + 0.5) * 42);
                if (isWalkable && isNonRiver && canOccupy) {
                    return dir;
                }
            }
        }
        // Priority 2: BFS within radius 3 for any valid walkable tile
        const visited = new Set();
        const queue = [{ x: startX, y: startY, dist: 0 }];
        visited.add(`${startX},${startY}`);
        while (queue.length > 0) {
            const curr = queue.shift();
            if (curr.dist > 0) {
                const idx = curr.y * size + curr.x;
                const isNonRiver =
                    !maze.tiles ||
                    (maze.tiles[idx].type !== "river" &&
                        maze.tiles[idx].category !== "f" &&
                        maze.tiles[idx].category !== "g");
                const isWalkable = Boolean(maze.walkable[idx]);
                const canOccupy = this.canOccupy(maze, (curr.x + 0.5) * 42, (curr.y + 0.5) * 42);
                if (isWalkable && isNonRiver && canOccupy) {
                    return { x: curr.x, y: curr.y };
                }
            }
            if (curr.dist < 3) {
                const neighbors = [
                    { x: curr.x + 1, y: curr.y },
                    { x: curr.x - 1, y: curr.y },
                    { x: curr.x, y: curr.y + 1 },
                    { x: curr.x, y: curr.y - 1 },
                ];
                for (const n of neighbors) {
                    const key = `${n.x},${n.y}`;
                    if (n.x > 0 && n.x < size - 1 && n.y > 0 && n.y < size - 1 && !visited.has(key)) {
                        visited.add(key);
                        queue.push({ x: n.x, y: n.y, dist: curr.dist + 1 });
                    }
                }
            }
        }
        return { x: startX, y: startY };
    },

    createPlayers() {
        this.releaseMazeCache(this.sharedMaze);
        Object.values(this.Players || {}).forEach(prev => {
            if (prev && prev.maze) this.releaseMazeCache(prev.maze);
        });
        const bonuses = this.getUpgradeBonuses();
        const colors = { P1: "red", P2: "blue" };
        this.Players = {};
        this.sharedBag = this.createEmptyBag();
        this.sharedBagCapacityBonus = 0;

        const mazeOpts = {
            coopMode: this.coopMode,
            gameMode: this.gameMode,
            difficultyStars: this.difficultyStars,
        };

        const startLevel = (this.gameMode === "endless" && this.endlessSavedData && this.endlessSavedData.stageNumber) ? this.endlessSavedData.stageNumber : 1;

        if (this.coopMode) {
            this.sharedMaze = GameData.generateThemedMaze(startLevel, Math.floor(Math.random() * 0xffffffff), 30, mazeOpts);
            this.sharedItems = this.createWorldItemsFromMaze(this.sharedMaze);
            ["P1", "P2"].forEach((id, idx) => {
                const p = new PlayerState(id, colors[id], startLevel, this.sharedMaze, bonuses);
                p.items = this.sharedItems;
                if (idx === 1) {
                    const safeSpawn = this.findSafeAdjacentSpawn(
                        this.sharedMaze,
                        this.sharedMaze.start.x,
                        this.sharedMaze.start.y,
                    );
                    p.x = (safeSpawn.x + 0.5) * 42;
                    p.y = (safeSpawn.y + 0.5) * 42;
                    p.camera = { x: p.x, y: p.y };
                    p.isCpu = (this.p2Type === "cpu");
                }
                this.Players[id] = p;
            });
            this.spawnEnemiesForStage(startLevel, this.sharedMaze, this.Players.P1);
        } else {
            ["P1", "P2"].slice(0, this.playerCount).forEach(id => {
                const maze = GameData.generateThemedMaze(startLevel, Math.floor(Math.random() * 0xffffffff), 30, mazeOpts);
                const p = new PlayerState(id, colors[id], startLevel, maze, bonuses);
                if (id === "P2") {
                    p.isCpu = (this.p2Type === "cpu");
                }
                this.spawnEnemiesForStage(startLevel, maze, p);
                this.Players[id] = p;
            });
        }

        // Restore saved player state in Endless Mode
        if (this.gameMode === "endless" && this.endlessSavedData) {
            const saved = this.endlessSavedData;
            if (this.coopMode && saved.sharedBag) {
                this.sharedBag = { ...this.createEmptyBag(), ...structuredClone(saved.sharedBag) };
            }
            if (this.coopMode && saved.sharedBagCapacityBonus !== undefined) {
                this.sharedBagCapacityBonus = Math.max(0, Number(saved.sharedBagCapacityBonus) || 0);
            }
            if (saved.player1State && this.Players.P1) {
                const p1 = this.Players.P1;
                this.restorePlayerSessionStats(p1, saved.player1State);
                if (saved.player1State.sessionCoins !== undefined) p1.sessionCoins = saved.player1State.sessionCoins;
                if (saved.player1State.bag) p1.bag = { ...this.createEmptyBag(), ...structuredClone(saved.player1State.bag) };
            }
            if (saved.player2State && this.Players.P2) {
                const p2 = this.Players.P2;
                this.restorePlayerSessionStats(p2, saved.player2State);
                if (saved.player2State.sessionCoins !== undefined) p2.sessionCoins = saved.player2State.sessionCoins;
                if (saved.player2State.bag) p2.bag = { ...this.createEmptyBag(), ...structuredClone(saved.player2State.bag) };
                if (saved.player2State.isCpu !== undefined) {
                    p2.isCpu = Boolean(saved.player2State.isCpu);
                }
            }
            if (saved.coopSessionCoins !== undefined) {
                this.coopSessionCoins = saved.coopSessionCoins;
                if (
                    this.coopMode &&
                    this.Players.P1 &&
                    (!saved.player1State || saved.player1State.sessionCoins === undefined)
                ) {
                    this.Players.P1.sessionCoins = saved.coopSessionCoins;
                }
            }
            if (saved.coins !== undefined && window.App && App.progress) {
                App.progress.coins = saved.coins;
            }
            if (this.Players.P1) this.syncEvolutionReady(this.Players.P1);
            if (this.Players.P2) this.syncEvolutionReady(this.Players.P2);
        }
    },

    syncViewportLayout() {
        const isTwoPlayer = this.playerCount === 2;
        const layoutSetting = this.getEffectiveTwoPlayerLayout();
        const isStackedMirror = isTwoPlayer && layoutSetting === "stacked-mirror";
        const activityScreen = document.getElementById("screen-activity");
        if (activityScreen) {
            activityScreen.classList.toggle("layout-2p-stacked-mirror", isStackedMirror);
            activityScreen.classList.toggle("layout-2p-side-by-side", isTwoPlayer && !isStackedMirror);
        }
        const appHeader = document.querySelector(".app-header");
        if (appHeader) {
            appHeader.classList.toggle("header-layout-stacked-mirror", isStackedMirror);
            appHeader.classList.toggle("header-layout-side-by-side", isTwoPlayer && !isStackedMirror);
        }
        if (window.App && typeof App.syncGlobalFullscreenPlacement === "function") {
            App.syncGlobalFullscreenPlacement(isStackedMirror);
        }
        const arena = document.querySelector(".arena-split-container, .arena-solo-container");
        if (arena && isTwoPlayer) {
            arena.className = `arena-split-container ${isStackedMirror ? "split-stacked-mirror" : "split-side-by-side"}`;
        }
        Object.values(this.Players).forEach(player => {
            if (typeof player.reclampDock === "function") {
                player.reclampDock();
            }
        });
        this.invalidateViewportRects();
    },

    startRenderLoop() {
        if (this._rafId) {
            cancelAnimationFrame(this._rafId);
            this._rafId = null;
        }
        const tick = ts => {
            this._rafId = null;
            if (!this.isPlaying) return;
            const players = Object.values(this.Players);
            let hasConnected = false;
            for (let i = 0; i < players.length; i += 1) {
                const p = players[i];
                if (p && p.canvas && p.canvas.isConnected) {
                    hasConnected = true;
                    this.renderWorld(p, ts);
                }
            }
            this.maybeUpdateStats(ts);
            if (this.isPlaying && hasConnected) {
                this._rafId = requestAnimationFrame(tick);
            }
        };
        this._rafId = requestAnimationFrame(tick);
    },

    render() {
        const section = document.getElementById("section-game");
        if (!section) return;
        if (this._rafId) {
            cancelAnimationFrame(this._rafId);
            this._rafId = null;
        }
        Object.values(this.Players).forEach(player => {
            if (player.frameId) cancelAnimationFrame(player.frameId);
            player.frameId = null;
        });
        Dom.clear(section);

        if (this.playerCount === 2 && !this.Players.P2) {
            this.createPlayers();
        } else if (this.playerCount === 1 && this.Players.P2) {
            this.createPlayers();
        }

        const isTwoPlayer = this.playerCount === 2;
        const layoutSetting = this.getEffectiveTwoPlayerLayout();
        const isStackedMirror = isTwoPlayer && layoutSetting === "stacked-mirror";

        const activityScreen = document.getElementById("screen-activity");
        if (activityScreen) {
            activityScreen.classList.toggle("layout-2p-stacked-mirror", isStackedMirror);
            activityScreen.classList.toggle("layout-2p-side-by-side", isTwoPlayer && !isStackedMirror);
        }
        const appHeader = document.querySelector(".app-header");
        if (appHeader) {
            appHeader.classList.toggle("header-layout-stacked-mirror", isStackedMirror);
            appHeader.classList.toggle("header-layout-side-by-side", isTwoPlayer && !isStackedMirror);
        }
        if (window.App && typeof App.syncGlobalFullscreenPlacement === "function") {
            App.syncGlobalFullscreenPlacement(isStackedMirror);
        }

        const content = Dom.el("div", { className: "game-content-area", id: "game-content-area" });
        const arena = Dom.el("div", {
            className: isTwoPlayer
                ? `arena-split-container ${isStackedMirror ? "split-stacked-mirror" : "split-side-by-side"}`
                : "arena-solo-container",
        });
        Object.values(this.Players).forEach(player => arena.appendChild(this.renderPlayer(player)));
        content.appendChild(arena);
        section.appendChild(content);
        if (typeof ResizeObserver === "function") {
            if (this._resizeObserver) this._resizeObserver.disconnect();
            this._resizeObserver = new ResizeObserver(() => this.invalidateViewportRects());
            this._resizeObserver.observe(section);
        }
        this.invalidateViewportRects();
        this.renderHeaderStats();
        this.startRenderLoop();
    },

    renderHeaderStats() {
        const header = document.getElementById("game-header-stats");
        this._timerEl = document.getElementById("game-timer");
        if (!header) return;
        Dom.clear(header);

        const isTwoPlayer = this.playerCount === 2;
        const backpackTier = this.getBackpackTier();
        Object.values(this.Players).forEach(player => {
            const setChildren = [];
            if (isTwoPlayer) {
                setChildren.push(
                    Dom.el("span", { className: "player-badge-pill" }, [
                        Sprites.catKnight(player.color, "idle", 16, "down", backpackTier),
                        Dom.el("strong", {}, player.id),
                    ]),
                );
            }
            const levelStat = Dom.el("strong", { dataset: { stat: "level" } }, `Stage ${player.level}`);
            const coinStat = Dom.el(
                "strong",
                { dataset: { stat: "coins" } },
                this.coopMode
                    ? `${player.coins}•${this.getCoopTeamCoins()}/${player.maze.coinsRequired}`
                    : `${player.coins}/${player.maze.coinsRequired}`,
            );
            setChildren.push(
                Dom.el("span", { className: "stat-chip player-level" }, [
                    Sprites.icon("flag", 14),
                    levelStat,
                ]),
                Dom.el("span", { className: "stat-chip player-coins" }, [
                    Sprites.icon("coin", 14),
                    coinStat,
                ]),
            );
            header.appendChild(
                Dom.el(
                    "div",
                    {
                        className: `player-stat-set player-stat-${player.color}`,
                        dataset: { owner: player.id },
                    },
                    setChildren,
                ),
            );
            player.hudRefs = {
                levelStat,
                coinStat,
                fruitStat: null,
                diffStat: null,
                fruitBadge: null,
                bagBadge: null,
            };
        });
        this.updateStats();
    },

    maybeUpdateStats(now = performance.now()) {
        if (!this._statsDirty && now - (this._lastStatsSyncAt || 0) < 80) return;
        this._lastStatsSyncAt = now;
        this._statsDirty = false;
        this.updateStats();
    },

    updateStats() {
        const timer = this._timerEl && this._timerEl.isConnected ? this._timerEl : (this._timerEl = document.getElementById("game-timer"));
        const formattedTimer = this.formatTime(this.timerSeconds);
        if (timer && timer.textContent !== formattedTimer) timer.textContent = formattedTimer;
        const coopTeamCoins = this.coopMode ? this.getCoopTeamCoins() : 0;
        const now = performance.now();
        Object.values(this.Players).forEach(player => {
            const refs = player.hudRefs;
            const stats =
                refs && refs.levelStat && refs.levelStat.isConnected
                    ? null
                    : document.querySelector(`.player-stat-set[data-owner="${player.id}"]`);
            const levelStat = refs && refs.levelStat && refs.levelStat.isConnected ? refs.levelStat : stats && stats.querySelector('[data-stat="level"]');
            const levelLabel = `Stage ${player.level}`;
            if (levelStat && levelStat.textContent !== levelLabel) levelStat.textContent = levelLabel;

            const coinStat = refs && refs.coinStat && refs.coinStat.isConnected ? refs.coinStat : stats && stats.querySelector('[data-stat="coins"]');
            if (coinStat) {
                const reqCoins = player.maze ? player.maze.coinsRequired : 5;
                const coinText = this.coopMode
                    ? `${player.coins}•${coopTeamCoins}/${reqCoins}`
                    : `${player.coins}/${reqCoins}`;
                const coinTitle = this.coopMode
                    ? `Koin ${player.id}: ${player.coins} | Total Tim Co-op: ${coopTeamCoins}/${reqCoins}`
                    : "";
                if (coinStat.textContent !== coinText) coinStat.textContent = coinText;
                if (coinStat.title !== coinTitle) coinStat.title = coinTitle;
            }
            if (stats) {
                const fruitStat = stats.querySelector('[data-stat="fruit"]');
                const fruitLabel = `${player.fruit}/${player.maxFruit}`;
                if (fruitStat && fruitStat.textContent !== fruitLabel) fruitStat.textContent = fruitLabel;
                const diffStat = stats.querySelector('[data-stat="difficulty"]');
                const diffLabel = `Bintang ${this.difficultyStars}`;
                if (diffStat && diffStat.textContent !== diffLabel) diffStat.textContent = diffLabel;
            }
            const energy = player.energyHud;
            if (energy) {
                const ratio = Math.max(0, Math.min(1, player.energy / player.maxEnergy));
                const nextScale = `scaleX(${ratio.toFixed(4)})`;
                if (energy.fill.style.transform !== nextScale) energy.fill.style.transform = nextScale;
                const roundedEnergy = String(Math.round(player.energy));
                if (energy.bar.getAttribute("aria-valuenow") !== roundedEnergy) {
                    energy.bar.setAttribute("aria-valuenow", roundedEnergy);
                }
                const energyText = `${Math.ceil(player.energy)} / ${player.maxEnergy}`;
                if (energy.value.textContent !== energyText) energy.value.textContent = energyText;
                const isLow = ratio <= 0.25 && ratio > 0.1;
                const isCrit = ratio <= 0.1;
                if (energy.isLow !== isLow) {
                    energy.isLow = isLow;
                    energy.bar.classList.toggle("energy-low", isLow);
                }
                if (energy.isCrit !== isCrit) {
                    energy.isCrit = isCrit;
                    energy.bar.classList.toggle("energy-critical", isCrit);
                }
                const warningText = player.depleted
                    ? "Energi habis"
                    : isCrit
                      ? "Energi kritis"
                      : isLow
                        ? "Energi lemah"
                        : "";
                if (energy.warning.textContent !== warningText) energy.warning.textContent = warningText;
            }
            if (player.isStatusOpen && player.viewport) {
                const attributes = player.viewport.querySelector(".status-attributes-grid");
                if (attributes) {
                    ["hp", "energy", "atk", "def"].forEach(stat => {
                        const value = attributes.querySelector(`[data-stat="${stat}"] strong`);
                        const formatted = this.formatPlayerStat(player, stat);
                        if (value && value.textContent !== formatted) value.textContent = formatted;
                    });
                    const speed = attributes.querySelector('[data-stat="spd"] strong');
                    const speedFormatted = this.formatPlayerStat(player, "speed");
                    if (speed && speed.textContent !== speedFormatted) speed.textContent = speedFormatted;
                }
            }
            this.updateActiveItemsDock(player, now);
            if (player.eatButton) {
                const eatDisabled = Boolean(player.depleted || player.isDowned);
                if (player.eatButton.disabled !== eatDisabled) {
                    player.eatButton.disabled = Boolean(player.depleted || player.isDowned);
                }
                const eatLabel = `Makan buah apel ${player.id}, tersimpan ${player.fruit || 0} dari ${player.maxFruit || 3} apel`;
                if (player.eatButton.getAttribute("aria-label") !== eatLabel) {
                    player.eatButton.setAttribute("aria-label", eatLabel);
                }
                const fruitBadge =
                    player.fruitBadgeEl || (player.fruitBadgeEl = player.eatButton.querySelector("[data-fruit-count]"));
                const fruitCountText = `${player.fruit || 0}/${player.maxFruit || 3}`;
                if (fruitBadge && fruitBadge.textContent !== fruitCountText) fruitBadge.textContent = fruitCountText;
            }
            if (player.bagButton) {
                const bagDisabled = Boolean(player.depleted || player.isDowned);
                if (player.bagButton.disabled !== bagDisabled) player.bagButton.disabled = bagDisabled;
                const bag = this.coopMode ? this.sharedBag : player.bag;
                let totalBagItems = 0;
                if (bag) {
                    for (const k in bag) {
                        if (k !== "buah-apel" && bag[k] > 0) totalBagItems += bag[k];
                    }
                }
                const bagLabel = `Buka Tas Petualang ${player.id}, tersimpan ${totalBagItems} dari ${this.getBagCapacity(player)} item bekal`;
                if (player.bagButton.getAttribute("aria-label") !== bagLabel) {
                    player.bagButton.setAttribute("aria-label", bagLabel);
                }
                const bagBadge =
                    player.bagBadgeEl || (player.bagBadgeEl = player.bagButton.querySelector("[data-bag-count]"));
                const bagCountText = String(totalBagItems);
                if (bagBadge && bagBadge.textContent !== bagCountText) bagBadge.textContent = bagCountText;
            }
            if (player.skillButton) {
                const canShowSkill = this.gameMode === "endless" && Boolean(player.evolved && player.weaponClass);
                const evoSpec = canShowSkill && typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS
                    ? GameData.PLAYER_EVOLUTIONS[player.weaponClass]
                    : null;
                const skill = evoSpec && evoSpec.skill ? evoSpec.skill : null;
                const remMs = Math.max(0, (player.skillReadyAt || 0) - now);
                const remSec = remMs > 0 ? Math.ceil(remMs / 1000) : 0;
                const lowEnergy = skill ? player.energy < skill.energyCost : true;
                const skillDisabled = Boolean(!canShowSkill || player.depleted || player.isDowned);
                const visualKey = `${canShowSkill}_${remSec}_${lowEnergy}_${Boolean(player.depleted || player.isDowned)}`;
                if (player.skillButton.dataset.visualKey !== visualKey) {
                    player.skillButton.dataset.visualKey = visualKey;
                    player.skillButton.style.display = canShowSkill ? "inline-flex" : "none";
                    player.skillButton.disabled = skillDisabled;
                    player.skillButton.classList.toggle("on-cooldown", remSec > 0);
                    player.skillButton.classList.toggle("skill-low-energy", remSec === 0 && lowEnergy);
                    const cdBadge = player.skillCdEl || (player.skillCdEl = player.skillButton.querySelector("[data-skill-cd]"));
                    const cdText = remSec > 0 ? `${remSec}d` : skill ? `${skill.energyCost}E` : "Siap";
                    if (cdBadge && cdBadge.textContent !== cdText) cdBadge.textContent = cdText;
                    const skillTitle = skill ? `${skill.name} (${skill.energyCost} Energi): ${skill.desc}` : "Skill Evolusi";
                    if (player.skillButton.title !== skillTitle) player.skillButton.title = skillTitle;
                    player.skillButton.setAttribute("aria-label", skill ? `${skill.name} ${player.id}, ${remSec > 0 ? `jeda ${remSec} detik` : "siap digunakan"}` : `Skill ${player.id}`);
                }
            }
            if (player.hpBarHolder) {
                const showHp = this.gameMode === "endless" || (player.hp && player.hp < player.maxHp);
                const hpVisualKey = showHp
                    ? `show_${Math.round(player.hp || 0)}_${Math.round(player.maxHp || 100)}`
                    : "hidden";
                if (player.hpBarHolder.dataset.visualKey !== hpVisualKey) {
                    player.hpBarHolder.dataset.visualKey = hpVisualKey;
                    Dom.clear(player.hpBarHolder);
                    if (showHp) {
                        player.hpBarHolder.appendChild(
                            Sprites.entityHpBar(player.hp, player.maxHp, 108, 10, ""),
                        );
                    }
                }
            }
            this.syncPlayerMetaBadge(player);
            this.syncEvolutionReady(player);
            if (player.bossHud) {
                const activeBoss = (this.getEnemies(player) || []).find(e => e && e.isBoss && e.hp > 0);
                if (!activeBoss) {
                    if (player.bossHud.dataset.visualKey !== "hidden") {
                        player.bossHud.dataset.visualKey = "hidden";
                        player.bossHud.style.display = "none";
                    }
                } else {
                    const bossHpNow = Math.max(0, Math.ceil(activeBoss.hp));
                    const bossHpMax = Math.max(1, Math.round(activeBoss.maxHp));
                    const bossKey = `${activeBoss.id}_${bossHpNow}_${bossHpMax}`;
                    if (player.bossHud.dataset.visualKey !== bossKey) {
                        player.bossHud.dataset.visualKey = bossKey;
                        const hpPct = Math.max(0, Math.min(100, (bossHpNow / bossHpMax) * 100));
                        Dom.clear(player.bossHud);
                        player.bossHud.append(
                            Dom.el("div", { className: "boss-hud-header" }, [
                                Dom.el("span", { className: "boss-hud-tag" }, "STAGE BOSS"),
                                Dom.el("strong", { className: "boss-hud-name" }, activeBoss.name || "Penjaga Rimba"),
                                Dom.el("span", { className: "boss-hud-hp-text" }, `${bossHpNow} / ${bossHpMax} HP`),
                            ]),
                            Dom.el(
                                "div",
                                {
                                    className: "boss-hud-bar",
                                    role: "progressbar",
                                    "aria-label": `HP ${activeBoss.name || "Stage Boss"}`,
                                    "aria-valuemin": "0",
                                    "aria-valuemax": String(bossHpMax),
                                    "aria-valuenow": String(bossHpNow),
                                },
                                [
                                    Dom.el("span", {
                                        className: "boss-hud-fill",
                                        style: `transform: scaleX(${(hpPct / 100).toFixed(4)});`,
                                    }),
                                ],
                            ),
                        );
                    }
                    if (player.bossHud.style.display !== "flex") {
                        player.bossHud.style.display = "flex";
                    }
                }
            }
            if (player.feedback) {
                const nextNotice = now < player.noticeUntil ? player.notice : "";
                if (player.feedback.textContent !== nextNotice) player.feedback.textContent = nextNotice;
            }
        });
    },

    isEvolutionReady(player) {
        return Boolean(
            player &&
            this.gameMode === "endless" &&
            !player.isCpu &&
            !player.evolved &&
            Number(player.charLevel || 1) >= 15 &&
            !player.depleted &&
            !player.isDowned,
        );
    },

    syncEvolutionReady(player, marker = player && player.marker) {
        if (!player || !marker) return false;
        const ready = this.isEvolutionReady(player);
        marker.classList.toggle("evolution-ready", ready);
        if (marker === player.marker) {
            const expectedLabel = ready
                ? `Ksatria ${player.id} siap berevolusi! Sentuh untuk memilih evolusi.`
                : `Ksatria ${player.id}. Sentuh untuk melihat Status Ksatria.`;
            if (marker.getAttribute("aria-label") !== expectedLabel) {
                marker.setAttribute("aria-label", expectedLabel);
            }
        }
        return ready;
    },

    getPlayerShortClassLabel(player) {
        const labels = {
            "dual-sword": "Dua Pedang",
            "shield-sword": "Pedang Perisai",
            "great-sword": "Pedang Besar",
            "spear-sword": "Pedang Tongkat",
            archer: "Pemanah",
        };
        return (player && player.weaponClass && labels[player.weaponClass]) || "Ksatria";
    },

    createPlayerMetaBadgeElement(player) {
        const label = `${this.getPlayerShortClassLabel(player)} Lv.${(player && player.charLevel) || 1}`;
        return Dom.el("div", { className: "player-meta-badge-holder" }, [
            Dom.el("span", { className: "player-meta-pill" }, label),
        ]);
    },

    syncPlayerMetaBadge(player) {
        if (!player || !player.metaBadgeHolder) return;
        const shortClass = this.getPlayerShortClassLabel(player);
        const charLevel = player.charLevel || 1;
        const badgeKey = `${shortClass}_${charLevel}`;
        if (player.metaBadgeHolder.dataset.visualKey !== badgeKey) {
            player.metaBadgeHolder.dataset.visualKey = badgeKey;
            Dom.clear(player.metaBadgeHolder);
            player.metaBadgeHolder.appendChild(
                Dom.el("span", { className: "player-meta-pill" }, `${shortClass} Lv.${charLevel}`),
            );
        }
    },

    formatTime(totalSeconds) {
        return `${Math.floor(totalSeconds / 60)
            .toString()
            .padStart(2, "0")}:${(totalSeconds % 60).toString().padStart(2, "0")}`;
    },

    renderPlayer(player) {
        const viewport = Dom.el("section", {
            className: `player-viewport viewport-${player.color}`,
            "aria-label": `Arena ${player.id}, level ${player.level}`,
        });
        const stage = Dom.el("div", { className: "maze-stage" });
        const canvas = Dom.el("canvas", {
            className: "maze-canvas",
            role: "img",
            "aria-label": `${player.maze.theme.name}, Level ${player.level}; kamera mengikuti ${player.id}`,
        });
        const backpackTier = this.getBackpackTier();
        player.lastRenderedFacing = player.facing;
        player.lastRenderedState = "idle";
        player.lastRenderedBackpack = backpackTier;
        const marker = Dom.el(
            "div",
            {
                className: "maze-player",
                role: "button",
                tabIndex: 0,
                "aria-label": `Ksatria ${player.id}. Sentuh untuk melihat Status Ksatria.`,
            },
            Sprites.catKnight(player.color, "idle", 38, player.facing, backpackTier),
        );
        marker.style.cursor = "pointer";
        const handleMarkerTap = () => {
            if (player.isShopOpen) return;
            if (this.isEvolutionReady(player)) {
                this.triggerPlayerEvolution(player);
                return;
            }
            this.toggleStatusOverlay(player);
        };
        this.bindFastTap(marker, handleMarkerTap, { dedupeMs: 280 });
        marker.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleMarkerTap();
            }
        });
        const energyHud = Dom.el("div", {
            className: "player-energy-hud",
            role: "group",
            "aria-label": `Energi ${player.id}`,
        });
        const energyValue = Dom.el("span", { className: "energy-value" }, `${player.maxEnergy} / ${player.maxEnergy}`);
        const energyBar = Dom.el("div", {
            className: "energy-bar",
            role: "progressbar",
            "aria-label": "Energi",
            "aria-valuemin": "0",
            "aria-valuemax": String(player.maxEnergy),
            "aria-valuenow": String(player.maxEnergy),
        });
        const energyFill = Dom.el("span", { className: "energy-bar-fill" });
        energyBar.appendChild(energyFill);
        const energyWarning = Dom.el("span", { className: "energy-warning", "aria-live": "polite" });
        energyHud.append(energyValue, energyBar, energyWarning);
        const feedback = Dom.el("div", {
            className: "player-feedback",
            role: "status",
            "aria-live": "polite",
        });
        const hpBarHolder = Dom.el("div", { className: "player-hp-bar-holder" });
        const metaBadgeHolder = Dom.el("div", { className: "player-meta-badge-holder" });
        const hintBubble = Dom.el("div", {
            className: "player-hint-bubble",
            role: "status",
            "aria-live": "polite",
            style: "display: none;",
        });
        const exitArrow = Dom.el("div", {
            className: "player-exit-arrow-indicator",
            style: "display: none;",
        });
        marker.appendChild(hpBarHolder);
        marker.appendChild(metaBadgeHolder);

        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas 2D tidak tersedia untuk arena Ksatria Kucing.");
        const bossHud = Dom.el("div", {
            className: "boss-hud-banner",
            role: "region",
            "aria-label": `Status Stage Boss ${player.id}`,
            style: "display: none;",
        });
        stage.append(canvas, marker, hintBubble, exitArrow, energyHud, bossHud, feedback);
        player.bossHud = bossHud;

        // Co-op 100% Vector Parity Partner Marker
        if (this.coopMode) {
            const partnerMarker = Dom.el("div", {
                className: "maze-player maze-player-partner",
                style: "display: none;",
            });
            stage.appendChild(partnerMarker);
            player.partnerMarker = partnerMarker;
        }

        player.stage = stage;
        player.marker = marker;
        player.hpBarHolder = hpBarHolder;
        player.metaBadgeHolder = metaBadgeHolder;
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(player, marker);
        player.hintBubble = hintBubble;
        player.exitArrow = exitArrow;
        player.canvas = canvas;
        player.context = context;
        player.energyHud = { bar: energyBar, fill: energyFill, value: energyValue, warning: energyWarning };
        player.feedback = feedback;
        const dock = this.renderControlDock(player, viewport);
        player.dock = dock;
        if (player.isCpu) {
            dock.style.display = "none";
        }
        const activeTimerDock = Dom.el("div", {
            className: "active-items-timer-dock",
            dataset: { owner: player.id },
            style: "display: none;",
            role: "region",
            "aria-label": `Timer Item Aktif ${player.id}`,
        });
        player.activeTimerDock = activeTimerDock;
        viewport.append(stage, dock, activeTimerDock);

        if (this.gameMode === "endless" && !player.isCpu) {
            const interactStack = Dom.el("div", {
                className: "viewport-interact-stack",
                dataset: { owner: player.id },
            });
            const merchantBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "merchant-interact-btn",
                    dataset: { owner: player.id },
                    style: "display: none;",
                    "aria-label": `Buka Toko Pedagang ${player.id}`,
                },
                [
                    Sprites.merchantNpcBadge(22),
                    Dom.el("span", {}, this.playerCount === 2 ? `Buka Toko (${player.id})` : "Buka Toko"),
                ],
            );
            this.bindFastTap(
                merchantBtn,
                () => {
                    if (player.isShopOpen) {
                        this.closeEndlessShop(player);
                    } else {
                        this.openEndlessShop(player.id);
                    }
                },
                { dedupeMs: 280 },
            );

            const savePortalBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "save-portal-interact-btn",
                    dataset: { owner: player.id },
                    style: "display: none;",
                    "aria-label": `Simpan Progres di Portal ${player.id}`,
                },
                [
                    Sprites.icon("compass", 18, "#082f49"),
                    Dom.el("span", {}, this.playerCount === 2 ? `Simpan Progres (${player.id})` : "Simpan Progres"),
                ],
            );
            this.bindFastTap(
                savePortalBtn,
                () => {
                    if (this.gameMode !== "endless" || player.depleted || player.isDowned) return;
                    AudioManager.playSuccess();
                    this.openInGameSaveSlotOverlay(player);
                },
                { dedupeMs: 300 },
            );

            interactStack.append(merchantBtn, savePortalBtn);
            viewport.appendChild(interactStack);
            player.interactStack = interactStack;
            player.merchantButton = merchantBtn;
            player.savePortalButton = savePortalBtn;
        }

        // CPU Badge on Viewport
        if (player.isCpu) {
            const cpuBadge = Dom.el("div", { className: "cpu-badge-pill" }, [
                Sprites.icon("bolt", 13, "#fef08a"),
                Dom.el("span", {}, "Ksatria CPU/AI"),
            ]);
            viewport.appendChild(cpuBadge);
        }

        player.viewport = viewport;
        if (!player.isCpu) {
            this.bindDirectViewportInput(player, viewport);
        }
        return viewport;
    },

    renderControlDock(player, viewport) {
        const dock = Dom.el("div", {
            className: "control-dock dock-pinned",
            dataset: { owner: player.id },
        });
        const handle = Dom.el(
            "button",
            {
                className: "dock-handle",
                type: "button",
                "aria-label": `Geser panel kontrol ${player.id}`,
                title: "Geser panel kontrol",
            },
            Sprites.icon("compass", 16),
        );
        this.attachDockDrag(player, dock, handle, viewport);
        const stick = Dom.el(
            "button",
            {
                className: "analog-stick",
                type: "button",
                "aria-label": `Joystick analog ${player.id}; tombol panah atau WASD juga dapat digunakan`,
            },
            Dom.el("span", { className: "analog-stick-knob" }),
        );
        this.bindJoystick(player, stick);

        // Tombol Serang (Sword Attack)
        const attackButton = Dom.el(
            "button",
            {
                className: "action-btn action-attack-btn",
                type: "button",
                dataset: { owner: player.id },
                "aria-label": `Serang dengan pedang ${player.id}`,
            },
            [Sprites.icon("sword", 19), Dom.el("span", {}, "Serang")],
        );
        this.bindFastTap(attackButton, () => this.attackSword(player.id), { dedupeMs: 140 });
        player.attackButton = attackButton;

        // Tombol Makan (Eat Fruit) - Separated from Bag
        const eatButton = Dom.el(
            "button",
            {
                className: "action-btn eat-fruit-button action-eat-btn",
                type: "button",
                dataset: { owner: player.id },
                "aria-label": `Makan buah apel ${player.id}`,
            },
            [
                Sprites.icon("apple", 19),
                Dom.el("span", {}, "Makan"),
                Dom.el("strong", { dataset: { fruitCount: "" } }, `${player.fruit || 0}/${player.maxFruit || 3}`),
            ],
        );
        this.bindFastTap(eatButton, () => this.eatFruit(player.id), { dedupeMs: 220 });
        player.eatButton = eatButton;

        // Tombol Tas / Bekal (Bag Inventory) - Endless Mode Only
        const bag = this.coopMode ? this.sharedBag : player.bag;
        const totalBagItems = Object.entries(bag || {})
            .filter(([k]) => k !== "buah-apel")
            .reduce((sum, [, count]) => sum + count, 0);

        const bagButton = Dom.el(
            "button",
            {
                className: "action-btn action-bag-btn",
                type: "button",
                dataset: { owner: player.id },
                "aria-label": `Buka Tas Petualang ${player.id}`,
            },
            [
                Sprites.itemIcon("tas-petualang", 19),
                Dom.el("span", {}, "Tas"),
                Dom.el("strong", { dataset: { bagCount: "" } }, String(totalBagItems)),
            ],
        );
        this.bindFastTap(bagButton, () => this.toggleBagPopover(player), { dedupeMs: 260 });
        player.bagButton = bagButton;

        // Tombol Skill Evolusi (Khusus Endless Mode setelah Evolusi)
        const skillButton = Dom.el(
            "button",
            {
                className: "action-btn action-skill-btn",
                type: "button",
                dataset: { owner: player.id },
                style: this.gameMode === "endless" && player.evolved ? "display: inline-flex;" : "display: none;",
                "aria-label": `Skill khusus ${player.id}`,
            },
            [
                Sprites.icon("bolt", 18, "#fde047"),
                Dom.el("span", {}, "Skill"),
                Dom.el("strong", { className: "skill-cd-pill", dataset: { skillCd: "" } }, "Siap"),
            ],
        );
        this.bindFastTap(skillButton, () => this.useEvolutionSkill(player.id), { dedupeMs: 200 });
        player.skillButton = skillButton;
        player.skillCdEl = skillButton.querySelector("[data-skill-cd]");

        // Stage-Configured & Mode-Specific Dock Controls:
        // Non-Endless: Dock has joystick + Tombol Serang + Tombol Makan
        // Endless: Dock has joystick + Tombol Serang + Tombol Skill (jika berevolusi) + Tombol Makan + Tombol Tas
        const playerEnemies = this.getEnemies(player);
        const hasEnemiesInStage =
            this.gameMode === "endless" || this.difficultyStars >= 2 || (playerEnemies && playerEnemies.length > 0);
        const dockLabel = Dom.el("span", { className: "dock-player-label" }, this.playerCount === 2 ? player.id : "Gerak");
        const moveCluster = Dom.el("div", { className: "dock-move-cluster" }, [handle, dockLabel, stick]);

        if (this.gameMode === "endless") {
            dock.append(
                moveCluster,
                Dom.el("div", { className: "dock-actions-group" }, [attackButton, eatButton, bagButton, skillButton]),
            );
        } else if (hasEnemiesInStage) {
            dock.append(
                moveCluster,
                Dom.el("div", { className: "dock-actions-group" }, [attackButton, eatButton]),
            );
        } else {
            dock.append(
                moveCluster,
                Dom.el("div", { className: "dock-actions-group" }, [attackButton, eatButton]),
            );
        }
        return dock;
    },

    setControlMode(mode) {
        this.controlMode = mode === "gamepad" ? "gamepad" : "touch";
        try {
            localStorage.setItem("ksatria-kucing-control-mode", this.controlMode);
        } catch (_) {}
        this.syncControlModeUI();
    },

    syncControlModeUI() {
        const isTouch = this.controlMode === "touch";
        Object.values(this.Players).forEach(player => {
            if (!player.dock) return;
            const stick = player.dock.querySelector(".analog-stick");
            const label = player.dock.querySelector(".dock-player-label");
            const bagBtn = player.dock.querySelector(".action-bag-btn");
            const skillBtn = player.dock.querySelector(".action-skill-btn");
            const showSkill = this.gameMode === "endless" && Boolean(player.evolved && player.weaponClass);

            if (isTouch) {
                player.dock.classList.add("dock-touch-mode");
                player.dock.classList.remove("dock-gamepad-mode");
                if (stick) stick.style.display = "none";
                if (label) label.style.display = "none";
                if (bagBtn) bagBtn.style.display = this.gameMode === "endless" ? "inline-flex" : "none";
                if (skillBtn) skillBtn.style.display = showSkill ? "inline-flex" : "none";
            } else {
                player.dock.classList.remove("dock-touch-mode");
                player.dock.classList.add("dock-gamepad-mode");
                if (stick) stick.style.display = "flex";
                if (label) label.style.display = "";
                if (bagBtn) bagBtn.style.display = this.gameMode === "endless" ? "inline-flex" : "none";
                if (skillBtn) skillBtn.style.display = showSkill ? "inline-flex" : "none";
            }
            if (typeof player.reclampDock === "function") {
                player.reclampDock();
            }
        });
    },

    bindDirectViewportInput(player, viewport) {
        const updateTouchVector = (clientX, clientY) => {
            if (!player.marker || player.depleted || player.isDowned || player.isBagOpen || player.isStatusOpen || player.isShopOpen) return;
            const rect = player.marker.getBoundingClientRect();
            const px = rect.left + rect.width / 2;
            const py = rect.top + rect.height / 2;
            let dx = clientX - px;
            let dy = clientY - py;
            if (this.isPlayerViewportMirrored(player)) {
                dx = -dx;
                dy = -dy;
            }
            const dist = Math.hypot(dx, dy);

            if (dist > 18) {
                const nx = dx / dist;
                const ny = dy / dist;
                player.input = { x: nx, y: ny };
                if (Math.abs(dx) > Math.abs(dy)) {
                    player.facing = dx > 0 ? "right" : "left";
                } else {
                    player.facing = dy > 0 ? "down" : "up";
                }
            } else {
                player.input = { x: 0, y: 0 };
            }
        };

        const handlePointerDown = event => {
            if (
                event.target.closest(".control-dock") ||
                event.target.closest(".viewport-interact-stack") ||
                event.target.closest(".merchant-interact-btn") ||
                event.target.closest(".save-portal-interact-btn") ||
                event.target.closest(".maze-player") ||
                event.target.closest(".satchel-modal") ||
                event.target.closest(".bag-overlay-backdrop") ||
                event.target.closest(".status-overlay-backdrop") ||
                event.target.closest(".bag-custom-modal") ||
                event.target.closest(".endless-shop-backdrop") ||
                event.target.closest(".endless-shop-modal") ||
                event.target.closest(".modal-overlay") ||
                event.target.closest(".player-retry-overlay")
            ) {
                return;
            }
            if (
                this.gameMode === "endless" &&
                player.maze &&
                player.canvas &&
                !player.depleted &&
                !player.isDowned &&
                this.isPlaying &&
                !player.isBagOpen &&
                !player.isStatusOpen &&
                !player.isShopOpen
            ) {
                const cRect = player.canvas.getBoundingClientRect();
                const mirrored = this.isPlayerViewportMirrored(player);
                const localX = mirrored ? cRect.right - event.clientX : event.clientX - cRect.left;
                const localY = mirrored ? cRect.bottom - event.clientY : event.clientY - cRect.top;
                const worldX = localX + (player.camera.x - cRect.width / 2);
                const worldY = localY + (player.camera.y - cRect.height / 2);
                if (player.maze.merchant) {
                    const mx = (player.maze.merchant.x + 0.5) * 42;
                    const my = (player.maze.merchant.y + 0.5) * 42;
                    if (Math.hypot(worldX - mx, worldY - my) <= 30 && Math.hypot(player.x - mx, player.y - my) <= 84) {
                        event.preventDefault();
                        this.openEndlessShop(player.id);
                        return;
                    }
                }
                if (player.maze.savePortal) {
                    const sx = (player.maze.savePortal.x + 0.5) * 42;
                    const sy = (player.maze.savePortal.y + 0.5) * 42;
                    if (Math.hypot(worldX - sx, worldY - sy) <= 32 && Math.hypot(player.x - sx, player.y - sy) <= 84) {
                        event.preventDefault();
                        AudioManager.playSuccess();
                        this.openInGameSaveSlotOverlay(player);
                        return;
                    }
                }
            }
            if (this.controlMode !== "touch") return;
            if (player.depleted || player.isDowned || !this.isPlaying || player.isBagOpen || player.isStatusOpen || player.isShopOpen) return;

            event.preventDefault();
            player.touchMovePointerId = event.pointerId;
            player.lastTouchPos = { x: event.clientX, y: event.clientY };
            try {
                viewport.setPointerCapture(event.pointerId);
            } catch (_) {}
            updateTouchVector(event.clientX, event.clientY);
        };

        const handlePointerMove = event => {
            if (this.controlMode !== "touch") return;
            if (player.touchMovePointerId === event.pointerId) {
                event.preventDefault();
                player.lastTouchPos = { x: event.clientX, y: event.clientY };
                updateTouchVector(event.clientX, event.clientY);
            }
        };

        const handlePointerEnd = event => {
            if (player.touchMovePointerId === event.pointerId) {
                player.touchMovePointerId = null;
                player.lastTouchPos = null;
                player.input = { x: 0, y: 0 };
                try {
                    if (viewport.hasPointerCapture(event.pointerId)) {
                        viewport.releasePointerCapture(event.pointerId);
                    }
                } catch (_) {}
            }
        };

        viewport.addEventListener("pointerdown", handlePointerDown);
        viewport.addEventListener("pointermove", handlePointerMove);
        viewport.addEventListener("pointerup", handlePointerEnd);
        viewport.addEventListener("pointercancel", handlePointerEnd);
    },

    attachDockDrag(player, dock, handle, viewport) {
        const getClampBounds = () => {
            const isStackedMirror = this.playerCount === 2 && this.getEffectiveTwoPlayerLayout() === "stacked-mirror";
            const isGamepadRail = dock.classList.contains("dock-gamepad-mode");
            const margin = viewport.clientWidth <= 600 ? 6 : 8;
            const minTop = isStackedMirror ? 40 : 8;
            const dockW = dock.offsetWidth || 180;
            const dockH = dock.offsetHeight || 56;
            const minLeft = margin;
            const maxLeft = isGamepadRail ? margin : Math.max(margin, viewport.clientWidth - dockW - margin);
            const maxTop = Math.max(minTop, viewport.clientHeight - dockH - margin);
            return { minLeft, minTop, maxLeft, maxTop };
        };

        const clampPosition = (left, top) => {
            const { minLeft, minTop, maxLeft, maxTop } = getClampBounds();
            return {
                left: Math.max(minLeft, Math.min(maxLeft, left)),
                top: Math.max(minTop, Math.min(maxTop, top)),
            };
        };

        const loadAndClampSavedPosition = () => {
            const storageKey = this.getDockStorageKey(player);
            try {
                const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
                if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
                    const clamped = clampPosition(saved.left, saved.top);
                    dock.classList.add("dock-moved");
                    dock.style.left = `${clamped.left}px`;
                    dock.style.top = `${clamped.top}px`;
                    return;
                }
            } catch (error) {
                console.warn("Ksatria Kucing: posisi dock tidak dapat dibaca.", error);
            }
            dock.classList.remove("dock-moved");
            dock.style.left = "";
            dock.style.top = "";
        };

        player.reclampDock = () => {
            if (!dock.isConnected) return;
            if (!dock.classList.contains("dock-moved")) {
                loadAndClampSavedPosition();
                return;
            }
            const curLeft = parseFloat(dock.style.left);
            const curTop = parseFloat(dock.style.top);
            if (!Number.isFinite(curLeft) || !Number.isFinite(curTop)) return;
            const clamped = clampPosition(curLeft, curTop);
            dock.style.left = `${clamped.left}px`;
            dock.style.top = `${clamped.top}px`;
        };

        requestAnimationFrame(loadAndClampSavedPosition);

        let pointer = null;
        handle.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
            try {
                handle.setPointerCapture(event.pointerId);
            } catch (_) {}
            const rect = dock.getBoundingClientRect();
            const bounds = viewport.getBoundingClientRect();
            const mirrored = this.isPlayerViewportMirrored(player);
            const cLeft = viewport.clientLeft || 0;
            const cTop = viewport.clientTop || 0;
            const rawLeft = mirrored ? bounds.right - cLeft - rect.right : rect.left - bounds.left - cLeft;
            const rawTop = mirrored ? bounds.bottom - cTop - rect.bottom : rect.top - bounds.top - cTop;
            dock.classList.add("is-dragging", "dock-moved");
            const initial = clampPosition(rawLeft, rawTop);
            dock.style.left = `${initial.left}px`;
            dock.style.top = `${initial.top}px`;
            pointer = {
                id: event.pointerId,
                mirrored,
                startClientX: event.clientX,
                startClientY: event.clientY,
                startLeft: initial.left,
                startTop: initial.top,
            };
        });
        handle.addEventListener("pointermove", event => {
            if (!pointer || pointer.id !== event.pointerId) return;
            event.preventDefault();
            const sign = pointer.mirrored ? -1 : 1;
            const dx = (event.clientX - pointer.startClientX) * sign;
            const dy = (event.clientY - pointer.startClientY) * sign;
            const position = clampPosition(pointer.startLeft + dx, pointer.startTop + dy);
            dock.style.left = `${position.left}px`;
            dock.style.top = `${position.top}px`;
        });
        const finishDrag = event => {
            if (!pointer || pointer.id !== event.pointerId) return;
            pointer = null;
            dock.classList.remove("is-dragging");
            const clamped = clampPosition(parseFloat(dock.style.left) || 8, parseFloat(dock.style.top) || 40);
            dock.style.left = `${clamped.left}px`;
            dock.style.top = `${clamped.top}px`;
            try {
                localStorage.setItem(
                    this.getDockStorageKey(player),
                    JSON.stringify({ left: clamped.left, top: clamped.top }),
                );
            } catch (error) {
                console.warn("Ksatria Kucing: posisi dock tidak dapat disimpan.", error);
            }
        };
        handle.addEventListener("pointerup", finishDrag);
        handle.addEventListener("pointercancel", finishDrag);
        handle.addEventListener("lostpointercapture", finishDrag);
    },

    resetDockPositions() {
        try {
            ["P1", "P2"].forEach(id => {
                localStorage.removeItem(`ksatria-kucing-dock-${id}`);
                ["solo", "side-by-side", "stacked-mirror"].forEach(mode => {
                    localStorage.removeItem(`ksatria-kucing-dock-${mode}-${id}`);
                });
            });
            Object.values(this.Players).forEach(player => {
                if (!player.dock) return;
                player.dock.classList.remove("dock-moved");
                player.dock.style.left = "";
                player.dock.style.top = "";
            });
            return true;
        } catch (error) {
            console.warn("Ksatria Kucing: posisi dock tidak dapat diatur ulang.", error);
            return false;
        }
    },

    bindJoystick(player, stick) {
        const knob = stick.querySelector(".analog-stick-knob");
        const updateInput = event => {
            if (player.isBagOpen || player.isStatusOpen || player.isShopOpen || document.getElementById("modal-overlay")?.classList.contains("active")) {
                player.input = { x: 0, y: 0 };
                knob.style.transform = "";
                return;
            }
            const rect = stick.getBoundingClientRect();
            const radius = Math.max(1, rect.width * 0.34);
            let x = (event.clientX - (rect.left + rect.width / 2)) / radius;
            let y = (event.clientY - (rect.top + rect.height / 2)) / radius;
            const length = Math.hypot(x, y);
            if (length > 1) {
                x /= length;
                y /= length;
            }
            if (this.isPlayerViewportMirrored(player)) {
                x = -x;
                y = -y;
            }
            player.input = { x, y };
            knob.style.transform = `translate(-50%, -50%) translate(${x * radius}px, ${y * radius}px)`;
        };
        stick.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
            player.activeStickPointerId = event.pointerId;
            try {
                stick.setPointerCapture(event.pointerId);
            } catch (err) {
                console.debug("Ksatria Kucing: pointer capture joystick dilewati.", err && err.message);
            }
            updateInput(event);
        });
        stick.addEventListener("pointermove", event => {
            if (player.activeStickPointerId === event.pointerId) {
                if (event.cancelable) event.preventDefault();
                updateInput(event);
            }
        });
        const release = event => {
            if (player.activeStickPointerId !== event.pointerId) return;
            try {
                if (stick.hasPointerCapture(event.pointerId)) stick.releasePointerCapture(event.pointerId);
            } catch (err) {
                console.debug("Ksatria Kucing: release pointer capture dilewati.", err && err.message);
            }
            player.activeStickPointerId = null;
            player.input = { x: 0, y: 0 };
            knob.style.transform = "";
        };
        stick.addEventListener("pointerup", release);
        stick.addEventListener("pointercancel", release);
        stick.addEventListener("lostpointercapture", release);
    },

    setPlayerKey(owner, direction, pressed) {
        const player = this.Players[owner];
        if (!player || player.depleted || !this.isPlaying || player.isBagOpen || player.isStatusOpen || player.isShopOpen) return;
        if (pressed) player.keys.add(direction);
        else player.keys.delete(direction);
    },

    clearInputs() {
        Object.values(this.Players).forEach(player => {
            player.keys.clear();
            player.input = { x: 0, y: 0 };
            this.closeBagOverlay(player);
            this.closeStatusOverlay(player);
            this.closeEndlessShop(player);
            const knob = player.dock?.querySelector(".analog-stick-knob");
            if (knob) knob.style.transform = "";
        });
    },

    renderWorld(player, timestamp = 0) {
        if (!this.isPlaying || !player.canvas.isConnected) return;
        const canvas = player.canvas;
        let width = player.cachedViewportWidth;
        let height = player.cachedViewportHeight;
        if (!width || !height) {
            const rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            player.cachedViewportWidth = width;
            player.cachedViewportHeight = height;
        }
        if (!width || !height) return;
        const delta = player.lastFrame ? Math.min((timestamp - player.lastFrame) / 1000, 0.05) : 0;
        player.lastFrame = timestamp;
        this.updatePlayerBuffVfx(player);
        this.updatePlayer(player, delta);
        this.updateHints(player, delta);
        if (player.id === "P1") this.updateEnemies(delta);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(width * dpr);
        const targetH = Math.round(height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
        }
        const context = player.context;
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        const cameraEase = this._reducedMotion ? 1 : 0.2;
        player.camera.x += (player.x - player.camera.x) * cameraEase;
        player.camera.y += (player.y - player.camera.y) * cameraEase;
        const offsetX = player.camera.x - width / 2;
        const offsetY = player.camera.y - height / 2;
        player.viewOffsetX = offsetX;
        player.viewOffsetY = offsetY;
        player.viewWidth = width;
        player.viewHeight = height;
        context.clearRect(0, 0, width, height);
        this.drawParallax(context, width, height, offsetX, offsetY);
        context.save();
        context.translate(-offsetX, -offsetY);
        this.drawWorldTiles(context, player, offsetX, offsetY, width, height);
        this.drawWorldItems(context, player);
        this.drawMerchantNpc(context, player);
        this.drawSavePortal(context, player);
        this.drawPortal(context, player);
        this.drawSkillTelegraphs(context, player);
        this.drawEnemies(context, player);
        this.drawProjectiles(context, player);
        this.drawCombatPopups(context, player);
        context.restore();
        if (this.coopMode) {
            this.updatePartnerMarker(player, offsetX, offsetY, { width, height });
        }
    },

    updatePlayerBuffVfx(player, marker = player.marker, now = performance.now()) {
        if (!marker) return;
        marker.classList.toggle("buff-glow-atk", Boolean(player.activeBuffs && player.activeBuffs.atkUntil > now));
        marker.classList.toggle("buff-glow-def", Boolean(player.activeBuffs && player.activeBuffs.defUntil > now));
        marker.classList.toggle("buff-glow-speed", Boolean(player.activeBuffs && player.activeBuffs.speedUntil > now));
        marker.classList.toggle("buff-glow-regen", Boolean(player.activeBuffs && player.activeBuffs.regenUntil > now));
        marker.classList.toggle("buff-glow-haste", Boolean(player.activeBuffs && (player.activeBuffs.atkSpeedUntil > now || player.activeBuffs.skillCooldownUntil > now)));
        marker.classList.toggle("buff-glow-neutral", Boolean(player.activeBuffs && player.activeBuffs.neutralizeCounterUntil > now));
        marker.classList.toggle("skill-reflect-active", Boolean(player.reflectUntil && player.reflectUntil > now));
    },

    getCombatMatchup(player, enemy, isEnemyAttack = false) {
        if (
            this.gameMode !== "endless" ||
            !player ||
            !player.evolved ||
            !player.weaponClass ||
            !enemy ||
            !enemy.type ||
            typeof GameData === "undefined" ||
            typeof GameData.getCounterTypeMatchup !== "function"
        ) {
            return { multiplier: 1, relation: "neutral", label: "Normal" };
        }
        const matchup = isEnemyAttack
            ? GameData.getCounterTypeMatchup(enemy.type, player.weaponClass, {
                  isBoss: Boolean(enemy.isBoss),
                  isEnemyAttack: true,
              })
            : GameData.getCounterTypeMatchup(player.weaponClass, enemy.type, {
                  isBoss: Boolean(enemy.isBoss),
                  isEnemyAttack: false,
              });
        const now = performance.now();
        if (player.activeBuffs && player.activeBuffs.neutralizeCounterUntil > now) {
            if (!isEnemyAttack && matchup.multiplier < 1) {
                return { multiplier: 1, relation: "neutral", label: "Netral (Jimat)" };
            }
            if (isEnemyAttack && matchup.multiplier > 1) {
                return { multiplier: 1, relation: "neutral", label: "Netral (Jimat)" };
            }
        }
        return matchup;
    },

    addCombatPopup(x, y, type, amount, playerId = null, effectiveness = "neutral") {
        if (!amount) return;
        const colors = { hp: "#22c55e", energy: "#38bdf8", playerDamage: "#ef4444", enemyDamage: "#facc15" };
        let color = colors[type];
        if (type === "enemyDamage") {
            if (effectiveness === "strong") color = "#fde047";
            else if (effectiveness === "weak") color = "#cbd5e1";
        } else if (type === "playerDamage") {
            if (effectiveness === "strong") color = "#f97316";
            else if (effectiveness === "weak") color = "#fda4af";
        }
        this.combatPopups.push({
            x,
            y: y - (type === "energy" ? 14 : 0),
            text: `${type === "hp" || type === "energy" ? "+" : "-"}${Math.round(amount)}`,
            color,
            effectiveness,
            playerId,
            createdAt: performance.now(),
        });
        if (this.combatPopups.length > 60) this.combatPopups.splice(0, this.combatPopups.length - 60);
    },

    drawCombatPopups(context, viewer) {
        const list = this.combatPopups;
        if (!list || !list.length) return;
        const now = performance.now();
        let writeIdx = 0;
        for (let i = 0; i < list.length; i += 1) {
            const p = list[i];
            if (now - p.createdAt < 900) {
                list[writeIdx++] = p;
            }
        }
        list.length = writeIdx;
        if (writeIdx === 0) return;

        const hasBounds = viewer && viewer.viewWidth > 0;
        const minX = hasBounds ? viewer.viewOffsetX - 64 : -Infinity;
        const maxX = hasBounds ? viewer.viewOffsetX + viewer.viewWidth + 64 : Infinity;
        const minY = hasBounds ? viewer.viewOffsetY - 64 : -Infinity;
        const maxY = hasBounds ? viewer.viewOffsetY + viewer.viewHeight + 64 : Infinity;

        context.save();
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.lineWidth = 3;
        context.strokeStyle = "rgba(15, 23, 42, 0.9)";
        for (let i = 0; i < writeIdx; i += 1) {
            const popup = list[i];
            if (popup.playerId && !this.coopMode && popup.playerId !== viewer.id) continue;
            if (popup.x < minX || popup.x > maxX || popup.y < minY || popup.y > maxY) continue;
            const progress = (now - popup.createdAt) / 900;
            context.font =
                popup.effectiveness === "strong"
                    ? "900 18px system-ui, sans-serif"
                    : popup.effectiveness === "weak"
                      ? "700 14px system-ui, sans-serif"
                      : "800 16px system-ui, sans-serif";
            context.globalAlpha = 1 - progress;
            context.fillStyle = popup.color;
            const py = popup.y - 28 - progress * 24;
            context.strokeText(popup.text, popup.x, py);
            context.fillText(popup.text, popup.x, py);
        }
        context.restore();
    },

    updatePlayer(player, delta) {
        if (!delta || player.depleted || player.transitioning || player.isDowned) return;
        if (player.isCpu) {
            this.updateCpuPlayer(player, delta);
        }
        if (
            this.controlMode === "touch" &&
            player.touchMovePointerId != null &&
            player.lastTouchPos &&
            player.marker &&
            !player.isBagOpen &&
            !player.isStatusOpen &&
            !player.isShopOpen
        ) {
            const rect = player.marker.getBoundingClientRect();
            const px = rect.left + rect.width / 2;
            const py = rect.top + rect.height / 2;
            let dx = player.lastTouchPos.x - px;
            let dy = player.lastTouchPos.y - py;
            if (this.isPlayerViewportMirrored(player)) {
                dx = -dx;
                dy = -dy;
            }
            const dist = Math.hypot(dx, dy);
            if (dist > 18) {
                player.input = { x: dx / dist, y: dy / dist };
            } else {
                player.input = { x: 0, y: 0 };
            }
        }
        const keyX = Number(player.keys.has("RIGHT")) - Number(player.keys.has("LEFT"));
        const keyY = Number(player.keys.has("DOWN")) - Number(player.keys.has("UP"));
        let inputX = player.input.x + keyX;
        let inputY = player.input.y + keyY;
        const nowTime = performance.now();
        if ((player.rootUntil && player.rootUntil > nowTime) || (player.paralyzeUntil && player.paralyzeUntil > nowTime)) {
            inputX = 0;
            inputY = 0;
        }

        // Healing-over-Time (Embun Regenerasi) ticks
        if (player.activeBuffs && player.activeBuffs.regenUntil > nowTime) {
            player.regenTimer = (player.regenTimer || 0) + delta;
            if (player.regenTimer >= 1.0) {
                player.regenTimer -= 1.0;
                const hpBefore = player.hp || 0;
                const healTick = 10;
                if (hpBefore < player.maxHp) {
                    player.hp = Math.min(player.maxHp, hpBefore + healTick);
                    this.addCombatPopup(player.x, player.y, "hp", player.hp - hpBefore, player.id);
                    this.markStatsDirty();
                }
            }
        } else {
            player.regenTimer = 0;
        }

        // Poison Damage-over-Time ticks
        if (player.poisonTicks && player.poisonTicks > 0) {
            player.poisonTimer = (player.poisonTimer || 0) + delta;
            if (player.poisonTimer >= 1.0) {
                player.poisonTimer -= 1.0;
                player.poisonTicks -= 1;
                const pDmg = player.poisonDps || 3;
                player.hp = Math.max(0, (player.hp || 100) - pDmg);
                this.addCombatPopup(player.x, player.y, "playerDamage", pDmg, player.id);
                AudioManager.playEnemyHit();
                if (player.hp === 0) {
                    this.handlePlayerDefeated(player);
                    return;
                }
            }
        }
        const inputLength = Math.hypot(inputX, inputY);
        if (inputLength > 1) {
            inputX /= inputLength;
            inputY /= inputLength;
        }
        if (inputLength > 0.08) {
            if (Math.abs(inputX) > Math.abs(inputY) * 0.8) {
                player.facing = inputX > 0 ? "right" : "left";
            } else {
                player.facing = inputY < 0 ? "up" : "down";
            }
        }
        let x = player.x;
        let y = player.y;
        if (inputLength > 0.08) {
            let speedMult = 1.0;
            const tileCol = Math.floor(player.x / 42);
            const tileRow = Math.floor(player.y / 42);
            const curTileIdx = tileRow * player.maze.gridSize + tileCol;
            const tileSpec = (player.maze.tiles && player.maze.tiles[curTileIdx]) || null;
            if (
                tileSpec &&
                (tileSpec.object === "akar" || tileSpec.object === "tanaman-merambat" || tileSpec.speedMult)
            ) {
                speedMult *= 0.78;
            }
            speedMult *= this.getActiveBuffMultiplier(player, "speed");
            speedMult *= 1 + ((player.bonusStats && player.bonusStats.speed) || 0);
            if (player.skillSpeedBoostUntil > nowTime) {
                speedMult *= 1.35;
            }
            const distance = 105 * delta * speedMult;
            const nextX = x + inputX * distance;
            const nextY = y + inputY * distance;
            if (this.canOccupy(player.maze, nextX, y)) x = nextX;
            if (this.canOccupy(player.maze, x, nextY)) y = nextY;
        }
        const moved = Math.hypot(x - player.x, y - player.y) > 0.01;
        player.x = x;
        player.y = y;
        if (!player.isAttacking && !player.isCpu && nowTime - (player.lastAutoAimAt || 0) >= 90) {
            player.lastAutoAimAt = nowTime;
            const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass);
            const autoRange = moved
                ? Math.max(68, Math.min(strikeSpec.engageRange, strikeSpec.maxForward + 18))
                : strikeSpec.engageRange;
            const aimTarget = this.findAutoAimTarget(player, autoRange, 0);
            if (aimTarget) {
                this.orientPlayerToward(player, aimTarget.x, aimTarget.y);
            }
        }
        let efficiency = (player.energyEfficiency || 1.0) * this.getDifficultyEnergyMultiplier();
        if (player.activeBuffs && player.activeBuffs.speedUntil > nowTime) {
            efficiency *= 0.65;
        }
        player.energy = Math.max(0, player.energy - (moved ? 2 : 0.2) * delta * efficiency);
        if (player.lastMovedState !== moved) {
            player.lastMovedState = moved;
            player.marker.classList.toggle("is-moving", moved);
        }

        if (player.isAttacking) {
            player.attackAnimTimer = (player.attackAnimTimer || 0) + delta;
            const attackFrame = Math.min(3, Math.floor((player.attackAnimTimer / 0.32) * 4));
            if (attackFrame !== player.lastRenderedAttackFrame) {
                player.lastRenderedAttackFrame = attackFrame;
                const backpack = this.getBackpackTier();
                Dom.clear(player.marker);
                player.marker.appendChild(
                    Sprites.catKnight(
                        player.color,
                        "attack",
                        38,
                        player.attackFacing || player.facing,
                        backpack,
                        attackFrame,
                        player.weaponClass,
                    ),
                );
                if (!player.attackBlocked) {
                    player.marker.appendChild(Sprites.weaponAttackVfx(player.weaponClass, player.attackFacing || player.facing, 38));
                }
                if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
                if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
            }
        } else {
            const state = moved ? "walk" : "idle";
            const backpack = this.getBackpackTier();
            player.animTimer = (player.animTimer || 0) + delta;
            const fps = moved ? 8 : 2.5;
            const frameIndex = Math.floor(player.animTimer * fps) % 4;

            if (
                player.facing !== player.lastRenderedFacing ||
                state !== player.lastRenderedState ||
                backpack !== player.lastRenderedBackpack ||
                frameIndex !== player.lastRenderedFrame ||
                player.weaponClass !== player.lastRenderedWeaponClass
            ) {
                player.lastRenderedFacing = player.facing;
                player.lastRenderedState = state;
                player.lastRenderedBackpack = backpack;
                player.lastRenderedFrame = frameIndex;
                player.lastRenderedWeaponClass = player.weaponClass;
                Dom.clear(player.marker);
                player.marker.appendChild(
                    Sprites.catKnight(player.color, state, 38, player.facing, backpack, frameIndex, player.weaponClass),
                );
                if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
                if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
            }
        }

        if (player.energy === 0) {
            this.depletePlayer(player);
            return;
        }
        this.collectItems(player);
        this.checkMerchant(player);
        this.checkSavePortal(player);
        this.checkPortal(player);
    },

    updateHints(player, delta) {
        if (!this.isPlaying || player.depleted || player.transitioning || player.isDowned) return;
        player.stageTime = (player.stageTime || 0) + delta;

        // Hint 1: Setiap 1 menit berada di sebuah stage (60s, 120s, 180s, ...)
        const currentMinute = Math.floor(player.stageTime / 60);
        if (currentMinute > (player.lastHintMinute || 0)) {
            player.lastHintMinute = currentMinute;
            this.triggerStageDirectionHint(player);
        }

        // Hint 2: Setelah 4 menit (>= 240s) muncul panah melayang penunjuk gerbang keluar
        if (player.stageTime >= 240) {
            if (!player.hintArrowActive) {
                player.hintArrowActive = true;
                this.showPlayerNotice(player, "Ikuti panah ke gerbang keluar!");
            }
        }

        // Render / Update Hint Bubble
        if (player.hintBubble) {
            const isBubbleActive = performance.now() < player.hintBubbleUntil && Boolean(player.hintBubbleText);
            player.hintBubble.style.display = isBubbleActive ? "flex" : "none";
            if (isBubbleActive && player.hintBubble.textContent !== player.hintBubbleText) {
                player.hintBubble.textContent = player.hintBubbleText;
            }
        }

        // Render / Update Hint Exit Arrow (cached with quantized degree key to stop 60fps DOM rebuilds)
        if (player.exitArrow) {
            const stageCoins = this.getStageCoinsCollected(player);
            const bossCleared = this.isBossDefeated(player);
            const portalOpen = Boolean(
                bossCleared &&
                    player.maze &&
                    player.maze.goal &&
                    (this.coopMode ? stageCoins >= player.maze.coinsRequired : player.coins >= player.maze.coinsRequired),
            );
            const showArrow = player.hintArrowActive || portalOpen;
            const nextDisplay = showArrow ? "block" : "none";
            if (player.exitArrow.style.display !== nextDisplay) {
                player.exitArrow.style.display = nextDisplay;
            }
            if (showArrow && player.maze && player.maze.goal) {
                const dx = (player.maze.goal.x + 0.5) * 42 - player.x;
                const dy = (player.maze.goal.y + 0.5) * 42 - player.y;
                const angle = Math.round(Math.atan2(dy, dx) * (180 / Math.PI) + 90);
                const arrowKey = `deg_${Math.round(angle / 4) * 4}`;
                if (player.exitArrow.dataset.visualKey !== arrowKey) {
                    player.exitArrow.dataset.visualKey = arrowKey;
                    Dom.clear(player.exitArrow);
                    player.exitArrow.appendChild(Sprites.hintExitArrow(32, angle));
                }
            }
        }
    },

    triggerStageDirectionHint(player) {
        AudioManager.playHintAlert();
        const maze = player.maze;
        let targetX = (maze.goal.x + 0.5) * 42;
        let targetY = (maze.goal.y + 0.5) * 42;
        let targetDesc = "Gerbang Keluar";

        const worldItems = this.getWorldItems(player);
        const needCoins = this.getStageCoinsCollected(player) < maze.coinsRequired;
        if (needCoins && worldItems.coins && worldItems.coins.length > 0) {
            let nearestDist = Infinity;
            worldItems.coins.forEach(c => {
                const cx = (c.x + 0.5) * 42 + (c.offsetX || 0);
                const cy = (c.y + 0.5) * 42 + (c.offsetY || 0);
                const dist = Math.hypot(cx - player.x, cy - player.y);
                if (dist < nearestDist) {
                    nearestDist = dist;
                    targetX = cx;
                    targetY = cy;
                    targetDesc = "Koin Emas";
                }
            });
        }

        const dx = targetX - player.x;
        const dy = targetY - player.y;

        let directionName = "Atas";
        if (Math.abs(dx) > Math.abs(dy)) {
            directionName = dx > 0 ? "Kanan" : "Kiri";
        } else {
            directionName = dy > 0 ? "Bawah" : "Atas";
        }

        const message = needCoins
            ? `Ayo jalan ke arah ${directionName}! Ada ${targetDesc} di sana!`
            : `Koin sudah cukup! Ayo jalan ke arah ${directionName} menuju ${targetDesc}!`;

        player.hintBubbleText = message;
        player.hintBubbleUntil = performance.now() + 6500;
    },

    attackSword(owner) {
        const player = this.Players[owner];
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.isAttacking || player.isBagOpen || player.isStatusOpen || player.isShopOpen)
            return;
        const now = performance.now();

        // Status effect checks on attack
        if (player.paralyzeUntil > now) {
            AudioManager.playBump();
            return;
        }

        if (player.dizzyUntil > now && Math.random() < 0.5) {
            AudioManager.playSwordSwing();
            return;
        }

        const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass);
        const isArcher = player.weaponClass === "archer";
        const autoAimTarget = this.findAutoAimTarget(
            player,
            strikeSpec.maxForward,
            Math.max(0, strikeSpec.minForward),
            isArcher,
        );
        if (autoAimTarget) {
            this.orientPlayerToward(player, autoAimTarget.x, autoAimTarget.y);
        }

        player.isAttacking = true;
        player.attackFacing = player.facing;
        const direction = {
            right: [1, 0],
            left: [-1, 0],
            down: [0, 1],
            up: [0, -1],
        }[player.attackFacing] || [0, 1];

        const dx = direction[0];
        const dy = direction[1];
        const px = player.x;
        const py = player.y;

        // Attack duration based on weapon class + permanent & buff attack speed
        let attackDuration = 320;
        if (player.weaponClass === "dual-sword") attackDuration = 190;
        else if (player.weaponClass === "great-sword") attackDuration = 440;
        else if (player.weaponClass === "spear-sword") attackDuration = 410;
        else if (isArcher) attackDuration = 320;

        const permAtkSpeed = (player.bonusStats && player.bonusStats.atkSpeed) || 0;
        const timedAtkSpeed = this.getActiveBuffMultiplier(player, "atkSpeed", now);
        const totalAtkSpeedMult = Math.max(1, (1 + permAtkSpeed) * timedAtkSpeed);
        attackDuration = Math.max(95, Math.round(attackDuration / totalAtkSpeedMult));

        if (player.slowAttackUntil > now) {
            attackDuration = Math.round(attackDuration * 1.45);
        }

        // Strike zone ranges
        const { minForward, maxForward, maxLateral } = strikeSpec;

        // Wall check
        const wallCheckDist = isArcher ? 20 : 14;
        const immediateWall = isArcher
            ? !this.isProjectileTilePassable(player.maze, px + dx * wallCheckDist, py + dy * wallCheckDist)
            : !this.canOccupy(player.maze, px + dx * wallCheckDist, py + dy * wallCheckDist);

        const hitEnemies = [];
        let closestHitDist = maxForward;

        if (!isArcher) {
            (this.getEnemies(player) || []).forEach(enemy => {
                if (enemy.hp <= 0) return;
                const ex = enemy.x;
                const ey = enemy.y;
                const relX = ex - px;
                const relY = ey - py;

                const forwardDist = relX * dx + relY * dy;
                const lateralDist = Math.abs(relX * -dy + relY * dx);

                if (
                    (forwardDist >= -6 && forwardDist <= 42 && !player.weaponClass && lateralDist <= 22) ||
                    (forwardDist >= minForward && forwardDist <= maxForward && lateralDist <= maxLateral)
                ) {
                    if (this.hasLineOfSight(player.maze, px, py, ex, ey)) {
                        hitEnemies.push({ enemy, forwardDist });
                        if (forwardDist > 0 && forwardDist < closestHitDist) {
                            closestHitDist = forwardDist;
                        }
                    }
                }
            });
        }

        const dynamicStrikeDist = isArcher
            ? 24
            : hitEnemies.length > 0
              ? Math.max(14, Math.min(maxForward, closestHitDist))
              : immediateWall
                ? 14
                : Math.min(38, maxForward);
        const attackBlocked = hitEnemies.length === 0 && immediateWall && !isArcher;
        player.attackBlocked = attackBlocked;
        player.attackAnimTimer = 0;
        player.lastRenderedAttackFrame = 0;
        player.attackUntil = now + attackDuration;
        AudioManager.playSwordSwing();

        const backpack = this.getBackpackTier();
        Dom.clear(player.marker);
        player.marker.appendChild(Sprites.catKnight(player.color, "attack", 38, player.attackFacing, backpack, 0, player.weaponClass));
        if (!attackBlocked) {
            player.marker.appendChild(Sprites.weaponAttackVfx(player.weaponClass, player.attackFacing, 38, dynamicStrikeDist));
        }
        if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
        if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);

        setTimeout(() => {
            player.isAttacking = false;
            player.attackBlocked = false;
            if (player.marker) {
                Dom.clear(player.marker);
                player.lastRenderedState = "idle";
                player.lastRenderedFrame = 0;
                player.marker.appendChild(Sprites.catKnight(player.color, "idle", 38, player.facing, backpack, 0, player.weaponClass));
                if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
                if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
            }
        }, attackDuration);

        if (attackBlocked) {
            return;
        }

        let atk = player.atk || 14;
        atk = Math.round(atk * this.getActiveBuffMultiplier(player, "atk", now));

        if (isArcher) {
            let aimX = dx;
            let aimY = dy;
            if (autoAimTarget) {
                const tx = autoAimTarget.x - px;
                const ty = autoAimTarget.y - py;
                const tLen = Math.hypot(tx, ty) || 1;
                aimX = tx / tLen;
                aimY = ty / tLen;
            }
            const spawnX = px + aimX * 16;
            const spawnY = py + aimY * 16;
            const clearSpawn = this.hasLineOfSight(player.maze, px, py, spawnX, spawnY, true);
            this.spawnProjectile({
                kind: "archer-arrow",
                assetId: "panah-ksatria",
                faction: "player",
                owner: player,
                maze: player.maze,
                x: clearSpawn ? spawnX : px,
                y: clearSpawn ? spawnY : py,
                checkOriginX: px,
                checkOriginY: py,
                dirX: aimX,
                dirY: aimY,
                speed: 560,
                maxRange: 420,
                hitRadius: 20,
                size: 28,
                atk,
                aggroOnHit: Boolean(player.aggroOnHit || isArcher),
            });
            return;
        }

        hitEnemies.forEach(({ enemy }) => {
            const enemyDef = Math.round((enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1));
            const matchup = this.getCombatMatchup(player, enemy, false);
            const damage = Math.max(1, Math.round(Math.max(1, atk - enemyDef) * (matchup.multiplier || 1)));
            enemy.hp = Math.max(0, enemy.hp - damage);
            this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", damage, player.id, matchup.relation);
            AudioManager.playEnemyHit();

            // Archer special effect: hit enemies continually follow the player
            if (player.aggroOnHit || player.weaponClass === "archer") {
                enemy.aggroTarget = player;
            }

            const kbDirX = enemy.x - player.x;
            const kbDirY = enemy.y - player.y;
            const kbLen = Math.hypot(kbDirX, kbDirY) || 1;
            const targetMaze = player.maze;
            const kbX = enemy.x + (kbDirX / kbLen) * 22;
            const kbY = enemy.y + (kbDirY / kbLen) * 22;
            if (this.canOccupy(targetMaze, kbX, enemy.y)) enemy.x = kbX;
            if (this.canOccupy(targetMaze, enemy.x, kbY)) enemy.y = kbY;

            if (enemy.hp === 0) {
                this.defeatEnemy(enemy, player);
            }
        });
    },

    useEvolutionSkill(owner) {
        if (this.gameMode !== "endless") return false;
        const player = this.Players[owner];
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.isBagOpen || player.isStatusOpen || player.isShopOpen) {
            return false;
        }
        if (!player.evolved || !player.weaponClass) return false;
        const evoSpec =
            typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS
                ? GameData.PLAYER_EVOLUTIONS[player.weaponClass]
                : null;
        const skill = evoSpec && evoSpec.skill;
        if (!skill) return false;

        const now = performance.now();
        if (player.paralyzeUntil > now || (player.rootUntil > now && player.weaponClass !== "shield-sword" && player.weaponClass !== "archer")) {
            AudioManager.playBump();
            return false;
        }
        if (now < (player.skillReadyAt || 0)) {
            const waitSec = Math.max(1, Math.ceil(((player.skillReadyAt || 0) - now) / 1000));
            this.showPlayerNotice(player, `Skill ${skill.name} siap dalam ${waitSec} detik!`);
            AudioManager.playBump();
            return false;
        }
        if (player.energy < skill.energyCost) {
            this.showPlayerNotice(player, `Energi kurang! Butuh ${skill.energyCost} Energi.`);
            AudioManager.playBump();
            return false;
        }

        const autoAimTarget = this.findAutoAimTarget(
            player,
            player.weaponClass === "archer" ? 420 : player.weaponClass === "spear-sword" ? 190 : 140,
            0,
            player.weaponClass === "archer" || player.weaponClass === "spear-sword",
        );
        if (autoAimTarget) {
            this.orientPlayerToward(player, autoAimTarget.x, autoAimTarget.y);
        }

        player.energy = Math.max(0, player.energy - skill.energyCost);
        const permSkillHaste = Math.min(0.45, (player.bonusStats && player.bonusStats.skillHaste) || 0);
        const buffCooldownMult = this.getActiveBuffMultiplier(player, "skillCooldown", now);
        const finalCooldownMs = Math.max(1500, Math.round(skill.cooldown * 1000 * buffCooldownMult * (1 - permSkillHaste)));
        player.skillReadyAt = now + finalCooldownMs;
        const atk = Math.round((player.atk || 14) * this.getActiveBuffMultiplier(player, "atk", now));
        const facing = player.facing || "down";
        const dirVec = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[facing] || [0, 1];
        const dx = dirVec[0];
        const dy = dirVec[1];
        const enemies = this.getEnemies(player) || [];

        const applySkillHit = (enemy, skillAtk, kbDist = 22, customDirX = null, customDirY = null) => {
            if (!enemy || enemy.hp <= 0) return;
            const enemyDef = Math.round((enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1));
            const matchup = this.getCombatMatchup(player, enemy, false);
            const damage = Math.max(1, Math.round(Math.max(1, skillAtk - enemyDef) * (matchup.multiplier || 1)));
            enemy.hp = Math.max(0, enemy.hp - damage);
            this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", damage, player.id, matchup.relation);
            AudioManager.playEnemyHit();
            if (player.aggroOnHit || player.weaponClass === "archer") {
                enemy.aggroTarget = player;
            }
            const kdx = customDirX !== null ? customDirX : enemy.x - player.x;
            const kdy = customDirY !== null ? customDirY : enemy.y - player.y;
            const kLen = Math.hypot(kdx, kdy) || 1;
            const kbX = enemy.x + (kdx / kLen) * kbDist;
            const kbY = enemy.y + (kdy / kLen) * kbDist;
            if (this.canOccupy(player.maze, kbX, enemy.y)) enemy.x = kbX;
            if (this.canOccupy(player.maze, enemy.x, kbY)) enemy.y = kbY;
            if (enemy.hp === 0) {
                this.defeatEnemy(enemy, player);
            }
        };

        // Visual feedback burst + attack animation
        player.isAttacking = true;
        player.attackBlocked = false;
        player.attackFacing = facing;
        player.attackAnimTimer = 0;
        player.lastRenderedAttackFrame = 0;
        player.attackUntil = now + 320;
        window.setTimeout(() => {
            player.isAttacking = false;
        }, 320);

        if (player.weaponClass === "dual-sword") {
            AudioManager.playSwordSwing();
            player.skillSpeedBoostUntil = now + 2000;
            const perHitAtk = Math.max(2, Math.round(atk * 0.72));
            const targets = enemies.filter(
                e =>
                    e &&
                    e.hp > 0 &&
                    Math.hypot(e.x - player.x, e.y - player.y) <= 98 &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, false),
            );
            targets.forEach(e => {
                for (let s = 0; s < 3; s += 1) {
                    if (e.hp > 0) applySkillHit(e, perHitAtk, 8);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-burst",
                faction: "player",
                maze: player.maze,
                x: player.x + dx * 28,
                y: player.y + dy * 28,
                radius: 56,
                color: "#38bdf8",
                createdAt: now,
                expiresAt: now + 340,
            });
        } else if (player.weaponClass === "shield-sword") {
            AudioManager.playBuffApply();
            player.reflectUntil = now + 4000;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                const d = Math.hypot(e.x - player.x, e.y - player.y);
                if (d <= 95 && this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, false)) {
                    applySkillHit(e, Math.round(atk * 0.65), 40);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-burst",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 95,
                color: "#fbbf24",
                createdAt: now,
                expiresAt: now + 420,
            });
        } else if (player.weaponClass === "great-sword") {
            AudioManager.playSwordSwing();
            const quakeAtk = Math.round(atk * 1.65);
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                const relX = e.x - player.x;
                const relY = e.y - player.y;
                const fwd = relX * dx + relY * dy;
                const lat = Math.abs(relX * -dy + relY * dx);
                if (fwd >= -10 && fwd <= 148 && lat <= 72 && this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, false)) {
                    e.rootUntil = now + 2000;
                    applySkillHit(e, quakeAtk, 28, dx, dy);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-wave",
                faction: "player",
                maze: player.maze,
                x: player.x + dx * 72,
                y: player.y + dy * 72,
                radius: 76,
                color: "#f97316",
                createdAt: now,
                expiresAt: now + 380,
            });
        } else if (player.weaponClass === "spear-sword") {
            AudioManager.playSwordSwing();
            let aimX = dx;
            let aimY = dy;
            if (autoAimTarget) {
                const tx = autoAimTarget.x - player.x;
                const ty = autoAimTarget.y - player.y;
                const tLen = Math.hypot(tx, ty) || 1;
                aimX = tx / tLen;
                aimY = ty / tLen;
            }
            const spawnX = player.x + aimX * 16;
            const spawnY = player.y + aimY * 16;
            const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true);
            this.spawnProjectile({
                kind: "spear-storm",
                assetId: "panah-ksatria",
                faction: "player",
                owner: player,
                maze: player.maze,
                x: clearSpawn ? spawnX : player.x,
                y: clearSpawn ? spawnY : player.y,
                checkOriginX: player.x,
                checkOriginY: player.y,
                dirX: aimX,
                dirY: aimY,
                speed: 580,
                maxRange: 189,
                hitRadius: 22,
                size: 32,
                atk: Math.round(atk * 1.4),
                pierce: true,
                aggroOnHit: true,
            });
        } else if (player.weaponClass === "archer") {
            AudioManager.playSwordSwing();
            let baseAngle = Math.atan2(dy, dx);
            if (autoAimTarget) {
                baseAngle = Math.atan2(autoAimTarget.y - player.y, autoAimTarget.x - player.x);
            }
            const spreadOffsets = [-0.28, 0, 0.28]; // ~ -16 deg, 0, +16 deg
            const arrowAtk = Math.max(2, Math.round(atk * 0.95));
            spreadOffsets.forEach(offset => {
                const ang = baseAngle + offset;
                const ax = Math.cos(ang);
                const ay = Math.sin(ang);
                const spawnX = player.x + ax * 16;
                const spawnY = player.y + ay * 16;
                const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true);
                this.spawnProjectile({
                    kind: "archer-arrow",
                    assetId: "panah-ksatria",
                    faction: "player",
                    owner: player,
                    maze: player.maze,
                    x: clearSpawn ? spawnX : player.x,
                    y: clearSpawn ? spawnY : player.y,
                    checkOriginX: player.x,
                    checkOriginY: player.y,
                    dirX: ax,
                    dirY: ay,
                    speed: 560,
                    maxRange: 420,
                    hitRadius: 20,
                    size: 28,
                    atk: arrowAtk,
                    aggroOnHit: true,
                });
            });
        }

        this.showPlayerNotice(player, `${skill.name}!`);
        this.markStatsDirty();
        this.updateStats();
        this.scheduleEndlessSave(600);
        return true;
    },

    getWeaponStrikeSpec(weaponClass) {
        let minForward = -6;
        let maxForward = 42;
        let maxLateral = 22;
        let engageRange = 92;
        if (weaponClass === "great-sword") {
            maxForward = 42;
            maxLateral = 64; // 3 grids laterally (side-to-side)
        } else if (weaponClass === "spear-sword") {
            maxForward = 126; // 3 grids straight forward
            engageRange = 132;
        } else if (weaponClass === "archer") {
            minForward = 126; // minimal 3 grids
            maxForward = 420; // maksimal 10 grids
            maxLateral = 26;
            engageRange = 420;
        }
        return { minForward, maxForward, maxLateral, engageRange };
    },

    orientPlayerToward(player, targetX, targetY) {
        if (!player) return "down";
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        if (Math.hypot(dx, dy) < 1) return player.facing || "down";
        player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        return player.facing;
    },

    findAutoAimTarget(player, maxRange = 92, minRange = 0, allowOverWater = false) {
        if (!player || !player.maze) return null;
        const enemyList = this.getEnemies(player);
        if (!enemyList || !enemyList.length) return null;
        const maxRangeSq = maxRange * maxRange;
        let bestInBand = null;
        let bestInBandDist = Infinity;
        let closestAny = null;
        let closestAnyDist = Infinity;
        for (let i = 0; i < enemyList.length; i += 1) {
            const enemy = enemyList[i];
            if (!enemy || enemy.hp <= 0) continue;
            const dx = enemy.x - player.x;
            const dy = enemy.y - player.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > maxRangeSq) continue;
            if (!this.hasLineOfSight(player.maze, player.x, player.y, enemy.x, enemy.y, allowOverWater)) continue;
            const dist = Math.sqrt(distSq);
            if (dist >= minRange && dist < bestInBandDist) {
                bestInBandDist = dist;
                bestInBand = enemy;
            }
            if (dist < closestAnyDist) {
                closestAnyDist = dist;
                closestAny = enemy;
            }
        }
        return bestInBand || closestAny;
    },

    defeatEnemy(enemy, killer) {
        if (killer) {
            killer.enemiesDefeatedCount = (killer.enemiesDefeatedCount || 0) + 1;
        }
        AudioManager.playVictoryFanfare();
        this.grantExp(killer, enemy.exp || 30);
        const dropCountOrFlag = enemy.coinDropCount !== undefined ? enemy.coinDropCount : enemy.hasCoinDrop;
        this.spawnEnemyDrop(enemy.x, enemy.y, killer, dropCountOrFlag, Boolean(enemy.isBoss));
        if (enemy.isBoss && killer && this.isBossDefeated(killer)) {
            this.showPlayerNotice(killer, "Stage Boss kalah! Kumpulkan koin untuk membuka pintu!");
        }
    },

    getMaxExpForLevel(charLevel) {
        const base = (typeof GameData !== "undefined" && GameData.PLAYER_EXP_BASE) || 90;
        const growth = (typeof GameData !== "undefined" && GameData.PLAYER_EXP_GROWTH) || 1.29;
        return Math.round(base * Math.pow(growth, Math.max(1, Number(charLevel) || 1) - 1));
    },

    getExpectedEnergyEfficiency(charLevel, evolved = false) {
        const levelUps = (evolved ? 14 : 0) + Math.max(0, (Number(charLevel) || 1) - 1);
        return Math.max(0.4, Number((1.0 - levelUps * 0.06).toFixed(4)));
    },

    grantExp(player, amount) {
        player.exp = (player.exp || 0) + amount;
        player.charLevel = player.charLevel || 1;
        let maxExp = this.getMaxExpForLevel(player.charLevel);
        let shouldPromptEvo = false;
        while (player.exp >= maxExp) {
            player.exp -= maxExp;
            player.charLevel += 1;
            player.baseHp += player.evolved ? 24 : 18;
            player.baseAtk += player.evolved ? 5 : 4;
            player.baseDef += player.evolved ? 4 : 3;
            const hpBeforeLevelUp = player.hp;
            this.recalculatePlayerStats(player);
            player.hp = player.maxHp;
            this.addCombatPopup(player.x, player.y, "hp", player.hp - hpBeforeLevelUp, player.id);
            player.energyEfficiency = this.getExpectedEnergyEfficiency(player.charLevel, player.evolved);
            maxExp = this.getMaxExpForLevel(player.charLevel);
            AudioManager.playLevelUp();
            this.showPlayerNotice(player, `Ksatria makin kuat! Level ${player.charLevel}!`);

            // Evolution Check at Level 15 in Endless Mode (auto-prompts once when reaching 15)
            if (this.gameMode === "endless" && player.charLevel >= 15 && !player.evolved && !player._evolutionPromptedAt15) {
                player._evolutionPromptedAt15 = true;
                shouldPromptEvo = true;
                break;
            }
        }
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(player);
        if (shouldPromptEvo) {
            this.triggerPlayerEvolution(player);
        }
        this.scheduleEndlessSave(1500);
    },

    applyFaintExpPenalty(player) {
        if (!player) return { penaltyExp: 0, deEvolved: false, levelDropped: false };
        player.charLevel = Math.max(1, Number(player.charLevel) || 1);
        player.exp = Number(player.exp) || 0;
        const startLevel = player.charLevel;
        const startExp = player.exp;
        const penaltyExp = Math.round(this.getMaxExpForLevel(player.charLevel) * 0.5);
        player.exp -= penaltyExp;

        let deEvolved = false;
        while (player.exp < 0) {
            if (player.charLevel > 1) {
                player.charLevel -= 1;
                player.baseHp = Math.max(100, (player.baseHp || 100) - (player.evolved ? 24 : 18));
                player.baseAtk = Math.max(14, (player.baseAtk || 14) - (player.evolved ? 5 : 4));
                player.baseDef = Math.max(4, (player.baseDef || 4) - (player.evolved ? 4 : 3));
                player.exp += this.getMaxExpForLevel(player.charLevel);
            } else if (player.evolved) {
                player.evoBonuses = { hp: 0, atk: 0, def: 0 };
                // Revert the Lv.14->Lv.15 bump applied just before evolution triggered
                player.baseHp = Math.max(100, (player.baseHp || 100) - 18);
                player.baseAtk = Math.max(14, (player.baseAtk || 14) - 4);
                player.baseDef = Math.max(4, (player.baseDef || 4) - 3);
                player.evolved = false;
                player.weaponClass = null;
                player.parryChance = 0;
                player.statusImmune = false;
                player.aggroOnHit = false;
                player.attackCooldown = 320;
                player.attackRange = 1;
                player.attackArea = "single_front";
                player.charLevel = 14;
                player.exp += this.getMaxExpForLevel(14);
                deEvolved = true;
            } else {
                player.exp = 0;
                break;
            }
        }

        player.energyEfficiency = this.getExpectedEnergyEfficiency(player.charLevel, player.evolved);
        if (player.charLevel < 15) player._evolutionPromptedAt15 = false;
        this.recalculateAllUpgradesAndStats(player);
        player.hp = player.maxHp;
        player.energy = player.maxEnergy;

        player.lastRenderedWeaponClass = player.weaponClass;
        if (player.marker) {
            Dom.clear(player.marker);
            const backpack = this.getBackpackTier();
            player.marker.appendChild(
                Sprites.catKnight(player.color, "idle", 38, player.facing, backpack, 0, player.weaponClass),
            );
            if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
            if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
        }
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(player);

        const levelDropped = deEvolved || player.charLevel < startLevel;
        const actualLoss = Math.max(0, startExp - player.exp);
        if (deEvolved) {
            this.showPlayerNotice(player, `Kembali ke kelas awal Lv.${player.charLevel}! (-${penaltyExp} EXP)`);
        } else if (levelDropped) {
            this.showPlayerNotice(player, `${player.id} turun ke Lv.${player.charLevel}! (-${penaltyExp} EXP)`);
        } else if (actualLoss > 0) {
            this.showPlayerNotice(player, `${player.id} lanjut dari awal, EXP -${actualLoss}`);
        } else {
            this.showPlayerNotice(player, `${player.id} kembali ke titik awal!`);
        }

        if (this.gameMode === "endless") {
            this.saveCurrentEndlessSession();
        }
        return { penaltyExp, deEvolved, levelDropped };
    },

    triggerPlayerEvolution(player) {
        if (!player || player.evolved) return;

        // Auto evolution for CPU player
        if (player.isCpu) {
            const chosenEvo = Object.values(GameData.PLAYER_EVOLUTIONS)[0];
            if (chosenEvo) this.applyPlayerEvolution(player, chosenEvo);
            return;
        }

        if (this.gameMode === "endless" && !player.isCpu && !player.evolved) {
            // Safeguard only; evolution trigger happens in grantExp
        }

        // Clear any pending pointer drag when evolution modal opens
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;

        AudioManager.playVictoryFanfare();

        const cards = Object.values(GameData.PLAYER_EVOLUTIONS).map(evo => {
            const card = Dom.el(
                "button",
                {
                    type: "button",
                    className: "evolution-minimal-card",
                    title: evo.desc,
                    "aria-label": `${evo.name}. +${evo.bonusHp} HP, +${evo.bonusAtk} ATK, +${evo.bonusDef} DEF. ${evo.special}`,
                },
                [
                    Dom.el("div", { className: "evo-mini-icon-wrap" }, [
                        Sprites.icon(evo.icon, 20, "#fde047"),
                    ]),
                    Dom.el("div", { className: "evo-mini-info" }, [
                        Dom.el("div", { className: "evo-mini-head" }, [
                            Dom.el("strong", { className: "evo-mini-name" }, evo.name),
                            Dom.el("span", { className: "evo-mini-special" }, evo.special),
                        ]),
                        Dom.el("div", { className: "evo-mini-chips" }, [
                            Dom.el("span", { className: "evo-chip evo-chip-hp" }, `+${evo.bonusHp} HP`),
                            Dom.el("span", { className: "evo-chip evo-chip-atk" }, `+${evo.bonusAtk} ATK`),
                            Dom.el("span", { className: "evo-chip evo-chip-def" }, `+${evo.bonusDef} DEF`),
                            ...(evo.skill ? [Dom.el("span", { className: "evo-chip evo-chip-skill" }, `Skill: ${evo.skill.name}`)] : []),
                        ]),
                        ...(evo.counterHint
                            ? [Dom.el("div", { className: "evo-mini-counter" }, evo.counterHint)]
                            : []),
                    ]),
                ],
            );
            this.bindFastTap(
                card,
                () => {
                    if (window.App) App._onModalDismiss = null;
                    this.applyPlayerEvolution(player, evo);
                    if (window.App) App.hideModal(false);
                },
                { allowScroll: true, dedupeMs: 280 },
            );
            return card;
        });

        const container = Dom.el("div", { className: "evolution-minimal-modal" }, [
            Dom.el(
                "p",
                { className: "evolution-subtitle" },
                "Pilih 1 evolusi senjata permanen (sentuh kartu):",
            ),
            Dom.el("div", { className: "evolution-minimal-grid" }, cards),
        ]);

        const notifyManualTrigger = () => {
            if (this.isEvolutionReady(player)) {
                this.syncEvolutionReady(player);
                this.showPlayerNotice(player, "Sentuh ksatria berpendar emas untuk memilih evolusi!");
            }
        };

        if (window.App) {
            App.showModal(
                "Evolusi Ksatria (Lv.15)",
                container,
                null,
                null,
                "Tutup",
                notifyManualTrigger,
                "evolution",
                { onDismiss: notifyManualTrigger },
            );
        }
    },

    applyPlayerEvolution(player, evo) {
        const hpBeforeEvolution = player.hp;
        player.evolved = true;
        player._evolutionPromptedAt15 = false;
        player.weaponClass = evo.id;
        player.charLevel = 1;
        player.exp = 0;
        player.evoBonuses = {
            hp: evo.bonusHp || 10,
            atk: evo.bonusAtk || 5,
            def: evo.bonusDef || 2,
        };
        this.recalculateAllUpgradesAndStats(player);
        player.hp = player.maxHp;
        this.addCombatPopup(player.x, player.y, "hp", player.hp - hpBeforeEvolution, player.id);
        player.parryChance = evo.parryChance || 0;
        player.statusImmune = Boolean(evo.statusImmune);
        player.attackCooldown = evo.attackCooldown || 320;
        player.attackRange = evo.attackRange || 1;
        player.attackArea = evo.attackArea || "single_front";
        player.aggroOnHit = Boolean(evo.aggroOnHit);

        AudioManager.playLevelUp();
        this.showPlayerNotice(player, `Ksatria berevolusi menjadi ${evo.name}!`);
        if (window.App && typeof App.recordGlossaryDiscovery === "function") {
            App.recordGlossaryDiscovery("players", evo.id);
        }
        this.saveCurrentEndlessSession();
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(player);
        this.syncControlModeUI();
        this.updateStats();
        if (typeof player.reclampDock === "function") {
            player.reclampDock();
        }
        if (player.marker) {
            Dom.clear(player.marker);
            const backpack = this.getBackpackTier();
            player.marker.appendChild(
                Sprites.catKnight(player.color, "idle", 38, player.facing, backpack, 0, player.weaponClass),
            );
            if (player.hpBarHolder) player.marker.appendChild(player.hpBarHolder);
            if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
        }
    },

    findSafeDropTile(maze, rawX, rawY) {
        const fallback = {
            x: Math.max(1, Math.floor((rawX || 42) / 42)),
            y: Math.max(1, Math.floor((rawY || 42) / 42)),
        };
        if (!maze || !maze.walkable) return fallback;
        const size = maze.gridSize || 30;
        const startX = Math.max(1, Math.min(size - 2, Math.floor(rawX / 42)));
        const startY = Math.max(1, Math.min(size - 2, Math.floor(rawY / 42)));

        const isSafeTile = (tx, ty) => {
            if (tx < 1 || tx >= size - 1 || ty < 1 || ty >= size - 1) return false;
            const idx = ty * size + tx;
            if (!maze.walkable[idx]) return false;
            if (maze.reachableMask && !maze.reachableMask[idx]) return false;
            const tileSpec = maze.tiles ? maze.tiles[idx] : null;
            if (tileSpec && (tileSpec.type === "river" || tileSpec.type === "river-branch" || tileSpec.type === "bridge")) {
                return false;
            }
            return true;
        };

        if (isSafeTile(startX, startY)) {
            return { x: startX, y: startY };
        }

        const visited = new Set([`${startX},${startY}`]);
        const queue = [{ x: startX, y: startY, dist: 0 }];
        const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
            { dx: 1, dy: 1 },
            { dx: -1, dy: 1 },
            { dx: 1, dy: -1 },
            { dx: -1, dy: -1 },
        ];
        while (queue.length > 0) {
            const curr = queue.shift();
            if (curr.dist > 0 && isSafeTile(curr.x, curr.y)) {
                return { x: curr.x, y: curr.y };
            }
            if (curr.dist < 4) {
                for (const d of dirs) {
                    const nx = curr.x + d.dx;
                    const ny = curr.y + d.dy;
                    const key = `${nx},${ny}`;
                    if (nx > 0 && nx < size - 1 && ny > 0 && ny < size - 1 && !visited.has(key)) {
                        visited.add(key);
                        queue.push({ x: nx, y: ny, dist: curr.dist + 1 });
                    }
                }
            }
        }
        return { x: maze.start ? maze.start.x : startX, y: maze.start ? maze.start.y : startY };
    },

    spawnEnemyDrop(x, y, player, guaranteeCoin = false, isBoss = false) {
        if (!player || !player.maze) return;
        const worldItems = this.getWorldItems(player);
        const now = performance.now();
        const dropTile = this.findSafeDropTile(player.maze, x, y);

        const stageCoins = this.getStageCoinsCollected(player);
        const floorCoins = (worldItems.coins && worldItems.coins.length) || 0;
        const livingEnemyCoins = (this.getEnemies(player) || []).reduce((sum, enemyItem) => {
            if (!enemyItem || enemyItem.hp <= 0) return sum;
            const c =
                enemyItem.coinDropCount !== undefined
                    ? enemyItem.coinDropCount
                    : enemyItem.hasCoinDrop
                      ? 1
                      : 0;
            return sum + c;
        }, 0);
        const coinDeficit = Math.max(0, player.maze.coinsRequired - (stageCoins + floorCoins + livingEnemyCoins));

        let coinsToDrop =
            typeof guaranteeCoin === "number" ? Math.max(0, Math.floor(guaranteeCoin)) : guaranteeCoin ? 1 : 0;
        if (isBoss) {
            coinsToDrop = Math.max(4, coinsToDrop);
        }
        if (this.gameMode === "endless" && !isBoss && player.level >= 16 && Math.random() < 0.35) {
            coinsToDrop += 1;
        }
        if (coinsToDrop === 0 && (guaranteeCoin || player.coins < player.maze.coinsRequired) && coinDeficit > 0) {
            coinsToDrop = 1;
        }

        const coinScatter = [
            [0, 0],
            [-9, -7],
            [9, 7],
            [-8, 8],
            [8, -8],
        ];
        for (let i = 0; i < coinsToDrop; i += 1) {
            const [ox, oy] = coinsToDrop > 1 ? coinScatter[i % coinScatter.length] : [0, 0];
            worldItems.coins.push({
                x: dropTile.x,
                y: dropTile.y,
                offsetX: ox,
                offsetY: oy,
                bornAt: now,
            });
        }

        const difficulty = Math.max(1, Math.min(5, Number(this.difficultyStars) || 1));
        if (!isBoss && Math.random() >= this.ITEM_DROP_CHANCE_BY_DIFFICULTY[difficulty - 1]) return;

        const isEndless = this.gameMode === "endless";
        const rareBossIds = isEndless
            ? [
                  "madu-emas",
                  "kristal-angin",
                  "perisai-kayu",
                  "ramuan-kuat",
                  "kantong-rimba",
                  "jantung-rimba",
                  "inti-aether",
                  "batu-asah",
                  "pelat-zirah",
                  "elixir-vitalitas",
                  "elixir-energi",
                  "elixir-amarah",
                  "elixir-benteng",
                  "elixir-ksatria-abadi",
                  "jimat-kecepatan-abadi",
                  "ramuan-pulih-penuh",
                  "seruling-hipnotis",
              ]
            : ["madu-emas", "kristal-angin", "perisai-kayu", "ramuan-kuat"];
        const allPossibleDrops = Object.values(GameData.ITEM_CATALOG).filter(
            item =>
                item.dropWeight > 0 &&
                item.id !== "buah-apel" &&
                (item.id !== "bunga-kebangkitan" || (this.coopMode && isEndless)) &&
                (!item.endlessOnly || isEndless) &&
                (item.id !== "kantong-rimba" || isEndless),
        );
        const bossRarePool = isBoss
            ? allPossibleDrops.filter(item => rareBossIds.includes(item.id))
            : [];
        const possibleDrops = bossRarePool.length > 0 ? bossRarePool : allPossibleDrops;
        const totalWeight = possibleDrops.reduce((sum, item) => sum + item.dropWeight, 0);
        let dropRoll = Math.random() * totalWeight;
        const droppedItem =
            possibleDrops.find(item => {
                dropRoll -= item.dropWeight;
                return dropRoll < 0;
            }) || possibleDrops[possibleDrops.length - 1];

        const bag = this.coopMode ? this.sharedBag : player.bag;
        if (isEndless && !bag) {
            console.error("Ksatria Kucing: inventaris tidak tersedia untuk drop.");
            return;
        }
        if (!droppedItem) {
            console.error("Ksatria Kucing: katalog tidak memiliki item drop dengan bobot positif.");
            return;
        }

        worldItems.drops.push({
            id: `drop_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
            itemId: droppedItem.id,
            x: dropTile.x,
            y: dropTile.y,
            offsetX: coinsToDrop > 0 ? 8 : 0,
            offsetY: coinsToDrop > 0 ? -5 : 0,
            bornAt: now,
        });
        this.showPlayerNotice(player, `Musuh menjatuhkan ${droppedItem.name} di arena!`);
    },

    closeStatusOverlay(player) {
        if (!player) return;
        player.isStatusOpen = false;
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        const knob = player.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";
        if (player.statusBackdrop && player.statusBackdrop.isConnected) {
            player.statusBackdrop.remove();
        }
        player.statusBackdrop = null;
    },

    closeBagOverlay(player) {
        if (!player) return;
        player.isBagOpen = false;
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        const knob = player.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";
        if (player.bagBackdrop && player.bagBackdrop.isConnected) {
            player.bagBackdrop.remove();
        }
        player.bagBackdrop = null;
        player.bagPopover = null;
    },

    recordActiveItemTimer(player, itemId, durationMs, kind = "buff") {
        if (!player || !itemId || !durationMs || durationMs <= 0) return;
        const now = performance.now();
        player.activeItemTimers = player.activeItemTimers || {};
        player.activeItemTimers[itemId] = {
            itemId,
            startedAt: now,
            expiresAt: now + durationMs,
            durationMs,
            kind,
        };
        this.markStatsDirty();
    },

    getActiveItemTimerEntries(player, now = performance.now()) {
        if (!player) return [];
        const timers = player.activeItemTimers || (player.activeItemTimers = {});
        const enemies = this.getEnemies(player) || [];
        const debuffCheckMap = {
            "bubuk-tidur": () => enemies.some(e => e && e.hp > 0 && (e.sleepUntil || 0) > now),
            "jaring-akar": () => enemies.some(e => e && e.hp > 0 && (e.rootUntil || 0) > now),
            "bom-kabut-keliru": () => enemies.some(e => e && e.hp > 0 && (e.deorientedUntil || 0) > now),
            "botol-racun-rimba": () => enemies.some(e => e && e.hp > 0 && (e.poisonTicks || 0) > 0),
            "seruling-hipnotis": () =>
                enemies.some(e => e && e.hp > 0 && ((e.hypnotizedUntil || 0) > now || (e.isBoss && (e.deorientedUntil || 0) > now))),
        };
        const buffUntilMap = {
            "ramuan-kuat": "atkUntil",
            "perisai-kayu": "defUntil",
            "embun-angin": "speedUntil",
            "embun-regenerasi": "regenUntil",
            "tonik-kilat": "atkSpeedUntil",
            "kristal-fokus": "skillCooldownUntil",
            "jimat-penyeimbang": "neutralizeCounterUntil",
        };
        const entries = [];
        Object.keys(timers).forEach(itemId => {
            const entry = timers[itemId];
            if (!entry || entry.expiresAt <= now) {
                delete timers[itemId];
                return;
            }
            const buffField = buffUntilMap[itemId];
            if (buffField) {
                const liveUntil = (player.activeBuffs && player.activeBuffs[buffField]) || 0;
                if (liveUntil <= now) {
                    delete timers[itemId];
                    return;
                }
                entry.expiresAt = liveUntil;
            } else if (debuffCheckMap[itemId] && !debuffCheckMap[itemId]()) {
                delete timers[itemId];
                return;
            }
            const remMs = Math.max(0, entry.expiresAt - now);
            const totalMs = Math.max(1000, entry.durationMs || remMs);
            entries.push({
                itemId,
                kind: entry.kind || "buff",
                remMs,
                remSec: Math.max(1, Math.ceil(remMs / 1000)),
                ratio: Math.max(0, Math.min(1, remMs / totalMs)),
                startedAt: entry.startedAt || 0,
            });
        });
        entries.sort((a, b) => a.startedAt - b.startedAt);
        return entries;
    },

    updateActiveItemsDock(player, now = performance.now()) {
        const dock = player && player.activeTimerDock;
        if (!dock) return;
        const entries = this.gameMode === "endless" ? this.getActiveItemTimerEntries(player, now) : [];
        if (entries.length === 0) {
            if (dock.dataset.activeIds !== "") {
                dock.dataset.activeIds = "";
                Dom.clear(dock);
            }
            if (dock.style.display !== "none") {
                dock.style.display = "none";
            }
            return;
        }
        if (dock.style.display !== "flex") {
            dock.style.display = "flex";
        }
        const activeIdsKey = entries.map(e => e.itemId).join("|");
        const ringRadius = 17;
        const circumference = 2 * Math.PI * ringRadius;
        const ringColorMap = {
            buff: "#34d399",
            debuff: "#f472b6",
        };
        if (dock.dataset.activeIds !== activeIdsKey) {
            dock.dataset.activeIds = activeIdsKey;
            Dom.clear(dock);
            entries.forEach(entry => {
                const spec = typeof GameData !== "undefined" && GameData.ITEM_CATALOG ? GameData.ITEM_CATALOG[entry.itemId] : null;
                const strokeColor =
                    entry.itemId === "seruling-hipnotis"
                        ? "#ec4899"
                        : entry.itemId === "botol-racun-rimba"
                          ? "#a3e635"
                          : entry.itemId === "bom-kabut-keliru"
                            ? "#c084fc"
                            : entry.kind === "debuff"
                              ? "#fbbf24"
                              : ringColorMap.buff;
                const progressCircle = Dom.svgEl("circle", {
                    cx: "21",
                    cy: "21",
                    r: String(ringRadius),
                    fill: "none",
                    stroke: strokeColor,
                    "stroke-width": "3",
                    "stroke-linecap": "round",
                    "stroke-dasharray": circumference.toFixed(2),
                    "stroke-dashoffset": (circumference * (1 - entry.ratio)).toFixed(2),
                    transform: "rotate(-90 21 21)",
                    className: "active-timer-ring-progress",
                });
                const ringSvg = Dom.svgEl(
                    "svg",
                    {
                        viewBox: "0 0 42 42",
                        width: "42",
                        height: "42",
                        className: "active-timer-ring-svg",
                        "aria-hidden": "true",
                    },
                    [
                        Dom.svgEl("circle", {
                            cx: "21",
                            cy: "21",
                            r: String(ringRadius),
                            fill: "rgba(6, 18, 12, 0.35)",
                            stroke: "rgba(255, 255, 255, 0.18)",
                            "stroke-width": "3",
                        }),
                        progressCircle,
                    ],
                );
                const secBadge = Dom.el("span", { className: "active-timer-sec" }, `${entry.remSec}d`);
                const chip = Dom.el(
                    "div",
                    {
                        className: `active-timer-chip is-${entry.kind}`,
                        dataset: { itemId: entry.itemId },
                        title: spec ? `${spec.name} (${entry.remSec}d)` : entry.itemId,
                        "aria-label": `${spec ? spec.name : entry.itemId}: ${entry.remSec} detik`,
                    },
                    [
                        Dom.el("div", { className: "active-timer-ring-wrap" }, [
                            ringSvg,
                            Sprites.itemIcon(entry.itemId, 20),
                        ]),
                        secBadge,
                    ],
                );
                dock.appendChild(chip);
            });
            return;
        }
        const chips = dock.children;
        for (let i = 0; i < entries.length && i < chips.length; i += 1) {
            const entry = entries[i];
            const chip = chips[i];
            const prog = chip.querySelector(".active-timer-ring-progress");
            if (prog) {
                prog.setAttribute("stroke-dashoffset", (circumference * (1 - entry.ratio)).toFixed(2));
            }
            const secEl = chip.querySelector(".active-timer-sec");
            const nextSecText = `${entry.remSec}d`;
            if (secEl && secEl.textContent !== nextSecText) {
                secEl.textContent = nextSecText;
            }
        }
    },

    getPlayerConditionDesc(player) {
        const now = performance.now();
        const activeBuffs = [];
        if (player.activeBuffs) {
            ["atk", "def", "speed"].forEach(stat => {
                if ((player.activeBuffs[`${stat}Until`] || 0) > now) {
                    const percent = Math.round((this.getActiveBuffMultiplier(player, stat, now) - 1) * 100);
                    const label = { atk: "Serangan", def: "Pertahanan", speed: "Kecepatan" }[stat];
                    activeBuffs.push(`${label} +${percent}%`);
                }
            });
            if ((player.activeBuffs.regenUntil || 0) > now) {
                activeBuffs.push("Regenerasi +10 HP/d");
            }
            if ((player.activeBuffs.atkSpeedUntil || 0) > now) {
                activeBuffs.push("Kec. Serang +40%");
            }
            if ((player.activeBuffs.skillCooldownUntil || 0) > now) {
                activeBuffs.push("Cooldown Skill -35%");
            }
            if ((player.activeBuffs.neutralizeCounterUntil || 0) > now) {
                activeBuffs.push("Kebal Penalti Tipe");
            }
        }
        const permAtkSpd = Math.round(((player.bonusStats && player.bonusStats.atkSpeed) || 0) * 100);
        const permHaste = Math.round(((player.bonusStats && player.bonusStats.skillHaste) || 0) * 100);
        if (permAtkSpd > 0) activeBuffs.push(`Permanen Kec. Serang +${permAtkSpd}%`);
        if (permHaste > 0) activeBuffs.push(`Permanen Haste Skill +${permHaste}%`);
        if (activeBuffs.length > 0) {
            return `Berkah Aktif: ${activeBuffs.join(", ")}`;
        }
        return "Kondisi Prima: Siap Menjelajah!";
    },

    toggleStatusOverlay(player) {
        if (!player) return;
        if (player.isStatusOpen || player.statusBackdrop) {
            this.closeStatusOverlay(player);
            return;
        }
        this.closeBagOverlay(player);
        this.closeEndlessShop(player);
        player.isStatusOpen = true;
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        const knob = player.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";

        const isCoop = this.coopMode;
        const backdrop = Dom.el("div", {
            className: "bag-overlay-backdrop status-overlay-backdrop",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": `Status Lengkap Ksatria ${player.id}`,
        });
        this.bindFastTap(
            backdrop,
            event => {
                if (event.target === backdrop) {
                    this.closeStatusOverlay(player);
                }
            },
            { allowScroll: true, dedupeMs: 220 },
        );

        const backpackTier = this.getBackpackTier();
        const maxExp = this.getMaxExpForLevel(player.charLevel || 1);
        const expRatio = Math.max(0, Math.min(1, (player.exp || 0) / maxExp));
        const hpRatio = Math.max(0, Math.min(1, (player.hp || 100) / (player.maxHp || 100)));
        const energyRatio = Math.max(0, Math.min(1, player.energy / player.maxEnergy));

        const closeStatusXBtn = Dom.el(
            "button",
            {
                className: "bag-modal-close-x status-modal-close-x",
                type: "button",
                "aria-label": "Tutup Status Ksatria",
            },
            "×",
        );
        this.bindFastTap(closeStatusXBtn, () => this.closeStatusOverlay(player), { dedupeMs: 220 });

        const closeStatusBtn = Dom.el(
            "button",
            {
                className: "btn btn-primary btn-bag-close",
                type: "button",
            },
            "Tutup",
        );
        this.bindFastTap(closeStatusBtn, () => this.closeStatusOverlay(player), { dedupeMs: 220 });

        const statusPanel = Dom.el(
            "div",
            {
                className: `player-status-panel player-status-standalone ${player.color === "red" ? "status-theme-red" : "status-theme-blue"}`,
                role: "region",
                "aria-label": `Status Lengkap Ksatria ${player.id}`,
            },
            [
                Dom.el("div", { className: "player-status-header" }, [
                    Dom.el("div", { className: "status-header-titles" }, [
                        Sprites.catKnight(player.color, "idle", 30, player.facing, backpackTier, 0, player.weaponClass),
                        Dom.el("div", { className: "status-header-text" }, [
                            Dom.el(
                                "strong",
                                { className: "status-header-name" },
                                `${player.color === "red" ? "Ksatria Merah" : "Ksatria Biru"} (${player.id})`,
                            ),
                            Dom.el(
                                "small",
                                { className: "status-header-stage" },
                                `Stage ${player.level} • ${player.maze?.theme?.name || "Rimba Zamrud"}`,
                            ),
                        ]),
                    ]),
                    Dom.el("div", { style: "display: flex; align-items: center; gap: 6px;" }, [
                        Dom.el("span", { className: "status-badge-chip" }, `Bintang ${this.difficultyStars}`),
                        closeStatusXBtn,
                    ]),
                ]),
                Dom.el("div", { className: "player-status-body" }, [
                    Dom.el("div", { className: "status-meter-block meter-hp" }, [
                        Dom.el("div", { className: "meter-label-row" }, [
                            Dom.el("span", { className: "meter-label" }, [
                                Sprites.icon("heart", 14, "#ef4444"),
                                Dom.el("span", {}, "Darah (HP)"),
                            ]),
                            Dom.el("strong", { className: "meter-value" }, `${player.hp || 100} / ${player.maxHp || 100}`),
                        ]),
                        Dom.el("div", { className: "meter-bar-track" }, [
                            Dom.el("div", {
                                className: "meter-bar-fill fill-hp",
                                style: `transform: scaleX(${hpRatio})`,
                            }),
                        ]),
                    ]),
                    Dom.el("div", { className: "status-meter-block meter-energy" }, [
                        Dom.el("div", { className: "meter-label-row" }, [
                            Dom.el("span", { className: "meter-label" }, [
                                Sprites.icon("bolt", 14, "#f59e0b"),
                                Dom.el("span", {}, "Energi Ksatria"),
                            ]),
                            Dom.el("strong", { className: "meter-value" }, `${Math.round(player.energy)} / ${player.maxEnergy}`),
                        ]),
                        Dom.el("div", { className: "meter-bar-track" }, [
                            Dom.el("div", {
                                className: "meter-bar-fill fill-energy",
                                style: `transform: scaleX(${energyRatio})`,
                            }),
                        ]),
                    ]),
                    Dom.el("div", { className: "status-meter-block meter-exp" }, [
                        Dom.el("div", { className: "meter-label-row" }, [
                            Dom.el("span", { className: "meter-label" }, [
                                Sprites.icon("flag", 14, "#3b82f6"),
                                Dom.el("span", {}, `Level Ksatria ${player.charLevel || 1}`),
                            ]),
                            Dom.el("strong", { className: "meter-value" }, `${player.exp || 0} / ${maxExp} EXP`),
                        ]),
                        Dom.el("div", { className: "meter-bar-track" }, [
                            Dom.el("div", {
                                className: "meter-bar-fill fill-exp",
                                style: `transform: scaleX(${expRatio})`,
                            }),
                        ]),
                    ]),
                    Dom.el("div", { className: "status-attributes-grid" }, [
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "hp" } }, [
                            Sprites.icon("heart", 16, "#e11d48"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "HP Maks (Dasar + Bonus)"),
                                Dom.el("strong", {}, this.formatPlayerStat(player, "hp")),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "energy" } }, [
                            Sprites.icon("energy", 16, "#2563eb"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Energi Maks (Dasar + Bonus)"),
                                Dom.el("strong", {}, this.formatPlayerStat(player, "energy")),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "atk" } }, [
                            Sprites.icon("sword", 16, "#e11d48"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Serangan (Dasar + Bonus)"),
                                Dom.el("strong", {}, this.formatPlayerStat(player, "atk")),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "def" } }, [
                            Sprites.icon("shield", 16, "#2563eb"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Pertahanan (Dasar + Bonus)"),
                                Dom.el("strong", {}, this.formatPlayerStat(player, "def")),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "spd" } }, [
                            Sprites.icon("compass", 16, "#10b981"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Kecepatan"),
                                Dom.el("strong", {}, this.formatPlayerStat(player, "speed")),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "apple" } }, [
                            Sprites.icon("apple", 16, "#16a34a"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Buah Apel"),
                                Dom.el("strong", {}, `${player.fruit || 0}/${player.maxFruit || 3}`),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "coin" } }, [
                            Sprites.icon("coin", 16, "#f59e0b"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, isCoop ? "Koin (Mu / Tim Co-op)" : "Koin Pintu"),
                                Dom.el(
                                    "strong",
                                    {},
                                    isCoop
                                        ? `${player.coins} • Tim ${this.getStageCoinsCollected(player)}/${player.maze ? player.maze.coinsRequired : 5}`
                                        : `${player.coins}/${player.maze ? player.maze.coinsRequired : 5}`,
                                ),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "diff" } }, [
                            Sprites.icon("star", 16, "#d97706"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Kesulitan"),
                                Dom.el("strong", {}, `Bintang ${this.difficultyStars}`),
                            ]),
                        ]),
                    ]),
                    Dom.el("div", { className: "status-condition-banner" }, [
                        Sprites.icon("sparkle", 15, "#15803d"),
                        Dom.el("span", {}, this.getPlayerConditionDesc(player)),
                    ]),
                    ...(this.gameMode === "endless" && player.evolved && player.weaponClass && GameData.PLAYER_EVOLUTIONS[player.weaponClass]
                        ? [
                              Dom.el("div", { className: "status-endless-intel" }, [
                                  Dom.el("div", { className: "status-intel-row" }, [
                                      Sprites.icon("shield", 14, "#b45309"),
                                      Dom.el(
                                          "span",
                                          {},
                                          `Tipe: ${GameData.PLAYER_EVOLUTIONS[player.weaponClass].counterHint || "Seimbang"}`,
                                      ),
                                  ]),
                                  ...(GameData.PLAYER_EVOLUTIONS[player.weaponClass].skill
                                      ? [
                                            Dom.el("div", { className: "status-intel-row" }, [
                                                Sprites.icon("bolt", 14, "#0284c7"),
                                                Dom.el(
                                                    "span",
                                                    {},
                                                    `Skill (${GameData.PLAYER_EVOLUTIONS[player.weaponClass].skill.name}): ${GameData.PLAYER_EVOLUTIONS[player.weaponClass].skill.desc}`,
                                                ),
                                            ]),
                                        ]
                                      : []),
                              ]),
                          ]
                        : []),
                ]),
                Dom.el("div", { className: "bag-modal-footer status-modal-footer" }, [closeStatusBtn]),
            ],
        );

        backdrop.appendChild(statusPanel);
        player.statusBackdrop = backdrop;
        player.viewport.appendChild(backdrop);
    },

    toggleBagPopover(player) {
        if (!player) return;
        if (player.isBagOpen || player.bagBackdrop) {
            this.closeBagOverlay(player);
            return;
        }
        this.closeStatusOverlay(player);
        this.closeEndlessShop(player);
        player.isBagOpen = true;
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        const knob = player.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";

        const isCoop = this.coopMode;
        const backdrop = Dom.el("div", {
            className: "bag-overlay-backdrop bag-popup-backdrop",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": `Tas Petualang ${isCoop ? "Tim Co-op" : player.id}`,
        });

        this.bindFastTap(
            backdrop,
            event => {
                if (event.target === backdrop) {
                    this.closeBagOverlay(player);
                }
            },
            { allowScroll: true, dedupeMs: 220 },
        );

        const bagPanel = Dom.el("div", {
            className: `bag-custom-modal bag-inventory-panel bag-popup-modal ${isCoop ? "coop-shared-bag" : ""}`,
            role: "region",
            "aria-label": `Inventori Tas Bekal ${isCoop ? "Tim Co-op" : player.id}`,
        });

        const subTitleEl = Dom.el("small", { className: "bag-modal-sub" }, "");
        const headerTitleLeft = Dom.el("div", { className: "bag-modal-titles" }, [
            Sprites.itemIcon("tas-petualang", 22),
            Dom.el("div", { className: "bag-modal-titles-text" }, [
                Dom.el(
                    "strong",
                    { className: "bag-modal-title" },
                    isCoop ? "Tas Tim Co-op" : `Tas Bekal ${player.id}`,
                ),
                subTitleEl,
            ]),
        ]);

        const closeXBtn = Dom.el(
            "button",
            {
                className: "bag-modal-close-x",
                type: "button",
                "aria-label": "Tutup Tas",
            },
            "×",
        );
        this.bindFastTap(closeXBtn, () => this.closeBagOverlay(player), { dedupeMs: 220 });

        const bagHeader = Dom.el("div", { className: "bag-modal-header" }, [headerTitleLeft, closeXBtn]);
        const bagBody = Dom.el("div", { className: "bag-modal-body bag-popup-body" });

        const renderBagContent = (preserveScroll = false) => {
            const prevScroll = preserveScroll ? bagBody.scrollTop : 0;
            const bag = isCoop ? this.sharedBag : player.bag;
            const totalBagItems = Object.entries(bag || {})
                .filter(([k]) => k !== "buah-apel")
                .reduce((sum, [, count]) => sum + count, 0);
            const bagCapacity = this.getBagCapacity(player);
            subTitleEl.textContent = `${totalBagItems}/${bagCapacity} slot terisi • Sentuh item untuk pakai`;
            Dom.clear(bagBody);

            if (totalBagItems === 0) {
                bagBody.appendChild(
                    Dom.el("div", { className: "bag-empty-state" }, [
                        Dom.el("div", { className: "bag-empty-icon-wrap" }, [Sprites.itemIcon("tas-petualang", 40)]),
                        Dom.el("strong", { className: "bag-empty-title" }, "Tas Masih Kosong"),
                        Dom.el(
                            "p",
                            { className: "bag-empty-desc" },
                            "Kalahkan monster atau kunjungi Pedagang Rimba untuk mengisi bekal!",
                        ),
                    ]),
                );
            } else {
                const grid = Dom.el("div", { className: "bag-items-grid bag-popup-grid" });
                Object.entries(bag || {})
                    .filter(([, count]) => count > 0)
                    .filter(([itemId]) => itemId !== "buah-apel")
                    .forEach(([itemId, count]) => {
                        const itemSpec = GameData.ITEM_CATALOG[itemId];
                        if (!itemSpec) return;
                        const isUsable = count > 0 && !player.depleted;
                        const tagInfo =
                            typeof GameData.getItemTagInfo === "function"
                                ? GameData.getItemTagInfo(itemSpec)
                                : { categoryKey: "heal", categoryLabel: "Bekal", shortEffect: itemSpec.desc };

                        const card = Dom.el(
                            "button",
                            {
                                className: `bag-item-card bag-popup-item-card ${isUsable ? "usable" : "empty"}`,
                                type: "button",
                                disabled: !isUsable,
                                "aria-label": `${itemSpec.name} (${tagInfo.categoryLabel}), tersimpan ${count}. ${tagInfo.shortEffect}`,
                            },
                            [
                                Dom.el("div", { className: "bag-item-icon-wrap" }, [Sprites.itemIcon(itemId, 24)]),
                                Dom.el("div", { className: "bag-item-text-wrap" }, [
                                    Dom.el("div", { className: "bag-item-title-line" }, [
                                        Dom.el("strong", { className: "bag-item-name" }, itemSpec.name),
                                        Dom.el(
                                            "span",
                                            { className: `bag-item-type-pill type-${tagInfo.categoryKey}` },
                                            tagInfo.categoryLabel,
                                        ),
                                    ]),
                                    Dom.el("small", { className: "bag-item-desc" }, tagInfo.shortEffect),
                                ]),
                                Dom.el("span", { className: "bag-item-count-badge" }, `x${count}`),
                            ],
                        );
                        if (isUsable) {
                            this.bindFastTap(
                                card,
                                () => {
                                    const used = this.useBagItem(player, itemId);
                                    if (used) {
                                        renderBagContent(true);
                                    }
                                },
                                { allowScroll: true, dedupeMs: 260 },
                            );
                        }
                        grid.appendChild(card);
                    });
                bagBody.appendChild(grid);
            }
            if (preserveScroll) {
                bagBody.scrollTop = prevScroll;
            }
        };

        renderBagContent(false);

        const closeBagBtn = Dom.el(
            "button",
            {
                className: "btn btn-primary btn-bag-close",
                type: "button",
            },
            "Tutup",
        );
        this.bindFastTap(closeBagBtn, () => this.closeBagOverlay(player), { dedupeMs: 220 });
        const bagFooter = Dom.el("div", { className: "bag-modal-footer" }, [closeBagBtn]);

        bagPanel.append(bagHeader, bagBody, bagFooter);
        backdrop.appendChild(bagPanel);

        player.bagBackdrop = backdrop;
        player.bagPopover = backdrop;
        player.viewport.appendChild(backdrop);
    },

    applyItemEffect(player, itemId) {
        if (!player) return false;
        const spec = GameData.ITEM_CATALOG[itemId];
        if (!spec) return false;
        if (spec.endlessOnly && this.gameMode !== "endless") return false;

        const now = performance.now();

        if (spec.type === "food") {
            const energyBefore = player.energy;
            const hpBefore = player.hp || 100;
            player.energy = Math.min(player.maxEnergy, player.energy + (spec.healEnergy || 35));
            player.hp = Math.min(player.maxHp, (player.hp || 100) + (spec.healHp || 15));
            this.addCombatPopup(player.x, player.y, "energy", player.energy - energyBefore, player.id);
            this.addCombatPopup(player.x, player.y, "hp", player.hp - hpBefore, player.id);
            AudioManager.playAppleEat();
            this.showPlayerNotice(player, `Menikmati ${spec.name}! +${spec.healEnergy} Energi & +${spec.healHp} HP!`);
            return true;
        }

        if (spec.type === "heal") {
            const hpBefore = player.hp || 0;
            if (spec.fullHeal) {
                player.hp = player.maxHp;
            } else {
                player.hp = Math.min(player.maxHp, hpBefore + (spec.healHp || 30));
            }
            const healed = Math.max(0, Math.round(player.hp - hpBefore));
            this.addCombatPopup(player.x, player.y, "hp", healed > 0 ? healed : spec.healHp || 1, player.id);
            AudioManager.playAppleEat();
            this.showPlayerNotice(
                player,
                spec.fullHeal
                    ? `${spec.name}! HP pulih penuh (${player.hp}/${player.maxHp})!`
                    : `${spec.name}! Pulihkan +${healed} HP!`,
            );
            return true;
        }

        if (spec.type === "permanent") {
            AudioManager.playBuffApply();
            player.itemUpgrades = player.itemUpgrades || {
                speed: 0,
                bagCapacity: 0,
                hp: 0,
                energy: 0,
                atk: 0,
                def: 0,
                atkSpeed: 0,
                skillHaste: 0,
            };
            if (spec.permanentType === "speed") {
                player.itemUpgrades.speed = Number(((player.itemUpgrades.speed || 0) + 0.15).toFixed(4));
                player.bonusStats.speed = (player.bonusStats.speed || 0) + 0.15;
                this.recalculateAllUpgradesAndStats(player);
                this.showPlayerNotice(player, `${spec.name} aktif! Kecepatan gerak bertambah 15% selama sesi ini.`);
            } else if (spec.permanentType === "capacity") {
                if (this.coopMode) {
                    this.sharedBagCapacityBonus = (this.sharedBagCapacityBonus || 0) + 4;
                } else {
                    player.itemUpgrades.bagCapacity = (player.itemUpgrades.bagCapacity || 0) + 4;
                }
                this.recalculateAllUpgradesAndStats(player);
                this.showPlayerNotice(player, `${spec.name} aktif! Kapasitas tas bertambah 4 selama sesi ini.`);
            } else if (spec.permanentType === "all_stats" && spec.bonuses) {
                const b = spec.bonuses;
                player.itemUpgrades.hp = (player.itemUpgrades.hp || 0) + (b.hp || 0);
                player.itemUpgrades.energy = (player.itemUpgrades.energy || 0) + (b.energy || 0);
                player.itemUpgrades.atk = (player.itemUpgrades.atk || 0) + (b.atk || 0);
                player.itemUpgrades.def = (player.itemUpgrades.def || 0) + (b.def || 0);
                player.itemUpgrades.speed = Number(((player.itemUpgrades.speed || 0) + (b.speed || 0)).toFixed(4));
                this.recalculateAllUpgradesAndStats(player);
                player.hp = Math.min(player.maxHp, (player.hp || 0) + (b.hp || 0));
                player.energy = Math.min(player.maxEnergy, (player.energy || 0) + (b.energy || 0));
                this.addCombatPopup(player.x, player.y, "hp", b.hp || 15, player.id);
                this.showPlayerNotice(player, `${spec.name} aktif! Seluruh status ksatria meningkat permanen!`);
            } else if (spec.permanentType === "combat_haste") {
                player.itemUpgrades.atkSpeed = Math.min(
                    0.6,
                    Number(((player.itemUpgrades.atkSpeed || 0) + (spec.atkSpeedBonus || 0.08)).toFixed(4)),
                );
                player.itemUpgrades.skillHaste = Math.min(
                    0.45,
                    Number(((player.itemUpgrades.skillHaste || 0) + (spec.skillHasteBonus || 0.06)).toFixed(4)),
                );
                this.recalculateAllUpgradesAndStats(player);
                this.showPlayerNotice(player, `${spec.name} aktif! Kecepatan serang & pemulihan skill meningkat permanen!`);
            } else if (["hp", "energy", "atk", "def"].includes(spec.permanentType)) {
                const bonus = Math.max(1, Number(spec.bonusAmount) || 0);
                player.itemUpgrades[spec.permanentType] = (player.itemUpgrades[spec.permanentType] || 0) + bonus;
                this.recalculateAllUpgradesAndStats(player);
                if (spec.permanentType === "hp") {
                    const hpBefore = player.hp || 0;
                    const heal = Math.max(0, Number(spec.healAmount) || bonus);
                    player.hp = Math.min(player.maxHp, hpBefore + heal);
                    this.addCombatPopup(player.x, player.y, "hp", Math.max(bonus, player.hp - hpBefore), player.id);
                    this.showPlayerNotice(player, `${spec.name} aktif! +${bonus} HP Maks permanen & pulih +${heal} HP.`);
                } else if (spec.permanentType === "energy") {
                    const energyBefore = player.energy || 0;
                    const heal = Math.max(0, Number(spec.healAmount) || bonus);
                    player.energy = Math.min(player.maxEnergy, energyBefore + heal);
                    this.addCombatPopup(player.x, player.y, "energy", Math.max(bonus, player.energy - energyBefore), player.id);
                    this.showPlayerNotice(player, `${spec.name} aktif! +${bonus} Energi Maks permanen & pulih +${heal} Energi.`);
                } else if (spec.permanentType === "atk") {
                    this.showPlayerNotice(player, `${spec.name} aktif! +${bonus} ATK dasar permanen.`);
                } else if (spec.permanentType === "def") {
                    this.showPlayerNotice(player, `${spec.name} aktif! +${bonus} DEF dasar permanen.`);
                }
            }
            this.scheduleEndlessSave(600);
            return true;
        }

        if (spec.type === "buff") {
            player.activeBuffs = player.activeBuffs || {};
            if (spec.buffType === "atk") {
                player.activeBuffs.atkUntil = now + spec.duration * 1000;
            } else if (spec.buffType === "def") {
                player.activeBuffs.defUntil = now + spec.duration * 1000;
            } else if (spec.buffType === "speed") {
                player.activeBuffs.speedUntil = now + spec.duration * 1000;
            } else if (spec.buffType === "regen") {
                player.activeBuffs.regenUntil = now + spec.duration * 1000;
                player.regenTimer = 0;
            } else if (spec.buffType === "atkSpeed") {
                player.activeBuffs.atkSpeedUntil = now + spec.duration * 1000;
            } else if (spec.buffType === "skillCooldown") {
                player.activeBuffs.skillCooldownUntil = now + spec.duration * 1000;
                if (player.skillReadyAt && player.skillReadyAt > now) {
                    const remaining = player.skillReadyAt - now;
                    player.skillReadyAt = now + Math.round(remaining * (spec.buffMult || 0.65));
                }
            } else if (spec.buffType === "neutralizeCounter") {
                player.activeBuffs.neutralizeCounterUntil = now + spec.duration * 1000;
            }
            AudioManager.playBuffApply();
            this.recordActiveItemTimer(player, spec.id, (spec.duration || 20) * 1000, "buff");
            this.showPlayerNotice(player, `Efek ${spec.name} aktif selama ${spec.duration} detik!`);
            return true;
        }

        if (spec.type === "debuff") {
            AudioManager.playDebuffApply();
            const radiusPx = Math.round((spec.radius || 3.5) * 42);
            let affected = 0;
            let bossImmuneCount = 0;
            (this.getEnemies(player) || []).forEach(enemy => {
                if (!enemy || enemy.hp <= 0) return;
                const dist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
                if (dist <= radiusPx) {
                    if (spec.debuffType === "sleep") {
                        affected += 1;
                        enemy.sleepUntil = now + spec.duration * 1000;
                    } else if (spec.debuffType === "root") {
                        affected += 1;
                        enemy.rootUntil = now + spec.duration * 1000;
                    } else if (spec.debuffType === "deoriented") {
                        affected += 1;
                        enemy.deorientedUntil = now + spec.duration * 1000;
                    } else if (spec.debuffType === "poison") {
                        affected += 1;
                        enemy.poisonTicks = Math.max(enemy.poisonTicks || 0, spec.duration || 10);
                        enemy.poisonTimer = 0;
                        enemy.poisonOwner = player;
                        const hpPart = enemy.isBoss ? (enemy.maxHp || 100) * 0.015 : (enemy.maxHp || 50) * 0.04;
                        enemy.poisonDps = Math.max(6, Math.round((player.atk || 14) * 0.35 + hpPart));
                    } else if (spec.debuffType === "hypnotize") {
                        if (enemy.isBoss) {
                            bossImmuneCount += 1;
                            enemy.deorientedUntil = Math.max(enemy.deorientedUntil || 0, now + 2500);
                        } else {
                            affected += 1;
                            enemy.hypnotizedUntil = now + (spec.duration || 15) * 1000;
                            enemy.hypnotizedBy = player;
                            enemy.aggroTarget = null;
                        }
                    }
                }
            });
            if (spec.debuffType === "hypnotize") {
                if (affected > 0) {
                    this.recordActiveItemTimer(player, spec.id, (spec.duration || 15) * 1000, "debuff");
                } else if (bossImmuneCount > 0) {
                    this.recordActiveItemTimer(player, spec.id, 2500, "debuff");
                }
                const bossText = bossImmuneCount > 0 ? " (Boss kebal & pusing 2.5d)" : "";
                this.showPlayerNotice(player, `${spec.name}! ${affected} musuh menjadi teman selama ${spec.duration}d${bossText}!`);
            } else {
                if (affected > 0) {
                    this.recordActiveItemTimer(player, spec.id, (spec.duration || 10) * 1000, "debuff");
                }
                this.showPlayerNotice(player, `Menggunakan ${spec.name}! ${affected} musuh terkena dampak!`);
            }
            return true;
        }

        if (spec.type === "revive" && this.coopMode) {
            const otherId = player.id === "P1" ? "P2" : "P1";
            const other = this.Players[otherId];
            if (other && other.isDowned) {
                const dist = Math.hypot(other.x - player.x, other.y - player.y);
                if (dist <= 75) {
                    other.isDowned = false;
                    other.depleted = false;
                    other.hp = Math.round(other.maxHp * 0.6);
                    other.energy = Math.round(other.maxEnergy * 0.6);
                    if (other.retryOverlay) {
                        other.retryOverlay.remove();
                        other.retryOverlay = null;
                    }
                    AudioManager.playLevelUp();
                    this.showPlayerNotice(player, `Ksatria ${otherId} berhasil dibangkitkan!`);
                    this.showPlayerNotice(other, `Dibangkitkan oleh ${player.id}!`);
                    this.syncTwoPlayerFaintOverlays();
                    return true;
                }
                this.showPlayerNotice(player, `Dekati ksatria ${otherId} untuk menolong!`);
            } else {
                this.showPlayerNotice(player, "Rekan ksatria dalam kondisi prima!");
            }
        }
        return false;
    },

    useBagItem(player, itemId) {
        if (!player) return false;
        const now = performance.now();
        if (player._lastItemUseAt && now - player._lastItemUseAt < 260) return false;
        const bag = this.coopMode ? this.sharedBag : player.bag;
        if (!bag || !bag[itemId] || bag[itemId] <= 0) return false;
        player._lastItemUseAt = now;
        const applied = this.applyItemEffect(player, itemId);
        if (!applied) return false;
        bag[itemId] -= 1;
        if (itemId === "buah-apel") {
            player.fruit = Math.max(0, player.fruit - 1);
        }
        this.updateStats();
        this.scheduleEndlessSave(600);
        return true;
    },

    isLosTileBlocked(maze, tx, ty, allowOverWater = false) {
        if (!maze || !maze.walkable) return false;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return true;
        const idx = ty * size + tx;
        const tile = maze.tiles ? maze.tiles[idx] : null;
        if (tile && (tile.outside || tile.type === "void")) return true;
        if (maze.walkable[idx]) {
            return Boolean(tile && tile.solid);
        }
        if (allowOverWater && tile) {
            return !(
                tile.type === "river" ||
                tile.type === "river-branch" ||
                tile.type === "bridge" ||
                tile.object === "lubang"
            );
        }
        return !(tile && tile.type === "bridge");
    },

    hasLineOfSight(maze, x1, y1, x2, y2, allowOverWater = false) {
        if (!maze || !maze.walkable) return true;
        const tx0 = Math.floor(x1 / 42);
        const ty0 = Math.floor(y1 / 42);
        if (this.isLosTileBlocked(maze, tx0, ty0, allowOverWater)) return false;

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        if (dist <= 1) return true;

        const stepSize = 4;
        const steps = Math.max(1, Math.ceil(dist / stepSize));
        let prevTx = tx0;
        let prevTy = ty0;

        for (let i = 1; i <= steps; i += 1) {
            const t = Math.min(1, (i * stepSize) / dist);
            const px = x1 + dx * t;
            const py = y1 + dy * t;
            const tx = Math.floor(px / 42);
            const ty = Math.floor(py / 42);
            if (this.isLosTileBlocked(maze, tx, ty, allowOverWater)) return false;
            if (tx !== prevTx && ty !== prevTy) {
                if (
                    this.isLosTileBlocked(maze, prevTx, ty, allowOverWater) &&
                    this.isLosTileBlocked(maze, tx, prevTy, allowOverWater)
                ) {
                    return false;
                }
            }
            prevTx = tx;
            prevTy = ty;
        }
        return true;
    },

    spawnProjectile(spec) {
        if (!spec) return null;
        const rawLen = Math.hypot(spec.dirX || 0, spec.dirY || 0);
        const dirX = rawLen > 0.001 ? spec.dirX / rawLen : 0;
        const dirY = rawLen > 0.001 ? spec.dirY / rawLen : 1;
        const targetOwner = spec.owner || spec.targetPlayer || null;
        const maze =
            spec.maze ||
            (spec.owner && spec.owner.maze) ||
            (spec.targetPlayer && spec.targetPlayer.maze) ||
            this.sharedMaze;
        let spawnX = spec.x;
        let spawnY = spec.y;
        if (
            spec.checkOriginX !== undefined &&
            spec.checkOriginY !== undefined &&
            !this.hasLineOfSight(maze, spec.checkOriginX, spec.checkOriginY, spawnX, spawnY, true)
        ) {
            spawnX = spec.checkOriginX;
            spawnY = spec.checkOriginY;
        }
        const list = this.getProjectiles(targetOwner);
        const projectile = {
            id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            kind: spec.kind || "archer-arrow",
            assetId: spec.assetId || "panah-ksatria",
            faction: spec.faction || "player",
            owner: spec.owner || null,
            targetPlayer: spec.targetPlayer || null,
            sourceEnemy: spec.sourceEnemy || null,
            ability: spec.ability || null,
            maze,
            x: spawnX,
            y: spawnY,
            originX: spawnX,
            originY: spawnY,
            dirX,
            dirY,
            speed: spec.speed || 420,
            maxRange: spec.maxRange || 360,
            hitRadius: spec.hitRadius || 18,
            size: spec.size || 26,
            atk: spec.atk || 14,
            pierce: Boolean(spec.pierce),
            hitIds: spec.pierce ? new Set() : null,
            aggroOnHit: Boolean(spec.aggroOnHit),
            traveled: 0,
            spinAngle: 0,
            createdAt: performance.now(),
        };
        list.push(projectile);
        if (list.length > 80) list.splice(0, list.length - 80);
        return projectile;
    },

    updateProjectiles(delta) {
        if (!this.isPlaying || !delta || delta <= 0) return;
        const stepBucket = (list, maze, players, enemies) => {
            if (!list || !list.length) return;
            for (let i = list.length - 1; i >= 0; i -= 1) {
                const proj = list[i];
                const projMaze = proj.maze || maze;
                const totalStep = (proj.speed || 420) * delta;
                const steps = Math.max(1, Math.ceil(totalStep / 4));
                const stepLen = totalStep / steps;
                let done = false;
                const enemyHitR = (proj.hitRadius || 18) + 12;
                const enemyHitRSq = enemyHitR * enemyHitR;
                const playerHitR = (proj.hitRadius || 16) + 14;
                const playerHitRSq = playerHitR * playerHitR;
                const perpX = -(proj.dirY || 0) * 3;
                const perpY = (proj.dirX || 0) * 3;
                let prevTx = Math.floor(proj.x / 42);
                let prevTy = Math.floor(proj.y / 42);

                for (let s = 0; s < steps; s += 1) {
                    proj.x += proj.dirX * stepLen;
                    proj.y += proj.dirY * stepLen;
                    proj.traveled += stepLen;
                    if (proj.kind === "goblin-rock") {
                        proj.spinAngle += (delta * 11) / steps;
                    }

                    const nextTx = Math.floor(proj.x / 42);
                    const nextTy = Math.floor(proj.y / 42);
                    const cornerBlocked =
                        nextTx !== prevTx &&
                        nextTy !== prevTy &&
                        this.isLosTileBlocked(projMaze, prevTx, nextTy, true) &&
                        this.isLosTileBlocked(projMaze, nextTx, prevTy, true);

                    if (
                        proj.traveled >= proj.maxRange ||
                        cornerBlocked ||
                        !this.isProjectileTilePassable(projMaze, proj.x, proj.y) ||
                        !this.isProjectileTilePassable(projMaze, proj.x + perpX, proj.y + perpY) ||
                        !this.isProjectileTilePassable(projMaze, proj.x - perpX, proj.y - perpY)
                    ) {
                        done = true;
                        break;
                    }
                    prevTx = nextTx;
                    prevTy = nextTy;

                    if (proj.faction === "player") {
                        const hitEnemies = [];
                        if (enemies && enemies.length) {
                            for (let eIdx = 0; eIdx < enemies.length; eIdx += 1) {
                                const enemy = enemies[eIdx];
                                if (!enemy || enemy.hp <= 0) continue;
                                if (proj.pierce && proj.hitIds && proj.hitIds.has(enemy.id)) continue;
                                const dx = enemy.x - proj.x;
                                const dy = enemy.y - proj.y;
                                if (
                                    dx * dx + dy * dy <= enemyHitRSq &&
                                    this.hasLineOfSight(projMaze, proj.x, proj.y, enemy.x, enemy.y, true)
                                ) {
                                    hitEnemies.push(enemy);
                                    if (!proj.pierce) break;
                                }
                            }
                        }
                        if (hitEnemies.length > 0) {
                            const attacker = proj.owner;
                            const nowTime = performance.now();
                            for (let hIdx = 0; hIdx < hitEnemies.length; hIdx += 1) {
                                const hitEnemy = hitEnemies[hIdx];
                                if (proj.pierce && proj.hitIds) proj.hitIds.add(hitEnemy.id);
                                const enemyDef = Math.round((hitEnemy.def || 0) * (hitEnemy.defBuffUntil > nowTime ? 1.5 : 1));
                                const matchup = this.getCombatMatchup(attacker, hitEnemy, false);
                                const damage = Math.max(
                                    1,
                                    Math.round(Math.max(1, (proj.atk || 14) - enemyDef) * (matchup.multiplier || 1)),
                                );
                                hitEnemy.hp = Math.max(0, hitEnemy.hp - damage);
                                this.addCombatPopup(
                                    hitEnemy.x,
                                    hitEnemy.y,
                                    "enemyDamage",
                                    damage,
                                    attacker ? attacker.id : null,
                                    matchup.relation,
                                );
                                AudioManager.playEnemyHit();
                                if (proj.aggroOnHit && attacker) {
                                    hitEnemy.aggroTarget = attacker;
                                }
                                const kbStep = proj.pierce ? 24 : 18;
                                const kbX = hitEnemy.x + proj.dirX * kbStep;
                                const kbY = hitEnemy.y + proj.dirY * kbStep;
                                if (this.canOccupy(projMaze, kbX, hitEnemy.y)) hitEnemy.x = kbX;
                                if (this.canOccupy(projMaze, hitEnemy.x, kbY)) hitEnemy.y = kbY;
                                if (hitEnemy.hp === 0) {
                                    this.defeatEnemy(hitEnemy, attacker);
                                }
                            }
                            if (!proj.pierce) {
                                done = true;
                                break;
                            }
                        }
                    } else if (proj.faction === "enemy") {
                        let hitPlayer = null;
                        if (players && players.length) {
                            for (let pIdx = 0; pIdx < players.length; pIdx += 1) {
                                const p = players[pIdx];
                                if (!p || p.depleted || p.isDowned || p.transitioning) continue;
                                const dx = p.x - proj.x;
                                const dy = p.y - proj.y;
                                if (
                                    dx * dx + dy * dy <= playerHitRSq &&
                                    this.hasLineOfSight(projMaze, proj.x, proj.y, p.x, p.y, true)
                                ) {
                                    hitPlayer = p;
                                    break;
                                }
                            }
                        }
                        if (hitPlayer) {
                            this.executeEnemyAbility(
                                proj.sourceEnemy || { atk: proj.atk || 16 },
                                hitPlayer,
                                proj.ability || {},
                            );
                            done = true;
                            break;
                        }
                    }
                }

                if (done) {
                    list.splice(i, 1);
                }
            }
        };

        if (this.coopMode) {
            const pList = [];
            if (this.Players.P1) pList.push(this.Players.P1);
            if (this.Players.P2) pList.push(this.Players.P2);
            stepBucket(this.getProjectiles(null), this.sharedMaze, pList, this.sharedEnemies || []);
            return;
        }
        const owners = Object.values(this.Players);
        for (let i = 0; i < owners.length; i += 1) {
            const owner = owners[i];
            if (!owner || owner.depleted || owner.isDowned || owner.transitioning) continue;
            stepBucket(this.getProjectiles(owner), owner.maze, [owner], this.getEnemies(owner));
        }
    },

    drawProjectiles(context, viewer) {
        const list = this.getProjectiles(viewer);
        if (!list || !list.length) return;
        const hasBounds = viewer && viewer.viewWidth > 0;
        const minX = hasBounds ? viewer.viewOffsetX - 64 : -Infinity;
        const maxX = hasBounds ? viewer.viewOffsetX + viewer.viewWidth + 64 : Infinity;
        const minY = hasBounds ? viewer.viewOffsetY - 64 : -Infinity;
        const maxY = hasBounds ? viewer.viewOffsetY + viewer.viewHeight + 64 : Infinity;

        for (let i = 0; i < list.length; i += 1) {
            const proj = list[i];
            if (
                (proj.x < minX || proj.x > maxX || proj.y < minY || proj.y > maxY) &&
                (proj.originX < minX || proj.originX > maxX || proj.originY < minY || proj.originY > maxY)
            ) {
                continue;
            }
            const angle = Math.atan2(proj.dirY || 0, proj.dirX || 1);
            const size = proj.size || 26;

            if (proj.kind === "root-net") {
                context.save();
                // Woody brown creeping root base from Golem to root tip
                context.strokeStyle = "#78350f";
                context.lineWidth = 6;
                context.lineCap = "round";
                context.beginPath();
                context.moveTo(proj.originX, proj.originY);
                context.lineTo(proj.x, proj.y);
                context.stroke();
                // Inner thorny green vine core
                context.strokeStyle = "#15803d";
                context.lineWidth = 3;
                context.beginPath();
                context.moveTo(proj.originX, proj.originY);
                context.lineTo(proj.x, proj.y);
                context.stroke();
                context.strokeStyle = "#4ade80";
                context.lineWidth = 1.6;
                context.setLineDash([5, 5]);
                context.beginPath();
                context.moveTo(proj.originX, proj.originY);
                context.lineTo(proj.x, proj.y);
                context.stroke();
                context.setLineDash([]);
                context.restore();
            }

            context.save();
            context.translate(proj.x, proj.y);

            if (proj.kind === "goblin-rock") {
                context.fillStyle = "rgba(0, 0, 0, 0.35)";
                context.beginPath();
                context.ellipse(0, 10, size * 0.38, size * 0.16, 0, 0, Math.PI * 2);
                context.fill();
            } else if (proj.kind === "archer-arrow" || proj.kind === "spear-storm") {
                context.rotate(angle);
                context.strokeStyle =
                    proj.kind === "spear-storm" ? "rgba(56, 189, 248, 0.85)" : "rgba(253, 224, 71, 0.52)";
                context.lineWidth = proj.kind === "spear-storm" ? 4.5 : 2.5;
                context.beginPath();
                context.moveTo(-size * (proj.kind === "spear-storm" ? 0.95 : 0.72), 0);
                context.lineTo(-size * 0.15, 0);
                context.stroke();
            }

            if (proj.kind === "goblin-rock") {
                context.rotate(proj.spinAngle || 0);
            } else if (proj.kind === "root-net") {
                context.rotate(angle * 0.35);
            }

            const img = this.getItemSpriteImage(proj.assetId);
            if (img && img.complete && img.naturalWidth > 0) {
                context.drawImage(img, -size / 2, -size / 2, size, size);
            } else if (proj.kind === "archer-arrow" || proj.kind === "spear-storm") {
                context.fillStyle = proj.kind === "spear-storm" ? "#38bdf8" : "#fde047";
                context.beginPath();
                context.moveTo(size * 0.45, 0);
                context.lineTo(-size * 0.35, -4);
                context.lineTo(-size * 0.35, 4);
                context.closePath();
                context.fill();
            } else if (proj.kind === "goblin-rock") {
                context.fillStyle = "#94a3b8";
                context.beginPath();
                context.arc(0, 0, size * 0.36, 0, Math.PI * 2);
                context.fill();
            } else {
                context.strokeStyle = "#4ade80";
                context.lineWidth = 2.5;
                context.strokeRect(-size * 0.32, -size * 0.32, size * 0.64, size * 0.64);
            }
            context.restore();
        }
    },

    isBossDefeated(player) {
        const enemyList = this.getEnemies(player);
        if (!enemyList || !enemyList.length) return true;
        return !enemyList.some(enemy => enemy && enemy.isBoss && enemy.hp > 0);
    },

    pickBalancedEnemyType(level, poolState) {
        const allowed =
            level <= 1
                ? ["slime-rimba"]
                : level === 2
                  ? ["slime-rimba", "goblin-pencuri"]
                  : ["slime-rimba", "goblin-pencuri", "golem-akar"];
        if (!poolState.bag || poolState.bag.length === 0) {
            poolState.bag = allowed.slice();
            for (let i = poolState.bag.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [poolState.bag[i], poolState.bag[j]] = [poolState.bag[j], poolState.bag[i]];
            }
        }
        return poolState.bag.pop();
    },

    pickBossEnemyType(level) {
        const bossOrder = ["golem-akar", "goblin-pencuri", "slime-rimba"];
        const bossCycle = Math.max(0, Math.floor((Math.max(1, Number(level) || 15) - 1) / 15));
        return bossOrder[bossCycle % bossOrder.length];
    },

    spawnEnemiesForStage(level, maze, targetPlayer = null) {
        const spawnedEnemies = [];
        const ownerTag = targetPlayer ? targetPlayer.id : this.coopMode ? "COOP" : "P1";
        if (!maze) {
            if (this.coopMode) {
                this.sharedEnemies = spawnedEnemies;
                this.enemies = spawnedEnemies;
            } else if (targetPlayer) {
                targetPlayer.enemies = spawnedEnemies;
                if (targetPlayer.id === "P1" || this.playerCount === 1) this.enemies = spawnedEnemies;
            } else {
                this.enemies = spawnedEnemies;
            }
            return spawnedEnemies;
        }
        const poolState = { bag: [] };
        const diff = Math.max(1, Math.min(5, Number(this.difficultyStars) || 1));
        const baseEnemies = 1 + diff; // 1 star=2, 2 star=3, 3 star=4, 4 star=5, 5 star=6
        const stageBonus = Math.floor((level - 1) / (diff <= 2 ? 3 : 2));
        const maxEnemies = diff === 1 ? 4 : diff === 2 ? 6 : diff === 3 ? 8 : diff === 4 ? 10 : 12;
        const effectiveMaxEnemies = maze.coopMode ? Math.min(14, maxEnemies + 3) : maxEnemies;
        let targetEnemyCount = Math.min(effectiveMaxEnemies, baseEnemies + stageBonus);
        const requiredDrops = maze.enemyDropCoinsCount || 0;
        const coopDropSlots = maze.coopMode ? Math.min(requiredDrops, Math.max(6, maxEnemies + 2)) : requiredDrops;
        if (targetEnemyCount < requiredDrops) {
            targetEnemyCount = coopDropSlots;
        }

        const size = maze.gridSize;
        let spawned = 0;
        let attempts = 0;
        while (spawned < targetEnemyCount && attempts < 320) {
            attempts += 1;
            const x = Math.floor(Math.random() * (size - 4)) + 2;
            const y = Math.floor(Math.random() * (size - 4)) + 2;
            const idx = y * size + x;
            const distStart = Math.abs(x - maze.start.x) + Math.abs(y - maze.start.y);

            const isNonRiver =
                !maze.tiles ||
                (maze.tiles[idx].type !== "river" &&
                    maze.tiles[idx].category !== "f" &&
                    maze.tiles[idx].category !== "g");
            const isNonBridge = !maze.tiles || maze.tiles[idx].type !== "bridge";
            const isReachable = maze.reachableMask ? Boolean(maze.reachableMask[idx]) : true;
            const canOccupy = this.canOccupy(maze, (x + 0.5) * 42, (y + 0.5) * 42);
            const walkNeighbors = [
                maze.walkable[(y - 1) * size + x],
                maze.walkable[(y + 1) * size + x],
                maze.walkable[y * size + (x - 1)],
                maze.walkable[y * size + (x + 1)],
            ].filter(Boolean).length;

            if (
                maze.walkable[idx] &&
                isNonRiver &&
                isNonBridge &&
                isReachable &&
                canOccupy &&
                walkNeighbors >= 2 &&
                distStart >= 6
            ) {
                const eType = this.pickBalancedEnemyType(level, poolState);
                const scaled = GameData.getScaledEnemy(eType, level, this.difficultyStars);
                spawnedEnemies.push({
                    id: `enemy_${ownerTag}_${spawned}_${Date.now()}`,
                    ...scaled,
                    attackCooldown: Math.round(1200 * (scaled.attackCooldownMult || 1)),
                    x: (x + 0.5) * 42,
                    y: (y + 0.5) * 42,
                    facing: "down",
                    state: "idle",
                    animTimer: 0,
                    animFrame: 0,
                    attackUntil: 0,
                    hitCooldown: 0,
                    rootUntil: 0,
                    sleepUntil: 0,
                    deorientedUntil: 0,
                    hypnotizedUntil: 0,
                    hypnotizedBy: null,
                    poisonTicks: 0,
                    poisonTimer: 0,
                    poisonDps: 0,
                    poisonOwner: null,
                    coinDropCount: 0,
                    hasCoinDrop: false,
                });
                if (window.App && typeof App.recordGlossaryDiscovery === "function") {
                    App.recordGlossaryDiscovery("enemies", `${eType}_evo${scaled.evoStage || 0}`);
                }
                spawned += 1;
            }
        }

        // Deterministic fallback scan guarantees solvable drops even on tight mazes
        if (spawnedEnemies.length < targetEnemyCount) {
            for (let pass = 0; pass < 2 && spawnedEnemies.length < targetEnemyCount; pass += 1) {
                const minDist = pass === 0 ? 5 : 2;
                const minNeighbors = pass === 0 ? 2 : 1;
                for (let y = 1; y < size - 1 && spawnedEnemies.length < targetEnemyCount; y += 1) {
                    for (let x = 1; x < size - 1 && spawnedEnemies.length < targetEnemyCount; x += 1) {
                        const idx = y * size + x;
                        const distStart = Math.abs(x - maze.start.x) + Math.abs(y - maze.start.y);
                        const tileSpec = maze.tiles ? maze.tiles[idx] : null;
                        const isNonRiver =
                            !tileSpec ||
                            (tileSpec.type !== "river" && tileSpec.category !== "f" && tileSpec.category !== "g");
                        const isNonBridge = !tileSpec || tileSpec.type !== "bridge";
                        const isReachable = maze.reachableMask ? Boolean(maze.reachableMask[idx]) : true;
                        const canOccupy = this.canOccupy(maze, (x + 0.5) * 42, (y + 0.5) * 42);
                        const walkNeighbors = [
                            maze.walkable[(y - 1) * size + x],
                            maze.walkable[(y + 1) * size + x],
                            maze.walkable[y * size + (x - 1)],
                            maze.walkable[y * size + (x + 1)],
                        ].filter(Boolean).length;
                        if (
                            maze.walkable[idx] &&
                            isNonRiver &&
                            isNonBridge &&
                            isReachable &&
                            canOccupy &&
                            walkNeighbors >= minNeighbors &&
                            distStart >= minDist
                        ) {
                            const wx = (x + 0.5) * 42;
                            const wy = (y + 0.5) * 42;
                            if (spawnedEnemies.some(e => Math.hypot(e.x - wx, e.y - wy) < 28)) continue;
                            const eType = this.pickBalancedEnemyType(level, poolState);
                            const scaled = GameData.getScaledEnemy(eType, level, this.difficultyStars);
                            spawnedEnemies.push({
                                id: `enemy_${ownerTag}_${spawnedEnemies.length}_${Date.now()}`,
                                ...scaled,
                                attackCooldown: Math.round(1200 * (scaled.attackCooldownMult || 1)),
                                x: wx,
                                y: wy,
                                facing: "down",
                                state: "idle",
                                animTimer: 0,
                                animFrame: 0,
                                attackUntil: 0,
                                hitCooldown: 0,
                                rootUntil: 0,
                                sleepUntil: 0,
                                deorientedUntil: 0,
                                hypnotizedUntil: 0,
                                hypnotizedBy: null,
                                poisonTicks: 0,
                                poisonTimer: 0,
                                poisonDps: 0,
                                poisonOwner: null,
                                coinDropCount: 0,
                                hasCoinDrop: false,
                            });
                            if (window.App && typeof App.recordGlossaryDiscovery === "function") {
                                App.recordGlossaryDiscovery("enemies", `${eType}_evo${scaled.evoStage || 0}`);
                            }
                        }
                    }
                }
            }
        }

        // Boss Stage Climax before each enemy evolution milestone (Stages 15, 30, 45, ...)
        const tierInfo =
            typeof GameData !== "undefined" && typeof GameData.getEnemyTierInfo === "function"
                ? GameData.getEnemyTierInfo(level)
                : { isBossStage: false };
        const bossActiveMode = this.gameMode === "endless" || this.gameMode === "time_trial";
        let spawnedBoss = null;
        if (tierInfo.isBossStage && bossActiveMode && typeof GameData.getScaledBossEnemy === "function") {
            let bestBossTile = null;
            let bestScore = -1;
            for (let y = 1; y < size - 1; y += 1) {
                for (let x = 1; x < size - 1; x += 1) {
                    const idx = y * size + x;
                    if (!maze.walkable[idx]) continue;
                    const tileSpec = maze.tiles ? maze.tiles[idx] : null;
                    const isNonRiver =
                        !tileSpec ||
                        (tileSpec.type !== "river" && tileSpec.category !== "f" && tileSpec.category !== "g");
                    const isNonBridge = !tileSpec || tileSpec.type !== "bridge";
                    const isReachable = maze.reachableMask ? Boolean(maze.reachableMask[idx]) : true;
                    if (!isNonRiver || !isNonBridge || !isReachable) continue;
                    const wx = (x + 0.5) * 42;
                    const wy = (y + 0.5) * 42;
                    if (!this.canOccupy(maze, wx, wy)) continue;
                    const distStart = Math.abs(x - maze.start.x) + Math.abs(y - maze.start.y);
                    const distGoal = maze.goal ? Math.abs(x - maze.goal.x) + Math.abs(y - maze.goal.y) : 10;
                    if (distStart < 4) continue;
                    const crowdedPenalty = spawnedEnemies.some(e => Math.hypot(e.x - wx, e.y - wy) < 36) ? -25 : 0;
                    const score = distStart * 1.4 - Math.abs(distGoal - 4) * 0.5 + crowdedPenalty;
                    if (score > bestScore) {
                        bestScore = score;
                        bestBossTile = { x, y, wx, wy };
                    }
                }
            }
            if (bestBossTile) {
                const bossType = this.pickBossEnemyType(level);
                const bossScaled = GameData.getScaledBossEnemy(bossType, level, this.difficultyStars);
                spawnedBoss = {
                    id: `enemy_${ownerTag}_boss_${level}_${Date.now()}`,
                    ...bossScaled,
                    isBoss: true,
                    attackCooldown: Math.round(1200 * (bossScaled.attackCooldownMult || 1)),
                    x: bestBossTile.wx,
                    y: bestBossTile.wy,
                    facing: "down",
                    state: "idle",
                    animTimer: 0,
                    animFrame: 0,
                    attackUntil: 0,
                    hitCooldown: 0,
                    rootUntil: 0,
                    sleepUntil: 0,
                    deorientedUntil: 0,
                    hypnotizedUntil: 0,
                    hypnotizedBy: null,
                    poisonTicks: 0,
                    poisonTimer: 0,
                    poisonDps: 0,
                    poisonOwner: null,
                    coinDropCount: 4 + (bossScaled.evoStage || 0),
                    hasCoinDrop: true,
                };
                if (window.App && typeof App.recordGlossaryDiscovery === "function") {
                    App.recordGlossaryDiscovery("enemies", `boss_${bossType}`);
                }
                spawnedEnemies.push(spawnedBoss);
                const notifyTarget = targetPlayer || this.Players.P1;
                if (this.coopMode) {
                    Object.values(this.Players).forEach(p => {
                        if (p) this.showPlayerNotice(p, `Stage Boss! Kalahkan ${bossScaled.name} & kumpulkan koin!`);
                    });
                } else if (notifyTarget) {
                    this.showPlayerNotice(notifyTarget, `Stage Boss! Kalahkan ${bossScaled.name} & kumpulkan koin!`);
                }
            }
        }

        // Distribute requiredDrops across non-boss enemies when present (Boss keeps guaranteed bonus coins)
        const dropRecipients = spawnedEnemies.filter(e => !e.isBoss);
        const targetDropPool = dropRecipients.length > 0 ? dropRecipients : spawnedEnemies;
        if (targetDropPool.length > 0 && requiredDrops > 0) {
            const enemyCount = targetDropPool.length;
            const basePerEnemy = Math.floor(requiredDrops / enemyCount);
            const remainder = requiredDrops % enemyCount;
            const indices = targetDropPool.map((_, i) => i);
            for (let i = indices.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[j]] = [indices[j], indices[i]];
            }
            const extraSet = new Set(indices.slice(0, remainder));
            targetDropPool.forEach((enemy, idx) => {
                const count = basePerEnemy + (extraSet.has(idx) ? 1 : 0);
                enemy.coinDropCount = count;
                if (enemy.isBoss && enemy.coinDropCount < 3) {
                    enemy.coinDropCount = 3;
                }
                enemy.hasCoinDrop = enemy.coinDropCount > 0;
            });
        }

        if (this.coopMode) {
            this.sharedEnemies = spawnedEnemies;
            this.enemies = spawnedEnemies;
            Object.values(this.Players).forEach(p => {
                if (p) p.enemies = spawnedEnemies;
            });
        } else if (targetPlayer) {
            targetPlayer.enemies = spawnedEnemies;
            if (targetPlayer.id === "P1" || this.playerCount === 1) {
                this.enemies = spawnedEnemies;
            }
        } else {
            this.enemies = spawnedEnemies;
        }
        return spawnedEnemies;
    },

    updateEnemies(delta) {
        if (!this.isPlaying) return;
        this.updateProjectiles(delta);
        const now = performance.now();
        this.updateSkillTelegraphs(now);
        if (this.coopMode) {
            if (!this.sharedEnemies || !this.sharedEnemies.length) return;
            this.updateEnemyGroup(this.sharedEnemies, Object.values(this.Players), this.sharedMaze, delta, now);
            return;
        }
        Object.values(this.Players).forEach(owner => {
            if (!owner || owner.depleted || owner.transitioning) return;
            const enemyList = this.getEnemies(owner);
            if (!enemyList || !enemyList.length) return;
            this.updateEnemyGroup(enemyList, [owner], owner.maze, delta, now);
        });
    },

    updateSkillTelegraphs(now = performance.now()) {
        if (!Array.isArray(this.skillTelegraphs) || !this.skillTelegraphs.length) return;
        for (let i = this.skillTelegraphs.length - 1; i >= 0; i -= 1) {
            const tg = this.skillTelegraphs[i];
            if (!tg) {
                this.skillTelegraphs.splice(i, 1);
                continue;
            }
            if (tg.faction === "player") {
                if (now >= (tg.expiresAt || tg.createdAt + 360)) {
                    this.skillTelegraphs.splice(i, 1);
                }
                continue;
            }
            const enemy = tg.sourceEnemy;
            if (!enemy || enemy.hp <= 0 || enemy.sleepUntil > now || enemy.hypnotizedUntil > now) {
                this.skillTelegraphs.splice(i, 1);
                continue;
            }
            tg.x = enemy.x;
            tg.y = enemy.y;
            if (now < tg.triggerAt) continue;

            const ult = tg.ult || enemy.ultimateSkill || {};
            const targetMaze = tg.maze || enemy._lastMaze || this.sharedMaze;
            const players = this.coopMode
                ? Object.values(this.Players)
                : Object.values(this.Players).filter(p => p && p.maze === targetMaze);

            if (tg.kind === "slime_nova_area") {
                AudioManager.playEnemyHit();
                const rad = tg.radius || ult.radius || 84;
                players.forEach(p => {
                    if (!p || p.depleted || p.isDowned || p.transitioning) return;
                    if (
                        Math.hypot(p.x - enemy.x, p.y - enemy.y) <= rad &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, p.x, p.y, false)
                    ) {
                        this.executeEnemyAbility(enemy, p, {
                            effect: ult.effect || "slow_attack",
                            duration: ult.duration || 5.0,
                            atkMult: 1.35,
                        });
                    }
                });
                this.skillTelegraphs.push({
                    kind: "hero-burst",
                    faction: "player",
                    maze: targetMaze,
                    x: enemy.x,
                    y: enemy.y,
                    radius: rad,
                    color: "#ef4444",
                    createdAt: now,
                    expiresAt: now + 260,
                });
            } else if (tg.kind === "goblin_rock_barrage") {
                AudioManager.playSwordSwing();
                const count = Math.max(3, ult.projectileCount || 3);
                const blindOffset = enemy.deorientedUntil > now ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.8) : 0;
                const centerAngle = Math.atan2(tg.dirY || 1, tg.dirX || 0) + blindOffset;
                const stepAngle = 0.24;
                const half = (count - 1) / 2;
                const primaryTarget = players[0] || this.Players.P1;
                for (let idx = 0; idx < count; idx += 1) {
                    const ang = centerAngle + (idx - half) * stepAngle;
                    const dirX = Math.cos(ang);
                    const dirY = Math.sin(ang);
                    const spawnX = enemy.x + dirX * 14;
                    const spawnY = enemy.y + dirY * 14;
                    const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true);
                    this.spawnProjectile({
                        kind: "goblin-rock",
                        assetId: "batu-goblin",
                        faction: "enemy",
                        sourceEnemy: enemy,
                        ability: { effect: ult.effect || "dizzy", duration: ult.duration || 3.5, atkMult: 1.0 },
                        targetPlayer: primaryTarget,
                        maze: targetMaze,
                        x: clearSpawn ? spawnX : enemy.x,
                        y: clearSpawn ? spawnY : enemy.y,
                        checkOriginX: enemy.x,
                        checkOriginY: enemy.y,
                        dirX,
                        dirY,
                        speed: 315,
                        maxRange: 440,
                        hitRadius: 16,
                        size: enemy.isBoss ? 28 : 24,
                        atk: Math.round((enemy.atk || 16) * 0.95),
                    });
                }
            } else if (tg.kind === "golem_quake_roots") {
                AudioManager.playDebuffApply();
                enemy.defBuffUntil = now + ((ult.shieldDuration || 4.0) * 1000);
                const primaryTarget = players[0] || this.Players.P1;
                const cardinals = [
                    [1, 0],
                    [-1, 0],
                    [0, 1],
                    [0, -1],
                ];
                cardinals.forEach(([dirX, dirY]) => {
                    const spawnX = enemy.x + dirX * 14;
                    const spawnY = enemy.y + dirY * 14;
                    const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true);
                    this.spawnProjectile({
                        kind: "root-net",
                        assetId: "jaring-akar",
                        faction: "enemy",
                        sourceEnemy: enemy,
                        ability: { effect: ult.effect || "root", duration: ult.duration || 2.0, atkMult: 1.05 },
                        targetPlayer: primaryTarget,
                        maze: targetMaze,
                        x: clearSpawn ? spawnX : enemy.x,
                        y: clearSpawn ? spawnY : enemy.y,
                        checkOriginX: enemy.x,
                        checkOriginY: enemy.y,
                        dirX,
                        dirY,
                        speed: 355,
                        maxRange: ult.range || 156,
                        hitRadius: 18,
                        size: enemy.isBoss ? 32 : 28,
                        atk: enemy.atk || 18,
                    });
                });
            }

            this.skillTelegraphs.splice(i, 1);
        }
    },

    drawSkillTelegraphs(context, viewer) {
        if (!Array.isArray(this.skillTelegraphs) || !this.skillTelegraphs.length) return;
        const now = performance.now();
        const viewerMaze = viewer && viewer.maze;
        for (let i = 0; i < this.skillTelegraphs.length; i += 1) {
            const tg = this.skillTelegraphs[i];
            if (!tg) continue;
            if (!this.coopMode && tg.maze && viewerMaze && tg.maze !== viewerMaze) continue;

            context.save();
            if (tg.faction === "player") {
                const dur = Math.max(1, (tg.expiresAt || tg.createdAt + 360) - tg.createdAt);
                const prog = Math.max(0, Math.min(1, (now - tg.createdAt) / dur));
                context.globalAlpha = (1 - prog) * 0.65;
                context.strokeStyle = tg.color || "#fde047";
                context.fillStyle = tg.color || "#fde047";
                context.lineWidth = 3;
                context.beginPath();
                context.arc(tg.x, tg.y, (tg.radius || 64) * (0.55 + prog * 0.45), 0, Math.PI * 2);
                context.stroke();
                context.globalAlpha = (1 - prog) * 0.2;
                context.fill();
            } else {
                const total = Math.max(1, tg.triggerAt - tg.createdAt);
                const prog = Math.max(0, Math.min(1, (now - tg.createdAt) / total));
                const pulse = 0.55 + Math.sin(now / 55) * 0.25;
                if (tg.kind === "goblin_rock_barrage") {
                    const angle = Math.atan2(tg.dirY || 1, tg.dirX || 0);
                    const spread = ((tg.ult && tg.ult.projectileCount) || 3) >= 5 ? 0.56 : 0.34;
                    const coneLen = 190;
                    context.fillStyle = `rgba(239, 68, 68, ${0.14 + prog * 0.18})`;
                    context.strokeStyle = `rgba(251, 191, 36, ${pulse})`;
                    context.lineWidth = 2;
                    context.beginPath();
                    context.moveTo(tg.x, tg.y);
                    context.arc(tg.x, tg.y, coneLen, angle - spread, angle + spread);
                    context.closePath();
                    context.fill();
                    context.stroke();
                } else if (tg.kind === "golem_quake_roots") {
                    const armLen = tg.range || 140;
                    context.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
                    context.lineWidth = 10;
                    context.lineCap = "round";
                    context.beginPath();
                    context.moveTo(tg.x - armLen, tg.y);
                    context.lineTo(tg.x + armLen, tg.y);
                    context.moveTo(tg.x, tg.y - armLen);
                    context.lineTo(tg.x, tg.y + armLen);
                    context.stroke();
                    context.strokeStyle = "rgba(250, 204, 21, 0.85)";
                    context.lineWidth = 2;
                    context.beginPath();
                    context.arc(tg.x, tg.y, 28 * prog + 12, 0, Math.PI * 2);
                    context.stroke();
                } else {
                    const rad = tg.radius || 84;
                    context.fillStyle = `rgba(239, 68, 68, ${0.15 + prog * 0.2})`;
                    context.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
                    context.lineWidth = 2.5;
                    context.beginPath();
                    context.arc(tg.x, tg.y, rad, 0, Math.PI * 2);
                    context.fill();
                    context.stroke();
                    context.beginPath();
                    context.arc(tg.x, tg.y, rad * prog, 0, Math.PI * 2);
                    context.strokeStyle = "rgba(239, 68, 68, 0.85)";
                    context.stroke();
                }
            }
            context.restore();
        }
    },

    ensureEnemyBfsScratch(size) {
        const total = size * size;
        if (!this._enemyBfsScratch || this._enemyBfsScratch.total !== total) {
            this._enemyBfsScratch = {
                total,
                visited: new Uint8Array(total),
                queueX: new Int16Array(total),
                queueY: new Int16Array(total),
                firstDir: new Int8Array(total),
            };
        }
        return this._enemyBfsScratch;
    },

    findEnemyNextStep(maze, startX, startY, goalX, goalY, maxNodes = 480) {
        if (!maze || !maze.walkable) return null;
        if (startX === goalX && startY === goalY) return null;
        const size = maze.gridSize || 30;
        if (
            startX < 0 ||
            startX >= size ||
            startY < 0 ||
            startY >= size ||
            goalX < 0 ||
            goalX >= size ||
            goalY < 0 ||
            goalY >= size
        ) {
            return null;
        }
        const scratch = this.ensureEnemyBfsScratch(size);
        const visited = scratch.visited;
        visited.fill(0);
        const qx = scratch.queueX;
        const qy = scratch.queueY;
        const fdir = scratch.firstDir;
        const walkable = maze.walkable;
        const tiles = maze.tiles;

        const dxs = [0, 0, -1, 1];
        const dys = [-1, 1, 0, 0];

        let head = 0;
        let tail = 0;
        visited[startY * size + startX] = 1;
        qx[tail] = startX;
        qy[tail] = startY;
        fdir[tail] = -1;
        tail += 1;

        while (head < tail && head < maxNodes) {
            const cx = qx[head];
            const cy = qy[head];
            const cFirst = fdir[head];
            head += 1;
            if (cx === goalX && cy === goalY && cFirst >= 0) {
                return { tx: startX + dxs[cFirst], ty: startY + dys[cFirst] };
            }
            for (let d = 0; d < 4; d += 1) {
                const nx = cx + dxs[d];
                const ny = cy + dys[d];
                if (nx <= 0 || nx >= size - 1 || ny <= 0 || ny >= size - 1) continue;
                const nIdx = ny * size + nx;
                if (visited[nIdx] || !walkable[nIdx]) continue;
                const tSpec = tiles ? tiles[nIdx] : null;
                if (tSpec && (tSpec.solid || tSpec.outside || tSpec.type === "void")) continue;
                visited[nIdx] = 1;
                qx[tail] = nx;
                qy[tail] = ny;
                fdir[tail] = cFirst >= 0 ? cFirst : d;
                tail += 1;
            }
        }
        return null;
    },

    pickEnemyPatrolTile(maze, startX, startY) {
        if (!maze || !maze.walkable) return null;
        const size = maze.gridSize || 30;
        const walkable = maze.walkable;
        const tiles = maze.tiles;
        for (let attempt = 0; attempt < 18; attempt += 1) {
            const rx = Math.max(1, Math.min(size - 2, startX + Math.floor(Math.random() * 13) - 6));
            const ry = Math.max(1, Math.min(size - 2, startY + Math.floor(Math.random() * 13) - 6));
            if (rx === startX && ry === startY) continue;
            const idx = ry * size + rx;
            if (!walkable[idx]) continue;
            const tSpec = tiles ? tiles[idx] : null;
            if (tSpec && (tSpec.solid || tSpec.outside || tSpec.type === "void" || tSpec.type === "bridge")) continue;
            if (maze.reachableMask && !maze.reachableMask[idx]) continue;
            if (this.canOccupy(maze, (rx + 0.5) * 42, (ry + 0.5) * 42)) {
                return { tx: rx, ty: ry };
            }
        }
        const dxs = [1, -1, 0, 0];
        const dys = [0, 0, 1, -1];
        for (let d = 0; d < 4; d += 1) {
            const nx = startX + dxs[d];
            const ny = startY + dys[d];
            if (nx <= 0 || nx >= size - 1 || ny <= 0 || ny >= size - 1) continue;
            const idx = ny * size + nx;
            const tSpec = tiles ? tiles[idx] : null;
            if (walkable[idx] && (!tSpec || (!tSpec.solid && !tSpec.outside))) {
                return { tx: nx, ty: ny };
            }
        }
        return null;
    },

    steerEnemyTowardPoint(enemy, maze, targetX, targetY, moveDist) {
        if (!enemy || !maze || moveDist <= 0) return false;
        const dx = targetX - enemy.x;
        const dy = targetY - enemy.y;
        const len = Math.hypot(dx, dy);
        if (len < 0.5) return false;

        const vx = dx / len;
        const vy = dy / len;
        const stepX = vx * moveDist;
        const stepY = vy * moveDist;
        const startX = enemy.x;
        const startY = enemy.y;

        if (this.canOccupy(maze, enemy.x + stepX, enemy.y)) enemy.x += stepX;
        if (this.canOccupy(maze, enemy.x, enemy.y + stepY)) enemy.y += stepY;

        let movedDist = Math.hypot(enemy.x - startX, enemy.y - startY);

        // Corner-center assist: gently center perpendicular axis inside the 42px tile so enemies slide around corners cleanly
        if (movedDist < moveDist * 0.35) {
            const tileCenterX = (Math.floor(enemy.x / 42) + 0.5) * 42;
            const tileCenterY = (Math.floor(enemy.y / 42) + 0.5) * 42;
            if (Math.abs(stepX) >= Math.abs(stepY) && Math.abs(enemy.x - startX) < moveDist * 0.25) {
                const offY = tileCenterY - enemy.y;
                if (Math.abs(offY) > 1.5) {
                    const nudgeY = enemy.y + Math.sign(offY) * Math.min(Math.abs(offY), moveDist * 0.9);
                    if (this.canOccupy(maze, enemy.x, nudgeY)) enemy.y = nudgeY;
                }
            } else if (Math.abs(enemy.y - startY) < moveDist * 0.25) {
                const offX = tileCenterX - enemy.x;
                if (Math.abs(offX) > 1.5) {
                    const nudgeX = enemy.x + Math.sign(offX) * Math.min(Math.abs(offX), moveDist * 0.9);
                    if (this.canOccupy(maze, nudgeX, enemy.y)) enemy.x = nudgeX;
                }
            }
            movedDist = Math.hypot(enemy.x - startX, enemy.y - startY);
        }

        if (movedDist > 0.01) {
            const mdx = enemy.x - startX;
            const mdy = enemy.y - startY;
            if (Math.abs(mdx) > Math.abs(mdy)) {
                enemy.facing = mdx > 0 ? "right" : "left";
            } else {
                enemy.facing = mdy > 0 ? "down" : "up";
            }
            return true;
        }
        return false;
    },

    updateEnemyGroup(enemyList, targetPlayers, defaultMaze, delta, now) {
        if (!enemyList || !enemyList.length) return;
        const validTargets = [];
        if (targetPlayers) {
            for (let i = 0; i < targetPlayers.length; i += 1) {
                const p = targetPlayers[i];
                if (p && !p.depleted && !p.isDowned && !p.transitioning) validTargets.push(p);
            }
        }
        if (!validTargets.length) {
            for (let i = 0; i < enemyList.length; i += 1) {
                const e = enemyList[i];
                e.animTimer = (e.animTimer || 0) + delta;
                if (e.hp > 0) e.state = "idle";
            }
            return;
        }
        const isEndless = this.gameMode === "endless";
        for (let i = 0; i < enemyList.length; i += 1) {
            const enemy = enemyList[i];
            enemy.animTimer = (enemy.animTimer || 0) + delta;
            if (enemy.hp <= 0) continue;

            // Enemy Poison DoT ticks
            if (enemy.poisonTicks && enemy.poisonTicks > 0) {
                enemy.poisonTimer = (enemy.poisonTimer || 0) + delta;
                if (enemy.poisonTimer >= 1.0) {
                    enemy.poisonTimer -= 1.0;
                    enemy.poisonTicks -= 1;
                    const pDmg = Math.max(1, enemy.poisonDps || 6);
                    enemy.hp = Math.max(0, enemy.hp - pDmg);
                    const creditPlayer = enemy.poisonOwner || validTargets[0] || this.Players.P1;
                    this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", pDmg, creditPlayer ? creditPlayer.id : null, "strong");
                    if (enemy.hp === 0) {
                        this.defeatEnemy(enemy, creditPlayer);
                        continue;
                    }
                }
            }

            if (enemy.sleepUntil > now) {
                enemy.state = "idle";
                continue;
            }
            const isRooted = enemy.rootUntil > now;

            // Hypnotized Ally AI: targets and fights other non-hypnotized enemies
            if (enemy.hypnotizedUntil > now) {
                const allyOwner = enemy.hypnotizedBy || validTargets[0] || this.Players.P1;
                const allyMaze = (allyOwner && allyOwner.maze) || defaultMaze || this.sharedMaze;
                let foe = null;
                let foeDist = Infinity;
                for (let j = 0; j < enemyList.length; j += 1) {
                    const other = enemyList[j];
                    if (!other || other === enemy || other.hp <= 0 || other.hypnotizedUntil > now) continue;
                    const d = Math.hypot(other.x - enemy.x, other.y - enemy.y);
                    if (d < foeDist) {
                        foeDist = d;
                        foe = other;
                    }
                }
                if (foe && allyMaze) {
                    if (!isRooted && foeDist > 24 && enemy.attackUntil <= now) {
                        const moveDist = 45 * enemy.speed * 1.1 * delta;
                        const moved = this.steerEnemyTowardPoint(enemy, allyMaze, foe.x, foe.y, moveDist);
                        enemy.state = moved ? "walk" : "idle";
                    } else if (foeDist <= 28 && (!enemy.hitCooldown || now > enemy.hitCooldown)) {
                        enemy.hitCooldown = now + (enemy.attackCooldown || 1100);
                        enemy.attackUntil = now + 340;
                        enemy.state = "attack";
                        const allyDmg = Math.max(2, Math.round((enemy.atk || 10) * 1.15 - (foe.def || 0) * 0.55));
                        foe.hp = Math.max(0, foe.hp - allyDmg);
                        this.addCombatPopup(foe.x, foe.y, "enemyDamage", allyDmg, allyOwner ? allyOwner.id : null, "strong");
                        AudioManager.playEnemyHit();
                        if (foe.hp === 0) {
                            this.defeatEnemy(foe, allyOwner);
                        }
                    } else {
                        enemy.state = enemy.attackUntil > now ? "attack" : "idle";
                    }
                } else {
                    enemy.state = "idle";
                }
                continue;
            }
            const abilityType = enemy.specialAbility ? enemy.specialAbility.type : null;
            const maxSenseDist = abilityType === "throw_rock_dizzy" ? 420 : isEndless ? 210 : 147;
            const maxSenseDistSq = maxSenseDist * maxSenseDist;
            const allowRangedLos = abilityType === "throw_rock_dizzy" || abilityType === "root_thrust_paralyze";
            const enemyTx = Math.floor(enemy.x / 42);
            const enemyTy = Math.floor(enemy.y / 42);

            let targetPlayer = null;
            let targetDist = Infinity;

            // Prioritize aggro target if set (from archer's arrow hit) within this arena's players
            if (
                enemy.aggroTarget &&
                !enemy.aggroTarget.depleted &&
                !enemy.aggroTarget.isDowned &&
                !enemy.aggroTarget.transitioning &&
                validTargets.includes(enemy.aggroTarget)
            ) {
                targetPlayer = enemy.aggroTarget;
                targetDist = Math.hypot(targetPlayer.x - enemy.x, targetPlayer.y - enemy.y);
            } else {
                for (let t = 0; t < validTargets.length; t += 1) {
                    const p = validTargets[t];
                    const dx = p.x - enemy.x;
                    const dy = p.y - enemy.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq >= maxSenseDistSq) continue;
                    const dist = Math.sqrt(distSq);
                    if (dist >= targetDist) continue;
                    const targetMaze = p.maze || defaultMaze || this.sharedMaze;
                    const pTx = Math.floor(p.x / 42);
                    const pTy = Math.floor(p.y / 42);
                    const needLosRefresh =
                        !enemy._losCache ||
                        enemy._losCache.targetId !== p.id ||
                        enemy._losCache.ex !== enemyTx ||
                        enemy._losCache.ey !== enemyTy ||
                        enemy._losCache.px !== pTx ||
                        enemy._losCache.py !== pTy ||
                        now - enemy._losCache.at >= 80;
                    let hasDirectLos;
                    if (needLosRefresh) {
                        hasDirectLos = this.hasLineOfSight(
                            targetMaze,
                            enemy.x,
                            enemy.y,
                            p.x,
                            p.y,
                            allowRangedLos,
                        );
                        enemy._losCache = {
                            targetId: p.id,
                            ok: hasDirectLos,
                            ex: enemyTx,
                            ey: enemyTy,
                            px: pTx,
                            py: pTy,
                            at: now,
                        };
                    } else {
                        hasDirectLos = enemy._losCache.ok;
                    }
                    if (hasDirectLos) {
                        targetDist = dist;
                        targetPlayer = p;
                    }
                }
            }

            if (!targetPlayer) {
                if (isEndless && !isRooted && enemy.attackUntil <= now) {
                    const patrolMaze = defaultMaze || (validTargets[0] && validTargets[0].maze) || this.sharedMaze;
                    if (patrolMaze && now >= (enemy._patrolWaitUntil || 0)) {
                        const moveDist = 45 * enemy.speed * 0.72 * delta;
                        if (
                            !enemy._patrolTarget ||
                            (enemy._patrolTarget.tx === enemyTx && enemy._patrolTarget.ty === enemyTy)
                        ) {
                            if (enemy._patrolTarget) {
                                enemy._patrolWaitUntil = now + 700 + Math.random() * 700;
                                enemy._patrolTarget = null;
                                enemy._aiNextTile = null;
                                enemy.state = "idle";
                                continue;
                            }
                            enemy._patrolTarget = this.pickEnemyPatrolTile(patrolMaze, enemyTx, enemyTy);
                            enemy._aiNextTile = null;
                        }
                        if (enemy._patrolTarget) {
                            const needBfs =
                                !enemy._aiNextTile ||
                                (enemy._aiNextTile.tx === enemyTx && enemy._aiNextTile.ty === enemyTy) ||
                                now - (enemy._aiBfsAt || 0) >= 420;
                            if (needBfs) {
                                enemy._aiNextTile = this.findEnemyNextStep(
                                    patrolMaze,
                                    enemyTx,
                                    enemyTy,
                                    enemy._patrolTarget.tx,
                                    enemy._patrolTarget.ty,
                                    320,
                                );
                                enemy._aiBfsAt = now;
                            }
                            const navTile = enemy._aiNextTile || enemy._patrolTarget;
                            const navX = (navTile.tx + 0.5) * 42;
                            const navY = (navTile.ty + 0.5) * 42;
                            const patMoved = this.steerEnemyTowardPoint(enemy, patrolMaze, navX, navY, moveDist);
                            if (patMoved) {
                                enemy._aiStuckTime = 0;
                                enemy.state = "walk";
                            } else {
                                enemy._aiStuckTime = (enemy._aiStuckTime || 0) + delta;
                                if (enemy._aiStuckTime >= 0.35) {
                                    enemy._aiStuckTime = 0;
                                    enemy._patrolTarget = this.pickEnemyPatrolTile(patrolMaze, enemyTx, enemyTy);
                                    enemy._aiNextTile = null;
                                }
                                enemy.state = "idle";
                            }
                            continue;
                        }
                    }
                }
                enemy.state = "idle";
                continue;
            }

            // Check Endless Evo 2 / Boss Ultimate Skill (0.75s warning telegraph)
            const targetMaze = targetPlayer.maze || defaultMaze || this.sharedMaze;
            enemy._lastMaze = targetMaze;
            if (
                isEndless &&
                enemy.ultimateSkill &&
                now > (enemy.nextUltimateAt || 0) &&
                now > (enemy.telegraphBusyUntil || 0)
            ) {
                const ult = enemy.ultimateSkill;
                const udx = targetPlayer.x - enemy.x;
                const udy = targetPlayer.y - enemy.y;
                const uLen = Math.hypot(udx, udy) || 1;
                let canTelegraph = false;
                if (ult.type === "slime_nova_area" && targetDist <= (ult.radius || 84)) {
                    canTelegraph = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false);
                } else if (ult.type === "goblin_rock_barrage" && targetDist >= 64 && targetDist <= 400) {
                    canTelegraph = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true);
                } else if (ult.type === "golem_quake_roots" && targetDist <= (ult.range || 156)) {
                    canTelegraph = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true);
                }
                if (canTelegraph) {
                    enemy.facing =
                        Math.abs(udx) > Math.abs(udy) ? (udx > 0 ? "right" : "left") : udy > 0 ? "down" : "up";
                    enemy.nextUltimateAt = now + (ult.cooldown || 9.0) * 1000;
                    enemy.telegraphBusyUntil = now + 800;
                    enemy.attackUntil = now + 850;
                    enemy.state = "attack";
                    AudioManager.playDebuffApply();
                    this.skillTelegraphs.push({
                        kind: ult.type,
                        faction: "enemy",
                        sourceEnemy: enemy,
                        ult,
                        maze: targetMaze,
                        x: enemy.x,
                        y: enemy.y,
                        dirX: udx / uLen,
                        dirY: udy / uLen,
                        radius: ult.radius || 84,
                        range: ult.range || 156,
                        createdAt: now,
                        triggerAt: now + 750,
                    });
                    continue;
                }
            }

            if (now <= (enemy.telegraphBusyUntil || 0)) {
                enemy.state = "attack";
                continue;
            }

            // Check Evolution / Boss Special Ability
            if (enemy.specialAbility && now > (enemy.nextAbilityAt || 0)) {
                const ability = enemy.specialAbility;
                const pdx = targetPlayer.x - enemy.x;
                const pdy = targetPlayer.y - enemy.y;
                if (ability.type === "wide_slam_root" && targetDist <= 88) {
                    if (this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false)) {
                        enemy.nextAbilityAt = now + ((ability.cooldown || 5.0) * 1000);
                        enemy.attackUntil = now + 400;
                        enemy.state = "attack";
                        if (enemy.deorientedUntil > now && Math.random() < 0.75) {
                            AudioManager.playSwordSwing();
                            this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", 0, targetPlayer.id);
                        } else {
                            this.executeEnemyAbility(enemy, targetPlayer, ability);
                        }
                        continue;
                    }
                } else if (ability.type === "throw_rock_dizzy" && targetDist >= 92 && targetDist <= 420) {
                    if (this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true)) {
                        const pLen = Math.hypot(pdx, pdy) || 1;
                        const blindOffset = enemy.deorientedUntil > now ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.9) : 0;
                        const aimAngle = Math.atan2(pdy, pdx) + blindOffset;
                        const aimDx = Math.cos(aimAngle);
                        const aimDy = Math.sin(aimAngle);
                        const spawnX = enemy.x + aimDx * 14;
                        const spawnY = enemy.y + aimDy * 14;
                        const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true);
                        enemy.facing = Math.abs(aimDx) > Math.abs(aimDy) ? (aimDx > 0 ? "right" : "left") : (aimDy > 0 ? "down" : "up");
                        enemy.nextAbilityAt = now + ((ability.cooldown || 5.5) * 1000);
                        enemy.attackUntil = now + 400;
                        enemy.state = "attack";
                        AudioManager.playSwordSwing();
                        this.spawnProjectile({
                            kind: "goblin-rock",
                            assetId: "batu-goblin",
                            faction: "enemy",
                            sourceEnemy: enemy,
                            ability,
                            targetPlayer,
                            maze: targetMaze,
                            x: clearSpawn ? spawnX : enemy.x,
                            y: clearSpawn ? spawnY : enemy.y,
                            checkOriginX: enemy.x,
                            checkOriginY: enemy.y,
                            dirX: aimDx,
                            dirY: aimDy,
                            speed: 295,
                            maxRange: 440,
                            hitRadius: 16,
                            size: enemy.isBoss ? 28 : 24,
                            atk: enemy.atk,
                        });
                        continue;
                    }
                } else if (ability.type === "root_thrust_paralyze" && targetDist <= 136) {
                    if (this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true)) {
                        const pLen = Math.hypot(pdx, pdy) || 1;
                        const blindOffset = enemy.deorientedUntil > now ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.9) : 0;
                        const aimAngle = Math.atan2(pdy, pdx) + blindOffset;
                        const aimDx = Math.cos(aimAngle);
                        const aimDy = Math.sin(aimAngle);
                        const spawnX = enemy.x + aimDx * 14;
                        const spawnY = enemy.y + aimDy * 14;
                        const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true);
                        enemy.facing = Math.abs(aimDx) > Math.abs(aimDy) ? (aimDx > 0 ? "right" : "left") : (aimDy > 0 ? "down" : "up");
                        enemy.nextAbilityAt = now + ((ability.cooldown || 6.0) * 1000);
                        enemy.attackUntil = now + 480;
                        enemy.state = "attack";
                        AudioManager.playDebuffApply();
                        this.spawnProjectile({
                            kind: "root-net",
                            assetId: "jaring-akar",
                            faction: "enemy",
                            sourceEnemy: enemy,
                            ability,
                            targetPlayer,
                            maze: targetMaze,
                            x: clearSpawn ? spawnX : enemy.x,
                            y: clearSpawn ? spawnY : enemy.y,
                            checkOriginX: enemy.x,
                            checkOriginY: enemy.y,
                            dirX: aimDx,
                            dirY: aimDy,
                            speed: 345,
                            maxRange: 142,
                            hitRadius: 18,
                            size: enemy.isBoss ? 32 : 28,
                            atk: enemy.atk,
                        });
                        continue;
                    }
                }
            }

            let moved = false;
            if (enemy.attackUntil > now) {
                enemy.state = "attack";
            } else if (!isRooted && targetDist > 22) {
                const moveDist = 45 * enemy.speed * delta;
                if (isEndless) {
                    const directWalkLos =
                        targetDist <= 180 &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false);
                    let steerX = targetPlayer.x;
                    let steerY = targetPlayer.y;
                    if (!directWalkLos) {
                        const pTx = Math.floor(targetPlayer.x / 42);
                        const pTy = Math.floor(targetPlayer.y / 42);
                        const needBfs =
                            !enemy._aiNextTile ||
                            (enemy._aiNextTile.tx === enemyTx && enemy._aiNextTile.ty === enemyTy) ||
                            enemy._aiGoalTx !== pTx ||
                            enemy._aiGoalTy !== pTy ||
                            now - (enemy._aiBfsAt || 0) >= 280;
                        if (needBfs) {
                            enemy._aiNextTile = this.findEnemyNextStep(
                                targetMaze,
                                enemyTx,
                                enemyTy,
                                pTx,
                                pTy,
                                480,
                            );
                            enemy._aiGoalTx = pTx;
                            enemy._aiGoalTy = pTy;
                            enemy._aiBfsAt = now;
                        }
                        if (enemy._aiNextTile) {
                            steerX = (enemy._aiNextTile.tx + 0.5) * 42;
                            steerY = (enemy._aiNextTile.ty + 0.5) * 42;
                        }
                    } else {
                        enemy._aiNextTile = null;
                    }
                    moved = this.steerEnemyTowardPoint(enemy, targetMaze, steerX, steerY, moveDist);
                    if (!moved) {
                        enemy._aiStuckTime = (enemy._aiStuckTime || 0) + delta;
                        if (enemy._aiStuckTime >= 0.35) {
                            enemy._aiStuckTime = 0;
                            enemy._aiNextTile = null;
                            enemy._aiBfsAt = 0;
                        }
                    } else {
                        enemy._aiStuckTime = 0;
                    }
                    enemy.state = moved ? "walk" : "idle";
                } else if (targetDist < 147) {
                    moved = this.steerEnemyTowardPoint(enemy, targetMaze, targetPlayer.x, targetPlayer.y, moveDist);
                    enemy.state = moved ? "walk" : "idle";
                } else {
                    enemy.state = "idle";
                }
            } else {
                enemy.state = "idle";
            }
            if (
                targetDist < 26 &&
                (!enemy.hitCooldown || now > enemy.hitCooldown) &&
                this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false)
            ) {
                enemy.hitCooldown = now + (enemy.attackCooldown || 1200);
                enemy.attackUntil = now + 360;
                enemy.state = "attack";
                this.enemyHitPlayer(enemy, targetPlayer);
            }
        }
    },

    executeEnemyAbility(enemy, player, ability) {
        if (!player || player.depleted || player.isDowned) return;
        const now = performance.now();

        // Check active reflect immunity (Benteng Cahaya)
        if (player.reflectUntil && player.reflectUntil > now) {
            AudioManager.playSwordSwing();
            if (enemy && enemy.hp > 0) {
                const reflectDmg = Math.max(1, Math.round((enemy.atk || 16) * 0.5));
                enemy.hp = Math.max(0, enemy.hp - reflectDmg);
                this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", reflectDmg, player.id, "strong");
                if (enemy.hp === 0) {
                    this.defeatEnemy(enemy, player);
                }
            }
            return;
        }

        AudioManager.playEnemyHit();

        // Check parry chance (Shield Knight 35% parry)
        if (player.parryChance && Math.random() < player.parryChance) {
            AudioManager.playSwordSwing();
            return;
        }

        let def = player.def || 4;
        def = Math.round(def * this.getActiveBuffMultiplier(player, "def", now));
        const sourceAtk = (enemy && enemy.atk) || 16;
        const atkMult = (ability && ability.atkMult) || 0.85;
        const matchup = this.getCombatMatchup(player, enemy, true);
        const abilityDmg = Math.max(
            2,
            Math.round(Math.max(3, Math.round(sourceAtk * atkMult) - def) * (matchup.multiplier || 1)),
        );
        player.hp = Math.max(0, (player.hp || 100) - abilityDmg);
        this.addCombatPopup(player.x, player.y, "playerDamage", abilityDmg, player.id, matchup.relation);

        if (player.viewport) {
            player.viewport.classList.add("hit-shake");
            setTimeout(() => player.viewport.classList.remove("hit-shake"), 300);
        }

        if (!player.statusImmune && ability && ability.effect && ability.effect !== "none") {
            if (ability.effect === "root") {
                player.rootUntil = now + ((ability.duration || 2.2) * 1000);
            } else if (ability.effect === "dizzy") {
                player.dizzyUntil = now + ((ability.duration || 3.5) * 1000);
            } else if (ability.effect === "paralyze") {
                player.paralyzeUntil = now + ((ability.duration || 2.0) * 1000);
            } else if (ability.effect === "slow_attack") {
                player.slowAttackUntil = now + ((ability.duration || 3.5) * 1000);
            }
        }

        if (player.hp === 0) {
            this.handlePlayerDefeated(player);
        }
    },

    enemyHitPlayer(enemy, player) {
        if (player.depleted || player.isDowned) return;
        const now = performance.now();

        // Deoriented enemies attack in random blind directions and miss most melee swings
        if (enemy && enemy.deorientedUntil > now && Math.random() < 0.75) {
            const blindDirs = ["up", "down", "left", "right"];
            enemy.facing = blindDirs[Math.floor(Math.random() * blindDirs.length)];
            AudioManager.playSwordSwing();
            return;
        }

        // Check active reflect immunity (Benteng Cahaya)
        if (player.reflectUntil && player.reflectUntil > now) {
            AudioManager.playSwordSwing();
            if (enemy && enemy.hp > 0) {
                const reflectDmg = Math.max(1, Math.round((enemy.atk || 16) * 0.5));
                enemy.hp = Math.max(0, enemy.hp - reflectDmg);
                this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", reflectDmg, player.id, "strong");
                if (enemy.hp === 0) {
                    this.defeatEnemy(enemy, player);
                }
            }
            return;
        }

        // Check parry chance (Shield Knight 35% parry)
        if (player.parryChance && Math.random() < player.parryChance) {
            AudioManager.playSwordSwing();
            return;
        }

        let def = player.def || 4;
        def = Math.round(def * this.getActiveBuffMultiplier(player, "def", now));
        const matchup = this.getCombatMatchup(player, enemy, true);
        const damage = Math.max(2, Math.round(Math.max(2, enemy.atk - def) * (matchup.multiplier || 1)));
        player.hp = Math.max(0, (player.hp || 100) - damage);
        this.addCombatPopup(player.x, player.y, "playerDamage", damage, player.id, matchup.relation);
        AudioManager.playEnemyHit();

        // Apply unique enemy attack effects (from evoStage >= 2)
        if (enemy.attackEffect && !player.statusImmune) {
            if (enemy.attackEffect.type === "slow_attack") {
                player.slowAttackUntil = now + ((enemy.attackEffect.duration || 4.0) * 1000);
            } else if (enemy.attackEffect.type === "poison") {
                player.poisonTicks = Math.max(player.poisonTicks || 0, Math.round(enemy.attackEffect.duration || 4));
                player.poisonDps = enemy.attackEffect.dps || 2;
                player.poisonTimer = 0;
            } else if (enemy.attackEffect.type === "knockback") {
                const kbDirX = player.x - enemy.x;
                const kbDirY = player.y - enemy.y;
                const kbLen = Math.hypot(kbDirX, kbDirY) || 1;
                const kbDist = (enemy.attackEffect.distance || 1) * 42;
                const kbX = player.x + (kbDirX / kbLen) * kbDist;
                const kbY = player.y + (kbDirY / kbLen) * kbDist;
                if (this.canOccupy(player.maze, kbX, player.y)) player.x = kbX;
                if (this.canOccupy(player.maze, player.x, kbY)) player.y = kbY;
            }
        }

        if (player.viewport) {
            player.viewport.classList.add("hit-shake");
            setTimeout(() => player.viewport.classList.remove("hit-shake"), 280);
        }

        if (player.hp === 0) {
            this.handlePlayerDefeated(player);
        }
    },

    handlePlayerDefeated(player) {
        if (!player) return;
        this.closeBagOverlay(player);
        this.closeStatusOverlay(player);
        this.closeEndlessShop(player);
        if (this.playerCount === 2) {
            if (player.depleted && player.isDowned) {
                this.syncTwoPlayerFaintOverlays();
                return;
            }
            player.depleted = true;
            player.isDowned = true;
            player.nearMerchant = false;
            player.nearSavePortal = false;
            player.touchMovePointerId = null;
            player.lastTouchPos = null;
            if (player.merchantButton) player.merchantButton.style.display = "none";
            if (player.savePortalButton) player.savePortalButton.style.display = "none";
            player.keys.clear();
            player.input = { x: 0, y: 0 };
            AudioManager.playLoseFanfare();
            const allFainted = this.areAllPlayersFainted();
            if (this.coopMode && this.gameMode === "endless" && !allFainted) {
                this.showPlayerNotice(player, "Ksatria terluka! Butuh Bunga Kebangkitan!");
            }
            if (player.isCpu && !this.coopMode && this.gameMode !== "endless" && !allFainted) {
                const token = this.sessionToken;
                const timer = window.setTimeout(() => {
                    if (
                        this.isPlaying &&
                        this.sessionToken === token &&
                        player.depleted &&
                        !this.areAllPlayersFainted()
                    ) {
                        this.retryPlayer(player.id);
                    }
                }, 1200);
                player.respawnTimers.push(timer);
            }
            this.syncTwoPlayerFaintOverlays();
            return;
        }
        if (this.gameMode === "endless") {
            this.gameOverEndless(player, `Ksatria ${player.id} terkalahkan oleh serangan musuh rimba!`);
        } else {
            this.showGameOverStatsScreen({
                result: "defeat",
                title: "Ksatria Terkalahkan!",
                subtitle: "Ksatria kehabisan seluruh HP dalam perjalanan labirin rimba.",
                reason: "HP Habis",
            });
        }
    },

    gameOverEndless(player, reason = null) {
        const highestLevel = Math.max(...Object.values(this.Players).map(p => p.level));
        this.showGameOverStatsScreen({
            result: "defeat",
            title: "Petualangan Endless Berakhir",
            subtitle: reason || `Petualangan ksatria terhenti di Level ${highestLevel}. Waktu bertahan: ${this.formatTime(this.timerSeconds)}.`,
            reason: reason || "Petualangan Berakhir",
        });
    },

    finishTimeTrial() {
        const totalLevels = Math.max(...Object.values(this.Players).map(p => p.level));
        this.showGameOverStatsScreen({
            result: "timeup",
            title: "Waktu Tantangan Habis!",
            subtitle: `Ksatria berhasil mencapai Level ${totalLevels} dalam batas ${this.timerLimitMinutes} Menit!`,
            reason: "Waktu Habis",
        });
    },

    finishStageRun(player) {
        const isVersus = this.playerCount === 2 && !this.coopMode && player;
        const subtitle = isVersus
            ? `Selamat! Ksatria ${player.id} menuntaskan ${this.targetStages} Stage dalam ${this.formatTime(this.timerSeconds)}!`
            : `Selamat! ${this.targetStages} Stage berhasil diselesaikan dengan waktu tempuh ${this.formatTime(this.timerSeconds)}!`;
        this.showGameOverStatsScreen({
            result: "victory",
            title: "Target Stage Tercapai!",
            subtitle,
            reason: "Stage Run Selesai",
        });
    },

    getEnemyTierColorFilter(enemy) {
        const tier = Math.max(1, Math.min(5, Number((enemy && (enemy.cycleTier || enemy.stageTier)) || 1)));
        const hasTint = Boolean(enemy && enemy.tintVariant);
        if (tier === 2) return "sepia(0.28) hue-rotate(65deg) saturate(1.42) brightness(1.05)";
        if (tier === 3) return "sepia(0.32) hue-rotate(155deg) saturate(1.5) brightness(1.06)";
        if (tier === 4) return "sepia(0.35) hue-rotate(235deg) saturate(1.55) brightness(1.05)";
        if (tier >= 5) return "sepia(0.45) hue-rotate(-25deg) saturate(1.75) brightness(1.12) contrast(1.06)";
        return hasTint ? "hue-rotate(14deg) saturate(1.16) brightness(1.04)" : "none";
    },

    getTintedEnemySpriteCanvas(enemy, spriteImg, px) {
        const filter = this.getEnemyTierColorFilter(enemy);
        if (filter === "none" || !spriteImg || !spriteImg.complete || spriteImg.naturalWidth <= 0) {
            return null;
        }
        if (typeof document === "undefined") return null;
        const evoStage = enemy.evoStage || 0;
        const state = enemy.state || "idle";
        const facing = enemy.facing || "down";
        const tier = Math.max(1, Math.min(5, Number((enemy && (enemy.cycleTier || enemy.stageTier)) || 1)));
        const tintFlag = enemy && enemy.tintVariant ? 1 : 0;
        const bucketPx = Math.max(24, Math.round(px));
        const key = `${enemy.type}_${evoStage}_${state}_${facing}_${tier}_${tintFlag}_${bucketPx}`;
        const cached = this.enemyTintedCanvasCache.get(key);
        if (cached) return cached;

        const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
        const targetPx = Math.round(bucketPx * dpr);
        const offscreen = document.createElement("canvas");
        offscreen.width = targetPx;
        offscreen.height = targetPx;
        const offCtx = offscreen.getContext("2d");
        if (!offCtx) return null;
        offCtx.filter = filter;
        offCtx.drawImage(spriteImg, 0, 0, targetPx, targetPx);
        offCtx.filter = "none";

        if (this.enemyTintedCanvasCache.size >= 450) {
            const oldestKey = this.enemyTintedCanvasCache.keys().next().value;
            if (oldestKey !== undefined) {
                const oldCanvas = this.enemyTintedCanvasCache.get(oldestKey);
                if (oldCanvas) {
                    oldCanvas.width = 0;
                    oldCanvas.height = 0;
                }
                this.enemyTintedCanvasCache.delete(oldestKey);
            }
        }
        this.enemyTintedCanvasCache.set(key, offscreen);
        return offscreen;
    },

    drawEnemies(context, player) {
        const enemyList = this.getEnemies(player);
        if (!enemyList || !enemyList.length) return;
        const hasBounds = player && player.viewWidth > 0;
        const minX = hasBounds ? player.viewOffsetX - 72 : -Infinity;
        const maxX = hasBounds ? player.viewOffsetX + player.viewWidth + 72 : Infinity;
        const minY = hasBounds ? player.viewOffsetY - 72 : -Infinity;
        const maxY = hasBounds ? player.viewOffsetY + player.viewHeight + 72 : Infinity;
        const now = performance.now();

        for (let i = 0; i < enemyList.length; i += 1) {
            const enemy = enemyList[i];
            if (!enemy || enemy.hp <= 0) continue;
            const x = enemy.x;
            const y = enemy.y;
            if (x < minX || x > maxX || y < minY || y > maxY) continue;

            const walking = enemy.state === "walk";
            const phase = (enemy.animTimer || 0) * (walking ? 12 : 4);
            const step = Math.sin(phase);
            const bob = walking ? Math.abs(step) * 2.5 : Math.sin(phase) * 0.8;
            const attackLunge = enemy.state === "attack" ? 4 : 0;

            context.save();
            context.translate(x, y);

            // Boss Aura Ring
            const scale = enemy.renderScale || 1.0;
            if (enemy.isBoss) {
                const auraPulse = 22 + Math.sin(now / 220) * 3;
                context.save();
                context.strokeStyle = "#f59e0b";
                context.lineWidth = 2.5;
                context.fillStyle = "rgba(239, 68, 68, 0.24)";
                context.beginPath();
                context.ellipse(0, 14, auraPulse * 1.15, auraPulse * 0.45, 0, 0, Math.PI * 2);
                context.fill();
                context.stroke();
                context.restore();
            }

            // Bark Shield (+50% DEF from Golem Ultimate)
            if (enemy.defBuffUntil && enemy.defBuffUntil > now) {
                const shieldR = (20 + Math.sin(now / 150) * 2) * scale;
                context.save();
                context.strokeStyle = "#4ade80";
                context.lineWidth = 2.2;
                context.setLineDash([5, 3]);
                context.fillStyle = "rgba(34, 197, 94, 0.14)";
                context.beginPath();
                context.arc(0, 0, shieldR, 0, Math.PI * 2);
                context.fill();
                context.stroke();
                context.restore();
            }

            // Shadow
            context.fillStyle = "rgba(0,0,0,0.35)";
            context.beginPath();
            context.ellipse(0, 16, 15 + (walking ? Math.abs(step) * 2 : 0), 5, 0, 0, Math.PI * 2);
            context.fill();

            // Enemy Body - Upright Directional SVG Asset (No canvas rotation, pre-tinted cache)
            context.save();
            const direction = {
                down: [0, 1],
                up: [0, -1],
                right: [1, 0],
                left: [-1, 0],
            }[enemy.facing] || [0, 1];
            context.translate(direction[0] * attackLunge, bob + direction[1] * attackLunge);

            const sz = 42 * scale;
            const spriteImg = this.getEnemySpriteImage(enemy.type, enemy.state || "idle", enemy.facing || "down", enemy.evoStage || 0);
            if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
                const tintedCanvas = this.getTintedEnemySpriteCanvas(enemy, spriteImg, sz);
                context.drawImage(tintedCanvas || spriteImg, -sz / 2, -sz / 2, sz, sz);
            } else {
                this.drawUprightEnemyFallback(context, enemy, walking, step, phase);
            }
            context.restore();

            // HP Bar above enemy
            const barW = (enemy.isBoss ? 40 : 28) * scale;
            const barH = enemy.isBoss ? 5 : 4;
            const barY = -26 * scale;
            const hpRatio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));
            context.fillStyle = "rgba(0,0,0,0.75)";
            context.fillRect(-barW / 2, barY, barW, barH);
            context.fillStyle = enemy.isBoss
                ? "#f59e0b"
                : hpRatio > 0.5
                  ? "#22c55e"
                  : hpRatio > 0.25
                    ? "#eab308"
                    : "#ef4444";
            context.fillRect(-barW / 2, barY, barW * hpRatio, barH);

            if (enemy.isBoss) {
                // Vector Boss Crown above HP bar
                const cy = barY - 4;
                context.fillStyle = "#fbbf24";
                context.strokeStyle = "#78350f";
                context.lineWidth = 1.4;
                context.beginPath();
                context.moveTo(-8, cy);
                context.lineTo(-9, cy - 8);
                context.lineTo(-4, cy - 4);
                context.lineTo(0, cy - 10);
                context.lineTo(4, cy - 4);
                context.lineTo(9, cy - 8);
                context.lineTo(8, cy);
                context.closePath();
                context.fill();
                context.stroke();
            }

            if (enemy.sleepUntil > now) {
                context.font = "bold 10px monospace";
                context.fillStyle = "#d8b4fe";
                context.fillText("Zzz", 10, -18);
            }
            if (enemy.rootUntil > now) {
                context.strokeStyle = "#15803d";
                context.lineWidth = 2;
                context.beginPath();
                context.arc(0, 12, 12, 0, Math.PI * 2);
                context.stroke();
            }
            if (enemy.deorientedUntil > now) {
                context.font = "bold 11px sans-serif";
                context.fillStyle = "#fde047";
                context.fillText("?!", -14, -20);
            }
            if (enemy.poisonTicks > 0) {
                context.strokeStyle = "#a855f7";
                context.lineWidth = 2;
                context.beginPath();
                context.arc(0, 0, 17 * scale, 0, Math.PI * 2);
                context.stroke();
            }
            if (enemy.hypnotizedUntil > now) {
                context.strokeStyle = "#ec4899";
                context.lineWidth = 2.4;
                context.beginPath();
                context.arc(0, 10, 16 * scale, 0, Math.PI * 2);
                context.stroke();
                context.font = "bold 9px sans-serif";
                context.fillStyle = "#f472b6";
                context.textAlign = "center";
                context.fillText("TEMAN", 0, barY - 6);
                context.textAlign = "start";
            }

            context.restore();
        }
    },

    drawUprightEnemyFallback(context, enemy, walking, step, phase) {
        const facing = enemy.facing || "down";
        const eyeOffset = {
            down: [0, 1],
            up: [0, -2],
            right: [2, 0],
            left: [-2, 0],
        }[facing] || [0, 1];

        if (enemy.type === "slime-rimba") {
            const squash = walking ? 0.84 + Math.abs(step) * 0.16 : 1 + Math.sin(phase) * 0.025;
            context.scale(1 / squash, squash);
            context.fillStyle = enemy.color || "#52c41a";
            context.beginPath();
            context.arc(0, 0, 14, Math.PI, 0, false);
            context.lineTo(14, 12);
            context.quadraticCurveTo(0, 16, -14, 12);
            context.closePath();
            context.fill();
            if (facing !== "up") {
                context.fillStyle = "#135200";
                context.beginPath();
                context.arc(-4 + eyeOffset[0], -2 + eyeOffset[1], 2.5, 0, Math.PI * 2);
                context.arc(4 + eyeOffset[0], -2 + eyeOffset[1], 2.5, 0, Math.PI * 2);
                context.fill();
            }
        } else if (enemy.type === "goblin-pencuri") {
            context.fillStyle = "#874d00";
            context.fillRect(-7, 2, 14, 12);
            context.fillStyle = "#a0d911";
            context.beginPath();
            context.ellipse(0, -4, 9, 7, 0, 0, Math.PI * 2);
            context.fill();
            if (facing !== "up") {
                context.fillStyle = "#faad14";
                context.beginPath();
                context.arc(-3 + eyeOffset[0], -4 + eyeOffset[1], 2, 0, Math.PI * 2);
                context.arc(3 + eyeOffset[0], -4 + eyeOffset[1], 2, 0, Math.PI * 2);
                context.fill();
            }
        } else {
            context.fillStyle = "#595959";
            context.fillRect(-12, -4, 24, 18);
            context.fillStyle = "#737373";
            context.fillRect(-9, -16, 18, 12);
            context.fillStyle = "#52c41a";
            context.beginPath();
            context.arc(0, -14, 7, Math.PI, 0);
            context.fill();
            if (facing !== "up") {
                context.fillStyle = "#faad14";
                context.fillRect(-5 + eyeOffset[0], -13 + eyeOffset[1], 3, 2);
                context.fillRect(2 + eyeOffset[0], -13 + eyeOffset[1], 3, 2);
            }
        }
    },

    drawOtherKnight(context, player) {
        // Obsolete primitive canvas renderer replaced by DOM-based updatePartnerMarker for 100% SVG parity
    },

    updatePartnerMarker(player, offsetX, offsetY, rect) {
        if (!player.partnerMarker) return;
        const otherId = player.id === "P1" ? "P2" : "P1";
        const other = this.Players[otherId];
        if (!other) {
            player.partnerMarker.style.display = "none";
            return;
        }
        this.updatePlayerBuffVfx(other, player.partnerMarker);
        this.syncEvolutionReady(other, player.partnerMarker);

        const screenX = other.x - offsetX;
        const screenY = other.y - offsetY;

        // Viewport bounds check with 60px margin
        if (screenX < -60 || screenX > rect.width + 60 || screenY < -60 || screenY > rect.height + 60) {
            player.partnerMarker.style.display = "none";
            return;
        }

        player.partnerMarker.style.display = "grid";
        player.partnerMarker.style.left = `${screenX}px`;
        player.partnerMarker.style.top = `${screenY}px`;

        const otherState = other.isAttacking ? "attack" : other.isMoving ? "walk" : "idle";
        const otherBackpack = this.getBackpackTier();
        const otherFrame = other.isAttacking ? (other.lastRenderedAttackFrame || 0) : (other.lastRenderedFrame || 0);
        const facing = other.isAttacking ? (other.attackFacing || other.facing) : other.facing;

        const visualKey = `${other.color}_${otherState}_${facing}_${otherBackpack}_${otherFrame}_${other.weaponClass}_${other.isDowned}_${Math.round(other.hp || 100)}_${other.maxHp || 100}_${other.charLevel || 1}`;
        if (player.partnerMarker.dataset.visualKey !== visualKey) {
            player.partnerMarker.dataset.visualKey = visualKey;
            Dom.clear(player.partnerMarker);

            player.partnerMarker.appendChild(
                Sprites.catKnight(other.color, otherState, 38, facing, otherBackpack, otherFrame, other.weaponClass),
            );

            if (other.isAttacking && !other.attackBlocked) {
                player.partnerMarker.appendChild(
                    Sprites.weaponAttackVfx(other.weaponClass, facing, 38),
                );
            }

            // Partner HP Bar above head
            const hpRatio = Math.max(0, Math.min(1, (other.hp || 100) / (other.maxHp || 100)));
            const hpBar = Dom.el("div", { className: "player-hp-bar-holder" }, [
                Dom.el(
                    "div",
                    {
                        className: "entity-hp-bar",
                        role: "progressbar",
                        "aria-valuenow": String(Math.round(other.hp || 100)),
                        "aria-valuemax": String(other.maxHp || 100),
                    },
                    [
                        Dom.el("span", {
                            className: `entity-hp-fill ${hpRatio <= 0.25 ? "hp-critical" : hpRatio <= 0.5 ? "hp-warning" : ""}`,
                            style: `transform: scaleX(${hpRatio});`,
                        }),
                    ],
                ),
            ]);
            player.partnerMarker.appendChild(hpBar);
            player.partnerMarker.appendChild(this.createPlayerMetaBadgeElement(other));

            if (other.isDowned) {
                player.partnerMarker.appendChild(
                    Dom.el("span", { className: "partner-downed-badge" }, "SEKARAT!"),
                );
            }
        }
    },

    drawSavePortal(context, player) {
        if (this.gameMode !== "endless" || !player || !player.maze || !player.maze.savePortal || player.isCpu) return;
        const portal = player.maze.savePortal;
        const px = (portal.x + 0.5) * 42;
        const py = (portal.y + 0.5) * 42;
        if (
            player.viewWidth > 0 &&
            (px < player.viewOffsetX - 60 ||
                px > player.viewOffsetX + player.viewWidth + 60 ||
                py < player.viewOffsetY - 60 ||
                py > player.viewOffsetY + player.viewHeight + 60)
        ) {
            return;
        }
        const time = performance.now() / 1000;

        context.save();
        context.translate(px, py);

        // Soft magical aura
        const pulse = Math.sin(time * 3) * 3;
        const grad = context.createRadialGradient(0, 0, 4, 0, 0, 22 + pulse);
        grad.addColorStop(0, "rgba(56, 189, 248, 0.45)");
        grad.addColorStop(0.6, "rgba(14, 165, 233, 0.22)");
        grad.addColorStop(1, "rgba(14, 165, 233, 0)");
        context.fillStyle = grad;
        context.beginPath();
        context.arc(0, 0, 22 + pulse, 0, Math.PI * 2);
        context.fill();

        // Outer spinning cyan rune circle
        context.save();
        context.rotate(time * 1.2);
        context.strokeStyle = "#38bdf8";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(0, 0, 15, 0, Math.PI * 2);
        context.stroke();

        // 4 magical rune notches
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const rx = Math.cos(angle) * 15;
            const ry = Math.sin(angle) * 15;
            context.fillStyle = "#fef08a";
            context.beginPath();
            context.arc(rx, ry, 2.5, 0, Math.PI * 2);
            context.fill();
        }
        context.restore();

        // Inner reverse-spinning ring
        context.save();
        context.rotate(-time * 1.8);
        context.strokeStyle = "#93c5fd";
        context.lineWidth = 1.5;
        context.setLineDash([4, 4]);
        context.beginPath();
        context.arc(0, 0, 9, 0, Math.PI * 2);
        context.stroke();
        context.restore();

        // Center glowing crystal glyph
        context.fillStyle = "#ffffff";
        context.beginPath();
        context.moveTo(0, -6);
        context.lineTo(5, 0);
        context.lineTo(0, 6);
        context.lineTo(-5, 0);
        context.closePath();
        context.fill();

        // Floating label "PORTAL SAVE"
        context.font = "bold 8px system-ui, sans-serif";
        context.textAlign = "center";
        context.fillStyle = "#e0f2fe";
        context.shadowColor = "rgba(0,0,0,0.8)";
        context.shadowBlur = 3;
        context.fillText("PORTAL SAVE", 0, 24);

        context.restore();
    },

    checkSavePortal(player) {
        if (!player || player.isCpu) return;
        const isAvailable =
            this.gameMode === "endless" &&
            this.isPlaying &&
            !player.depleted &&
            !player.isDowned &&
            !player.transitioning &&
            Boolean(player.maze && player.maze.savePortal);
        let isNear = false;
        if (isAvailable) {
            const portal = player.maze.savePortal;
            const px = (portal.x + 0.5) * 42;
            const py = (portal.y + 0.5) * 42;
            isNear = Math.hypot(player.x - px, player.y - py) <= 56;
        }
        player.nearSavePortal = isNear;
        if (player.savePortalButton) {
            const nextDisplay = isNear ? "inline-flex" : "none";
            if (player.savePortalButton.style.display !== nextDisplay) {
                player.savePortalButton.style.display = nextDisplay;
            }
        }
    },

    merchantImageCache: null,

    getMerchantSpriteImage() {
        if (this.merchantImageCache) return this.merchantImageCache;
        const img = new Image();
        img.src = "assets/npcs/pedagang-mercenary.svg";
        this.merchantImageCache = img;
        return img;
    },

    drawMerchantNpc(context, player) {
        if (this.gameMode !== "endless" || !player || !player.maze || !player.maze.merchant || player.isCpu) return;
        const m = player.maze.merchant;
        const mx = (m.x + 0.5) * 42;
        const my = (m.y + 0.5) * 42;
        if (
            player.viewWidth > 0 &&
            (mx < player.viewOffsetX - 60 ||
                mx > player.viewOffsetX + player.viewWidth + 60 ||
                my < player.viewOffsetY - 60 ||
                my > player.viewOffsetY + player.viewHeight + 60)
        ) {
            return;
        }
        const time = performance.now() / 1000;
        const pulse = Math.sin(time * 2.6) * 2.5;
        const isNear = Math.hypot(player.x - mx, player.y - my) <= 56;

        context.save();
        context.translate(mx, my);

        const grad = context.createRadialGradient(0, 2, 4, 0, 2, 23 + pulse);
        grad.addColorStop(0, isNear ? "rgba(250, 204, 21, 0.55)" : "rgba(245, 158, 11, 0.36)");
        grad.addColorStop(0.65, "rgba(16, 185, 129, 0.2)");
        grad.addColorStop(1, "rgba(16, 185, 129, 0)");
        context.fillStyle = grad;
        context.beginPath();
        context.arc(0, 2, 23 + pulse, 0, Math.PI * 2);
        context.fill();

        const img = this.getMerchantSpriteImage();
        if (img && img.complete && img.naturalWidth > 0) {
            context.drawImage(img, -19, -21, 38, 38);
        } else {
            context.fillStyle = "#b45309";
            context.beginPath();
            context.arc(0, -1, 13, 0, Math.PI * 2);
            context.fill();
            context.strokeStyle = "#fde047";
            context.lineWidth = 2;
            context.stroke();
        }

        context.font = "800 8px system-ui, sans-serif";
        context.textAlign = "center";
        context.fillStyle = isNear ? "#fef08a" : "#fde68a";
        context.shadowColor = "rgba(0, 0, 0, 0.9)";
        context.shadowBlur = 3;
        context.fillText("TOKO", 0, 24);
        context.restore();
    },

    checkMerchant(player) {
        if (!player || player.isCpu) return;
        const isAvailable =
            this.gameMode === "endless" &&
            this.isPlaying &&
            !player.depleted &&
            !player.isDowned &&
            !player.transitioning &&
            Boolean(player.maze && player.maze.merchant);
        let isNear = false;
        if (isAvailable) {
            const m = player.maze.merchant;
            const mx = (m.x + 0.5) * 42;
            const my = (m.y + 0.5) * 42;
            isNear = Math.hypot(player.x - mx, player.y - my) <= 56;
        }
        player.nearMerchant = isNear;
        if (player.merchantButton) {
            const nextDisplay = isNear ? "inline-flex" : "none";
            if (player.merchantButton.style.display !== nextDisplay) {
                player.merchantButton.style.display = nextDisplay;
            }
        }
    },

    openInGameSaveSlotOverlay(player) {
        if (this.gameMode !== "endless") return;
        Object.values(this.Players).forEach(p => {
            if (!p || p.isCpu) return;
            p.keys.clear();
            p.input = { x: 0, y: 0 };
            p.touchMovePointerId = null;
            p.lastTouchPos = null;
            const knob = p.dock?.querySelector(".analog-stick-knob");
            if (knob) knob.style.transform = "";
        });

        const category = this.coopMode ? "coop" : this.playerCount === 2 ? "versus" : "solo";
        const categoryLabels = {
            solo: "1 Pemain (Solo/CPU)",
            versus: "2 Pemain Versus",
            coop: "2 Pemain Co-op",
        };

        const renderOverlay = () => {
            const allSaves = GameData.getSessionSaves();
            const slotList = allSaves[category] || [null, null, null];

            const slotCards = [0, 1, 2].map(slotIdx => {
                const data = slotList[slotIdx];
                const isEmpty = !data;

                const doSave = () => {
                    const sessionData = this.serializeSessionData();
                    GameData.saveSessionSlot(category, slotIdx, sessionData);
                    AudioManager.playSuccess();
                    if (window.App) {
                        App.hideModal();
                        App.showToast(`Progres berhasil disimpan di Slot ${slotIdx + 1}!`);
                    }
                };

                const slotBtn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `btn ${isEmpty ? "btn-primary" : "btn-outline"}`,
                        style: "margin-top: 8px; width: 100%; min-height: 44px;",
                    },
                    isEmpty ? "Simpan di Slot Ini" : "Timpa & Simpan di Slot Ini",
                );
                this.bindFastTap(
                    slotBtn,
                    () => {
                        if (!isEmpty) {
                            if (window.App) {
                                App.showModal(
                                    `Timpa Slot ${slotIdx + 1}?`,
                                    `Slot ${slotIdx + 1} sudah berisi progres Stage ${data.stageNumber || 1}. Apakah kamu yakin ingin menimpanya?`,
                                    doSave,
                                    "Ya, Timpa & Simpan",
                                    "Batal",
                                    () => this.openInGameSaveSlotOverlay(player),
                                );
                            } else {
                                doSave();
                            }
                        } else {
                            doSave();
                        }
                    },
                    { allowScroll: true, dedupeMs: 280 },
                );

                return Dom.el(
                    "div",
                    { className: `save-slot-card ${isEmpty ? "is-empty" : ""}` },
                    [
                        Dom.el("div", { className: "slot-header" }, [
                            Dom.el("span", { className: "slot-title" }, `Slot ${slotIdx + 1}`),
                            Dom.el("span", { className: "slot-badge" }, isEmpty ? "Siap Simpan" : `Stage ${data.stageNumber || data.stage || 1}`),
                        ]),
                        isEmpty
                            ? Dom.el("p", { style: "font-size: 0.8rem; color: #94a3b8; margin: 8px 0;" }, "Slot kosong. Klik simpan untuk mencatat progres sesi saat ini.")
                            : Dom.el("div", { className: "slot-details" }, [
                                  Dom.el("span", {}, `Ksatria: Lv.${(data.player1State && data.player1State.charLevel) || 1}`),
                                  Dom.el(
                                      "span",
                                      {},
                                      data.player2State
                                          ? `Koin Toko: P1 ${(data.player1State && data.player1State.sessionCoins) ?? 0} | P2 ${data.player2State.sessionCoins ?? 0}`
                                          : `Koin Toko: ${(data.player1State && data.player1State.sessionCoins) ?? data.coins ?? 0} | Tier ${data.enemyCycleTier || 1}`,
                                  ),
                                  Dom.el("small", { style: "color: #94a3b8;" }, `Tersimpan: ${data.savedAtLabel || "Sesi lalu"}`),
                              ]),
                        slotBtn,
                    ],
                );
            });

            return Dom.el("div", { className: "endless-session-selector" }, [
                Dom.el("div", { className: "notebook-entry-header", style: "margin-bottom: 8px;" }, [
                    Sprites.icon("compass", 16, "#92400e"),
                    Dom.el("strong", {}, `Portal Simpan Progres (${categoryLabels[category]})`),
                ]),
                Dom.el(
                    "p",
                    { style: "font-size: 0.85rem; color: #cbd5e1; margin-bottom: 12px;" },
                    "Pilih slot untuk menyimpan posisi, stage, status ksatria, ransel, dan koin sesi saat ini.",
                ),
                Dom.el("div", { className: "save-slots-grid" }, slotCards),
            ]);
        };

        if (window.App) {
            App.showModal(
                "Portal Penyimpanan Sesi",
                renderOverlay(),
                null,
                null,
                "Tutup Portal",
                null,
                "saveslot",
            );
        }
    },

    updateCpuPlayer(player, delta) {
        if (!player || !player.isCpu || !this.isPlaying || player.depleted || player.isDowned || player.transitioning) return;

        player.cpuDecisionTimer = (player.cpuDecisionTimer || 0) + delta;

        // 1. Health & Energy Emergency: Auto eat apple if HP < 45 or Energy < 30
        if ((player.hp < 45 || player.energy < 30) && (player.fruit > 0 || (player.bag && player.bag["buah-apel"] > 0))) {
            const now = performance.now();
            if (now - (player.lastEatTriggerAt || 0) > 1200) {
                this.eatFruit(player.id);
                player.lastEatTriggerAt = now;
            }
        }

        // 2. Skill & Attack: Match current weapon class reach (supports Endless Skill + Archer ranged + melee)
        const cpuEnemies = this.getEnemies(player);
        const nowCpu = performance.now();
        if (
            this.gameMode === "endless" &&
            player.evolved &&
            player.weaponClass &&
            nowCpu >= (player.skillReadyAt || 0) &&
            player.energy >= 12 &&
            cpuEnemies &&
            cpuEnemies.length
        ) {
            const isRangedSkill = player.weaponClass === "archer" || player.weaponClass === "spear-sword";
            const skillRange = player.weaponClass === "archer" ? 360 : player.weaponClass === "spear-sword" ? 180 : 120;
            const skillTarget = this.findAutoAimTarget(player, skillRange, 0, isRangedSkill);
            if (skillTarget && (player.hp < player.maxHp * 0.72 || player.weaponClass !== "shield-sword")) {
                this.orientPlayerToward(player, skillTarget.x, skillTarget.y);
                if (this.useEvolutionSkill(player.id)) {
                    return;
                }
            }
        }
        if (!player.isAttacking && cpuEnemies && cpuEnemies.length) {
            const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass);
            const isArcher = player.weaponClass === "archer";
            const engageTarget = this.findAutoAimTarget(
                player,
                strikeSpec.maxForward,
                Math.max(0, strikeSpec.minForward),
                isArcher,
            );
            if (engageTarget) {
                const distToTarget = Math.hypot(engageTarget.x - player.x, engageTarget.y - player.y);
                if (isArcher ? distToTarget >= 110 && distToTarget <= 390 : distToTarget <= Math.max(45, strikeSpec.engageRange * 0.85)) {
                    this.orientPlayerToward(player, engageTarget.x, engageTarget.y);
                    this.attackSword(player.id);
                    return;
                }
            }
        }

        // 3. Grid Pathfinding Decision every 0.25s
        if (player.cpuDecisionTimer >= 0.25 || !player.cpuCurrentTarget) {
            player.cpuDecisionTimer = 0;
            const currentTileX = Math.floor(player.x / 42);
            const currentTileY = Math.floor(player.y / 42);
            const worldItems = this.getWorldItems(player);

            // Determine Target:
            let targetTile = null;
            if (player.energy < 50 && worldItems.fruits && worldItems.fruits.length) {
                let minDist = Infinity;
                worldItems.fruits.forEach(apple => {
                    const d = Math.hypot(apple.x - currentTileX, apple.y - currentTileY);
                    if (d < minDist) {
                        minDist = d;
                        targetTile = { x: apple.x, y: apple.y };
                    }
                });
            }

            if (
                !targetTile &&
                worldItems.coins &&
                worldItems.coins.length &&
                this.getStageCoinsCollected(player) < (player.maze.coinsRequired || 3)
            ) {
                let minDist = Infinity;
                worldItems.coins.forEach(coin => {
                    const d = Math.hypot(coin.x - currentTileX, coin.y - currentTileY);
                    if (d < minDist) {
                        minDist = d;
                        targetTile = { x: coin.x, y: coin.y };
                    }
                });
            }

            if (!targetTile && player.maze && player.maze.goal) {
                targetTile = { x: player.maze.goal.x, y: player.maze.goal.y };
            }

            player.cpuCurrentTarget = targetTile;

            if (targetTile && player.maze) {
                const nextStep = this.findCpuBfsStep(player.maze, currentTileX, currentTileY, targetTile.x, targetTile.y);
                if (nextStep) {
                    player.keys.clear();
                    player.keys.add(nextStep);
                }
            }
        }
    },

    findCpuBfsStep(maze, startX, startY, goalX, goalY) {
        if (!maze || !maze.walkable) return null;
        if (startX === goalX && startY === goalY) return null;
        const size = maze.gridSize || 30;
        const walkable = maze.walkable;

        const queue = [{ x: startX, y: startY, firstStep: null }];
        const visited = new Uint8Array(size * size);
        visited[startY * size + startX] = 1;

        const dirs = [
            { name: "UP", dx: 0, dy: -1 },
            { name: "DOWN", dx: 0, dy: 1 },
            { name: "LEFT", dx: -1, dy: 0 },
            { name: "RIGHT", dx: 1, dy: 0 },
        ];

        let head = 0;
        const maxNodes = 600;

        while (head < queue.length && head < maxNodes) {
            const curr = queue[head++];
            if (curr.x === goalX && curr.y === goalY) {
                return curr.firstStep;
            }

            for (const d of dirs) {
                const nx = curr.x + d.dx;
                const ny = curr.y + d.dy;
                if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                    const idx = ny * size + nx;
                    if (!visited[idx] && walkable[idx]) {
                        visited[idx] = 1;
                        queue.push({
                            x: nx,
                            y: ny,
                            firstStep: curr.firstStep || d.name,
                        });
                    }
                }
            }
        }
        return null;
    },

    closeEndlessShop(player) {
        if (!player) return;
        player.isShopOpen = false;
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        const knob = player.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";
        if (player.shopBackdrop && player.shopBackdrop.isConnected) {
            player.shopBackdrop.remove();
        }
        player.shopBackdrop = null;
    },

    openEndlessShop(activePlayerId = "P1") {
        if (this.gameMode !== "endless") {
            if (window.App) App.showToast("Toko Rimba hanya tersedia pada Mode Endless.");
            return;
        }

        const isTwoPlayer = this.playerCount === 2 && Boolean(this.Players.P2);
        const resolvedId = activePlayerId === "P2" && isTwoPlayer ? "P2" : "P1";
        const activePlayer = this.Players[resolvedId] || this.Players.P1;
        if (!activePlayer || activePlayer.isCpu || !activePlayer.viewport) return;

        this.closeBagOverlay(activePlayer);
        this.closeStatusOverlay(activePlayer);
        activePlayer.isShopOpen = true;
        activePlayer.keys.clear();
        activePlayer.input = { x: 0, y: 0 };
        activePlayer.touchMovePointerId = null;
        activePlayer.lastTouchPos = null;
        const knob = activePlayer.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";

        if (activePlayer.shopBackdrop && activePlayer.shopBackdrop.isConnected) {
            activePlayer.shopBackdrop.remove();
        }

        const shopTitleSuffix = isTwoPlayer ? ` (${activePlayer.id})` : "";
        const backdrop = Dom.el("div", {
            className: `endless-shop-backdrop shop-theme-${activePlayer.color}`,
            dataset: { owner: activePlayer.id },
            role: "dialog",
            "aria-modal": "true",
            "aria-label": `Toko Rimba${shopTitleSuffix}`,
        });
        this.bindFastTap(
            backdrop,
            event => {
                if (event.target === backdrop) {
                    this.closeEndlessShop(activePlayer);
                }
            },
            { allowScroll: true, dedupeMs: 220 },
        );

        const modalBox = Dom.el("div", {
            className: `endless-shop-modal shop-theme-${activePlayer.color}`,
            role: "region",
            "aria-label": `Menu Toko ${activePlayer.id}`,
        });

        const headerTitleLeft = Dom.el("div", { className: "endless-shop-header-titles" }, [
            Sprites.merchantNpcBadge(28),
            Dom.el("div", { className: "endless-shop-header-text" }, [
                Dom.el("strong", { className: "endless-shop-header-name" }, `Toko Rimba${shopTitleSuffix}`),
                Dom.el("small", { className: "endless-shop-header-sub" }, "Paman Mercenary Pedagang Rimba"),
            ]),
        ]);

        const headerRightGroup = Dom.el("div", { className: "endless-shop-header-right" }, []);
        if (isTwoPlayer) {
            headerRightGroup.appendChild(
                Dom.el("span", { className: "player-badge-pill" }, [
                    Sprites.catKnight(activePlayer.color, "idle", 16, "down", this.getBackpackTier()),
                    Dom.el("strong", {}, activePlayer.id),
                ]),
            );
        }
        const closeXBtn = Dom.el(
            "button",
            {
                type: "button",
                className: "endless-shop-close-x",
                "aria-label": `Tutup Toko ${activePlayer.id}`,
            },
            "×",
        );
        this.bindFastTap(closeXBtn, () => this.closeEndlessShop(activePlayer), { dedupeMs: 220 });
        headerRightGroup.appendChild(closeXBtn);

        const shopHeader = Dom.el("div", { className: "endless-shop-header" }, [
            headerTitleLeft,
            headerRightGroup,
        ]);

        const scrollBody = Dom.el("div", { className: "endless-shop-scroll-body" });

        const closeShopBtn = Dom.el(
            "button",
            {
                type: "button",
                className: "btn btn-primary endless-shop-close-btn",
            },
            "Tutup Toko",
        );
        this.bindFastTap(closeShopBtn, () => this.closeEndlessShop(activePlayer), { dedupeMs: 220 });
        const shopFooter = Dom.el("div", { className: "endless-shop-footer" }, [closeShopBtn]);

        let activeShopTab = "upgrades";

        const rebuildShopBody = (preserveScroll = false) => {
            const prevScroll = preserveScroll ? scrollBody.scrollTop : 0;
            Dom.clear(scrollBody);

            const currentCoins = activePlayer.sessionCoins || 0;
            const historyList = Array.isArray(activePlayer.upgradeHistory) ? activePlayer.upgradeHistory : [];
            const targetBag = this.coopMode ? this.sharedBag : activePlayer.bag;
            const totalBagItems = Object.entries(targetBag || {})
                .filter(([k]) => k !== "buah-apel")
                .reduce((sum, [, count]) => sum + count, 0);
            const bagCapacity = this.getBagCapacity(activePlayer);

            const walletBar = Dom.el("div", { className: "endless-shop-wallet-bar" }, [
                Dom.el("div", { style: "display: flex; align-items: center; gap: 8px;" }, [
                    Sprites.icon("coin", 20, "#fde047"),
                    Dom.el("span", {}, `Koin ${activePlayer.id}: `),
                    Dom.el("strong", { style: "color: #fde047; font-size: 1.05rem;" }, `${currentCoins} Koin`),
                ]),
                Dom.el(
                    "small",
                    { style: "color: #cbd5e1;" },
                    activeShopTab === "items"
                        ? `Slot Tas: ${totalBagItems}/${bagCapacity}`
                        : "Khusus koin stage milikmu",
                ),
            ]);

            const makeShopTabBtn = (tabId, label, iconName) => {
                const isSelected = activeShopTab === tabId;
                const btn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `toggle-pill-btn ${isSelected ? "selected" : ""}`,
                        "aria-pressed": String(isSelected),
                    },
                    [Sprites.icon(iconName, 14, isSelected ? "#fef08a" : "currentColor"), Dom.el("span", {}, label)],
                );
                this.bindFastTap(
                    btn,
                    () => {
                        if (activeShopTab === tabId) return;
                        activeShopTab = tabId;
                        rebuildShopBody(false);
                    },
                    { allowScroll: true, dedupeMs: 220 },
                );
                return btn;
            };

            const shopTabs = Dom.el("div", { className: "endless-shop-tabs" }, [
                makeShopTabBtn("upgrades", "Upgrade Status", "star"),
                makeShopTabBtn("items", "Bekal & Jimat", "backpack"),
            ]);

            const cards =
                activeShopTab === "items"
                    ? (GameData.ENDLESS_ITEM_SHOP_CATALOG || [])
                          .filter(entry => !entry.coopOnly || this.coopMode)
                          .map(entry => {
                              const spec = GameData.ITEM_CATALOG[entry.itemId];
                              if (!spec) return null;
                              const ownedQty = (targetBag && targetBag[spec.id]) || 0;
                              const isBagFull = totalBagItems >= bagCapacity;
                              const canAfford = !isBagFull && currentCoins >= entry.cost;
                              const buyItemBtn = Dom.el(
                                  "button",
                                  {
                                      type: "button",
                                      className: `btn ${canAfford ? "btn-primary" : "btn-outline"}`,
                                      disabled: !canAfford,
                                      style: "width: 100%; min-height: 44px;",
                                  },
                                  [
                                      Sprites.icon("coin", 14, "#fde047"),
                                      Dom.el("span", {}, isBagFull ? "Tas Penuh" : `${entry.cost} Koin`),
                                  ],
                              );
                              if (canAfford) {
                                  this.bindFastTap(
                                      buyItemBtn,
                                      () => {
                                          const nowBuy = performance.now();
                                          if (activePlayer._lastShopBuyAt && nowBuy - activePlayer._lastShopBuyAt < 280) return;
                                          const liveCoins = activePlayer.sessionCoins || 0;
                                          const liveBag = this.coopMode ? this.sharedBag : activePlayer.bag;
                                          const liveTotal = Object.entries(liveBag || {})
                                              .filter(([k]) => k !== "buah-apel")
                                              .reduce((sum, [, c]) => sum + c, 0);
                                          if (liveCoins < entry.cost || liveTotal >= this.getBagCapacity(activePlayer)) return;
                                          activePlayer._lastShopBuyAt = nowBuy;
                                          activePlayer.sessionCoins = Math.max(0, liveCoins - entry.cost);
                                          liveBag[spec.id] = (liveBag[spec.id] || 0) + 1;

                                          activePlayer.upgradeHistory = activePlayer.upgradeHistory || [];
                                          activePlayer.upgradeHistory.unshift({
                                              id: spec.id,
                                              name: spec.name,
                                              icon: "backpack",
                                              level: `x${liveBag[spec.id]}`,
                                              cost: entry.cost,
                                              stage: activePlayer.level || 1,
                                              atLabel: new Date().toLocaleTimeString([], {
                                                  hour: "2-digit",
                                                  minute: "2-digit",
                                              }),
                                          });
                                          if (activePlayer.upgradeHistory.length > 30) {
                                              activePlayer.upgradeHistory.length = 30;
                                          }

                                          AudioManager.playSuccess();
                                          this.saveCurrentEndlessSession();
                                          this.updateStats();
                                          if (window.App) {
                                              App.showToast(`${activePlayer.id} membeli ${spec.name}! (Di tas: x${liveBag[spec.id]})`);
                                          }
                                          rebuildShopBody(true);
                                      },
                                      { allowScroll: true, dedupeMs: 280 },
                                  );
                              }
                              return Dom.el("div", { className: "endless-shop-card" }, [
                                  Dom.el("div", { className: "endless-shop-card-header" }, [
                                      Sprites.itemIcon(spec.id, 24),
                                      Dom.el("div", { style: "flex: 1; min-width: 0;" }, [
                                          Dom.el("strong", { className: "endless-shop-card-title" }, spec.name),
                                          Dom.el("span", { className: "shop-lvl-badge" }, `Di Tas: x${ownedQty}`),
                                      ]),
                                  ]),
                                  Dom.el("p", { className: "endless-shop-card-desc" }, spec.desc),
                                  Dom.el("div", { className: "endless-shop-card-action" }, [buyItemBtn]),
                              ]);
                          })
                          .filter(Boolean)
                    : GameData.ENDLESS_SHOP_CATALOG.map(item => {
                const currentLvl = (activePlayer.shopUpgrades && activePlayer.shopUpgrades[item.id]) || 0;
                const isMax = currentLvl >= item.maxLevel;
                const cost = isMax ? 0 : item.calcCost(currentLvl);
                const canAfford = !isMax && currentCoins >= cost;

                let actionNode;
                if (isMax) {
                    actionNode = Dom.el(
                        "span",
                        {
                            className: "stall-stamp-owned",
                            style: "display: inline-flex; align-items: center; gap: 4px; color: #34d399; font-weight: bold;",
                        },
                        [Sprites.icon("check", 16, "#34d399"), Dom.el("span", {}, "Maksimal")],
                    );
                } else {
                    const buyBtn = Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `btn ${canAfford ? "btn-primary" : "btn-outline"}`,
                            disabled: !canAfford,
                            style: "width: 100%; min-height: 44px;",
                        },
                        [Sprites.icon("coin", 14, "#fde047"), Dom.el("span", {}, `${cost} Koin`)],
                    );
                    if (canAfford) {
                        this.bindFastTap(
                            buyBtn,
                            () => {
                                const nowBuy = performance.now();
                                if (activePlayer._lastShopBuyAt && nowBuy - activePlayer._lastShopBuyAt < 280) return;
                                const liveCoins = activePlayer.sessionCoins || 0;
                                if (liveCoins < cost) return;
                                activePlayer._lastShopBuyAt = nowBuy;
                                activePlayer.sessionCoins = Math.max(0, liveCoins - cost);

                                activePlayer.shopUpgrades = activePlayer.shopUpgrades || {};
                                activePlayer.shopUpgrades[item.id] = (activePlayer.shopUpgrades[item.id] || 0) + 1;

                                const prevMaxHp = activePlayer.maxHp || 100;
                                const prevMaxEnergy = activePlayer.maxEnergy || 100;
                                this.recalculateAllUpgradesAndStats(activePlayer);
                                if (item.id === "statHp") {
                                    activePlayer.hp = Math.min(
                                        activePlayer.maxHp,
                                        (activePlayer.hp || prevMaxHp) + 20,
                                    );
                                } else if (item.id === "statEnergy") {
                                    activePlayer.energy = Math.min(
                                        activePlayer.maxEnergy,
                                        (activePlayer.energy || prevMaxEnergy) + 15,
                                    );
                                }

                                activePlayer.upgradeHistory = activePlayer.upgradeHistory || [];
                                activePlayer.upgradeHistory.unshift({
                                    id: item.id,
                                    name: item.name,
                                    icon: item.icon,
                                    level: activePlayer.shopUpgrades[item.id],
                                    cost,
                                    stage: activePlayer.level || 1,
                                    atLabel: new Date().toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    }),
                                });
                                if (activePlayer.upgradeHistory.length > 30) {
                                    activePlayer.upgradeHistory.length = 30;
                                }

                                AudioManager.playSuccess();
                                this.saveCurrentEndlessSession();
                                this.updateStats();
                                if (window.App) {
                                    App.showToast(
                                        `${activePlayer.id} meningkatkan ${item.name} ke Lv.${activePlayer.shopUpgrades[item.id]}!`,
                                    );
                                }
                                rebuildShopBody(true);
                            },
                            { allowScroll: true, dedupeMs: 280 },
                        );
                    }
                    actionNode = buyBtn;
                }

                return Dom.el("div", { className: `endless-shop-card ${isMax ? "is-max" : ""}` }, [
                    Dom.el("div", { className: "endless-shop-card-header" }, [
                        Sprites.icon(item.icon, 22, isMax ? "#10b981" : "#f59e0b"),
                        Dom.el("div", { style: "flex: 1; min-width: 0;" }, [
                            Dom.el("strong", { className: "endless-shop-card-title" }, item.name),
                            Dom.el(
                                "span",
                                { className: "shop-lvl-badge" },
                                isMax ? `Level Maks (${item.maxLevel}/${item.maxLevel})` : `Level ${currentLvl} / ${item.maxLevel}`,
                            ),
                        ]),
                    ]),
                    Dom.el(
                        "p",
                        { className: "endless-shop-card-desc" },
                        isMax ? "Upgrade telah mencapai tingkat maksimal!" : item.getDesc(currentLvl),
                    ),
                    Dom.el("div", { className: "endless-shop-card-action" }, [actionNode]),
                ]);
            });

            const historySection = Dom.el("div", { className: "endless-shop-history" }, [
                Dom.el("div", { className: "endless-shop-history-header" }, [
                    Dom.el("span", {}, `Riwayat Upgrade ${activePlayer.id}`),
                    Dom.el("small", {}, `${historyList.length} transaksi`),
                ]),
                historyList.length === 0
                    ? Dom.el(
                          "p",
                          { className: "endless-shop-history-empty" },
                          `Belum ada transaksi di toko untuk ${activePlayer.id}.`,
                      )
                    : Dom.el(
                          "div",
                          { className: "endless-shop-history-list" },
                          historyList.map(entry =>
                              Dom.el("div", { className: "endless-shop-history-item" }, [
                                  Dom.el("strong", {}, `${typeof entry.level === "number" ? `Lv.${entry.level}` : entry.level} ${entry.name}`),
                                  Dom.el(
                                      "span",
                                      { className: "endless-shop-history-meta" },
                                      `Stage ${entry.stage} | -${entry.cost} Koin | ${entry.atLabel}`,
                                  ),
                              ]),
                          ),
                      ),
            ]);

            scrollBody.append(
                walletBar,
                shopTabs,
                Dom.el("div", { className: "endless-shop-grid" }, cards),
                historySection,
            );
            if (preserveScroll) {
                scrollBody.scrollTop = prevScroll;
            }
        };

        rebuildShopBody(false);
        modalBox.append(shopHeader, scrollBody, shopFooter);
        backdrop.appendChild(modalBox);
        activePlayer.shopBackdrop = backdrop;
        activePlayer.viewport.appendChild(backdrop);
    },

    showGameOverStatsScreen(options = {}) {
        const finalTimerSeconds = this.timerSeconds || 0;
        const durationLabel = this.formatTime(finalTimerSeconds);
        this.isPlaying = false;
        this.stopTimer();

        const isVictory = options.result === "victory";
        const isTimeUp = options.result === "timeup";
        if (isVictory) {
            AudioManager.playVictoryFanfare();
        } else {
            AudioManager.playLoseFanfare();
        }

        const isTwoPlayer = this.playerCount === 2;
        const isCoop = this.coopMode;

        let p1Won = false;
        let p2Won = false;
        let isTie = false;
        if (isTwoPlayer && !isCoop) {
            const p1 = this.Players.P1;
            const p2 = this.Players.P2;
            if (p1 && p2) {
                const p1Alive = !p1.depleted && (p1.hp || 0) > 0;
                const p2Alive = !p2.depleted && (p2.hp || 0) > 0;
                if (p1Alive !== p2Alive) {
                    p1Won = p1Alive;
                    p2Won = p2Alive;
                } else if (p1.level !== p2.level) {
                    p1Won = p1.level > p2.level;
                    p2Won = p2.level > p1.level;
                } else {
                    const p1Coins = p1.totalCoinsEarned ?? p1.coins ?? 0;
                    const p2Coins = p2.totalCoinsEarned ?? p2.coins ?? 0;
                    if (p1Coins !== p2Coins) {
                        p1Won = p1Coins > p2Coins;
                        p2Won = p2Coins > p1Coins;
                    } else {
                        const p1Hp = Math.round(p1.hp || 0);
                        const p2Hp = Math.round(p2.hp || 0);
                        if (p1Hp !== p2Hp) {
                            p1Won = p1Hp > p2Hp;
                            p2Won = p2Hp > p1Hp;
                        } else {
                            isTie = true;
                        }
                    }
                }
            }
        }

        const renderPlayerStatsCard = (p, versusStatus) => {
            const evoName = p.weaponClass && GameData.PLAYER_EVOLUTIONS[p.weaponClass]
                ? GameData.PLAYER_EVOLUTIONS[p.weaponClass].name
                : "Ksatria Biasa";
            const totalCoins = p.totalCoinsEarned ?? p.coins ?? 0;
            const isWinner = versusStatus === "win";
            const isTied = versusStatus === "tie";
            const badgeClass = isWinner ? "gold" : isTied ? "tie" : "silver";
            const badgeLabel = isWinner ? "Pemenang!" : isTied ? "Seri!" : "Peringkat 2";

            return Dom.el(
                "div",
                {
                    className: `game-over-player-card card-${p.id.toLowerCase()} ${isWinner ? "is-winner" : ""}`,
                },
                [
                    Dom.el("div", { className: "go-card-header" }, [
                        Dom.el("div", { className: "go-card-title" }, [
                            Sprites.catKnight(p.color, "idle", 28, "down", this.getBackpackTier(), 0, p.weaponClass),
                            Dom.el("strong", {}, `${p.id} ${p.isCpu ? "(CPU/AI)" : ""}`),
                        ]),
                        isTwoPlayer && !isCoop
                            ? Dom.el("span", { className: `go-winner-badge ${badgeClass}` }, badgeLabel)
                            : null,
                    ]),
                    Dom.el("div", { className: "go-stat-rows" }, [
                        Dom.el("div", { className: "go-stat-row" }, [
                            Dom.el("span", { className: "label" }, "Stage Dicapai"),
                            Dom.el("strong", { className: "val" }, `Stage ${p.level}`),
                        ]),
                        Dom.el("div", { className: "go-stat-row" }, [
                            Dom.el("span", { className: "label" }, "Level & Bentuk"),
                            Dom.el("strong", { className: "val" }, `Lv.${p.charLevel || 1} • ${evoName}`),
                        ]),
                        Dom.el("div", { className: "go-stat-row" }, [
                            Dom.el("span", { className: "label" }, "Musuh Ditaklukkan"),
                            Dom.el("strong", { className: "val" }, `${p.enemiesDefeatedCount || 0} Monster`),
                        ]),
                        Dom.el("div", { className: "go-stat-row" }, [
                            Dom.el("span", { className: "label" }, "Total Koin Diperoleh"),
                            Dom.el("strong", { className: "val" }, `${totalCoins} Koin`),
                        ]),
                        Dom.el("div", { className: "go-stat-row" }, [
                            Dom.el("span", { className: "label" }, "Sisa HP & Energi"),
                            Dom.el("strong", { className: "val" }, `${Math.max(0, Math.round(p.hp))}/${p.maxHp} HP • ${Math.round(p.energy)} E`),
                        ]),
                    ]),
                ],
            );
        };

        const playerCards = Object.values(this.Players).map(p => {
            if (!isTwoPlayer || isCoop) return renderPlayerStatsCard(p, null);
            const versusStatus = isTie ? "tie" : (p.id === "P1" ? p1Won : p2Won) ? "win" : "lose";
            return renderPlayerStatsCard(p, versusStatus);
        });

        const bannerIcon = isVictory ? "star" : isTimeUp ? "timer" : "flag";
        const bannerColor = isVictory ? "#10b981" : isTimeUp ? "#f59e0b" : "#ef4444";
        const bannerClass = isVictory ? "banner-win" : isTimeUp ? "banner-timeup" : "banner-lose";
        const defaultTitle = isVictory
            ? "Kemenangan Ksatria!"
            : isTwoPlayer && !isCoop && isTie
              ? "Hasil Pertarungan Seri!"
              : "Petualangan Selesai";

        const playAgainBtn = Dom.el(
            "button",
            {
                type: "button",
                className: "btn btn-primary",
                style: "min-height: 44px; padding: 10px 24px; font-size: 0.95rem;",
            },
            [Sprites.icon("play", 18, "#ffffff"), Dom.el("span", {}, "Main Lagi")],
        );
        this.bindFastTap(
            playAgainBtn,
            () => {
                if (window.App) App.hideModal();
                this.init({
                    playerCount: this.playerCount,
                    mode: this.gameMode,
                    coop: this.coopMode,
                    p2Type: this.p2Type,
                    timerMinutes: this.timerLimitMinutes,
                    targetStages: this.targetStages,
                    difficultyStars: this.difficultyStars,
                    endlessCategory: this.endlessCategory,
                    endlessSlotIndex: this.endlessSlotIndex,
                    endlessSavedData: null,
                });
            },
            { dedupeMs: 350 },
        );

        const mainMenuBtn = Dom.el(
            "button",
            {
                type: "button",
                className: "btn btn-outline",
                style: "min-height: 44px; padding: 10px 24px; font-size: 0.95rem;",
            },
            [Sprites.icon("compass", 18), Dom.el("span", {}, "Menu Utama")],
        );
        this.bindFastTap(
            mainMenuBtn,
            () => {
                if (window.App) App.goToMainMenu();
            },
            { dedupeMs: 350 },
        );

        const content = Dom.el("div", { className: "game-over-stats-modal" }, [
            Dom.el("div", { className: `game-over-banner ${bannerClass}` }, [
                Sprites.icon(bannerIcon, 36, bannerColor),
                Dom.el("div", { className: "game-over-banner-text" }, [
                    Dom.el("h2", { className: "game-over-banner-title go-title" }, options.title || defaultTitle),
                    Dom.el(
                        "p",
                        { className: "game-over-banner-sub go-subtitle" },
                        options.subtitle || `Total Waktu: ${durationLabel} • Tingkat ${this.difficultyStars} Bintang`,
                    ),
                ]),
            ]),
            Dom.el("div", { className: `game-over-stats-grid ${isTwoPlayer ? "grid-2p" : "grid-1p"}` }, playerCards),
            Dom.el("div", { className: "game-over-actions-row" }, [playAgainBtn, mainMenuBtn]),
        ]);

        if (window.App) {
            App.showModal(
                options.title || "Statistik Permainan",
                content,
                null,
                null,
                null,
                null,
                "gameover",
                { lockDismissal: true },
            );
        }
    },

    canOccupy(maze, x, y) {
        if (!maze || !maze.walkable) return false;
        const radius = 11;
        const tile = 42;
        const size = maze.gridSize;
        const walkable = maze.walkable;

        // Zero-allocation scalar collision detection for 60 FPS performance on resource-constrained devices
        const left = Math.floor((x - radius) / tile);
        const right = Math.floor((x + radius) / tile);
        const top = Math.floor((y - radius) / tile);
        const bottom = Math.floor((y + radius) / tile);

        if (left < 0 || right >= size || top < 0 || bottom >= size) return false;

        return Boolean(
            walkable[top * size + left] &&
            walkable[top * size + right] &&
            walkable[bottom * size + left] &&
            walkable[bottom * size + right],
        );
    },

    collectItems(player) {
        const worldItems = this.getWorldItems(player);
        const withinReach = (item, radius = 17) =>
            Math.hypot(
                player.x - ((item.x + 0.5) * 42 + (item.offsetX || 0)),
                player.y - ((item.y + 0.5) * 42 + (item.offsetY || 0)),
            ) < radius;

        const coinIndex = worldItems.coins.findIndex(item => withinReach(item, 18));
        if (coinIndex >= 0) {
            worldItems.coins.splice(coinIndex, 1);
            player.coins += 1;
            player.totalCoinsEarned = (player.totalCoinsEarned || 0) + 1;
            AudioManager.playCoinPickup();
            this.updateStats();
            this.scheduleEndlessSave(1200);
        }

        const fruitIndex = worldItems.fruits.findIndex(item => withinReach(item, 17));
        if (fruitIndex >= 0) {
            if (player.fruit < player.maxFruit) {
                worldItems.fruits.splice(fruitIndex, 1);
                player.fruit += 1;
                AudioManager.playAppleEat();
                this.scheduleFruitRespawn(player);
                this.showPlayerNotice(player, `Petik apel segar! (+1 Apel: ${player.fruit}/${player.maxFruit})`);
                this.scheduleEndlessSave(1500);
            } else {
                this.showPlayerNotice(player, "Kantung buah penuh! Tekan Makan untuk isi energi.");
            }
            this.updateStats();
        }

        const dropsList = worldItems.drops || [];
        const dropIndex = dropsList.findIndex(item => withinReach(item, 20));
        if (dropIndex >= 0) {
            const drop = dropsList[dropIndex];
            const spec = GameData.ITEM_CATALOG[drop.itemId];
            if (spec) {
                if (this.gameMode !== "endless") {
                    dropsList.splice(dropIndex, 1);
                    this.applyItemEffect(player, drop.itemId);
                    this.updateStats();
                } else {
                    const bag = this.coopMode ? this.sharedBag : player.bag;
                    if (bag) {
                        const totalBagItems = Object.entries(bag)
                            .filter(([k]) => k !== "buah-apel")
                            .reduce((sum, [, count]) => sum + count, 0);
                        if (totalBagItems >= this.getBagCapacity(player)) {
                            const now = performance.now();
                            if (now - (player.lastFullBagNoticeAt || 0) >= 1800) {
                                player.lastFullBagNoticeAt = now;
                                this.showPlayerNotice(player, `Tas penuh! ${spec.name} tetap di arena.`);
                            }
                        } else {
                            dropsList.splice(dropIndex, 1);
                            bag[drop.itemId] = (bag[drop.itemId] || 0) + 1;
                            AudioManager.playBuffApply();
                            this.showPlayerNotice(player, `Dapat ${spec.name}!`);
                            this.updateStats();
                            this.saveCurrentEndlessSession();
                        }
                    }
                }
            }
        }
    },

    eatFruit(owner) {
        const player = this.Players[owner];
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.isShopOpen) return;
        if (player.fruit <= 0) {
            this.showPlayerNotice(player, "Apel habis! Ayo cari apel di labirin.");
            return;
        }
        if (player.energy >= player.maxEnergy && (!player.hp || player.hp >= player.maxHp)) {
            this.showPlayerNotice(player, "Energi dan HP masih penuh!");
            return;
        }
        player.fruit -= 1;
        player.applesEatenCount = (player.applesEatenCount || 0) + 1;
        const energyBefore = player.energy;
        const hpBefore = player.hp || 100;
        player.energy = Math.min(player.maxEnergy, player.energy + this.getUpgradeBonuses().fruitEnergy);
        player.hp = Math.min(player.maxHp, (player.hp || 100) + 15);
        this.addCombatPopup(player.x, player.y, "energy", player.energy - energyBefore, player.id);
        this.addCombatPopup(player.x, player.y, "hp", player.hp - hpBefore, player.id);
        AudioManager.playAppleEat();
        this.showPlayerNotice(player, "Nyam! Makan apel segar!");
        this.updateStats();
        this.scheduleEndlessSave(1200);
    },

    scheduleFruitRespawn(player) {
        const timer = window.setTimeout(() => {
            if (!this.isPlaying || !player.canvas?.isConnected || !player.maze) return;
            const worldItems = this.getWorldItems(player);
            const occupied = new Set([
                `${Math.floor(player.x / 42)},${Math.floor(player.y / 42)}`,
                `${player.maze.start.x},${player.maze.start.y}`,
                `${player.maze.goal.x},${player.maze.goal.y}`,
                ...worldItems.fruits.map(item => `${item.x},${item.y}`),
                ...worldItems.coins.map(item => `${item.x},${item.y}`),
                ...(worldItems.drops || []).map(item => `${item.x},${item.y}`),
            ]);
            const cells = [];
            for (let i = 0; i < player.maze.walkable.length; i += 1) {
                if (
                    player.maze.walkable[i] &&
                    !occupied.has(`${i % player.maze.gridSize},${Math.floor(i / player.maze.gridSize)}`)
                ) {
                    cells.push(i);
                }
            }
            if (!cells.length) return;
            const index = cells[Math.floor(Math.random() * cells.length)];
            worldItems.fruits.push({
                x: index % player.maze.gridSize,
                y: Math.floor(index / player.maze.gridSize),
                bornAt: performance.now(),
            });
        }, 9000);
        player.respawnTimers.push(timer);
    },

    drawParallax(context, width, height, offsetX, offsetY) {
        if (!(this._parallaxGradientCache instanceof WeakMap)) {
            this._parallaxGradientCache = new WeakMap();
        }
        let cached = this._parallaxGradientCache.get(context);
        if (!cached || cached.width !== width || cached.height !== height) {
            const gradient = context.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, "#142f25");
            gradient.addColorStop(1, "#1f392b");
            cached = { width, height, gradient };
            this._parallaxGradientCache.set(context, cached);
        }
        context.fillStyle = cached.gradient;
        context.fillRect(0, 0, width, height);
        for (let layer = 0; layer < 3; layer += 1) {
            const factor = 0.12 + layer * 0.1;
            const spacing = 170 - layer * 28;
            const driftX = -((offsetX * factor) % spacing);
            const driftY = -((offsetY * factor) % spacing);
            context.fillStyle = ["rgba(92,132,88,.10)", "rgba(125,154,96,.09)", "rgba(192,174,113,.07)"][layer];
            context.beginPath();
            for (let x = driftX - spacing; x < width + spacing; x += spacing) {
                for (let y = driftY - spacing; y < height + spacing; y += spacing) {
                    context.ellipse(
                        x + spacing / 2,
                        y + spacing / 2,
                        spacing * 0.38,
                        spacing * 0.22,
                        0,
                        0,
                        Math.PI * 2,
                    );
                }
            }
            context.fill();
        }
    },

    drawWorldTiles(context, player, offsetX, offsetY, width, height) {
        const maze = player.maze;
        if (!maze) return;
        // Offscreen Canvas Caching: renders entire static tilemap in 1 single hardware-accelerated drawImage call
        if (!maze.cachedCanvas && typeof document !== "undefined" && GameData.createOffscreenMazeCanvas) {
            maze.cachedCanvas = GameData.createOffscreenMazeCanvas(maze);
        }
        if (maze.cachedCanvas) {
            context.drawImage(maze.cachedCanvas, 0, 0);
            return;
        }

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
                const tileSpec = (maze.tiles && maze.tiles[index]) || null;

                if (tileSpec && (tileSpec.outside || tileSpec.type === "void")) {
                    continue;
                }

                // Bridge Tile (Category h)
                if (tileSpec && tileSpec.type === "bridge") {
                    context.fillStyle = maze.theme.water || "#1d4ed8";
                    context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    context.fillStyle = maze.theme.bridgeWood || "#78350f";
                    const isV =
                        tileSpec.kind.includes("v") || tileSpec.kind.includes("n") || tileSpec.kind.includes("s");
                    if (isV) {
                        context.fillRect(worldX + 7, worldY, tile - 14, tile);
                        context.fillStyle = maze.theme.bridgeRailing || "#a16207";
                        context.fillRect(worldX + 5, worldY, 3, tile);
                        context.fillRect(worldX + tile - 8, worldY, 3, tile);
                        context.fillStyle = "rgba(0,0,0,0.35)";
                        context.fillRect(worldX + 7, worldY + 10, tile - 14, 1.5);
                        context.fillRect(worldX + 7, worldY + 22, tile - 14, 1.5);
                        context.fillRect(worldX + 7, worldY + 34, tile - 14, 1.5);
                    } else {
                        context.fillRect(worldX, worldY + 7, tile, tile - 14);
                        context.fillStyle = maze.theme.bridgeRailing || "#a16207";
                        context.fillRect(worldX, worldY + 5, tile, 3);
                        context.fillRect(worldX, worldY + tile - 8, tile, 3);
                        context.fillStyle = "rgba(0,0,0,0.35)";
                        context.fillRect(worldX + 10, worldY + 7, 1.5, tile - 14);
                        context.fillRect(worldX + 22, worldY + 7, 1.5, tile - 14);
                        context.fillRect(worldX + 34, worldY + 7, 1.5, tile - 14);
                    }
                }
                // River & Branch Tiles (Categories f, g)
                else if (tileSpec && (tileSpec.type === "river" || tileSpec.type === "river-branch")) {
                    context.fillStyle = maze.theme.water || "#1d4ed8";
                    context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    const isDeep = tileSpec.kind.includes("deep") || tileSpec.type === "river-branch";
                    if (isDeep) {
                        context.fillStyle = maze.theme.waterDeep || "#1e3a8a";
                        context.beginPath();
                        context.arc(worldX + 21, worldY + 21, 15, 0, Math.PI * 2);
                        context.fill();
                    }
                    context.strokeStyle = maze.theme.waterFoam || "#93c5fd";
                    context.lineWidth = 1.5;
                    context.beginPath();
                    context.arc(worldX + 21, worldY + 21, 8, 0, Math.PI * 1.5);
                    context.stroke();
                    const isWalkableAt = (nx, ny) => {
                        if (nx < 0 || nx >= size || ny < 0 || ny >= size) return false;
                        const ni = ny * size + nx;
                        const nt = maze.tiles && maze.tiles[ni];
                        return Boolean(maze.walkable[ni] && (!nt || nt.type !== "bridge"));
                    };
                    context.fillStyle = maze.theme.waterFoam || "#93c5fd";
                    if (isWalkableAt(x - 1, y)) context.fillRect(worldX, worldY, 2.5, tile);
                    if (isWalkableAt(x + 1, y)) context.fillRect(worldX + tile - 2.5, worldY, 2.5, tile);
                    if (isWalkableAt(x, y - 1)) context.fillRect(worldX, worldY, tile, 2.5);
                    if (isWalkableAt(x, y + 1)) context.fillRect(worldX, worldY + tile - 2.5, tile, 2.5);
                }
                // Walkable Ground Tile (Categories a, b, c, d, e)
                else if (maze.walkable[index]) {
                    context.fillStyle = maze.theme.ground;
                    context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    if (random % 5 === 0) {
                        context.fillStyle = "rgba(215,194,133,.18)";
                        context.beginPath();
                        context.ellipse(
                            worldX + 10 + (random % 17),
                            worldY + 12 + (random % 13),
                            3,
                            1.5,
                            0.7,
                            0,
                            Math.PI * 2,
                        );
                        context.fill();
                    }
                    // Natural Objects (Category e)
                    if (tileSpec && tileSpec.object) {
                        const obj = tileSpec.object;
                        if (obj === "pohon") {
                            context.fillStyle = "#78350f";
                            context.fillRect(worldX + 18, worldY + 26, 6, 12);
                            context.fillStyle = "#14532d";
                            context.beginPath();
                            context.arc(worldX + 21, worldY + 17, 14, 0, Math.PI * 2);
                            context.fill();
                            context.fillStyle = "#16a34a";
                            context.beginPath();
                            context.arc(worldX + 21, worldY + 15, 9, 0, Math.PI * 2);
                            context.fill();
                        } else if (obj === "batu") {
                            context.fillStyle = "#475569";
                            context.beginPath();
                            context.ellipse(worldX + 21, worldY + 24, 12, 9, 0, 0, Math.PI * 2);
                            context.fill();
                            context.fillStyle = "#86efac";
                            context.beginPath();
                            context.ellipse(worldX + 18, worldY + 21, 6, 3, 0.3, 0, Math.PI * 2);
                            context.fill();
                        } else if (obj === "lubang") {
                            context.fillStyle = "#0f172a";
                            context.beginPath();
                            context.ellipse(worldX + 21, worldY + 21, 13, 9, 0, 0, Math.PI * 2);
                            context.fill();
                            context.fillStyle = "#020617";
                            context.beginPath();
                            context.ellipse(worldX + 21, worldY + 21, 9, 6, 0, 0, Math.PI * 2);
                            context.fill();
                        } else if (obj === "akar") {
                            context.strokeStyle = "#78350f";
                            context.lineWidth = 3.5;
                            context.beginPath();
                            context.moveTo(worldX + 6, worldY + 22);
                            context.quadraticCurveTo(worldX + 18, worldY + 32, worldX + 36, worldY + 20);
                            context.stroke();
                        } else if (obj === "tanaman-merambat") {
                            context.strokeStyle = "#15803d";
                            context.lineWidth = 3;
                            context.beginPath();
                            context.moveTo(worldX + 6, worldY + 10);
                            context.bezierCurveTo(
                                worldX + 24,
                                worldY + 22,
                                worldX + 14,
                                worldY + 34,
                                worldX + 36,
                                worldY + 36,
                            );
                            context.stroke();
                            context.fillStyle = "#4ade80";
                            context.beginPath();
                            context.arc(worldX + 16, worldY + 18, 3, 0, Math.PI * 2);
                            context.arc(worldX + 26, worldY + 28, 3, 0, Math.PI * 2);
                            context.fill();
                        }
                    }
                }
                // Forest Wall Block
                else {
                    context.fillStyle = maze.theme.wall;
                    context.beginPath();
                    context.arc(worldX + 21, worldY + 21, 21, 0, Math.PI * 2);
                    context.fill();
                    context.fillStyle = "rgba(10,31,21,.24)";
                    context.beginPath();
                    context.arc(worldX + 22, worldY + 25, 16, 0, Math.PI * 2);
                    context.fill();
                }
            }
        }
        context.lineCap = "round";
        context.lineWidth = 9;
        context.strokeStyle = maze.theme.trim;
        context.beginPath();
        const isWallBorder = nIdx => {
            if (maze.walkable[nIdx]) return false;
            const nTile = maze.tiles ? maze.tiles[nIdx] : null;
            return !nTile || (nTile.type !== "river" && nTile.type !== "river-branch" && nTile.type !== "bridge");
        };
        for (let y = startY; y < endY; y += 1) {
            for (let x = startX; x < endX; x += 1) {
                const index = y * size + x;
                if (!maze.walkable[index]) continue;
                const px = x * tile;
                const py = y * tile;
                if (x === 0 || isWallBorder(index - 1)) {
                    context.moveTo(px, py + 4);
                    context.lineTo(px, py + tile - 4);
                }
                if (x === size - 1 || isWallBorder(index + 1)) {
                    context.moveTo(px + tile, py + 4);
                    context.lineTo(px + tile, py + tile - 4);
                }
                if (y === 0 || isWallBorder(index - size)) {
                    context.moveTo(px + 4, py);
                    context.lineTo(px + tile - 4, py);
                }
                if (y === size - 1 || isWallBorder(index + size)) {
                    context.moveTo(px + 4, py + tile);
                    context.lineTo(px + tile - 4, py + tile);
                }
            }
        }
        context.stroke();
    },

    getDropGlowCanvas(category) {
        if (typeof document === "undefined") return null;
        const key = category || "buff";
        const cached = this.dropGlowCanvasCache.get(key);
        if (cached) return cached;
        const dropGlowColors = {
            food: "rgba(251, 191, 36, 0.52)",
            buff: "rgba(249, 115, 22, 0.56)",
            debuff: "rgba(192, 132, 252, 0.56)",
            revive: "rgba(52, 211, 153, 0.6)",
            permanent: "rgba(56, 189, 248, 0.58)",
        };
        const glowColor = dropGlowColors[key] || dropGlowColors.buff;
        const canvas = document.createElement("canvas");
        canvas.width = 40;
        canvas.height = 40;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        const grad = ctx.createRadialGradient(20, 20, 2, 20, 20, 18);
        grad.addColorStop(0, glowColor);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(20, 20, 18, 0, Math.PI * 2);
        ctx.fill();
        this.dropGlowCanvasCache.set(key, canvas);
        return canvas;
    },

    drawArenaDrop(context, drop, wx, wy, now, catalog, dropRingColors) {
        const age = drop.bornAt ? Math.min(1, (now - drop.bornAt) / 320) : 1;
        const popScale = age < 1 ? 0.55 + Math.sin(age * Math.PI * 0.7) * 0.55 : 1;
        const bobY = Math.sin(now / 260 + drop.x * 1.3 + drop.y * 0.7) * 2.5;
        const spec = catalog ? catalog[drop.itemId] : null;
        const category = (spec && spec.type) || "buff";
        const ringColor = dropRingColors[category] || "#facc15";

        context.save();
        context.globalAlpha = age;

        // Ground shadow so item visually rests on the tile
        context.fillStyle = "rgba(0, 0, 0, 0.34)";
        context.beginPath();
        context.ellipse(wx, wy + 12, 11 * popScale, 4 * popScale, 0, 0, Math.PI * 2);
        context.fill();

        context.translate(wx, wy + bobY);
        context.scale(popScale, popScale);

        const glowCanvas = this.getDropGlowCanvas(category);
        if (glowCanvas) {
            context.drawImage(glowCanvas, -20, -20);
        }

        context.fillStyle = "rgba(8, 24, 16, 0.78)";
        context.strokeStyle = ringColor;
        context.lineWidth = 1.6;
        context.beginPath();
        context.arc(0, 0, 13, 0, Math.PI * 2);
        context.fill();
        context.stroke();

        const img = this.getItemSpriteImage(drop.itemId);
        if (img && img.complete && img.naturalWidth > 0) {
            context.drawImage(img, -12, -12, 24, 24);
        } else {
            context.fillStyle = ringColor;
            context.beginPath();
            context.moveTo(0, -7);
            context.lineTo(6, 0);
            context.lineTo(0, 7);
            context.lineTo(-6, 0);
            context.closePath();
            context.fill();
        }

        context.restore();
    },

    drawWorldItems(context, player) {
        const worldItems = this.getWorldItems(player);
        const now = performance.now();
        const hasBounds = player && player.viewWidth > 0;
        const minX = hasBounds ? player.viewOffsetX - 48 : -Infinity;
        const maxX = hasBounds ? player.viewOffsetX + player.viewWidth + 48 : Infinity;
        const minY = hasBounds ? player.viewOffsetY - 48 : -Infinity;
        const maxY = hasBounds ? player.viewOffsetY + player.viewHeight + 48 : Infinity;
        const dropRingColors = {
            food: "#fbbf24",
            buff: "#fb923c",
            debuff: "#c084fc",
            revive: "#34d399",
            permanent: "#38bdf8",
        };
        const catalog = (typeof GameData !== "undefined" && GameData.ITEM_CATALOG) || null;

        const fruits = worldItems.fruits || [];
        for (let i = 0; i < fruits.length; i += 1) {
            const item = fruits[i];
            const x = (item.x + 0.5) * 42 + (item.offsetX || 0);
            const y = (item.y + 0.5) * 42 + (item.offsetY || 0);
            if (x < minX || x > maxX || y < minY || y > maxY) continue;
            const age = item.bornAt ? Math.min(1, (now - item.bornAt) / 360) : 1;
            context.save();
            context.globalAlpha = age;
            context.translate(x, y);
            const scale = 0.7 + age * 0.3;
            context.scale(scale, scale);
            context.fillStyle = "#e64f42";
            context.beginPath();
            context.arc(0, 0, 11, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#91b85f";
            context.beginPath();
            context.ellipse(5, -7, 5, 2.5, -0.6, 0, Math.PI * 2);
            context.fill();
            context.restore();
        }

        const coins = worldItems.coins || [];
        for (let i = 0; i < coins.length; i += 1) {
            const item = coins[i];
            const x = (item.x + 0.5) * 42 + (item.offsetX || 0);
            const y = (item.y + 0.5) * 42 + (item.offsetY || 0);
            if (x < minX || x > maxX || y < minY || y > maxY) continue;
            const age = item.bornAt ? Math.min(1, (now - item.bornAt) / 360) : 1;
            context.save();
            context.globalAlpha = age;
            context.translate(x, y);
            const scale = 0.7 + age * 0.3;
            context.scale(scale, scale);
            context.fillStyle = "#f3c95d";
            context.strokeStyle = "#fff0a8";
            context.lineWidth = 2;
            context.beginPath();
            context.arc(0, 0, 9, 0, Math.PI * 2);
            context.fill();
            context.stroke();
            context.restore();
        }

        const drops = worldItems.drops || [];
        for (let i = 0; i < drops.length; i += 1) {
            const drop = drops[i];
            const wx = (drop.x + 0.5) * 42 + (drop.offsetX || 0);
            const wy = (drop.y + 0.5) * 42 + (drop.offsetY || 0);
            if (wx < minX || wx > maxX || wy < minY || wy > maxY) continue;
            this.drawArenaDrop(context, drop, wx, wy, now, catalog, dropRingColors);
        }
    },

    drawPortal(context, player) {
        const x = (player.maze.goal.x + 0.5) * 42;
        const y = (player.maze.goal.y + 0.5) * 42;
        if (
            player.viewWidth > 0 &&
            (x < player.viewOffsetX - 60 ||
                x > player.viewOffsetX + player.viewWidth + 60 ||
                y < player.viewOffsetY - 60 ||
                y > player.viewOffsetY + player.viewHeight + 60)
        ) {
            return;
        }
        const stageCoins = this.getStageCoinsCollected(player);
        const bossCleared = this.isBossDefeated(player);
        const hasCoins = this.coopMode
            ? stageCoins >= player.maze.coinsRequired
            : player.coins >= player.maze.coinsRequired;
        const open = bossCleared && hasCoins;
        context.save();
        context.translate(x, y);
        context.shadowColor = open ? "#9df5b2" : !bossCleared ? "#ef4444" : "#f5bc57";
        context.shadowBlur = open ? 22 : 12;
        context.strokeStyle = open ? "#a7f3b4" : !bossCleared ? "#ef4444" : "#e5b253";
        context.lineWidth = 5;
        context.beginPath();
        context.ellipse(0, 0, 12, 17, 0, Math.PI, 0);
        context.lineTo(12, 8);
        context.quadraticCurveTo(0, 20, -12, 8);
        context.closePath();
        context.stroke();
        context.fillStyle = open
            ? "rgba(94,234,130,.42)"
            : !bossCleared
              ? "rgba(239,68,68,.32)"
              : "rgba(243,185,76,.28)";
        context.fill();
        context.restore();
    },

    checkPortal(player) {
        const portalX = (player.maze.goal.x + 0.5) * 42;
        const portalY = (player.maze.goal.y + 0.5) * 42;
        if (Math.hypot(player.x - portalX, player.y - portalY) > 20 || player.transitioning) return;
        const bossCleared = this.isBossDefeated(player);
        if (!bossCleared) {
            if (performance.now() - player.lastPortalNotice > 1600) {
                player.lastPortalNotice = performance.now();
                this.showPlayerNotice(player, "Kalahkan Stage Boss terlebih dahulu untuk membuka pintu!");
                AudioManager.playBump();
            }
            return;
        }
        const stageCoins = this.getStageCoinsCollected(player);
        const hasEnoughCoins = this.coopMode
            ? stageCoins >= player.maze.coinsRequired
            : player.coins >= player.maze.coinsRequired;
        if (hasEnoughCoins) {
            this.advanceLevel(player);
        } else if (performance.now() - player.lastPortalNotice > 1600) {
            player.lastPortalNotice = performance.now();
            const missing = Math.max(1, player.maze.coinsRequired - stageCoins);
            this.showPlayerNotice(
                player,
                `Kurang ${missing} koin lagi untuk buka pintu!`,
            );
            AudioManager.playBump();
        }
    },

    showPlayerNotice(player, message) {
        player.notice = message;
        player.noticeUntil = performance.now() + 2200;
    },

    async advanceLevel(player) {
        if (!player || player.transitioning || !this.isPlaying) return;
        const token = this.sessionToken;
        if (this.coopMode) {
            Object.values(this.Players).forEach(p => {
                p.transitioning = true;
                p.keys.clear();
                p.input = { x: 0, y: 0 };
                p.touchMovePointerId = null;
                p.lastTouchPos = null;
                p.nearMerchant = false;
                p.nearSavePortal = false;
                if (p.merchantButton) p.merchantButton.style.display = "none";
                if (p.savePortalButton) p.savePortalButton.style.display = "none";
                this.closeBagOverlay(p);
                this.closeStatusOverlay(p);
                this.closeEndlessShop(p);
                if (p.retryOverlay) {
                    p.retryOverlay.remove();
                    p.retryOverlay = null;
                }
                if (p.viewport) p.viewport.classList.add("level-transition");
            });
        } else {
            player.transitioning = true;
            player.keys.clear();
            player.input = { x: 0, y: 0 };
            player.touchMovePointerId = null;
            player.lastTouchPos = null;
            player.nearMerchant = false;
            player.nearSavePortal = false;
            if (player.merchantButton) player.merchantButton.style.display = "none";
            if (player.savePortalButton) player.savePortalButton.style.display = "none";
            this.closeBagOverlay(player);
            this.closeStatusOverlay(player);
            this.closeEndlessShop(player);
            if (player.viewport) player.viewport.classList.add("level-transition");
        }
        AudioManager.playVictoryFanfare();
        await new Promise(resolve => window.setTimeout(resolve, 360));
        if (!this.isPlaying || this.sessionToken !== token) return;

        // Award Stage Coins to each player's independent In-Session Shop Wallet & persistent totals
        if (this.coopMode) {
            let totalAwardedCoins = 0;
            Object.values(this.Players).forEach(p => {
                const earned = p.coins || 0;
                p.sessionCoins = (p.sessionCoins || 0) + earned;
                totalAwardedCoins += earned;
            });
            if (window.App && App.progress) {
                App.progress.coins = (App.progress.coins || 0) + totalAwardedCoins;
                App.saveProgress();
            }
        } else {
            const stageCoins = player.coins || 0;
            player.sessionCoins = (player.sessionCoins || 0) + stageCoins;
            if (window.App && App.progress) {
                App.progress.coins = (App.progress.coins || 0) + stageCoins;
                App.saveProgress();
            }
        }

        if (this.gameMode === "stage_run" && player.level >= this.targetStages) {
            this.finishStageRun(player);
            return;
        }

        player.level += 1;
        const mazeOpts = {
            coopMode: this.coopMode,
            gameMode: this.gameMode,
            difficultyStars: this.difficultyStars,
        };
        const nextMaze = GameData.generateThemedMaze(
            player.level,
            Math.floor(Math.random() * 0xffffffff),
            30,
            mazeOpts,
        );

        if (this.coopMode) {
            this.clearProjectiles();
            this.skillTelegraphs = [];
            this.releaseMazeCache(this.sharedMaze);
            this.sharedMaze = nextMaze;
            this.sharedItems = this.createWorldItemsFromMaze(this.sharedMaze);
            this.spawnEnemiesForStage(player.level, this.sharedMaze, this.Players.P1);
            Object.values(this.Players).forEach(p => {
                p.level = player.level;
                p.maze = nextMaze;
                this.resetPlayerAtLevel(p, false);
                if (p.partnerMarker) p.partnerMarker.dataset.visualKey = "";
                if (p.viewport) p.viewport.classList.remove("level-transition");
                p.transitioning = false;
                if (p.canvas) {
                    p.canvas.setAttribute("aria-label", `${p.maze.theme.name}, Level ${p.level}; kamera mengikuti ${p.id}`);
                }
            });
        } else {
            this.clearProjectiles(player);
            this.skillTelegraphs = [];
            this.releaseMazeCache(player.maze);
            player.maze = nextMaze;
            this.spawnEnemiesForStage(player.level, player.maze, player);
            this.resetPlayerAtLevel(player, false);
            if (player.viewport) player.viewport.classList.remove("level-transition");
            player.transitioning = false;
            if (player.canvas) {
                player.canvas.setAttribute(
                    "aria-label",
                    `${player.maze.theme.name}, Level ${player.level}; kamera mengikuti ${player.id}`,
                );
            }
        }
        this.invalidateViewportRects();
        this.updateStats();
        if (this.gameMode === "endless") {
            if (this._endlessSaveTimer) {
                window.clearTimeout(this._endlessSaveTimer);
                this._endlessSaveTimer = null;
            }
            this._endlessSavePending = false;
            this.saveCurrentEndlessSession();
        }
    },

    resetPlayerAtLevel(player, retry) {
        player.respawnTimers.forEach(timer => window.clearTimeout(timer));
        player.respawnTimers = [];
        if (this.coopMode && player.id === "P2") {
            const safeSpawn = this.findSafeAdjacentSpawn(player.maze, player.maze.start.x, player.maze.start.y);
            player.x = (safeSpawn.x + 0.5) * 42;
            player.y = (safeSpawn.y + 0.5) * 42;
        } else {
            player.x = (player.maze.start.x + 0.5) * 42;
            player.y = (player.maze.start.y + 0.5) * 42;
        }
        player.camera = { x: player.x, y: player.y };
        player.coins = 0;
        // PENTING: Saat berpindah stage (retry === false), isi tas & buah tetap tersimpan!
        if (retry) {
            player.fruit = 0;
            player.bag = Game.createEmptyBag();
            if (this.coopMode) {
                this.sharedBag = Game.createEmptyBag();
            }
        }
        if (this.coopMode) {
            if (!this.sharedItems) {
                this.sharedItems = this.createWorldItemsFromMaze(player.maze);
            }
            player.items = this.sharedItems;
        } else {
            player.items = this.createWorldItemsFromMaze(player.maze);
        }
        player.energy = retry ? player.maxEnergy : Math.min(player.maxEnergy, Math.max(1, player.energy));
        player.hp = retry ? player.maxHp : Math.min(player.maxHp, Math.max(1, player.hp || 100));
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        player.depleted = false;
        player.isDowned = false;
        player.isAttacking = false;
        player.attackBlocked = false;
        player.attackUntil = 0;
        player.slowAttackUntil = 0;
        player.poisonTimer = 0;
        player.poisonTicks = 0;
        player.poisonDps = 0;
        player.rootUntil = 0;
        player.dizzyUntil = 0;
        player.paralyzeUntil = 0;
        player.reflectUntil = 0;
        player.skillSpeedBoostUntil = 0;
        if (retry) {
            player.skillReadyAt = 0;
            player.activeItemTimers = {};
            if (player.activeBuffs) {
                Object.keys(player.activeBuffs).forEach(k => {
                    player.activeBuffs[k] = 0;
                });
            }
        } else if (player.activeItemTimers) {
            Object.keys(player.activeItemTimers).forEach(k => {
                if (player.activeItemTimers[k] && player.activeItemTimers[k].kind === "debuff") {
                    delete player.activeItemTimers[k];
                }
            });
        }
        player.nearMerchant = false;
        player.nearSavePortal = false;
        if (player.merchantButton) player.merchantButton.style.display = "none";
        if (player.savePortalButton) player.savePortalButton.style.display = "none";
        if (player.partnerMarker) player.partnerMarker.dataset.visualKey = "";
        this.closeBagOverlay(player);
        this.closeStatusOverlay(player);
        this.closeEndlessShop(player);
        player.notice = "";
        player.lastFrame = 0;
        player.stageTime = 0;
        player.lastHintMinute = 0;
        player.hintArrowActive = false;
        if (player.charLevel < 15 || player.evolved) {
            player._evolutionPromptedAt15 = false;
        }
        if (player.marker) {
            this.syncEvolutionReady(player);
        }
        if (player.retryOverlay) {
            player.retryOverlay.remove();
            player.retryOverlay = null;
        }
    },

    isPlayerFainted(player) {
        return Boolean(player && (player.depleted || player.isDowned));
    },

    areAllPlayersFainted() {
        const players = Object.values(this.Players).filter(Boolean);
        return players.length > 0 && players.every(p => this.isPlayerFainted(p));
    },

    syncTwoPlayerFaintOverlays() {
        if (this.playerCount !== 2) return;
        const allFainted = this.areAllPlayersFainted();
        Object.values(this.Players).forEach(p => {
            if (!p) return;
            const fainted = this.isPlayerFainted(p);
            if (!fainted) {
                if (p.retryOverlay) {
                    p.retryOverlay.remove();
                    p.retryOverlay = null;
                }
                return;
            }
            if (p.isCpu || !p.viewport) return;

            if (!p.retryOverlay) {
                p.retryOverlay = Dom.el("div", { className: "player-retry-overlay" });
                p.viewport.appendChild(p.retryOverlay);
            }
            Dom.clear(p.retryOverlay);

            const tiredTitle = allFainted
                ? "Kedua Ksatria Pingsan!"
                : this.gameMode === "endless"
                  ? `Ksatria ${p.id} Terluka!`
                  : `${p.hp === 0 && p.energy > 0 ? "HP" : "Energi"} ${p.id} habis`;

            const subtitleText = this.coopMode
                ? this.gameMode === "endless"
                    ? allFainted
                        ? "Kedua ksatria tumbang! Pilih Ulang Stage (-50% EXP) atau Lihat Statistik."
                        : "Koin tim tetap utuh! Pilih Ulang Stage (-50% EXP) atau tunggu Bunga Kebangkitan dari rekan."
                    : allFainted
                      ? "Kedua pemain pingsan bersamaan! Pilih Ulang Stage (-50% EXP) atau Lihat Statistik."
                      : "Rekan masih bertualang & koin tim tetap utuh! Tekan Ulang Stage (-50% EXP) untuk lanjut."
                : this.gameMode === "endless"
                  ? allFainted
                      ? "Kedua ksatria pingsan. Tekan Lihat Statistik untuk melihat hasil akhir."
                      : "Menunggu ksatria lain..."
                  : allFainted
                    ? "Kedua pemain pingsan bersamaan. Pilih Ulangi level atau Lihat Statistik."
                    : "Rekan masih bertualang. Ulangi level atau tunggu rekan.";

            const actionRow = Dom.el("div", { className: "retry-actions-row" });
            if (this.gameMode !== "endless" || this.coopMode) {
                const retryBtn = Dom.el(
                    "button",
                    {
                        className: "btn btn-primary",
                        type: "button",
                    },
                    this.coopMode ? "Ulang Stage" : "Ulangi level",
                );
                this.bindFastTap(retryBtn, () => this.retryPlayer(p.id), { dedupeMs: 320 });
                actionRow.appendChild(retryBtn);
            }

            if (allFainted) {
                const statsBtn = Dom.el(
                    "button",
                    {
                        className: "btn btn-outline",
                        type: "button",
                    },
                    "Lihat Statistik",
                );
                this.bindFastTap(
                    statsBtn,
                    () => {
                        if (this.gameMode === "endless") {
                            this.gameOverEndless(p, "Kedua ksatria telah pingsan dan tak mampu melanjutkan!");
                        } else {
                            this.showGameOverStatsScreen({
                                result: "defeat",
                                title: "Kedua Ksatria Pingsan!",
                                subtitle: `Kedua ksatria tumbang bersamaan di Level ${p.level}.`,
                                reason: "Kedua Pemain Pingsan",
                            });
                        }
                    },
                    { dedupeMs: 320 },
                );
                actionRow.appendChild(statsBtn);
            }

            p.retryOverlay.append(
                Sprites.catKnight(p.color, "tired", 64, "down", this.getBackpackTier(), 0, p.weaponClass),
                Dom.el("strong", {}, tiredTitle),
                Dom.el("p", { className: "retry-overlay-sub" }, subtitleText),
                actionRow,
            );
        });
    },

    depletePlayer(player) {
        if (!player || player.depleted) return;
        player.depleted = true;
        player.nearMerchant = false;
        player.nearSavePortal = false;
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        if (player.merchantButton) player.merchantButton.style.display = "none";
        if (player.savePortalButton) player.savePortalButton.style.display = "none";
        this.closeBagOverlay(player);
        this.closeStatusOverlay(player);
        this.closeEndlessShop(player);
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        AudioManager.playError();

        // Di Endless Mode, tidak ada mekanisme untuk restart atau coba lagi
        if (this.gameMode === "endless") {
            this.handlePlayerDefeated(player);
            return;
        }

        if (this.playerCount === 1) {
            this.showGameOverStatsScreen({
                result: "defeat",
                title: "Energi Ksatria Habis!",
                subtitle: `Ksatria ${player.id} kehabisan bekal energi di Level ${player.level}.`,
                reason: "Kehabisan Energi",
            });
            return;
        }

        const allFainted = this.areAllPlayersFainted();
        if (player.isCpu) {
            if (!this.coopMode && !allFainted) {
                const token = this.sessionToken;
                this.showPlayerNotice(player, `Energi ${player.id} (CPU) habis, mengulang stage...`);
                const timer = window.setTimeout(() => {
                    if (
                        this.isPlaying &&
                        this.sessionToken === token &&
                        player.depleted &&
                        !this.areAllPlayersFainted()
                    ) {
                        this.retryPlayer(player.id);
                    }
                }, 1200);
                player.respawnTimers.push(timer);
            } else {
                this.showPlayerNotice(player, `Energi ${player.id} (CPU) habis!`);
            }
        }

        this.syncTwoPlayerFaintOverlays();
    },

    retryPlayer(owner) {
        const player = this.Players[owner];
        if (!player || !this.isPlaying || (this.gameMode === "endless" && !this.coopMode)) return;
        const mazeOpts = {
            coopMode: this.coopMode,
            gameMode: this.gameMode,
            difficultyStars: this.difficultyStars,
        };
        if (this.coopMode) {
            // Keep team coins, sharedMaze, sharedItems, sharedBag, and sharedEnemies intact.
            const activeMaze = this.sharedMaze || player.maze;
            player.respawnTimers.forEach(timer => window.clearTimeout(timer));
            player.respawnTimers = [];
            player.maze = activeMaze;
            if (!this.sharedItems && activeMaze) {
                this.sharedItems = this.createWorldItemsFromMaze(activeMaze);
            }
            player.items = this.sharedItems;
            if (activeMaze) {
                if (player.id === "P2") {
                    const safeSpawn = this.findSafeAdjacentSpawn(activeMaze, activeMaze.start.x, activeMaze.start.y);
                    player.x = (safeSpawn.x + 0.5) * 42;
                    player.y = (safeSpawn.y + 0.5) * 42;
                } else {
                    player.x = (activeMaze.start.x + 0.5) * 42;
                    player.y = (activeMaze.start.y + 0.5) * 42;
                }
            }
            player.camera = { x: player.x, y: player.y };
            player.facing = "down";
            player.lastRenderedFacing = "";
            player.keys.clear();
            player.input = { x: 0, y: 0 };
            player.touchMovePointerId = null;
            player.lastTouchPos = null;
            player.depleted = false;
            player.isDowned = false;
            player.transitioning = false;
            player.isAttacking = false;
            player.attackBlocked = false;
            player.attackUntil = 0;
            player.slowAttackUntil = 0;
            player.poisonTimer = 0;
            player.poisonTicks = 0;
            player.poisonDps = 0;
            player.rootUntil = 0;
            player.dizzyUntil = 0;
            player.paralyzeUntil = 0;
            player.reflectUntil = 0;
            player.skillSpeedBoostUntil = 0;
            player.nearMerchant = false;
            player.nearSavePortal = false;
            player.lastFrame = 0;
            const knob = player.dock?.querySelector(".analog-stick-knob");
            if (knob) knob.style.transform = "";
            if (player.merchantButton) player.merchantButton.style.display = "none";
            if (player.savePortalButton) player.savePortalButton.style.display = "none";
            if (player.viewport) player.viewport.classList.remove("level-transition");
            this.closeBagOverlay(player);
            this.closeStatusOverlay(player);
            this.closeEndlessShop(player);
            if (player.retryOverlay) {
                player.retryOverlay.remove();
                player.retryOverlay = null;
            }
            Object.values(this.Players).forEach(p => {
                if (p && p.partnerMarker) p.partnerMarker.dataset.visualKey = "";
            });
            (this.sharedEnemies || []).forEach(enemy => {
                if (enemy && enemy.aggroTarget === player) {
                    enemy.aggroTarget = null;
                }
            });
            this.applyFaintExpPenalty(player);
            this.syncTwoPlayerFaintOverlays();
        } else {
            this.clearProjectiles(player);
            const retrySeed =
                player.maze && player.maze.seed !== undefined
                    ? player.maze.seed
                    : Math.floor(Math.random() * 0xffffffff);
            player.maze = GameData.generateThemedMaze(player.level, retrySeed, 30, mazeOpts);
            this.spawnEnemiesForStage(player.level, player.maze, player);
            this.resetPlayerAtLevel(player, true);
            if (player.canvas) {
                player.canvas.setAttribute(
                    "aria-label",
                    `${player.maze.theme.name}, Level ${player.level}; kamera mengikuti ${player.id}`,
                );
            }
            this.syncTwoPlayerFaintOverlays();
        }
        this.updateStats();
    },

    stopTimer() {
        this.sessionToken = (this.sessionToken || 0) + 1;
        this.isPlaying = false;
        if (this._rafId) {
            cancelAnimationFrame(this._rafId);
            this._rafId = null;
        }
        if (this._resizeObserver) {
            this._resizeObserver.disconnect();
            this._resizeObserver = null;
        }
        if (this._endlessSaveTimer) {
            window.clearTimeout(this._endlessSaveTimer);
            this._endlessSaveTimer = null;
        }
        this._endlessSavePending = false;
        this.skillTelegraphs = [];
        this.clearProjectiles();
        if (this.timerInterval) {
            window.clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        this.releaseMazeCache(this.sharedMaze);
        Object.values(this.Players).forEach(player => {
            if (player.frameId) cancelAnimationFrame(player.frameId);
            player.frameId = null;
            this.releaseMazeCache(player.maze);
            player.respawnTimers.forEach(timer => window.clearTimeout(timer));
            player.respawnTimers = [];
            player.keys.clear();
            player.input = { x: 0, y: 0 };
            player.touchMovePointerId = null;
            player.lastTouchPos = null;
            player.nearMerchant = false;
            player.nearSavePortal = false;
            if (player.merchantButton) player.merchantButton.style.display = "none";
            if (player.savePortalButton) player.savePortalButton.style.display = "none";
            if (player.retryOverlay) {
                player.retryOverlay.remove();
                player.retryOverlay = null;
            }
            this.closeBagOverlay(player);
            this.closeStatusOverlay(player);
            this.closeEndlessShop(player);
        });
    },
};

if (typeof window !== "undefined") {
    window.Game = Game;
}
