class PlayerState {
    constructor(id, color, level, maze, bonuses) {
        this.id = id;
        this.color = color;
        this.level = level;
        this.maze = maze;
        this.x = (maze.start.x + 0.5) * 42;
        this.y = (maze.start.y + 0.5) * 42;
        this.camera = { x: this.x, y: this.y };
        this.cameraManuallyPositioned = false;
        this.cameraPanMaze = null;
        this.cameraPanPointer = null;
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
        this.levelBaseHp = 100;
        this.levelBaseEnergy = 100;
        this.levelBaseAtk = 14;
        this.levelBaseDef = 4;
        this.baseHp = 100;
        this.baseEnergy = 100;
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
        this.attackStrikeDist = 42;
        this.enteredPortal = false;
        this.isDowned = false; // Co-op Sekarat state

        // Evolution & Status Effects
        this.evolved = false;
        this.evoTier = 0;
        this.weaponClass = null;
        this.evoBonuses = { hp: 0, atk: 0, def: 0, energy: 0, atkSpeedBonus: 0, skillHasteBonus: 0 };
        this.evoAtkSpeedBonus = 0;
        this.evoSkillHasteBonus = 0;
        this.evoSpeedBonus = 0;
        this.baseAtkSpeed = 1;
        this.baseSkillHaste = 0;
        this._evolutionPromptedAt15 = false;
        this.parryChance = 0;
        this.barrierHp = 0;
        this.barrierUntil = 0;
        this.statusImmune = false;
        this.slowAttackUntil = 0;
        this.poisonTimer = 0;
        this.poisonTicks = 0;
        this.poisonDps = 0;
        this.rootUntil = 0;
        this.dizzyUntil = 0;
        this.paralyzeUntil = 0;
        this.skillReadyAt = 0;
        this.skill2ReadyAt = 0;
        this.reflectUntil = 0;
        this.skillSpeedBoostUntil = 0;
        this.berserkUntil = 0;
        this.sanctuaryDefUntil = 0;
        this.escapeSpeedUntil = 0;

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
            statAtkSpeed: 0,
            statSkillHaste: 0,
            statAccuracy: 0,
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
        this.dodgeChance = 0.12;
        this.accuracy = null;
        this.dodgeFlashUntil = 0;
        this.upgradeHistory = [];
        this.nearMerchant = false;
        this.lastSavePortalTrigger = 0;
        this.cpuDecisionTimer = 0;
        this.cpuCurrentTarget = null;
        this.autoStrategy = "manual";
        this.autoLooting = false;
        this.strategicObjective = "fokus";
        this.partnerObjective = "fokus";
        this.strategicTactic = "hit_and_run";
        this.partnerManualStrategy = "strategic";
        this.partnerManualTactic = "guard_escort";
        this.strategicPopoverOpen = false;
        this.strategicWheelView = "main";
        this.strategicItemPriority = ["heal", "permanent", "debuff", "buff"];
        this.strategicItemReserve = {
            heal: true,
            buff: true,
            debuff: true,
            permanent: true,
        };
        this._botUnreachableTargets = new Map();
        this._botUnstickStrikes = 0;
        this._botMacroAnchorX = null;
        this._botMacroAnchorY = null;
        this._botMacroStallTime = 0;
        this._botPosHistory = [];
        this._botTargetLockedUntil = 0;
        this._botBfsCache = null;
        this._refreshBagOverlay = null;
        this.strategicItemPrefs = {
            enabled: true,
            heal: true,
            buff: true,
            debuff: true,
            permanent: true,
        };
        this.autoDecisionTimer = 0;
        this.lastAutoItemAt = 0;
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
    ENDLESS_AUTO_KEY: "ksatria_kucing_endless_auto_unlocked_v1",
    playerCount: 1,
    twoPlayerLayout: "side-by-side",
    controlMode: "touch",
    p2Type: "human",
    coopSessionCoins: 0,
    endlessSoloPartner: false,
    soloPovOwner: "P1",
    endlessAutoUnlocked: false,
    autoLooting: false,
    isCinematicPaused: false,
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
    skillZones: [],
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
    _fastTapGlobalGuard: { points: [], bound: false },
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
        return !this.isLosTileBlocked(maze, Math.floor(x / 42), Math.floor(y / 42), true);
    },

    isProjectileCircleClear(maze, x, y, radius = 9, allowOverWater = true, options = null) {
        if (!maze || !maze.walkable) return true;
        const r = Math.max(1, Number(radius) || 9);
        const rSq = r * r;
        const minTx = Math.floor((x - r) / 42);
        const maxTx = Math.floor((x + r) / 42);
        const minTy = Math.floor((y - r) / 42);
        const maxTy = Math.floor((y + r) / 42);
        for (let ty = minTy; ty <= maxTy; ty += 1) {
            for (let tx = minTx; tx <= maxTx; tx += 1) {
                if (!this.isLosTileBlocked(maze, tx, ty, allowOverWater, options)) continue;
                const left = tx * 42;
                const top = ty * 42;
                const cx = x < left ? left : x > left + 42 ? left + 42 : x;
                const cy = y < top ? top : y > top + 42 ? top + 42 : y;
                const dx = x - cx;
                const dy = y - cy;
                if (dx * dx + dy * dy < rSq) return false;
            }
        }
        return true;
    },

    ensureFastTapGlobalClickGuard() {
        if (this._fastTapGlobalGuard.bound || typeof document === "undefined" || typeof document.addEventListener !== "function") return;
        this._fastTapGlobalGuard.bound = true;
        document.addEventListener(
            "click",
            event => {
                const g = this._fastTapGlobalGuard;
                const now = performance.now();
                g.points = (g.points || []).filter(pt => pt && pt.until > now);
                if (!g.points.length) return;
                // Preserve keyboard-initiated synthetic clicks (Enter/Space have detail === 0 and zero coordinates)
                if (event.detail === 0 && event.clientX === 0 && event.clientY === 0) return;
                const cx = event.clientX || 0;
                const cy = event.clientY || 0;
                const hit = g.points.some(pt => Math.hypot(cx - pt.x, cy - pt.y) <= 40);
                if (hit) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
                }
            },
            true,
        );
    },

    bindFastTap(element, handler, { allowScroll = false, stopPropagation = true, dedupeMs = 260 } = {}) {
        if (!element || typeof handler !== "function" || typeof element.addEventListener !== "function") return element;
        this.ensureFastTapGlobalClickGuard();
        const state = {
            lastTouchTime: 0,
            suppressNextClickUntil: 0,
            activePointers: new Set(),
            scrollStarts: new Map(),
            inFlight: false,
        };
        this._fastTapStates.set(element, state);

        const invokeOnce = event => {
            if (state.inFlight) return;
            const now = performance.now();
            if (now - state.lastTouchTime < dedupeMs) return;
            state.lastTouchTime = now;
            state.suppressNextClickUntil = now + 900;
            const g = this._fastTapGlobalGuard;
            g.points = (g.points || []).filter(pt => pt && pt.until > now);
            g.points.push({
                until: now + 480,
                x: event && Number.isFinite(event.clientX) ? event.clientX : 0,
                y: event && Number.isFinite(event.clientY) ? event.clientY : 0,
            });
            if (g.points.length > 8) g.points.shift();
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
                const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
                state.scrollStarts.set(pid, { x: event.clientX, y: event.clientY, scrolled: false });
            });
            element.addEventListener("pointermove", event => {
                const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
                const start = state.scrollStarts.get(pid);
                if (!start || start.scrolled) return;
                if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) {
                    start.scrolled = true;
                }
            });
            element.addEventListener("pointerup", event => {
                const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
                const start = state.scrollStarts.get(pid);
                state.scrollStarts.delete(pid);
                if (!start || start.scrolled || element.disabled) return;
                if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 10) {
                    if (stopPropagation) event.stopPropagation();
                    invokeOnce(event);
                }
            });
            element.addEventListener("pointercancel", event => {
                const pid = event.pointerId !== undefined ? event.pointerId : "mouse";
                state.scrollStarts.delete(pid);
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

    syncScrollFadeState(container, fadeHost = null) {
        if (!container) return;
        const host = fadeHost || container;
        const canTop = container.scrollTop > 2;
        const canBottom = container.scrollTop + container.clientHeight < container.scrollHeight - 2;
        const canLeft = container.scrollLeft > 2;
        const canRight = container.scrollLeft + container.clientWidth < container.scrollWidth - 2;
        host.dataset.scrollTop = canTop ? "1" : "0";
        host.dataset.scrollBottom = canBottom ? "1" : "0";
        host.dataset.scrollLeft = canLeft ? "1" : "0";
        host.dataset.scrollRight = canRight ? "1" : "0";
    },

    bindIndependentScroll(container, { axis = "y", mirrored = false, fadeHost = null } = {}) {
        if (!container || typeof container.addEventListener !== "function") return container;
        const host = fadeHost || container;
        container.classList.add("ui-scroll-hidden");
        container.dataset.independentScroll = axis;
        container.dataset.mirroredScroll = mirrored ? "1" : "0";
        if (axis === "y" || axis === "both") host.classList.add("ui-scroll-fade-y");
        if (axis === "x" || axis === "both") host.classList.add("ui-scroll-fade-x");

        const sync = () => this.syncScrollFadeState(container, host);
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(sync);

        if (container.dataset.independentScrollBound === "1") {
            container._independentScrollMirrored = Boolean(mirrored);
            return container;
        }
        container.dataset.independentScrollBound = "1";
        container._independentScrollMirrored = Boolean(mirrored);

        let activeDrag = null;
        const onWindowStop = event => stopDrag(event);
        const onWindowBlur = () => {
            if (!activeDrag) return;
            activeDrag = null;
            window.removeEventListener("pointerup", onWindowStop, true);
            window.removeEventListener("pointercancel", onWindowStop, true);
            window.removeEventListener("blur", onWindowBlur);
        };
        const stopDrag = event => {
            if (!activeDrag) return;
            const pid = event && event.pointerId !== undefined ? event.pointerId : "mouse";
            if (event && event.type !== "blur" && activeDrag.id !== pid) return;
            const wasDragging = activeDrag.dragging;
            activeDrag = null;
            window.removeEventListener("pointerup", onWindowStop, true);
            window.removeEventListener("pointercancel", onWindowStop, true);
            window.removeEventListener("blur", onWindowBlur);
            if (wasDragging) {
                try {
                    if (container.hasPointerCapture && container.hasPointerCapture(pid)) {
                        container.releasePointerCapture(pid);
                    }
                } catch (err) {
                    console.debug("Ksatria Kucing: pointer release dilewati:", err);
                }
                sync();
            }
        };
        container.addEventListener("scroll", sync, { passive: true });
        container.addEventListener("wheel", () => requestAnimationFrame(sync), { passive: true });
        // Native momentum scroll on non-mirrored mobile containers: isolate propagation without blocking native scroll
        container.addEventListener(
            "touchstart",
            event => {
                if (!container._independentScrollMirrored) event.stopPropagation();
            },
            { passive: true },
        );
        container.addEventListener(
            "touchmove",
            event => {
                if (!container._independentScrollMirrored) event.stopPropagation();
            },
            { passive: true },
        );
        container.addEventListener("pointerdown", event => {
            // Only engage custom touch/pen drag-scroll on upside-down 180° mirrored 2P viewports; desktop & normal mobile use native momentum scroll
            if (event.pointerType === "mouse" || !container._independentScrollMirrored) return;
            if (
                event.target &&
                event.target.closest &&
                event.target.closest("input, textarea, select, [contenteditable='true']")
            ) {
                return;
            }
            if (activeDrag) return;
            const pid = event.pointerId !== undefined ? event.pointerId : "touch";
            activeDrag = {
                id: pid,
                startX: event.clientX,
                startY: event.clientY,
                lastX: event.clientX,
                lastY: event.clientY,
                dragging: false,
            };
            window.addEventListener("pointerup", onWindowStop, true);
            window.addEventListener("pointercancel", onWindowStop, true);
            window.addEventListener("blur", onWindowBlur);
        });
        container.addEventListener("pointermove", event => {
            if (!activeDrag || event.pointerType === "mouse" || !container._independentScrollMirrored) return;
            const pid = event.pointerId !== undefined ? event.pointerId : "touch";
            if (activeDrag.id !== pid) return;
            if ((event.buttons || 0) === 0 && event.pointerType === "mouse") {
                stopDrag(event);
                return;
            }
            if (!activeDrag.dragging) {
                if (Math.hypot(event.clientX - activeDrag.startX, event.clientY - activeDrag.startY) <= 7) return;
                activeDrag.dragging = true;
                try {
                    container.setPointerCapture(pid);
                } catch (err) {
                    console.debug("Ksatria Kucing: pointer capture dilewati:", err);
                }
            }
            const sign = container._independentScrollMirrored ? -1 : 1;
            const dx = (event.clientX - activeDrag.lastX) * sign;
            const dy = (event.clientY - activeDrag.lastY) * sign;
            activeDrag.lastX = event.clientX;
            activeDrag.lastY = event.clientY;
            if ((axis === "y" || axis === "both") && container.scrollHeight > container.clientHeight) {
                container.scrollTop -= dy;
            }
            if ((axis === "x" || axis === "both") && container.scrollWidth > container.clientWidth) {
                container.scrollLeft -= dx;
            }
            event.stopPropagation();
            if (event.cancelable) event.preventDefault();
            sync();
        });
        container.addEventListener("pointerup", stopDrag);
        container.addEventListener("pointercancel", stopDrag);
        container.addEventListener("lostpointercapture", stopDrag);
        return container;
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
        this.getItemSpriteImage("tombak-ksatria");
        this.getItemSpriteImage("batu-goblin");
        this.getItemSpriteImage("bola-sihir");
        this.getItemSpriteImage("bulu-angin");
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

    isSplitCoopEndless() {
        return Boolean(this.gameMode === "endless" && this.coopMode && !this.endlessSoloPartner);
    },

    isSavePortalEnabled() {
        return Boolean(this.gameMode === "endless" && !this.isSplitViewportMode());
    },

    isTeamCoopItem(itemIdOrSpec) {
        if (!itemIdOrSpec) return false;
        const spec =
            typeof itemIdOrSpec === "string"
                ? typeof GameData !== "undefined" && GameData.ITEM_CATALOG
                    ? GameData.ITEM_CATALOG[itemIdOrSpec]
                    : null
                : itemIdOrSpec;
        return Boolean(spec && ["permanent", "buff", "revive"].includes(spec.type));
    },

    getTargetBagForItem(player, itemIdOrSpec) {
        if (this.endlessSoloPartner) return this.sharedBag;
        if (this.isSplitCoopEndless()) {
            return this.isTeamCoopItem(itemIdOrSpec) ? this.sharedBag : (player && player.bag) || null;
        }
        if (this.coopMode) return this.sharedBag;
        return (player && player.bag) || null;
    },

    getTeamBagCapacity() {
        return 12 + (this.sharedBagCapacityBonus || 0);
    },

    getPersonalBagCapacity(player) {
        return 12 + ((player && player.bagCapacityBonus) || 0);
    },

    getBagCapacity(player) {
        if (this.isSplitCoopEndless()) {
            return this.getTeamBagCapacity() + this.getPersonalBagCapacity(player);
        }
        if (this.coopMode) {
            const p1Bonus = (this.Players.P1 && this.Players.P1.bagCapacityBonus) || 0;
            const p2Bonus = (this.Players.P2 && this.Players.P2.bagCapacityBonus) || 0;
            return 24 + this.sharedBagCapacityBonus + p1Bonus + p2Bonus;
        }
        return 12 + (player.bagCapacityBonus || 0);
    },

    getTeamBagItemCount() {
        const bag = this.sharedBag;
        if (!bag || typeof bag !== "object") return 0;
        let total = 0;
        for (const [k, count] of Object.entries(bag)) {
            if (k !== "buah-apel" && (Number(count) || 0) > 0 && (!this.isSplitCoopEndless() || this.isTeamCoopItem(k))) {
                total += Number(count) || 0;
            }
        }
        return total;
    },

    getPersonalBagItemCount(player) {
        const bag = player && player.bag;
        if (!bag || typeof bag !== "object") return 0;
        let total = 0;
        for (const [k, count] of Object.entries(bag)) {
            if (k !== "buah-apel" && (Number(count) || 0) > 0) {
                total += Number(count) || 0;
            }
        }
        return total;
    },

    getTotalBagItems(player) {
        if (!player) return 0;
        if (this.isSplitCoopEndless()) {
            return this.getTeamBagItemCount() + this.getPersonalBagItemCount(player);
        }
        const bag = this.coopMode ? this.sharedBag : player.bag;
        if (!bag || typeof bag !== "object") return 0;
        let total = 0;
        for (const [k, count] of Object.entries(bag)) {
            if (k !== "buah-apel" && (Number(count) || 0) > 0) {
                total += Number(count) || 0;
            }
        }
        return total;
    },

    hasBagSpaceForItem(player, itemIdOrSpec) {
        if (!player) return false;
        if (this.isSplitCoopEndless()) {
            if (this.isTeamCoopItem(itemIdOrSpec)) {
                return this.getTeamBagItemCount() < this.getTeamBagCapacity();
            }
            return this.getPersonalBagItemCount(player) < this.getPersonalBagCapacity(player);
        }
        return this.getTotalBagItems(player) < this.getBagCapacity(player);
    },

    hasBagSpace(player) {
        if (!player) return false;
        if (this.isSplitCoopEndless()) {
            return (
                this.getTeamBagItemCount() < this.getTeamBagCapacity() ||
                this.getPersonalBagItemCount(player) < this.getPersonalBagCapacity(player)
            );
        }
        return this.getTotalBagItems(player) < this.getBagCapacity(player);
    },

    getAccessibleBagCounts(player) {
        if (!this.isSplitCoopEndless()) {
            return this.coopMode ? this.sharedBag : player && player.bag;
        }
        const merged = {};
        if (this.sharedBag) {
            for (const [k, count] of Object.entries(this.sharedBag)) {
                if (count > 0 && this.isTeamCoopItem(k)) merged[k] = count;
            }
        }
        if (player && player.bag) {
            for (const [k, count] of Object.entries(player.bag)) {
                if (count > 0 && (k === "buah-apel" || !this.isTeamCoopItem(k))) {
                    merged[k] = (merged[k] || 0) + count;
                }
            }
        }
        return merged;
    },

    refreshOpenBagOverlays() {
        Object.values(this.Players || {}).forEach(p => {
            if (p && p.isBagOpen && typeof p._refreshBagOverlay === "function") {
                p._refreshBagOverlay();
            }
        });
    },

    isSplitViewportMode() {
        return this.playerCount === 2 && !(this.gameMode === "endless" && this.endlessSoloPartner);
    },

    getEffectiveTwoPlayerLayout() {
        if (!this.isSplitViewportMode()) return "solo";
        return this.twoPlayerLayout || (window.App && App.progress && App.progress.twoPlayerLayout) || "side-by-side";
    },

    isPlayerViewportMirrored(player) {
        return Boolean(
            player &&
                player.id === "P1" &&
                this.isSplitViewportMode() &&
                this.getEffectiveTwoPlayerLayout() === "stacked-mirror",
        );
    },

    getDockStorageKey(player) {
        const modeKey = this.isSplitViewportMode() ? this.getEffectiveTwoPlayerLayout() : "solo";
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
            statAtkSpeed: 0,
            statSkillHaste: 0,
            statAccuracy: 0,
        });
        if (shop.statAccuracy === undefined) shop.statAccuracy = 0;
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
        if (
            player.evolved &&
            player.weaponClass &&
            (player.evoTier || 0) >= 1 &&
            typeof GameData !== "undefined" &&
            typeof GameData.getEvolutionTierBonus === "function"
        ) {
            const resolvedTier = Math.max(1, Number(player.evoTier) || 1);
            player.evoTier = resolvedTier;
            const tBonus = GameData.getEvolutionTierBonus(player.weaponClass, resolvedTier);
            player.evoBonuses = {
                hp: tBonus.hp || 0,
                atk: tBonus.atk || 0,
                def: tBonus.def || 0,
                energy: tBonus.energy || 0,
                atkSpeedBonus: tBonus.atkSpeedBonus || 0,
                skillHasteBonus: tBonus.skillHasteBonus || 0,
            };
            player.evoSpeedBonus = Number(tBonus.speedBonus || 0);
            if (typeof GameData.getClassLevelBaseStats === "function") {
                const classBase = GameData.getClassLevelBaseStats(player.weaponClass, player.charLevel || 15, true);
                player.levelBaseHp = classBase.hp;
                player.levelBaseAtk = classBase.atk;
                player.levelBaseDef = classBase.def;
                player.levelBaseEnergy = classBase.energy;
            }
            const baseEvoSpec = GameData.PLAYER_EVOLUTIONS && GameData.PLAYER_EVOLUTIONS[player.weaponClass];
            if (baseEvoSpec && baseEvoSpec.parryChance) {
                player.parryChance = Math.min(0.95, Number((baseEvoSpec.parryChance + (tBonus.parryBonus || 0)).toFixed(4)));
            } else {
                player.parryChance = 0;
            }
        } else {
            player.evoSpeedBonus = 0;
        }
        const evo = player.evoBonuses || (player.evoBonuses = { hp: 0, atk: 0, def: 0, energy: 0, atkSpeedBonus: 0, skillHasteBonus: 0 });
        if (player.levelBaseHp === undefined) player.levelBaseHp = player.baseHp || 100;
        if (player.levelBaseEnergy === undefined) player.levelBaseEnergy = 100;
        if (player.levelBaseAtk === undefined) player.levelBaseAtk = player.baseAtk || 14;
        if (player.levelBaseDef === undefined) player.levelBaseDef = player.baseDef || 4;

        // Evolutions + Shop/Mercenary + HQ Meta are folded directly into Base (Dasar) stats.
        player.baseHp = (player.levelBaseHp || 100) + (shop.statHp || 0) * 30 + (evo.hp || 0);
        player.baseEnergy =
            (player.levelBaseEnergy || 100) +
            Math.max(0, meta.maxEnergy - 100) +
            (shop.statEnergy || 0) * 15 +
            (evo.energy || 0);
        player.baseAtk = (player.levelBaseAtk || 14) + (shop.statAtk || 0) * 6 + (evo.atk || 0);
        player.baseDef = (player.levelBaseDef || 4) + (shop.statDef || 0) * 2 + (evo.def || 0);
        player.evoAtkSpeedBonus = evo.atkSpeedBonus || 0;
        player.evoSkillHasteBonus = evo.skillHasteBonus || 0;
        player.baseAtkSpeed = Number((1 + (player.evoAtkSpeedBonus || 0) + (shop.statAtkSpeed || 0) * 0.06).toFixed(4));
        player.baseSkillHaste = Number(((player.evoSkillHasteBonus || 0) + (shop.statSkillHaste || 0) * 0.05).toFixed(4));

        // Bonus stats strictly represent permanent upgrades from items (uncapped additive totals; timed buffs calculated separately on top).
        player.bonusStats = {
            hp: items.hp || 0,
            energy: items.energy || 0,
            atk: items.atk || 0,
            def: items.def || 0,
            speed: Number((items.speed || 0).toFixed(4)),
            atkSpeed: Number((items.atkSpeed || 0).toFixed(4)),
            skillHaste: Number((items.skillHaste || 0).toFixed(4)),
        };
        this.recalculatePlayerStats(player);
        const baseEvoSpecForCombat =
            player.evolved && player.weaponClass && typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS
                ? GameData.PLAYER_EVOLUTIONS[player.weaponClass]
                : null;
        const roleBaseDodge =
            baseEvoSpecForCombat && baseEvoSpecForCombat.baseDodge !== undefined
                ? baseEvoSpecForCombat.baseDodge
                : 0.12;
        const rawPermSpeedBonus = Number(((player.evoSpeedBonus || 0) + ((player.bonusStats && player.bonusStats.speed) || 0)).toFixed(4));
        const permSpeedBonus = Math.min(1.5, rawPermSpeedBonus);
        player.permanentSpeedBonus = permSpeedBonus;
        const speedDodgeBonus = permSpeedBonus * 0.45;
        player.baseDodge = Math.min(0.95, Math.max(0.05, Number((roleBaseDodge + speedDodgeBonus).toFixed(4))));
        player.dodgeChance = player.baseDodge;
        if (
            player.evolved &&
            typeof GameData !== "undefined" &&
            typeof GameData.isProjectileClass === "function" &&
            GameData.isProjectileClass(player.weaponClass)
        ) {
            const tierSteps = Math.max(0, (player.evoTier || 1) - 1);
            const baseAcc = (baseEvoSpecForCombat && baseEvoSpecForCombat.baseAccuracy) || 0.88;
            const accPerTier = (baseEvoSpecForCombat && baseEvoSpecForCombat.accuracyPerTier) || 0.03;
            const shopAccBonus = (shop.statAccuracy || 0) * 0.03;
            player.accuracy = Number((baseAcc + tierSteps * accPerTier + shopAccBonus).toFixed(4));
        } else {
            player.accuracy = null;
        }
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
        const now = performance.now();
        if (stat === "dodge") {
            const spdMult = this.getActiveBuffMultiplier(player, "speed", now);
            const effDodge = Math.min(0.95, Math.max(0.05, (player.dodgeChance ?? 0.12) + Math.max(0, spdMult - 1) * 0.25));
            const baseDodgePct = Math.round((player.baseDodge ?? player.dodgeChance ?? 0.12) * 100);
            const effPct = Math.round(effDodge * 100);
            return spdMult > 1 && effPct > baseDodgePct ? `${effPct}% (${baseDodgePct}% • +Buff)` : `${effPct}%`;
        }
        if (stat === "accuracy") {
            if (player.accuracy == null) return "-";
            return `${Math.round(player.accuracy * 100)}%`;
        }
        if (stat === "speed") {
            const evoPct = Math.round((player.evoSpeedBonus || 0) * 100);
            const basePct = 100 + evoPct;
            const bonusPct = Math.round(((player.bonusStats && player.bonusStats.speed) || 0) * 100);
            const rawBonus = (player.evoSpeedBonus || 0) + ((player.bonusStats && player.bonusStats.speed) || 0);
            const cappedTotalPct = Math.round(100 + Math.min(1.5, rawBonus) * 100);
            const timed = this.getActiveBuffMultiplier(player, "speed", now);
            const extraParts = [];
            if (rawBonus > 1.5001) extraParts.push("MAKS +150%");
            if (timed > 1) extraParts.push(`+${Math.round((timed - 1) * 100)}% Buff`);
            if (player.escapeSpeedUntil > now) extraParts.push("+30% Kabur");
            const baseDetail = bonusPct > 0 ? `${basePct}% +${bonusPct}%` : "";
            const tail = [baseDetail, ...extraParts].filter(Boolean).join(" • ");
            return tail ? `${cappedTotalPct}% (${tail})` : `${cappedTotalPct}%`;
        }
        if (stat === "atkSpeed") {
            const basePct = Math.round((player.baseAtkSpeed || 1) * 100);
            const bonusPct = Math.round(((player.bonusStats && player.bonusStats.atkSpeed) || 0) * 100);
            const totalPct = basePct + bonusPct;
            const timed = this.getActiveBuffMultiplier(player, "atkSpeed", now);
            const extraParts = [];
            if (bonusPct > 0) extraParts.push(`${basePct}% +${bonusPct}%`);
            if (timed > 1) extraParts.push(`+${Math.round((timed - 1) * 100)}% Buff`);
            if (player.berserkUntil > now) extraParts.push("+35% Amarah");
            return extraParts.length ? `${totalPct}% (${extraParts.join(" • ")})` : `${totalPct}%`;
        }
        if (stat === "skillHaste") {
            const basePct = Math.round((player.baseSkillHaste || 0) * 100);
            const bonusPct = Math.round(((player.bonusStats && player.bonusStats.skillHaste) || 0) * 100);
            const totalPct = basePct + bonusPct;
            const timed = this.getActiveBuffMultiplier(player, "skillCooldown", now);
            const extraParts = [];
            if (bonusPct > 0) extraParts.push(`${basePct}% +${bonusPct}%`);
            if (timed < 1) extraParts.push(`-${Math.round((1 - timed) * 100)}% CD`);
            return extraParts.length ? `${totalPct}% (${extraParts.join(" • ")})` : `${totalPct}%`;
        }
        const base = player[baseFields[stat]] || defaults[stat] || 0;
        const bonus = player.bonusStats && player.bonusStats[stat] ? player.bonusStats[stat] : 0;
        const multiplier = this.getActiveBuffMultiplier(player, stat, now);
        const total = base + bonus;
        const parts = [];
        if (bonus > 0) parts.push(`${base} +${bonus}`);
        if (multiplier > 1) parts.push(`+${Math.round((multiplier - 1) * 100)}% Buff`);
        if (stat === "atk" && player.berserkUntil > now) parts.push("+40% Amarah");
        if (stat === "def" && player.sanctuaryDefUntil > now) parts.push("+35% Aura");
        return parts.length ? `${total} (${parts.join(" • ")})` : `${total}`;
    },

    restorePlayerSessionStats(player, saved) {
        player.evolved = Boolean(saved.evolved);
        player.weaponClass = saved.weaponClass || null;
        let restoredLevel = saved.charLevel || 1;
        if (player.evolved && restoredLevel < 15) {
            // Backward compatibility: migrate legacy v2.23 saves where post-evo charLevel reset to 1
            restoredLevel = 14 + restoredLevel;
        }
        player.charLevel = restoredLevel;
        player.evoTier = player.evolved
            ? Math.max(1, Number(saved.evoTier) || Math.floor(Math.max(15, restoredLevel) / 15))
            : 0;
        player.exp = saved.exp || 0;
        player._evolutionPromptedAt15 = Boolean(saved._evolutionPromptedAt15);
        player.shopUpgrades = {
            appleBasket: 0,
            bagCapacity: 0,
            statHp: 0,
            statEnergy: 0,
            statAtk: 0,
            statDef: 0,
            statAtkSpeed: 0,
            statSkillHaste: 0,
            statAccuracy: 0,
            ...(saved.shopUpgrades || player.shopUpgrades),
        };
        const savedEvo = player.weaponClass && GameData.PLAYER_EVOLUTIONS ? GameData.PLAYER_EVOLUTIONS[player.weaponClass] : null;
        if (saved.evoBonuses) {
            player.evoBonuses = { hp: 0, atk: 0, def: 0, energy: 0, atkSpeedBonus: 0, skillHasteBonus: 0, ...saved.evoBonuses };
        } else if (player.evolved && savedEvo) {
            player.evoBonuses = {
                hp: savedEvo.bonusHp || 10,
                atk: savedEvo.bonusAtk || 5,
                def: savedEvo.bonusDef || 2,
                energy: 0,
                atkSpeedBonus: 0,
                skillHasteBonus: 0,
            };
        } else {
            player.evoBonuses = { hp: 0, atk: 0, def: 0, energy: 0, atkSpeedBonus: 0, skillHasteBonus: 0 };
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

        if (saved.levelBaseHp !== undefined) {
            player.levelBaseHp = saved.levelBaseHp;
            player.levelBaseEnergy = saved.levelBaseEnergy ?? 100;
            player.levelBaseAtk = saved.levelBaseAtk ?? 14;
            player.levelBaseDef = saved.levelBaseDef ?? 4;
        } else {
            // Legacy save fallback: saved.baseHp already represented level-only base stats
            player.levelBaseHp = saved.baseHp ?? 100;
            player.levelBaseEnergy = saved.baseEnergy ?? 100;
            player.levelBaseAtk = saved.baseAtk ?? 14;
            player.levelBaseDef = saved.baseDef ?? 4;
        }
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
                        kind: k === "regen" ? "heal" : "buff",
                    };
                }
            });
        }
        player.regenTimer = 0;
        if (player.evolved && player.weaponClass && window.App && typeof App.recordGlossaryDiscovery === "function") {
            App.recordGlossaryDiscovery("players", player.weaponClass);
        }
        player.skillReadyAt = saved.skillRemainingMs > 0 ? performance.now() + saved.skillRemainingMs : 0;
        player.skill2ReadyAt = saved.skill2RemainingMs > 0 ? performance.now() + saved.skill2RemainingMs : 0;
        player.berserkUntil = 0;
        player.sanctuaryDefUntil = 0;
        player.escapeSpeedUntil = 0;
        player.strategicTactic = saved.strategicTactic || "hit_and_run";
        player.strategicObjective = ["fokus", "sapu_bersih"].includes(saved.strategicObjective)
            ? saved.strategicObjective
            : ["fokus", "sapu_bersih"].includes(saved.partnerManualStrategy)
              ? saved.partnerManualStrategy
              : "fokus";
        player.partnerObjective = ["fokus", "sapu_bersih"].includes(saved.partnerObjective)
            ? saved.partnerObjective
            : player.strategicObjective;
        player.partnerManualStrategy = "strategic";
        player.partnerManualTactic = saved.partnerManualTactic || "guard_escort";
        player.strategicItemPrefs = {
            enabled: true,
            heal: true,
            buff: true,
            debuff: true,
            permanent: true,
            ...(saved.strategicItemPrefs || {}),
        };
        const validCategories = ["heal", "permanent", "debuff", "buff"];
        if (Array.isArray(saved.strategicItemPriority)) {
            const deduped = saved.strategicItemPriority.filter(c => validCategories.includes(c));
            validCategories.forEach(c => {
                if (!deduped.includes(c)) deduped.push(c);
            });
            player.strategicItemPriority = deduped.slice(0, 4);
        } else {
            player.strategicItemPriority = ["heal", "permanent", "debuff", "buff"];
        }
        player.strategicItemReserve = {
            heal: true,
            buff: true,
            debuff: true,
            permanent: true,
            ...(saved.strategicItemReserve && typeof saved.strategicItemReserve === "object"
                ? saved.strategicItemReserve
                : {}),
        };
        player.reflectUntil = 0;
        player.barrierHp = 0;
        player.barrierUntil = 0;
        player.skillSpeedBoostUntil = 0;
        player.evoSpeedBonus = savedEvo && savedEvo.bonusSpeed ? savedEvo.bonusSpeed : 0;
        player.parryChance = saved.parryChance || player.parryChance || 0;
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

    reattachPlayerMarkerChildren(player) {
        if (!player || !player.marker) return;
        if (player.mainSpriteSlot && player.mainSpriteSlot.parentNode !== player.marker) {
            player.marker.prepend(player.mainSpriteSlot);
        }
        if (player.mainVfxSlot && player.mainVfxSlot.parentNode !== player.marker) {
            player.marker.appendChild(player.mainVfxSlot);
        }
        if (player.overheadStack) {
            player.marker.appendChild(player.overheadStack);
        } else if (player.hpBarHolder) {
            player.marker.appendChild(player.hpBarHolder);
        }
        if (player.metaBadgeHolder) player.marker.appendChild(player.metaBadgeHolder);
        if (player.evoReadyPill && this.isEvolutionReady(player)) {
            if (player.overheadStack) player.overheadStack.prepend(player.evoReadyPill);
            else player.marker.appendChild(player.evoReadyPill);
        }
    },

    syncActorMarkerVisual(actor, marker, refs, offsetX, offsetY, rect, options = {}) {
        if (!actor || !marker) return;

        // 1. Aturan portal: tetap hide saat karakter masuk portal atau sedang transisi stage
        if (actor.enteredPortal || actor.transitioning) {
            marker.style.display = "none";
            return;
        }

        // 2. Viewport positioning & culling (60px margin)
        if (rect && typeof offsetX === "number" && typeof offsetY === "number") {
            const screenX = actor.x - offsetX;
            const screenY = actor.y - offsetY;
            if (screenX < -60 || screenX > rect.width + 60 || screenY < -60 || screenY > rect.height + 60) {
                marker.style.display = "none";
                return;
            }
            marker.style.display = "grid";
            marker.style.left = `${screenX}px`;
            marker.style.top = `${screenY}px`;
        }

        const now = performance.now();
        // 3. Fail-safe durasi serangan agar VFX dan state tidak tersangkut
        if (actor.isAttacking && actor.attackUntil && now >= actor.attackUntil) {
            actor.isAttacking = false;
            actor.attackBlocked = false;
        }

        const moving = Boolean(actor.isMoving || actor.lastMovedState);
        const state = options.state || (actor.isAttacking ? "attack" : moving ? "walk" : "idle");
        const facing =
            options.facing || (actor.isAttacking ? actor.attackFacing || actor.facing : actor.facing) || "down";
        const backpack = this.getBackpackTier();
        const frame =
            options.frame !== undefined
                ? options.frame
                : actor.isAttacking
                  ? actor.lastRenderedAttackFrame || 0
                  : actor.lastRenderedFrame || 0;
        const evoTier = actor.evolved ? Math.max(1, actor.evoTier || 1) : 0;

        const spriteSlot = refs?.spriteSlot || actor.mainSpriteSlot;
        const vfxSlot = refs?.vfxSlot || actor.mainVfxSlot;

        // 4. Render Sprite Slot (terisolasi per aktor)
        const spriteKey = `${actor.id}_${actor.color}_${state}_${facing}_${backpack}_${frame}_${actor.weaponClass || "base"}_${evoTier}`;
        if (spriteSlot) {
            if (marker.dataset.spriteVisualKey !== spriteKey || !spriteSlot.firstElementChild) {
                marker.dataset.spriteVisualKey = spriteKey;
                marker.dataset.visualKey = spriteKey;
                const knightSvg = Sprites.catKnight(
                    actor.color,
                    state,
                    38,
                    facing,
                    backpack,
                    frame,
                    actor.weaponClass,
                    evoTier,
                );
                spriteSlot.replaceChildren(knightSvg);
            }
        }

        // 5. Render VFX Slot (terisolasi per aktor)
        const vfxKey =
            actor.isAttacking && !actor.attackBlocked
                ? `${actor.id}_${actor.weaponClass || "base"}_${facing}_${actor.attackStrikeDist || 42}`
                : "";
        if (vfxSlot) {
            if (marker.dataset.vfxVisualKey !== vfxKey) {
                marker.dataset.vfxVisualKey = vfxKey;
                if (vfxKey) {
                    vfxSlot.replaceChildren(
                        Sprites.weaponAttackVfx(actor.weaponClass, facing, 38, actor.attackStrikeDist || 42),
                    );
                } else {
                    vfxSlot.replaceChildren();
                }
            }
        }

        marker.classList.toggle("is-moving", moving);
        marker.classList.toggle("is-downed", Boolean(actor.isDowned));
        this.updatePlayerBuffVfx(actor, marker, now);
        this.syncEvolutionReady(actor, marker);

        if (refs) {
            if (refs.downedBadge) {
                refs.downedBadge.style.display = actor.isDowned ? "inline-flex" : "none";
            }
            if (refs.hpBarHolder && refs.energyHud) {
                this.syncPlayerOverheadHud(refs.hpBarHolder, refs.energyHud, actor);
            }
            if (refs.activeTimerDock) {
                this.updateActiveItemsDock(actor, now, refs.activeTimerDock);
            }
            if (refs.metaBadgeHolder) {
                this.syncPlayerMetaBadge(actor, refs.metaBadgeHolder);
            }
        }

        actor.lastRenderedFacing = facing;
        actor.lastRenderedState = state;
        actor.lastRenderedBackpack = backpack;
        actor.lastRenderedWeaponClass = actor.weaponClass;
        actor.lastRenderedEvoTier = evoTier;
        if (marker && refs?.overheadStack && !refs.overheadStack.isConnected) {
            this.reattachPlayerMarkerChildren(actor);
        }
    },

    syncMainMarkerVisual(player, options = {}) {
        if (!player) return;
        // Compatibility spec: Sprites.catKnight(player.color, "attack", 38
        const marker = player.marker || (this.endlessSoloPartner && player.id === "P2" && this.Players.P1 ? this.Players.P1.partnerMarker : null);
        const refs = player.markerRefs || (this.endlessSoloPartner && player.id === "P2" && this.Players.P1 ? this.Players.P1.partnerMarkerRefs : null);
        const hostViewportPlayer = this.Players.P1 || player;
        this.syncActorMarkerVisual(
            player,
            marker,
            refs,
            hostViewportPlayer.viewOffsetX,
            hostViewportPlayer.viewOffsetY,
            hostViewportPlayer.viewWidth && hostViewportPlayer.viewHeight ? { width: hostViewportPlayer.viewWidth, height: hostViewportPlayer.viewHeight } : null,
            options,
        );
    },

    refreshBonuses() {
        const backpackTier = this.getBackpackTier();
        Object.values(this.Players).forEach(player => {
            this.recalculateAllUpgradesAndStats(player);
            if (player.marker) {
                if (player.mainSpriteSlot) {
                    player.marker.dataset.mainSpriteKey = "";
                    this.syncMainMarkerVisual(player, {
                        state: player.lastRenderedState || "idle",
                        frame: player.lastRenderedFrame || 0,
                    });
                } else {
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
                    this.reattachPlayerMarkerChildren(player);
                }
                player.lastRenderedBackpack = backpackTier;
            }
        });
        this.updateStats();
    },

    init(options = {}) {
        this.initPerformanceListeners();
        this.stopTimer();
        this.isCinematicPaused = false;
        const requestedPlayerCount =
            options.playerCount !== undefined
                ? options.playerCount
                : window.App && App.progress && App.progress.playerCount !== undefined
                  ? App.progress.playerCount
                  : this.playerCount;
        this.gameMode = options.mode || (window.App && App.progress && App.progress.gameMode) || "time_trial";
        const explicitCategory = options.endlessCategory || options.endlessSubMode || null;
        const isSoloEndless =
            this.gameMode === "endless" &&
            (explicitCategory === "solo" || (!explicitCategory && requestedPlayerCount !== 2));
        this.endlessSoloPartner = Boolean(isSoloEndless);
        this.playerCount = this.gameMode === "endless" ? 2 : requestedPlayerCount === 2 ? 2 : 1;
        this.coopMode = this.endlessSoloPartner ? true : Boolean(options.coop && this.playerCount === 2);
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

        // Endless Save Mode tracking (mandatory 2 characters in Endless: Solo spawns Player + AI Partner)
        if (this.endlessSoloPartner) {
            this.p2Type = "cpu";
            this.endlessCategory = "solo";
        } else {
            this.p2Type = options.p2Type || (window.App && App.progress && App.progress.p2Type) || this.p2Type || "human";
            this.endlessCategory =
                explicitCategory || (this.playerCount === 2 ? (this.coopMode ? "coop" : "versus") : "solo");
        }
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
        this.autoLooting = false;
        this.syncEndlessAutoFromSession(false);
        this.createPlayers();
        this.render();
        this.syncControlModeUI();
        this.timerInterval = window.setInterval(() => {
            if (this.isCinematicPaused) return;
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
        const p2 = this.Players.P2;
        const stageNum =
            !this.coopMode && !this.endlessSoloPartner && p1 && p2
                ? Math.max(p1.level || 1, p2.level || 1)
                : p1
                  ? p1.level || 1
                  : 1;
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
            appVersion: (typeof GameData !== "undefined" && GameData.APP_VERSION) || "2.34.0",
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
                stage: p.level || 1,
                charLevel: p.charLevel || 1,
                exp: p.exp || 0,
                evolved: Boolean(p.evolved),
                evoTier: p.evoTier || (p.evolved ? 1 : 0),
                weaponClass: p.weaponClass || null,
                _evolutionPromptedAt15: Boolean(p._evolutionPromptedAt15),
                hp: p.hp,
                maxHp: p.maxHp,
                atk: p.atk,
                def: p.def,
                levelBaseHp: p.levelBaseHp ?? 100,
                levelBaseEnergy: p.levelBaseEnergy ?? 100,
                levelBaseAtk: p.levelBaseAtk ?? 14,
                levelBaseDef: p.levelBaseDef ?? 4,
                baseHp: p.baseHp,
                baseEnergy: p.baseEnergy,
                baseAtk: p.baseAtk,
                baseDef: p.baseDef,
                fruit: p.fruit || 0,
                maxFruit: p.maxFruit || 3,
                bonusStats: structuredClone(p.bonusStats || {}),
                evoBonuses: structuredClone(
                    p.evoBonuses || { hp: 0, atk: 0, def: 0, energy: 0, atkSpeedBonus: 0, skillHasteBonus: 0 },
                ),
                baseAtkSpeed: p.baseAtkSpeed || 1,
                baseSkillHaste: p.baseSkillHaste || 0,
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
                skill2RemainingMs: Math.max(0, Math.round((p.skill2ReadyAt || 0) - now)),
                strategicTactic: p.strategicTactic || "hit_and_run",
                strategicObjective: p.strategicObjective || "fokus",
                partnerObjective: p.partnerObjective || p.strategicObjective || "fokus",
                partnerManualStrategy: p.partnerManualStrategy || "strategic",
                partnerManualTactic: p.partnerManualTactic || "guard_escort",
                strategicItemPrefs: structuredClone(
                    p.strategicItemPrefs || { enabled: true, heal: true, buff: true, debuff: true, permanent: true },
                ),
                strategicItemPriority: Array.isArray(p.strategicItemPriority)
                    ? [...p.strategicItemPriority]
                    : ["heal", "permanent", "debuff", "buff"],
                strategicItemReserve: structuredClone(
                    p.strategicItemReserve || { heal: true, buff: true, debuff: true, permanent: true },
                ),
                bag: structuredClone(p.bag || {}),
            };
            if (includeCpu) {
                state.isCpu = this.endlessSoloPartner && p.id === "P2" ? true : Boolean(p.isCpu);
            }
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
        const category = this.endlessSoloPartner
            ? "solo"
            : this.endlessCategory || (this.playerCount === 2 ? (this.coopMode ? "coop" : "versus") : "solo");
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
                const tile = maze.tiles ? maze.tiles[idx] : null;
                const isNonRiver =
                    !tile ||
                    (tile.type !== "river" &&
                        tile.type !== "river-branch" &&
                        !tile.solid &&
                        tile.category !== "f" &&
                        tile.category !== "g");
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
                const tile = maze.tiles ? maze.tiles[idx] : null;
                const isNonRiver =
                    !tile ||
                    (tile.type !== "river" &&
                        tile.type !== "river-branch" &&
                        !tile.solid &&
                        tile.category !== "f" &&
                        tile.category !== "g");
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
        this.soloPovOwner = "P1";
        this.sharedBag = this.createEmptyBag();
        this.sharedBagCapacityBonus = 0;

        const mazeOpts = {
            coopMode: this.coopMode,
            gameMode: this.gameMode,
            difficultyStars: this.difficultyStars,
            disableSavePortal: this.isSplitViewportMode(),
        };

        const startLevel = (this.gameMode === "endless" && this.endlessSavedData && this.endlessSavedData.stageNumber) ? this.endlessSavedData.stageNumber : 1;

        if (this.coopMode) {
            this.sharedMaze = GameData.generateThemedMaze(
                startLevel,
                Math.floor(Math.random() * 0xffffffff),
                GameData.getStageGridSize(startLevel),
                mazeOpts,
            );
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
                const savedPState =
                    this.gameMode === "endless" && this.endlessSavedData
                        ? id === "P1"
                            ? this.endlessSavedData.player1State
                            : this.endlessSavedData.player2State
                        : null;
                const pStage = (savedPState && savedPState.stage) || startLevel;
                const maze = GameData.generateThemedMaze(
                    pStage,
                    Math.floor(Math.random() * 0xffffffff),
                    GameData.getStageGridSize(pStage),
                    mazeOpts,
                );
                const p = new PlayerState(id, colors[id], pStage, maze, bonuses);
                if (id === "P2") {
                    p.isCpu = (this.p2Type === "cpu");
                }
                this.spawnEnemiesForStage(pStage, maze, p);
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
            if (this.isSplitCoopEndless() && this.sharedBag && this.Players.P1) {
                for (const [k, count] of Object.entries(this.sharedBag)) {
                    if ((Number(count) || 0) > 0 && !this.isTeamCoopItem(k)) {
                        this.Players.P1.bag[k] = (this.Players.P1.bag[k] || 0) + Number(count);
                        this.sharedBag[k] = 0;
                    }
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
        if (this.gameMode === "endless" && this.Players.P2 && this.Players.P2.isCpu) {
            this.syncPartnerAiLevelWithPlayer();
        }
        if (this.Players.P1) this.sanitizeWorldItemsOnLand(this.Players.P1);
        if (!this.coopMode && this.Players.P2) this.sanitizeWorldItemsOnLand(this.Players.P2);
    },

    syncViewportLayout() {
        const isTwoPlayer = this.isSplitViewportMode();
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

};

if (typeof window !== "undefined") {
    window.Game = Game;
}
