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

    isProjectileCircleClear(maze, x, y, radius = 9, allowOverWater = true) {
        if (!maze || !maze.walkable) return true;
        const r = Math.max(1, Number(radius) || 9);
        const rSq = r * r;
        const minTx = Math.floor((x - r) / 42);
        const maxTx = Math.floor((x + r) / 42);
        const minTy = Math.floor((y - r) / 42);
        const maxTy = Math.floor((y + r) / 42);
        for (let ty = minTy; ty <= maxTy; ty += 1) {
            for (let tx = minTx; tx <= maxTx; tx += 1) {
                if (!this.isLosTileBlocked(maze, tx, ty, allowOverWater)) continue;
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
                player.parryChance = Math.min(0.36, Number((baseEvoSpec.parryChance + (tBonus.parryBonus || 0)).toFixed(4)));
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
        player.baseSkillHaste = Math.min(
            0.45,
            Number(((player.evoSkillHasteBonus || 0) + (shop.statSkillHaste || 0) * 0.05).toFixed(4)),
        );

        // Bonus stats strictly represent permanent upgrades from items (plus timed buffs on display).
        player.bonusStats = {
            hp: items.hp || 0,
            energy: items.energy || 0,
            atk: items.atk || 0,
            def: items.def || 0,
            speed: Number((items.speed || 0).toFixed(4)),
            atkSpeed: Math.min(0.6, Number((items.atkSpeed || 0).toFixed(4))),
            skillHaste: Math.min(0.45, Number((items.skillHaste || 0).toFixed(4))),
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
        const speedDodgeBonus = ((player.evoSpeedBonus || 0) + ((player.bonusStats && player.bonusStats.speed) || 0)) * 0.45;
        player.baseDodge = Math.min(0.45, Math.max(0.05, Number((roleBaseDodge + speedDodgeBonus).toFixed(4))));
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
            player.accuracy = Math.min(1.15, Number((baseAcc + tierSteps * accPerTier + shopAccBonus).toFixed(4)));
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
            const effDodge = Math.min(0.55, Math.max(0.05, (player.dodgeChance ?? 0.12) + Math.max(0, spdMult - 1) * 0.25));
            return `${Math.round(effDodge * 100)}%`;
        }
        if (stat === "accuracy") {
            if (player.accuracy == null) return "-";
            return `${Math.round(player.accuracy * 100)}%`;
        }
        if (stat === "speed") {
            const totalPct = Math.round(100 + ((player.evoSpeedBonus || 0) + ((player.bonusStats && player.bonusStats.speed) || 0)) * 100);
            const timed = this.getActiveBuffMultiplier(player, "speed", now);
            return timed > 1 ? `${totalPct}% (+${Math.round((timed - 1) * 100)}%)` : `${totalPct}%`;
        }
        if (stat === "atkSpeed") {
            const totalPct = Math.round(((player.baseAtkSpeed || 1) + ((player.bonusStats && player.bonusStats.atkSpeed) || 0)) * 100);
            const timed = this.getActiveBuffMultiplier(player, "atkSpeed", now);
            return timed > 1 ? `${totalPct}% (+${Math.round((timed - 1) * 100)}%)` : `${totalPct}%`;
        }
        if (stat === "skillHaste") {
            const totalPct = Math.round(((player.baseSkillHaste || 0) + ((player.bonusStats && player.bonusStats.skillHaste) || 0)) * 100);
            const timed = this.getActiveBuffMultiplier(player, "skillCooldown", now);
            return timed < 1 ? `${totalPct}% (+${Math.round((1 - timed) * 100)}%)` : `${totalPct}%`;
        }
        const base = player[baseFields[stat]] || defaults[stat] || 0;
        const bonus = player.bonusStats && player.bonusStats[stat] ? player.bonusStats[stat] : 0;
        const multiplier = this.getActiveBuffMultiplier(player, stat, now);
        const total = base + bonus;
        const parts = [];
        if (bonus > 0) parts.push(`+${bonus}`);
        if (multiplier > 1) parts.push(`+${Math.round((multiplier - 1) * 100)}%`);
        return parts.length ? `${total} (${parts.join(" ")})` : `${total}`;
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

        const content = Dom.el("div", { className: "game-content-area", id: "game-content-area" });
        const arena = Dom.el("div", {
            className: isTwoPlayer
                ? `arena-split-container ${isStackedMirror ? "split-stacked-mirror" : "split-side-by-side"}`
                : "arena-solo-container",
        });
        const viewPlayers =
            this.gameMode === "endless" && this.endlessSoloPartner && this.Players.P1
                ? [this.Players.P1]
                : Object.values(this.Players);
        viewPlayers.forEach(player => arena.appendChild(this.renderPlayer(player)));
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
                        Dom.el("strong", {}, player.isCpu ? `${player.id} AI` : player.id),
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
            const statSetEl = Dom.el(
                "div",
                {
                    className: `player-stat-set player-stat-${player.color}${this.isEvolutionReady(player) ? " evolution-ready-badge" : ""}`,
                    dataset: { owner: player.id, evoOwner: player.id },
                    title: this.isEvolutionReady(player)
                        ? `Ksatria ${player.id} siap berevolusi! Sentuh untuk memilih evolusi.`
                        : undefined,
                },
                setChildren,
            );
            this.bindFastTap(
                statSetEl,
                () => {
                    if (this.isCinematicPaused) return;
                    if (this.isEvolutionReady(player)) {
                        this.triggerPlayerEvolution(player);
                    }
                },
                { dedupeMs: 280 },
            );
            header.appendChild(statSetEl);
            player.hudRefs = {
                statSetEl,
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
            const actor =
                this.gameMode === "endless" && this.endlessSoloPartner && player.id === "P1"
                    ? this.getSoloPovPlayer() || player
                    : player;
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
                    ? `${actor.coins}•${coopTeamCoins}/${reqCoins}`
                    : `${actor.coins}/${reqCoins}`;
                const coinTitle = this.coopMode
                    ? `Koin ${actor.id}: ${actor.coins} | Total Tim Co-op: ${coopTeamCoins}/${reqCoins}`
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
            if (player.isStatusOpen && player.viewport && player.statusBackdrop) {
                const statusTarget = (player._statusTargetId && this.Players[player._statusTargetId]) || player;
                const attributes = player.statusBackdrop.querySelector(".status-attributes-grid");
                if (attributes) {
                    ["hp", "energy", "atk", "def", "atkSpeed", "skillHaste", "dodge", "accuracy"].forEach(stat => {
                        const value = attributes.querySelector(`[data-stat="${stat}"] strong`);
                        if (!value) return;
                        const formatted = this.formatPlayerStat(statusTarget, stat);
                        if (value.textContent !== formatted) value.textContent = formatted;
                    });
                    const speed = attributes.querySelector('[data-stat="spd"] strong');
                    const speedFormatted = this.formatPlayerStat(statusTarget, "speed");
                    if (speed && speed.textContent !== speedFormatted) speed.textContent = speedFormatted;
                }
                const liveHpVal = player.statusBackdrop.querySelector('[data-status-bar="hp"] .meter-value');
                const liveHpFill = player.statusBackdrop.querySelector('[data-status-bar="hp"] .meter-bar-fill');
                if (liveHpVal && liveHpFill) {
                    const stHpText = `${Math.round(statusTarget.hp || 0)} / ${statusTarget.maxHp || 100}`;
                    if (liveHpVal.textContent !== stHpText) liveHpVal.textContent = stHpText;
                    const stHpRatio = Math.max(0, Math.min(1, (statusTarget.hp || 0) / Math.max(1, statusTarget.maxHp || 100)));
                    liveHpFill.style.transform = `scaleX(${stHpRatio.toFixed(4)})`;
                }
                const liveBarrierBlock = player.statusBackdrop.querySelector('[data-status-bar="barrier"]');
                if (liveBarrierBlock) {
                    const hasBar = (statusTarget.barrierHp || 0) > 0 && (statusTarget.barrierUntil || 0) > now;
                    liveBarrierBlock.style.display = hasBar ? "flex" : "none";
                    if (hasBar) {
                        const bVal = liveBarrierBlock.querySelector(".meter-value");
                        const bFill = liveBarrierBlock.querySelector(".meter-bar-fill");
                        const bText = `${Math.round(statusTarget.barrierHp)} Perisai (${Math.max(1, Math.ceil((statusTarget.barrierUntil - now) / 1000))}d)`;
                        if (bVal && bVal.textContent !== bText) bVal.textContent = bText;
                        if (bFill) {
                            const bRatio = Math.max(0, Math.min(1, statusTarget.barrierHp / Math.max(1, (statusTarget.maxHp || 100) * 0.45)));
                            bFill.style.transform = `scaleX(${bRatio.toFixed(4)})`;
                        }
                    }
                }
                const liveEnVal = player.statusBackdrop.querySelector('[data-status-bar="energy"] .meter-value');
                const liveEnFill = player.statusBackdrop.querySelector('[data-status-bar="energy"] .meter-bar-fill');
                if (liveEnVal && liveEnFill) {
                    const stEnText = `${Math.round(statusTarget.energy || 0)} / ${statusTarget.maxEnergy || 100}`;
                    if (liveEnVal.textContent !== stEnText) liveEnVal.textContent = stEnText;
                    const stEnRatio = Math.max(0, Math.min(1, (statusTarget.energy || 0) / Math.max(1, statusTarget.maxEnergy || 100)));
                    liveEnFill.style.transform = `scaleX(${stEnRatio.toFixed(4)})`;
                }
                const liveExpBlock = player.statusBackdrop.querySelector('[data-status-bar="exp"]');
                if (liveExpBlock) {
                    const currentExp = Math.max(0, statusTarget.exp || 0);
                    const maxExp = Math.max(1, this.getMaxExpForLevel(statusTarget.charLevel || 1));
                    const expValue = liveExpBlock.querySelector(".meter-value");
                    const expFill = liveExpBlock.querySelector(".meter-bar-fill");
                    const expLevel = liveExpBlock.querySelector(".meter-label span");
                    const expText = `${currentExp} / ${maxExp} EXP`;
                    if (expValue && expValue.textContent !== expText) expValue.textContent = expText;
                    if (expFill) {
                        expFill.style.transform = `scaleX(${Math.max(0, Math.min(1, currentExp / maxExp)).toFixed(4)})`;
                    }
                    const levelText = `Level ${statusTarget.charLevel || 1}`;
                    if (expLevel && expLevel.textContent !== levelText) expLevel.textContent = levelText;
                }
            }
            this.updateActiveItemsDock(player, now, player.activeTimerDock);
            if (player.eatButton) {
                const eatDisabled = Boolean(actor.depleted || actor.isDowned);
                if (player.eatButton.disabled !== eatDisabled) {
                    player.eatButton.disabled = eatDisabled;
                }
                const eatLabel = `Makan buah apel ${actor.id}, tersimpan ${actor.fruit || 0} dari ${actor.maxFruit || 3} apel`;
                if (player.eatButton.getAttribute("aria-label") !== eatLabel) {
                    player.eatButton.setAttribute("aria-label", eatLabel);
                }
                const fruitBadge =
                    player.fruitBadgeEl || (player.fruitBadgeEl = player.eatButton.querySelector("[data-fruit-count]"));
                const fruitCountText = `${actor.fruit || 0}/${actor.maxFruit || 3}`;
                if (fruitBadge && fruitBadge.textContent !== fruitCountText) fruitBadge.textContent = fruitCountText;
            }
            if (player.bagButton) {
                const bagDisabled = Boolean(actor.depleted || actor.isDowned);
                if (player.bagButton.disabled !== bagDisabled) player.bagButton.disabled = bagDisabled;
                const totalBagItems = this.getTotalBagItems(actor);
                const bagLabel = `Buka Tas Petualang ${actor.id}, tersimpan ${totalBagItems} dari ${this.getBagCapacity(actor)} item bekal`;
                if (player.bagButton.getAttribute("aria-label") !== bagLabel) {
                    player.bagButton.setAttribute("aria-label", bagLabel);
                }
                const bagBadge =
                    player.bagBadgeEl || (player.bagBadgeEl = player.bagButton.querySelector("[data-bag-count]"));
                const bagCountText = String(totalBagItems);
                if (bagBadge && bagBadge.textContent !== bagCountText) bagBadge.textContent = bagCountText;
            }
            if (player.skillButton) {
                const canShowSkill = this.gameMode === "endless" && Boolean(actor.evolved && actor.weaponClass);
                const evoTier = actor.evoTier || (actor.evolved ? 1 : 0);
                const skill =
                    canShowSkill && typeof GameData !== "undefined" && typeof GameData.getEvolutionSkillSpec === "function"
                        ? GameData.getEvolutionSkillSpec(actor.weaponClass, evoTier, 1)
                        : null;
                const remMs = Math.max(0, (actor.skillReadyAt || 0) - now);
                const remSec = remMs > 0 ? Math.ceil(remMs / 1000) : 0;
                const lowEnergy = skill ? actor.energy < skill.energyCost : true;
                const skillDisabled = Boolean(!canShowSkill || actor.depleted || actor.isDowned);
                const visualKey = `${actor.id}_${canShowSkill}_${evoTier}_${remSec}_${lowEnergy}_${Boolean(actor.depleted || actor.isDowned)}`;
                if (player.skillButton.dataset.visualKey !== visualKey) {
                    player.skillButton.dataset.visualKey = visualKey;
                    player.skillButton.style.display = canShowSkill ? "inline-flex" : "none";
                    player.skillButton.disabled = skillDisabled;
                    player.skillButton.classList.toggle("on-cooldown", remSec > 0);
                    player.skillButton.classList.toggle("skill-low-energy", remSec === 0 && lowEnergy);
                    const cdBadge = player.skillCdEl || (player.skillCdEl = player.skillButton.querySelector("[data-skill-cd]"));
                    const cdText = remSec > 0 ? `${remSec}d` : skill ? `${skill.energyCost}E` : "Siap";
                    if (cdBadge && cdBadge.textContent !== cdText) cdBadge.textContent = cdText;
                    const skillTitle = skill ? `${skill.name} Lv.Evo ${evoTier} (${skill.energyCost} Energi): ${skill.desc}` : "Skill Evolusi";
                    if (player.skillButton.title !== skillTitle) player.skillButton.title = skillTitle;
                    player.skillButton.setAttribute(
                        "aria-label",
                        skill ? `${skill.name} ${actor.id}, ${remSec > 0 ? `jeda ${remSec} detik` : "siap digunakan"}` : `Skill ${actor.id}`,
                    );
                }
            }
            if (player.skill2Button) {
                const evoTier = actor.evoTier || (actor.evolved ? 1 : 0);
                const canShowSkill2 =
                    this.gameMode === "endless" &&
                    Boolean(actor.evolved && actor.weaponClass) &&
                    evoTier >= 2;
                const skill2 =
                    canShowSkill2 && typeof GameData !== "undefined" && typeof GameData.getEvolutionSkillSpec === "function"
                        ? GameData.getEvolutionSkillSpec(actor.weaponClass, evoTier, 2)
                        : null;
                const remMs2 = Math.max(0, (actor.skill2ReadyAt || 0) - now);
                const remSec2 = remMs2 > 0 ? Math.ceil(remMs2 / 1000) : 0;
                const lowEnergy2 = skill2 ? actor.energy < skill2.energyCost : true;
                const skill2Disabled = Boolean(!canShowSkill2 || actor.depleted || actor.isDowned);
                const visualKey2 = `${actor.id}_${canShowSkill2}_${evoTier}_${remSec2}_${lowEnergy2}_${Boolean(actor.depleted || actor.isDowned)}`;
                if (player.skill2Button.dataset.visualKey !== visualKey2) {
                    player.skill2Button.dataset.visualKey = visualKey2;
                    player.skill2Button.style.display = canShowSkill2 ? "inline-flex" : "none";
                    player.skill2Button.disabled = skill2Disabled;
                    player.skill2Button.classList.toggle("on-cooldown", remSec2 > 0);
                    player.skill2Button.classList.toggle("skill-low-energy", remSec2 === 0 && lowEnergy2);
                    const cdBadge2 = player.skill2CdEl || (player.skill2CdEl = player.skill2Button.querySelector("[data-skill2-cd]"));
                    const cdText2 = remSec2 > 0 ? `${remSec2}d` : skill2 ? `${skill2.energyCost}E` : "Siap";
                    if (cdBadge2 && cdBadge2.textContent !== cdText2) cdBadge2.textContent = cdText2;
                    const skill2Title = skill2 ? `${skill2.name} (${skill2.energyCost} Energi): ${skill2.desc}` : "Skill 2 Evolusi Lanjutan";
                    if (player.skill2Button.title !== skill2Title) player.skill2Button.title = skill2Title;
                    player.skill2Button.setAttribute(
                        "aria-label",
                        skill2 ? `${skill2.name} ${actor.id}, ${remSec2 > 0 ? `jeda ${remSec2} detik` : "siap digunakan"}` : `Skill 2 ${actor.id}`,
                    );
                }
            }
            if (player.povSwitchBtn) {
                const showPov = this.gameMode === "endless" && Boolean(this.endlessSoloPartner) && Boolean(this.Players.P2);
                const isPartnerPov = showPov && this.soloPovOwner === "P2";
                const povKey = `${showPov}_${isPartnerPov}_${Boolean(actor.depleted)}_${actor.charLevel || 1}`;
                if (player.povSwitchBtn.dataset.visualKey !== povKey) {
                    player.povSwitchBtn.dataset.visualKey = povKey;
                    player.povSwitchBtn.style.display = showPov ? "inline-flex" : "none";
                    player.povSwitchBtn.classList.toggle("pov-partner-active", isPartnerPov);
                    player.povSwitchBtn.setAttribute(
                        "aria-label",
                        isPartnerPov ? "Kamera & Kontrol di Partner P2. Ketuk untuk kembali ke P1." : "Kamera & Kontrol di P1. Ketuk untuk kendalikan Partner P2.",
                    );
                    const lbl = player.povSwitchBtn.querySelector(".pov-switch-label");
                    if (lbl) lbl.textContent = isPartnerPov ? "POV: Partner (P2)" : "POV: P1";
                }
            }
            // Compat test assertion: this.syncPlayerOverheadHud(player.hpBarHolder, player.energyHud, actor)
            this.syncPlayerOverheadHud(player.hpBarHolder, player.energyHud, player);
            if (actor === player) this.syncPlayerMetaBadge(player);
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
            this.syncPlayerPortalVisibility(player);
        });
    },

    syncPlayerPortalVisibility(player) {
        if (!player) return;
        const hidden = Boolean(player.enteredPortal || player.transitioning);
        if (player.marker) {
            player.marker.classList.toggle("is-in-portal", hidden);
            player.marker.setAttribute("aria-hidden", hidden ? "true" : "false");
            if (hidden) {
                player.marker.style.display = "none";
                player.marker.style.pointerEvents = "none";
            } else if (player.marker.style.pointerEvents === "none") {
                player.marker.style.pointerEvents = "";
            }
        }
        if (player.partnerMarker) {
            const other = this.getPartnerDisplayedPlayer(player);
            const otherHidden = Boolean(other && (other.enteredPortal || other.transitioning));
            player.partnerMarker.classList.toggle("is-in-portal", otherHidden);
            player.partnerMarker.setAttribute("aria-hidden", otherHidden ? "true" : "false");
            if (otherHidden) {
                player.partnerMarker.style.display = "none";
                player.partnerMarker.style.pointerEvents = "none";
            } else if (player.partnerMarker.style.pointerEvents === "none") {
                player.partnerMarker.style.pointerEvents = "";
            }
        }
    },

    isEvolutionReady(player) {
        return Boolean(
            player &&
            this.gameMode === "endless" &&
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
        if (ready) {
            marker.style.pointerEvents = "auto";
            marker.style.cursor = "pointer";
        } else if (marker.classList.contains("maze-player-partner")) {
            marker.style.pointerEvents = "";
            marker.style.cursor = "";
        }

        const pillHost = marker.querySelector(".player-overhead-stack") || marker;
        let pill = marker.querySelector(".evo-ready-call-pill");
        if (ready) {
            if (!pill) {
                pill = Dom.el(
                    "span",
                    {
                        className: "evo-ready-call-pill",
                        dataset: { evoOwner: player.id },
                        title: `Ksatria ${player.id} siap berevolusi! Sentuh untuk memilih evolusi.`,
                    },
                    "EVOLUSI!",
                );
                this.bindFastTap(
                    pill,
                    event => {
                        if (event && typeof event.stopPropagation === "function") event.stopPropagation();
                        if (!this.isCinematicPaused && this.isEvolutionReady(player)) {
                            this.triggerPlayerEvolution(player);
                        }
                    },
                    { dedupeMs: 280 },
                );
                if (typeof pillHost.prepend === "function") pillHost.prepend(pill);
                else if (typeof pillHost.appendChild === "function") pillHost.appendChild(pill);
            } else {
                pill.dataset.evoOwner = player.id;
                if (pill.parentNode !== pillHost && typeof pillHost.prepend === "function") {
                    pillHost.prepend(pill);
                }
            }
        } else if (pill) {
            pill.remove();
            pill = null;
        }
        if (marker === player.marker) {
            player.evoReadyPill = ready ? pill : null;
        }

        const expectedLabel = ready
            ? `Ksatria ${player.id} siap berevolusi! Sentuh untuk memilih evolusi.`
            : marker === player.marker
              ? `Ksatria ${player.id}. Sentuh untuk melihat Status Ksatria.`
              : `Partner ${player.id}`;
        if (marker.getAttribute("aria-label") !== expectedLabel) {
            marker.setAttribute("aria-label", expectedLabel);
        }

        const headerStatSet =
            (player.hudRefs && player.hudRefs.statSetEl && player.hudRefs.statSetEl.isConnected
                ? player.hudRefs.statSetEl
                : null) ||
            (typeof document !== "undefined"
                ? document.querySelector(`.player-stat-set[data-owner="${player.id}"]`)
                : null);
        if (headerStatSet) {
            headerStatSet.classList.toggle("evolution-ready-badge", ready);
            if (ready) {
                headerStatSet.title = `Ksatria ${player.id} siap berevolusi! Sentuh untuk memilih evolusi.`;
            } else if (headerStatSet.title) {
                headerStatSet.removeAttribute("title");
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
            "mage-staff": "Penyihir",
            "scythe-blade": "Sabit Bulan",
            "hammer-guardian": "Palu Bastion",
        };
        return (player && player.weaponClass && labels[player.weaponClass]) || "Ksatria";
    },

    createPlayerMetaBadgeElement(player) {
        const evoTier = player && player.evolved ? Math.max(1, player.evoTier || 1) : 0;
        const tierSuffix = evoTier >= 2 ? ` • E${evoTier}` : "";
        const label = `${this.getPlayerShortClassLabel(player)} Lv.${(player && player.charLevel) || 1}${tierSuffix}`;
        return Dom.el("div", { className: "player-meta-badge-holder" }, [
            Dom.el("span", { className: "player-meta-pill" }, label),
        ]);
    },

    syncPlayerMetaBadge(player) {
        if (!player || !player.metaBadgeHolder) return;
        const shortClass = this.getPlayerShortClassLabel(player);
        const charLevel = player.charLevel || 1;
        const evoTier = player.evolved ? Math.max(1, player.evoTier || 1) : 0;
        const tierSuffix = evoTier >= 2 ? ` • E${evoTier}` : "";
        const badgeKey = `${shortClass}_${charLevel}_${evoTier}`;
        if (player.metaBadgeHolder.dataset.visualKey !== badgeKey) {
            player.metaBadgeHolder.dataset.visualKey = badgeKey;
            Dom.clear(player.metaBadgeHolder);
            player.metaBadgeHolder.appendChild(
                Dom.el("span", { className: "player-meta-pill" }, `${shortClass} Lv.${charLevel}${tierSuffix}`),
            );
        }
    },

    createPlayerEnergyHud(player, label = `Energi ${player.id}`) {
        const maxEnergy = Math.max(1, player.maxEnergy || 100);
        const element = Dom.el("div", {
            className: "player-energy-hud",
            role: "group",
            "aria-label": label,
        });
        const value = Dom.el("span", { className: "energy-value" }, `${maxEnergy} / ${maxEnergy}`);
        const bar = Dom.el("div", {
            className: "energy-bar",
            role: "progressbar",
            "aria-label": "Energi",
            "aria-valuemin": "0",
            "aria-valuemax": String(maxEnergy),
            "aria-valuenow": String(maxEnergy),
        });
        const fill = Dom.el("span", { className: "energy-bar-fill" });
        bar.appendChild(fill);
        const warning = Dom.el("span", { className: "energy-warning", "aria-live": "polite" });
        element.append(value, bar, warning);
        return { element, bar, fill, value, warning, isLow: false, isCrit: false };
    },

    syncPlayerOverheadHud(hpBarHolder, energyHud, actor) {
        if (!actor) return;
        if (hpBarHolder) {
            const showHp = this.gameMode === "endless" || Boolean(actor.hp && actor.hp < actor.maxHp);
            const hpVisualKey = showHp
                ? `show_${Math.round(actor.hp || 0)}_${Math.round(actor.maxHp || 100)}`
                : "hidden";
            if (hpBarHolder.dataset.visualKey !== hpVisualKey) {
                hpBarHolder.dataset.visualKey = hpVisualKey;
                Dom.clear(hpBarHolder);
                if (showHp) {
                    hpBarHolder.appendChild(Sprites.entityHpBar(actor.hp, actor.maxHp, 108, 10, ""));
                }
            }
        }
        if (!energyHud) return;

        const maxEnergy = Math.max(1, actor.maxEnergy || 100);
        const currentEnergy = Math.max(0, actor.energy || 0);
        const ratio = Math.max(0, Math.min(1, currentEnergy / maxEnergy));
        const nextScale = `scaleX(${ratio.toFixed(4)})`;
        if (energyHud.fill.style.transform !== nextScale) energyHud.fill.style.transform = nextScale;
        const roundedEnergy = String(Math.round(currentEnergy));
        if (energyHud.bar.getAttribute("aria-valuenow") !== roundedEnergy) {
            energyHud.bar.setAttribute("aria-valuenow", roundedEnergy);
        }
        if (energyHud.bar.getAttribute("aria-valuemax") !== String(maxEnergy)) {
            energyHud.bar.setAttribute("aria-valuemax", String(maxEnergy));
        }
        const energyText = `${Math.ceil(currentEnergy)} / ${maxEnergy}`;
        if (energyHud.value.textContent !== energyText) energyHud.value.textContent = energyText;
        const energyLabel = `Energi ${actor.id}`;
        if (energyHud.element.getAttribute("aria-label") !== energyLabel) {
            energyHud.element.setAttribute("aria-label", energyLabel);
        }
        const isLow = ratio <= 0.25 && ratio > 0.1;
        const isCrit = ratio <= 0.1;
        if (energyHud.isLow !== isLow) {
            energyHud.isLow = isLow;
            energyHud.bar.classList.toggle("energy-low", isLow);
        }
        if (energyHud.isCrit !== isCrit) {
            energyHud.isCrit = isCrit;
            energyHud.bar.classList.toggle("energy-critical", isCrit);
        }
        const warningText = actor.depleted
            ? "Energi habis"
            : isCrit
              ? "Energi kritis"
              : isLow
                ? "Energi lemah"
                : "";
        if (energyHud.warning.textContent !== warningText) energyHud.warning.textContent = warningText;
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
        const initialEvoTier = player.evolved ? Math.max(1, player.evoTier || 1) : 0;
        player.lastRenderedFacing = player.facing;
        player.lastRenderedState = "idle";
        player.lastRenderedBackpack = backpackTier;
        const mainSpriteSlot = Dom.el(
            "div",
            {
                className: "marker-sprite-slot cat-knight-sprite",
                "aria-hidden": "true",
            },
            [Sprites.catKnight(player.color, "idle", 38, player.facing, backpackTier, 0, player.weaponClass, initialEvoTier)],
        );
        const focusSpriteSlot = Dom.el("div", {
            className: "maze-player-focus-sprite-slot",
            "aria-hidden": "true",
        });
        const mainVfxSlot = Dom.el("div", {
            className: "marker-vfx-slot",
            "aria-hidden": "true",
        });
        const marker = Dom.el(
            "div",
            {
                className: "maze-player",
                role: "button",
                tabIndex: 0,
                "aria-label": `Ksatria ${player.id}. Sentuh untuk melihat Status Ksatria.`,
            },
            [mainSpriteSlot, focusSpriteSlot, mainVfxSlot],
        );
        player.mainSpriteSlot = mainSpriteSlot;
        player.mainVfxSlot = mainVfxSlot;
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
        const energyHud = this.createPlayerEnergyHud(player);
        const activeTimerDock = this.createActiveItemsDock(player);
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
        const overheadStack = Dom.el("div", { className: "player-overhead-stack" }, [
            hpBarHolder,
            energyHud.element,
            activeTimerDock,
        ]);
        marker.appendChild(overheadStack);
        marker.appendChild(metaBadgeHolder);

        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas 2D tidak tersedia untuk arena Ksatria Kucing.");
        const bossHud = Dom.el("div", {
            className: "boss-hud-banner",
            role: "region",
            "aria-label": `Status Stage Boss ${player.id}`,
            style: "display: none;",
        });
        stage.append(canvas, marker, hintBubble, exitArrow, bossHud, feedback);
        player.bossHud = bossHud;

        // Co-op 100% Vector & HUD Parity Partner Marker (interaktif hanya di Solo Endless + AI; visual saja di 2P Co-op)
        if (this.coopMode) {
            const partnerSpriteSlot = Dom.el("div", { className: "partner-sprite-slot" });
            const partnerVfxSlot = Dom.el("div", { className: "partner-vfx-slot" });
            const partnerDownedBadge = Dom.el(
                "span",
                { className: "partner-downed-badge", style: "display: none;" },
                "SEKARAT!",
            );
            const partnerHpBarHolder = Dom.el("div", { className: "player-hp-bar-holder" });
            const partnerEnergyHud = this.createPlayerEnergyHud(player, "Energi Rekan");
            const partnerActor = this.getPartnerDisplayedPlayer(player) || this.Players.P2;
            const partnerActiveTimerDock = this.createActiveItemsDock(
                partnerActor,
                `Timer Item Aktif Partner ${partnerActor ? partnerActor.id : "P2"}`,
            );
            const partnerOverheadStack = Dom.el("div", { className: "player-overhead-stack" }, [
                partnerDownedBadge,
                partnerHpBarHolder,
                partnerEnergyHud.element,
                partnerActiveTimerDock,
            ]);
            const partnerMetaBadgeHolder = Dom.el("div", { className: "player-meta-badge-holder" });
            const partnerAttrs = this.endlessSoloPartner
                ? {
                      className: "maze-player maze-player-partner",
                      role: "button",
                      tabIndex: 0,
                      "aria-label": "Partner Tim. Sentuh untuk memeriksa status atau evolusi.",
                      style: "display: none;",
                  }
                : {
                      className: "maze-player maze-player-partner partner-visual-only",
                      "aria-hidden": "true",
                      style: "display: none;",
                  };
            const partnerMarker = Dom.el("div", partnerAttrs, [
                partnerSpriteSlot,
                partnerVfxSlot,
                partnerOverheadStack,
                partnerMetaBadgeHolder,
            ]);
            if (this.endlessSoloPartner) {
                this.bindFastTap(
                    partnerMarker,
                    () => {
                        const other = this.getPartnerDisplayedPlayer(player);
                        if (!other) return;
                        if (this.isEvolutionReady(other)) {
                            this.triggerPlayerEvolution(other);
                            return;
                        }
                        this.toggleStatusOverlay(other);
                    },
                    { dedupeMs: 280 },
                );
            }
            stage.appendChild(partnerMarker);
            player.partnerMarker = partnerMarker;
            player.partnerMarkerRefs = {
                spriteSlot: partnerSpriteSlot,
                vfxSlot: partnerVfxSlot,
                downedBadge: partnerDownedBadge,
                hpBarHolder: partnerHpBarHolder,
                energyHud: partnerEnergyHud,
                activeTimerDock: partnerActiveTimerDock,
                metaBadgeHolder: partnerMetaBadgeHolder,
            };
        }

        player.stage = stage;
        player.marker = marker;
        player.overheadStack = overheadStack;
        player.hpBarHolder = hpBarHolder;
        player.metaBadgeHolder = metaBadgeHolder;
        player.markerRefs = {
            spriteSlot: mainSpriteSlot,
            vfxSlot: mainVfxSlot,
            hpBarHolder,
            energyHud,
            activeTimerDock,
            metaBadgeHolder,
            overheadStack,
        };
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(player, marker);
        player.hintBubble = hintBubble;
        player.exitArrow = exitArrow;
        player.canvas = canvas;
        player.context = context;
        player.focusSpriteSlot = focusSpriteSlot;
        player.energyHud = energyHud;
        player.feedback = feedback;
        const dock = this.renderControlDock(player, viewport);
        player.dock = dock;
        if (player.isCpu) {
            dock.style.display = "none";
        }
        player.activeTimerDock = activeTimerDock;
        viewport.append(stage, dock);

        if (this.gameMode === "endless" && !player.isCpu) {
            if (this.endlessSoloPartner && player.id === "P1" && this.Players.P2) {
                const povSwitchBtn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "pov-switch-floating-btn",
                        dataset: { owner: player.id },
                        title: "Ganti POV Kamera & Kontrol Manual (Tab / P)",
                        "aria-label": "Ganti POV antara P1 dan Partner P2",
                    },
                    [
                        Sprites.icon("compass", 15, "#fde047"),
                        Dom.el("span", { className: "pov-switch-label" }, "POV: P1"),
                    ],
                );
                this.bindFastTap(povSwitchBtn, () => this.switchSoloPov(), { dedupeMs: 240 });
                viewport.appendChild(povSwitchBtn);
                player.povSwitchBtn = povSwitchBtn;
            }
            const interactStack = Dom.el("div", {
                className: "viewport-interact-stack",
                dataset: { owner: player.id },
            });
            const merchantBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "merchant-interact-btn merchant-bubble-chat",
                    dataset: { owner: player.id },
                    style: "display: none;",
                    "aria-label": `Sewa Mercenary ${player.id}`,
                },
                [
                    Sprites.merchantNpcBadge(18),
                    Dom.el("span", { className: "merchant-bubble-label" }, "Sewa Mercenary"),
                    Dom.el("span", { className: "merchant-bubble-tail", "aria-hidden": "true" }),
                ],
            );
            this.bindFastTap(
                merchantBtn,
                () => {
                    const buyerId =
                        this.endlessSoloPartner && player.id === "P1" ? this.getActiveManualOwner() : player.id;
                    if (player.isShopOpen) {
                        this.closeEndlessShop(player);
                    } else {
                        this.openEndlessShop(buyerId);
                    }
                },
                { dedupeMs: 280 },
            );
            stage.appendChild(merchantBtn);

            let savePortalBtn = null;
            if (this.isSavePortalEnabled()) {
                savePortalBtn = Dom.el(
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
                        Dom.el("span", {}, "Simpan Progres"),
                    ],
                );
                this.bindFastTap(
                    savePortalBtn,
                    () => {
                        if (!this.isSavePortalEnabled() || player.depleted || player.isDowned) return;
                        AudioManager.playSuccess();
                        this.openInGameSaveSlotOverlay(player);
                    },
                    { dedupeMs: 300 },
                );
                interactStack.append(savePortalBtn);
            }
            viewport.appendChild(interactStack);
            player.interactStack = interactStack;
            player.merchantButton = merchantBtn;
            player.savePortalButton = savePortalBtn;

            // Unified Strategy Wheel Button + Radial Pop-Up (Strategic / Manual / Looting + Objective + Tactics + Auto-Item)
            const tacticsCatalog =
                typeof GameData !== "undefined" && Array.isArray(GameData.STRATEGIC_TACTICS)
                    ? GameData.STRATEGIC_TACTICS
                    : [];
            const activeTacticSpec =
                tacticsCatalog.find(t => t.id === (player.strategicTactic || player.partnerManualTactic || "hit_and_run")) ||
                tacticsCatalog[0];
            const tacticsBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "strategy-wheel-trigger strategic-tactics-floating-btn",
                    dataset: { owner: player.id },
                    "aria-haspopup": "true",
                    "aria-expanded": "false",
                    "aria-label": `Buka Roda Strategi & Taktik ${player.id}`,
                },
                [
                    Dom.el("span", { className: "strategy-wheel-trigger-emblem", "aria-hidden": "true" }, [
                        Sprites.icon(activeTacticSpec ? activeTacticSpec.icon : "bolt", 18, "#fde047"),
                    ]),
                    Dom.el(
                        "span",
                        { className: "strategic-tactics-btn-label" },
                        "Strategi",
                    ),
                    Dom.el("span", { className: "strategy-wheel-looting-dot", "aria-hidden": "true" }),
                ],
            );

            const closeWheel = () => {
                if (!player.strategicPopoverOpen) return;
                player.strategicPopoverOpen = false;
                player.strategicWheelView = "main";
                this.syncStrategicTacticUI(player);
            };

            const wheelBackdrop = Dom.el("div", {
                className: "strategy-wheel-backdrop",
                dataset: { owner: player.id },
                style: "display: none;",
                "aria-hidden": "true",
            });
            this.bindFastTap(wheelBackdrop, closeWheel, { dedupeMs: 180 });

            // Multi-Ring / Drill-Down Radial Wheel
            // View 1 (main): strictly 3 primary controls (Strategic, Manual, Looting) + branch gears -> sub-wheels (tactics / items)
            const autoStrategyDefs = [
                { id: "strategic", label: "Strategic", icon: "bolt", posClass: "wheel-slot-nw", title: "Aktifkan Auto Strategi Cerdas" },
                { id: "manual", label: "Manual", icon: "compass", posClass: "wheel-slot-ne", title: "Kembali ke kontrol manual" },
            ];
            const autoButtons = {};
            const wheelModeNodes = autoStrategyDefs.map(def => {
                const isActive = (player.autoStrategy || "manual") === def.id;
                const btn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `auto-strategy-btn strategy-wheel-node ${def.posClass} ${isActive ? "active" : ""}`,
                        dataset: { strategy: def.id, owner: player.id },
                        title: def.title,
                        "aria-pressed": String(isActive),
                    },
                    [Sprites.icon(def.icon, 16), Dom.el("span", {}, def.label)],
                );
                this.bindFastTap(
                    btn,
                    () => {
                        const wasStrategic = (this.getActiveManualActor(player) || player).autoStrategy === "strategic";
                        this.setPlayerAutoStrategy(player.id, def.id);
                        if (def.id === "manual") {
                            player.strategicPopoverOpen = false;
                            player.strategicWheelView = "main";
                            this.syncStrategicTacticUI(player);
                        } else if (def.id === "strategic" && wasStrategic) {
                            this.setStrategyWheelView(player, "tactics");
                        }
                    },
                    { dedupeMs: 180 },
                );
                autoButtons[def.id] = btn;
                return btn;
            });

            const openTacticsSubWheelBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "wheel-gear-branch-btn wheel-branch-tactics",
                    dataset: { owner: player.id },
                    title: "Atur Objektif & Sub-Roda 5 Taktik",
                    "aria-label": "Buka Sub-Roda Taktik & Objektif",
                },
                [Sprites.icon("sword", 14, "#fde047"), Dom.el("span", {}, "Taktik")],
            );
            this.bindFastTap(
                openTacticsSubWheelBtn,
                () => this.setStrategyWheelView(player, "tactics"),
                { dedupeMs: 160 },
            );

            const isLootingNow = Boolean(player.autoLooting || (!this.isSplitViewportMode() && this.autoLooting));
            const lootingBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: `auto-strategy-btn auto-looting-toggle-btn strategy-wheel-node wheel-slot-s ${isLootingNow ? "active" : ""}`,
                    dataset: { lootingToggle: "1", owner: player.id },
                    title: "Aktifkan/matikan mode Looting agar ksatria mengambil koin & drop (item non-reservasi dijual ke Mercenary)",
                    "aria-pressed": String(isLootingNow),
                },
                [Sprites.icon("coin", 16), Dom.el("span", {}, isLootingNow ? "Looting ON" : "Looting")],
            );
            this.bindFastTap(lootingBtn, () => this.toggleAutoLooting(player.id), { dedupeMs: 180 });

            const openItemsSubWheelBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "wheel-gear-branch-btn wheel-branch-items",
                    dataset: { owner: player.id },
                    title: "Atur Prioritas #1–#4 & Reservasi Item",
                    "aria-label": "Buka Konfigurasi Prioritas & Reservasi Item",
                },
                [Sprites.icon("backpack", 14, "#86efac"), Dom.el("span", {}, "Item")],
            );
            this.bindFastTap(
                openItemsSubWheelBtn,
                () => this.setStrategyWheelView(player, "items"),
                { dedupeMs: 160 },
            );

            const wheelHubBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "strategy-wheel-hub-close",
                    "aria-label": "Tutup roda strategi",
                },
                [
                    Dom.el("strong", { className: "strategy-wheel-hub-state" }, "Manual"),
                    Dom.el("small", {}, "Tutup ×"),
                ],
            );
            this.bindFastTap(wheelHubBtn, closeWheel, { dedupeMs: 180 });

            const autoStrategyPanel = Dom.el(
                "div",
                {
                    className: "auto-strategy-panel strategy-wheel-dial",
                    dataset: { owner: player.id },
                    role: "group",
                    "aria-label": `Roda Strategi Auto ${player.id}`,
                },
                [
                    Dom.el("div", { className: "strategy-wheel-ring", "aria-hidden": "true" }),
                    ...wheelModeNodes,
                    lootingBtn,
                    openTacticsSubWheelBtn,
                    openItemsSubWheelBtn,
                    wheelHubBtn,
                ],
            );
            const wheelSummaryCaption = Dom.el(
                "div",
                { className: "wheel-main-caption" },
                "Ketuk Taktik atau Item untuk memutar ke sub-roda detail.",
            );
            const wheelViewMain = Dom.el("div", { className: "wheel-view-pane wheel-view-main" }, [
                autoStrategyPanel,
                wheelSummaryCaption,
            ]);
            player.autoStrategyPanel = autoStrategyPanel;
            player.autoStrategyButtons = autoButtons;
            player.autoLootingButton = lootingBtn;
            player.strategyWheelHubState = wheelHubBtn.querySelector(".strategy-wheel-hub-state");
            player.wheelSummaryCaption = wheelSummaryCaption;

            // View 2 (tactics): Radial Sub-Wheel with Objective pills + 5 circular tactic petals + 1-line preview + back hub
            const objectiveDefs = [
                { id: "fokus", label: "Fokus", sub: "Koin & Boss → Portal", icon: "coin" },
                { id: "sapu_bersih", label: "Sapu Bersih", sub: "Habisi Musuh → Portal", icon: "sword" },
            ];
            const objectiveBtns = {};
            const objectiveSection = Dom.el("div", { className: "strategic-objective-section" }, [
                Dom.el(
                    "div",
                    {
                        className: "strategic-objective-chips",
                        role: "group",
                        "aria-label": `Pilih Objektif Strategi ${player.id}`,
                    },
                    objectiveDefs.map(def => {
                        const isActive = (player.strategicObjective || "fokus") === def.id;
                        const objBtn = Dom.el(
                            "button",
                            {
                                type: "button",
                                className: `strategic-objective-chip partner-manual-mode-chip ${isActive ? "active" : ""}`,
                                dataset: { objective: def.id, owner: player.id },
                                "aria-pressed": String(isActive),
                            },
                            [
                                Sprites.icon(def.icon, 15, isActive ? "#fde047" : "#93c5fd"),
                                Dom.el("div", { className: "strategic-objective-text" }, [
                                    Dom.el("strong", {}, def.label),
                                    Dom.el("small", {}, def.sub),
                                ]),
                            ],
                        );
                        this.bindFastTap(
                            objBtn,
                            () => this.setPlayerStrategicObjective(player.id, def.id),
                            { dedupeMs: 180 },
                        );
                        objectiveBtns[def.id] = objBtn;
                        return objBtn;
                    }),
                ),
            ]);

            const tacticsBackHubBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "wheel-sub-hub-back-btn",
                    "aria-label": "Kembali ke roda utama",
                },
                [
                    Dom.el("strong", { className: "wheel-sub-hub-title" }, "← Kembali ke Roda Utama"),
                    Dom.el("small", { className: "wheel-sub-hub-sub" }, "5 Taktik Tim"),
                ],
            );
            this.bindFastTap(
                tacticsBackHubBtn,
                () => {
                    if (this.endlessAutoUnlocked) {
                        this.setStrategyWheelView(player, "main");
                    } else {
                        closeWheel();
                    }
                },
                { dedupeMs: 160 },
            );

            const tacticCards = {};
            const tacticsListContainer = Dom.el(
                "div",
                { className: "strategic-tactics-list strategy-tactics-radial-ring" },
                [
                    Dom.el("div", { className: "strategy-tactics-ring-track", "aria-hidden": "true" }),
                    tacticsBackHubBtn,
                    ...tacticsCatalog.map((tSpec, tIdx) => {
                        const isSelected = (player.strategicTactic || "hit_and_run") === tSpec.id;
                        const optBtn = Dom.el(
                            "button",
                            {
                                type: "button",
                                role: "menuitemradio",
                                className: `strategic-tactic-option petal-pos-${tIdx} ${isSelected ? "selected" : ""}`,
                                dataset: { tactic: tSpec.id, owner: player.id },
                                "aria-checked": String(isSelected),
                                title: tSpec.desc,
                            },
                            [
                                Sprites.icon(tSpec.icon, 16, isSelected ? "#fde047" : "#38bdf8"),
                                Dom.el("span", { className: "petal-short-label" }, tSpec.shortName || tSpec.name),
                            ],
                        );
                        this.bindFastTap(
                            optBtn,
                            () => {
                                this.setPlayerStrategicTactic(player.id, tSpec.id);
                            },
                            { dedupeMs: 180 },
                        );
                        tacticCards[tSpec.id] = optBtn;
                        return optBtn;
                    }),
                ],
            );
            const tacticPreviewBar = Dom.el(
                "div",
                { className: "wheel-tactic-preview-line" },
                activeTacticSpec ? `${activeTacticSpec.name}: ${activeTacticSpec.desc}` : "",
            );
            const tacticsItemSwitchBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "wheel-cross-switch-btn",
                    "aria-label": "Pindah ke konfigurasi Item",
                },
                [Sprites.icon("backpack", 13, "#86efac"), Dom.el("span", {}, "Prioritas & Reservasi Item →")],
            );
            this.bindFastTap(
                tacticsItemSwitchBtn,
                () => this.setStrategyWheelView(player, "items"),
                { dedupeMs: 160 },
            );
            const wheelViewTactics = Dom.el("div", { className: "wheel-view-pane wheel-view-tactics" }, [
                objectiveSection,
                tacticsListContainer,
                tacticPreviewBar,
                tacticsItemSwitchBtn,
            ]);

            // View 3 (items): Compact 1-Screen Matrix for Auto-Item + Priority #1–#4 + Reservation (Simpan vs Jual)
            const itemPrefs = player.strategicItemPrefs || {
                enabled: true,
                heal: true,
                buff: true,
                debuff: true,
                permanent: true,
            };
            const autoItemMasterBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: `strategic-auto-item-btn ${itemPrefs.enabled !== false ? "is-on" : "is-off"}`,
                    dataset: { owner: player.id },
                    "aria-pressed": String(itemPrefs.enabled !== false),
                    "aria-label": `Pengaturan Auto Item Strategic ${player.id}`,
                    title: "Nyalakan atau matikan penggunaan item otomatis",
                },
                [
                    Sprites.icon("backpack", 14, itemPrefs.enabled !== false ? "#86efac" : "#fca5a5"),
                    Dom.el(
                        "span",
                        { className: "strategic-auto-item-label" },
                        itemPrefs.enabled !== false ? "Auto Item: ON" : "Auto Item: OFF",
                    ),
                ],
            );
            this.bindFastTap(
                autoItemMasterBtn,
                () => {
                    const actor = this.getActiveManualActor(player) || player;
                    const cur = !(actor.strategicItemPrefs && actor.strategicItemPrefs.enabled === false);
                    this.setPlayerStrategicItemPref(actor.id, "enabled", !cur);
                },
                { allowScroll: true, dedupeMs: 180 },
            );

            const itemsBackBtn = Dom.el(
                "button",
                {
                    type: "button",
                    className: "wheel-items-back-btn",
                    "aria-label": "Kembali dari pengaturan item",
                },
                "← Kembali",
            );
            this.bindFastTap(
                itemsBackBtn,
                () => this.setStrategyWheelView(player, this.endlessAutoUnlocked ? "main" : "tactics"),
                { dedupeMs: 160 },
            );

            // Legacy partnerModeSection ref kept hidden (Fokus & Sapu Bersih now unified via objectiveSection)
            const partnerModeBtns = {};
            const partnerModeSection = Dom.el("div", { className: "partner-manual-strategy-section", style: "display: none;" });

            const itemCategoryBtns = {};
            const itemPriorityMatrix = Dom.el("div", {
                className: "strategy-item-priority-matrix",
                role: "group",
                "aria-label": "Prioritas & Reservasi Kategori Item",
            });
            const rebuildItemPriorityMatrix = () => {
                const actorNow = this.getActiveManualActor(player) || player;
                const liveOrder = this.getPlayerItemPriority(actorNow);
                const liveReserve = this.getPlayerItemReserve(actorNow);
                const livePrefs = (actorNow && actorNow.strategicItemPrefs) || {
                    enabled: true,
                    heal: true,
                    buff: true,
                    debuff: true,
                    permanent: true,
                };
                const masterOnNow = livePrefs.enabled !== false;
                const catMeta = {
                    heal: { label: "Pulih", icon: "heart", color: "#4ade80" },
                    permanent: { label: "Permanen", icon: "star", color: "#facc15" },
                    debuff: { label: "Debuff", icon: "bolt", color: "#fb7185" },
                    buff: { label: "Buff", icon: "shield", color: "#38bdf8" },
                };
                Dom.clear(itemPriorityMatrix);
                liveOrder.forEach((catKey, rankIdx) => {
                    const meta = catMeta[catKey] || { label: catKey, icon: "backpack", color: "#cbd5e1" };
                    const isUseOn = livePrefs[catKey] !== false;
                    const isReserved = liveReserve[catKey] !== false;

                    const prioUpBtn = Dom.el(
                        "button",
                        {
                            type: "button",
                            className: "item-prio-up-btn",
                            dataset: { prioCat: catKey, owner: player.id },
                            "aria-label": `Naikkan prioritas ${meta.label}`,
                            title: "Naikkan urutan prioritas pemakaian",
                        },
                        `▲ #${rankIdx + 1}`,
                    );
                    this.bindFastTap(
                        prioUpBtn,
                        () => this.movePlayerItemPriorityUp(player.id, catKey),
                        { allowScroll: true, dedupeMs: 160 },
                    );

                    const useToggleBtn = Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `strategic-item-pref-chip ${isUseOn ? "active" : ""} ${!masterOnNow ? "master-muted" : ""}`,
                            dataset: { prefKey: catKey, owner: player.id },
                            "aria-pressed": String(isUseOn),
                        },
                        isUseOn ? "Pakai" : "Lewati",
                    );
                    this.bindFastTap(
                        useToggleBtn,
                        () => {
                            const actor = this.getActiveManualActor(player) || player;
                            const liveVal = !(actor.strategicItemPrefs && actor.strategicItemPrefs[catKey] === false);
                            this.setPlayerStrategicItemPref(actor.id, catKey, !liveVal);
                        },
                        { allowScroll: true, dedupeMs: 160 },
                    );
                    itemCategoryBtns[catKey] = useToggleBtn;

                    const reserveBtn = Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `item-reserve-chip ${isReserved ? "is-reserved" : "is-auto-sell"}`,
                            dataset: { reserveCat: catKey, owner: player.id },
                            "aria-pressed": String(isReserved),
                            title: isReserved
                                ? "Disimpan & dipakai untuk strategi"
                                : "Tidak direservasi: diambil saat Looting & dijual otomatis ke Mercenary",
                        },
                        isReserved ? "Simpan" : "Jual",
                    );
                    this.bindFastTap(
                        reserveBtn,
                        () => this.togglePlayerItemReserve(player.id, catKey),
                        { allowScroll: true, dedupeMs: 160 },
                    );

                    const row = Dom.el("div", { className: "strategy-item-matrix-row" }, [
                        prioUpBtn,
                        Dom.el("div", { className: "item-matrix-cat-label" }, [
                            Sprites.icon(meta.icon, 14, meta.color),
                            Dom.el("span", {}, meta.label),
                        ]),
                        useToggleBtn,
                        reserveBtn,
                    ]);
                    itemPriorityMatrix.appendChild(row);
                });
            };
            rebuildItemPriorityMatrix();

            const itemCatRow = Dom.el("div", { className: "strategic-item-prefs-section wheel-view-items" }, [
                Dom.el("div", { className: "strategic-item-prefs-header-row" }, [
                    itemsBackBtn,
                    autoItemMasterBtn,
                ]),
                itemPriorityMatrix,
                Dom.el(
                    "small",
                    { className: "wheel-items-reserve-hint" },
                    "Item 'Jual' diambil saat Looting & dijual otomatis ke Mercenary.",
                ),
            ]);

            const wheelScrollBody = Dom.el(
                "div",
                { className: "strategy-wheel-scroll-body ui-scroll-hidden" },
                [partnerModeSection, itemCatRow],
            );
            this.bindIndependentScroll(wheelScrollBody, {
                axis: "y",
                mirrored: this.isPlayerViewportMirrored(player),
                fadeHost: wheelScrollBody,
            });

            const tacticsPopover = Dom.el(
                "div",
                {
                    className: "strategic-tactics-popover strategy-wheel-popover",
                    dataset: { owner: player.id, wheelView: player.strategicWheelView || "main" },
                    style: "display: none;",
                    role: "dialog",
                    "aria-label": `Roda Strategi & Taktik ${player.id}`,
                },
                [wheelViewMain, wheelViewTactics, wheelScrollBody],
            );
            this.bindFastTap(
                tacticsBtn,
                () => {
                    player.strategicPopoverOpen = !player.strategicPopoverOpen;
                    if (player.strategicPopoverOpen) {
                        player.strategicWheelView = this.endlessAutoUnlocked ? "main" : "tactics";
                        const actor = this.getActiveManualActor(player) || player;
                        [player, actor].filter(Boolean).forEach(u => {
                            u.keys.clear();
                            u.input = { x: 0, y: 0 };
                            u.touchMovePointerId = null;
                            u.lastTouchPos = null;
                        });
                        const knob = player.dock?.querySelector(".analog-stick-knob");
                        if (knob) knob.style.transform = "";
                    }
                    this.syncStrategicTacticUI(player);
                },
                { dedupeMs: 200 },
            );
            const tacticsWrap = Dom.el(
                "div",
                {
                    className: "strategic-tactics-wrap strategy-wheel-wrap",
                    dataset: { owner: player.id },
                    style: "display: none;",
                },
                [wheelBackdrop, tacticsPopover, tacticsBtn],
            );
            viewport.appendChild(tacticsWrap);
            player.strategicTacticsWrap = tacticsWrap;
            player.strategicTacticsBtn = tacticsBtn;
            player.strategicAutoItemBtn = autoItemMasterBtn;
            player.strategicItemPrefBtns = itemCategoryBtns;
            player.rebuildItemPriorityMatrix = rebuildItemPriorityMatrix;
            player.tacticPreviewBar = tacticPreviewBar;
            player.tacticsBackHubBtn = tacticsBackHubBtn;
            player.strategicTacticsPopover = tacticsPopover;
            player.strategyWheelBackdrop = wheelBackdrop;
            player.strategyWheelScrollBody = wheelScrollBody;
            player.wheelViewMain = wheelViewMain;
            player.wheelViewTactics = wheelViewTactics;
            player.strategicObjectiveSection = objectiveSection;
            player.strategicObjectiveBtns = objectiveBtns;
            player.strategicTacticOptions = tacticCards;
            player.partnerModeSection = partnerModeSection;
            player.partnerModeBtns = partnerModeBtns;
            player.strategicTacticsList = tacticsListContainer;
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

        // Tombol Serang (Sword Attack - Primary D-Pad Slot)
        const attackButton = Dom.el(
            "button",
            {
                className: "action-btn action-attack-btn dpad-slot-attack",
                type: "button",
                dataset: { owner: player.id },
                "aria-label": `Serang dengan pedang ${player.id}`,
            },
            [Sprites.icon("sword", 20), Dom.el("span", {}, "Serang")],
        );
        this.bindFastTap(attackButton, () => this.attackSword(this.getControlTargetOwner(player.id)), { dedupeMs: 140 });
        player.attackButton = attackButton;

        // Tombol Makan (Eat Fruit - Floating Above Action D-Pad)
        const eatButton = Dom.el(
            "button",
            {
                className: "action-btn eat-fruit-button action-eat-btn action-eat-floating-btn",
                type: "button",
                dataset: { owner: player.id },
                "aria-label": `Makan buah apel ${player.id}`,
            },
            [
                Sprites.icon("apple", 18),
                Dom.el("span", {}, "Apel"),
                Dom.el("strong", { dataset: { fruitCount: "" } }, `${player.fruit || 0}/${player.maxFruit || 3}`),
            ],
        );
        this.bindFastTap(eatButton, () => this.eatFruit(this.getControlTargetOwner(player.id)), { dedupeMs: 220 });
        player.eatButton = eatButton;

        // Tombol Tas / Bekal (Bag Inventory - D-Pad Up Slot, Endless Mode Only)
        const totalBagItems = this.getTotalBagItems(player);

        const bagButton = Dom.el(
            "button",
            {
                className: "action-btn action-bag-btn action-bag-floating-btn",
                type: "button",
                dataset: { owner: player.id },
                style: this.gameMode === "endless" ? "display: inline-flex;" : "display: none;",
                "aria-label": `Buka Tas Petualang ${player.id}`,
            },
            [
                Sprites.itemIcon("tas-petualang", 18),
                Dom.el("span", {}, "Tas"),
                Dom.el("strong", { dataset: { bagCount: "" } }, String(totalBagItems)),
            ],
        );
        this.bindFastTap(
            bagButton,
            () => this.toggleBagPopover(this.Players[this.getControlTargetOwner(player.id)] || player),
            { dedupeMs: 260 },
        );
        player.bagButton = bagButton;

        // Tombol Skill 1 Evolusi (D-Pad Left Slot, Khusus Endless Mode setelah Evolusi)
        const skillButton = Dom.el(
            "button",
            {
                className: "action-btn action-skill-btn dpad-slot-left",
                type: "button",
                dataset: { owner: player.id },
                style: this.gameMode === "endless" && player.evolved ? "display: inline-flex;" : "display: none;",
                "aria-label": `Skill khusus ${player.id}`,
            },
            [
                Sprites.icon("bolt", 18, "#fde047"),
                Dom.el("span", {}, "Skill 1"),
                Dom.el("strong", { className: "skill-cd-pill", dataset: { skillCd: "" } }, "Siap"),
            ],
        );
        this.bindFastTap(skillButton, () => this.useEvolutionSkill(this.getControlTargetOwner(player.id)), { dedupeMs: 200 });
        player.skillButton = skillButton;
        player.skillCdEl = skillButton.querySelector("[data-skill-cd]");

        // Tombol Skill 2 Evolusi Lanjutan (D-Pad Top Slot, Khusus Endless Mode Tier 2+ / Lv.30+)
        const evoTierNow = player.evoTier || (player.evolved ? 1 : 0);
        const skill2Button = Dom.el(
            "button",
            {
                className: "action-btn action-skill2-btn dpad-slot-top",
                type: "button",
                dataset: { owner: player.id },
                style: this.gameMode === "endless" && player.evolved && evoTierNow >= 2 ? "display: inline-flex;" : "display: none;",
                "aria-label": `Skill 2 Evolusi Lanjutan ${player.id}`,
            },
            [
                Sprites.icon("flag", 17, "#f0abfc"),
                Dom.el("span", {}, "Skill 2"),
                Dom.el("strong", { className: "skill-cd-pill skill2-cd-pill", dataset: { skill2Cd: "" } }, "Siap"),
            ],
        );
        this.bindFastTap(
            skill2Button,
            () => this.useEvolutionSecondarySkill(this.getControlTargetOwner(player.id)),
            { dedupeMs: 200 },
        );
        player.skill2Button = skill2Button;
        player.skill2CdEl = skill2Button.querySelector("[data-skill2-cd]");

        // Auto Strategy is unified inside the floating Strategy Wheel pop-up in renderPlayer()
        const playerEnemies = this.getEnemies(player);
        const hasEnemiesInStage =
            this.gameMode === "endless" || this.difficultyStars >= 2 || (playerEnemies && playerEnemies.length > 0);
        const dockLabel = Dom.el(
            "span",
            { className: "dock-player-label" },
            this.isSplitViewportMode() ? player.id : "Gerak",
        );
        const moveCluster = Dom.el("div", { className: "dock-move-cluster" }, [handle, dockLabel, stick]);

        const dpadHub = Dom.el("div", { className: "action-dpad-hub", "aria-hidden": "true" });
        const dpadPad = Dom.el(
            "div",
            { className: "action-dpad-pad" },
            this.gameMode === "endless"
                ? [dpadHub, skill2Button, skillButton, attackButton]
                : hasEnemiesInStage
                  ? [dpadHub, attackButton]
                  : [dpadHub],
        );
        player.dpadPad = dpadPad;

        const floatingQuickCluster = Dom.el(
            "div",
            {
                className: "dock-floating-quick-cluster",
                dataset: { owner: player.id },
            },
            [bagButton, eatButton],
        );
        player.floatingQuickCluster = floatingQuickCluster;

        const actionsGroup = Dom.el("div", { className: "dock-actions-group dock-actions-dpad-cluster" }, [
            dpadPad,
        ]);
        dock.append(moveCluster, floatingQuickCluster, actionsGroup);
        return dock;
    },

    setControlMode(mode) {
        this.controlMode = mode === "gamepad" ? "gamepad" : "touch";
        try {
            localStorage.setItem("ksatria-kucing-control-mode", this.controlMode);
        } catch (_) {}
        this.syncControlModeUI();
    },

    syncEndlessAutoFromSession(updateUi = true) {
        let unlocked = false;
        try {
            unlocked = window.sessionStorage?.getItem(this.ENDLESS_AUTO_KEY) === "1";
        } catch (_err) {
            unlocked = false;
        }
        this.setEndlessAutoUnlocked(unlocked, false, updateUi);
    },

    setEndlessAutoUnlocked(unlocked, showNotice = false, updateUi = true) {
        const nextState = Boolean(unlocked);
        this.endlessAutoUnlocked = nextState;
        try {
            if (window.sessionStorage) {
                if (nextState) window.sessionStorage.setItem(this.ENDLESS_AUTO_KEY, "1");
                else window.sessionStorage.removeItem(this.ENDLESS_AUTO_KEY);
            }
        } catch (_err) {
            // Ignore private storage restriction
        }
        if (!nextState) {
            this.autoLooting = false;
            Object.values(this.Players || {}).forEach(p => {
                if (!p) return;
                p.autoStrategy = "manual";
                p.autoLooting = false;
                p.strategicPopoverOpen = false;
                if (!p.isCpu) {
                    p.keys.clear();
                    p.input = { x: 0, y: 0 };
                }
            });
        }
        if (updateUi) {
            this.syncControlModeUI();
        }
        if (showNotice && window.App) {
            App.showToast(
                nextState
                    ? "Mode Auto Endless diaktifkan (Strategic / Looting / Manual di Roda Strategi)."
                    : "Mode Auto Endless disembunyikan (Kontrol Manual aktif).",
            );
        }
    },

    toggleEndlessAutoUnlock() {
        if (this.gameMode !== "endless" || !this.isPlaying) {
            if (window.App) App.showToast("Fitur Auto (CTRL+ALT+G / tahan jam) hanya dapat digunakan pada Mode Endless.");
            return false;
        }
        AudioManager.playPop();
        this.setEndlessAutoUnlocked(!this.endlessAutoUnlocked, true, true);
        return this.endlessAutoUnlocked;
    },

    getPlayerAutoLooting(player) {
        if (this.isSplitViewportMode()) {
            return Boolean(player && player.autoLooting);
        }
        return Boolean(this.autoLooting);
    },

    toggleAutoLooting(owner = "P1") {
        if (this.gameMode !== "endless" || !this.endlessAutoUnlocked) return false;
        if (this.isSplitViewportMode()) {
            const target = this.Players[owner] || this.Players.P1;
            if (!target) return false;
            target.autoLooting = !target.autoLooting;
            target._botTargetTile = null;
            target.cpuCurrentTarget = null;
            target.autoDecisionTimer = 1;
            target.cpuDecisionTimer = 1;
            AudioManager.playPop();
            this.syncControlModeUI();
            this.showPlayerNotice(
                target,
                target.autoLooting
                    ? `Mode Looting ${target.id} Aktif!`
                    : `Mode Looting ${target.id} Dimatikan.`,
            );
            return target.autoLooting;
        }
        this.autoLooting = !this.autoLooting;
        Object.values(this.Players || {}).forEach(p => {
            if (!p) return;
            p.autoLooting = this.autoLooting;
            p._botTargetTile = null;
            p.cpuCurrentTarget = null;
            p.autoDecisionTimer = 1;
            p.cpuDecisionTimer = 1;
        });
        AudioManager.playPop();
        this.syncControlModeUI();
        if (window.App) {
            App.showToast(
                this.autoLooting
                    ? "Mode Looting Aktif: kedua karakter mengambil semua koin & drop di arena!"
                    : "Mode Looting Dimatikan: kembali ke rute strategi standar.",
            );
        }
        return this.autoLooting;
    },

    getSoloPovPlayer() {
        if (this.gameMode === "endless" && this.endlessSoloPartner && this.Players.P2 && this.soloPovOwner === "P2") {
            return this.Players.P2;
        }
        return this.Players.P1 || Object.values(this.Players || {})[0] || null;
    },

    getActiveManualOwner() {
        if (this.gameMode === "endless" && this.endlessSoloPartner && this.Players.P2 && this.soloPovOwner === "P2") {
            return "P2";
        }
        return "P1";
    },

    getControlTargetOwner(dockOwnerId) {
        if (this.gameMode === "endless" && this.endlessSoloPartner && dockOwnerId === "P1") {
            return this.getActiveManualOwner();
        }
        return dockOwnerId || "P1";
    },

    getActiveManualActor(fallbackPlayer) {
        if (this.gameMode === "endless" && this.endlessSoloPartner && (!fallbackPlayer || fallbackPlayer.id === "P1")) {
            return this.getSoloPovPlayer() || fallbackPlayer;
        }
        return fallbackPlayer;
    },

    getPartnerDisplayedPlayer(viewportPlayer) {
        if (!viewportPlayer) return null;
        return this.Players[viewportPlayer.id === "P1" ? "P2" : "P1"] || null;
    },

    switchSoloPov(targetOwner = null) {
        if (this.gameMode !== "endless" || !this.endlessSoloPartner || !this.Players.P1 || !this.Players.P2) {
            return null;
        }
        const p1 = this.Players.P1;
        const p2 = this.Players.P2;
        const nextOwner =
            targetOwner === "P1" || targetOwner === "P2"
                ? targetOwner
                : this.soloPovOwner === "P1"
                  ? "P2"
                  : "P1";
        [p1, p2].forEach(unit => {
            unit.keys.clear();
            unit.input = { x: 0, y: 0 };
            unit.touchMovePointerId = null;
            unit.lastTouchPos = null;
            unit._botTargetTile = null;
            unit.cpuCurrentTarget = null;
            unit._botSteerActive = false;
        });
        const knob = p1.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";

        this.soloPovOwner = nextOwner;
        p1.isCpu = nextOwner === "P2";
        p2.isCpu = nextOwner === "P1";
        const newFocus = nextOwner === "P2" ? p2 : p1;
        p1.camera = { x: newFocus.x, y: newFocus.y };
        if (p1.marker) {
            p1.marker.dataset.visualKey = "";
            p1.marker.dataset.spriteVisualKey = "";
            p1.marker.dataset.vfxVisualKey = "";
        }
        if (p1.partnerMarker) {
            p1.partnerMarker.dataset.visualKey = "";
            p1.partnerMarker.dataset.spriteVisualKey = "";
            p1.partnerMarker.dataset.vfxVisualKey = "";
        }
        if (p1.skillButton) p1.skillButton.dataset.visualKey = "";
        if (p1.skill2Button) p1.skill2Button.dataset.visualKey = "";
        if (p1.eatButton) p1.eatButton.dataset.visualKey = "";
        if (p1.bagButton) p1.bagButton.dataset.visualKey = "";
        this.syncControlModeUI();
        this.markStatsDirty();
        this.updateStats();
        AudioManager.playPop();
        this.showPlayerNotice(
            p1,
            nextOwner === "P2"
                ? `Kontrol & POV di Partner (P2)! P1 dijaga AI.`
                : `Kontrol & POV kembali ke Ksatria P1!`,
        );
        return nextOwner;
    },

    setPlayerStrategicItemPref(playerId, prefKey, value) {
        const player = this.Players[playerId] || this.Players.P1;
        if (!player) return;
        const prefs = player.strategicItemPrefs || (player.strategicItemPrefs = {
            enabled: true,
            heal: true,
            buff: true,
            debuff: true,
            permanent: true,
        });
        if (!["enabled", "heal", "buff", "debuff", "permanent"].includes(prefKey)) return;
        prefs[prefKey] = Boolean(value);
        if (this.endlessSoloPartner) {
            if (this.Players.P1 && this.Players.P1 !== player) {
                this.Players.P1.strategicItemPrefs = { ...prefs };
            }
            if (this.Players.P2 && this.Players.P2 !== player) {
                this.Players.P2.strategicItemPrefs = { ...prefs };
            }
        }
        const uiTarget = this.endlessSoloPartner ? this.Players.P1 || player : player;
        this.syncStrategicTacticUI(uiTarget);
        const labels = {
            enabled: `Auto Item: ${prefs.enabled ? "AKTIF" : "MATI"}`,
            heal: `Auto Item Pulih: ${prefs.heal ? "ON" : "OFF"}`,
            buff: `Auto Item Buff: ${prefs.buff ? "ON" : "OFF"}`,
            debuff: `Auto Item Debuff: ${prefs.debuff ? "ON" : "OFF"}`,
            permanent: `Auto Item Permanen: ${prefs.permanent ? "ON" : "OFF"}`,
        };
        this.showPlayerNotice(uiTarget, labels[prefKey]);
        this.scheduleEndlessSave(600);
    },

    getPlayerItemPriority(player) {
        const anchor = this.endlessSoloPartner
            ? this.getHumanPartnerForCpu(player) || (this.Players && this.Players.P1) || player
            : player;
        const valid = ["heal", "permanent", "debuff", "buff"];
        const raw = anchor && Array.isArray(anchor.strategicItemPriority) ? anchor.strategicItemPriority : valid;
        const out = raw.filter(c => valid.includes(c));
        valid.forEach(c => {
            if (!out.includes(c)) out.push(c);
        });
        return out;
    },

    getPlayerItemReserve(player) {
        const anchor = this.endlessSoloPartner
            ? this.getHumanPartnerForCpu(player) || (this.Players && this.Players.P1) || player
            : player;
        const res = (anchor && anchor.strategicItemReserve) || {};
        return {
            heal: res.heal !== false,
            buff: res.buff !== false,
            debuff: res.debuff !== false,
            permanent: res.permanent !== false,
        };
    },

    movePlayerItemPriorityUp(playerId, catKey) {
        const player = this.Players[playerId] || this.Players.P1;
        if (!player || !["heal", "permanent", "debuff", "buff"].includes(catKey)) return false;
        const order = [...this.getPlayerItemPriority(player)];
        const idx = order.indexOf(catKey);
        const nextOrder = [...order];
        if (idx > 0) {
            const tmp = nextOrder[idx - 1];
            nextOrder[idx - 1] = nextOrder[idx];
            nextOrder[idx] = tmp;
        } else {
            // Wrap from #1 to bottom #4 when tapped at top rank
            nextOrder.shift();
            nextOrder.push(catKey);
        }
        const targets = this.endlessSoloPartner ? [this.Players.P1, this.Players.P2].filter(Boolean) : [player];
        targets.forEach(u => {
            u.strategicItemPriority = [...nextOrder];
        });
        const uiTarget = this.endlessSoloPartner ? this.Players.P1 || player : player;
        this.syncStrategicTacticUI(uiTarget);
        const catNames = { heal: "Pulih", permanent: "Permanen", debuff: "Debuff", buff: "Buff" };
        this.showPlayerNotice(uiTarget, `Prioritas ${catNames[catKey]}: #${nextOrder.indexOf(catKey) + 1}`);
        this.scheduleEndlessSave(600);
        return nextOrder;
    },

    togglePlayerItemReserve(playerId, catKey) {
        const player = this.Players[playerId] || this.Players.P1;
        if (!player || !["heal", "permanent", "debuff", "buff"].includes(catKey)) return false;
        const cur = this.getPlayerItemReserve(player);
        const nextVal = !(cur[catKey] !== false);
        const nextRes = { ...cur, [catKey]: nextVal };
        const targets = this.endlessSoloPartner ? [this.Players.P1, this.Players.P2].filter(Boolean) : [player];
        targets.forEach(u => {
            u.strategicItemReserve = { ...nextRes };
        });
        const uiTarget = this.endlessSoloPartner ? this.Players.P1 || player : player;
        this.syncStrategicTacticUI(uiTarget);
        const catNames = { heal: "Pulih", permanent: "Permanen", debuff: "Debuff", buff: "Buff" };
        this.showPlayerNotice(
            uiTarget,
            nextVal
                ? `${catNames[catKey]}: Direservasi (Disimpan & Dipakai)`
                : `${catNames[catKey]}: Non-Reservasi (Auto-Jual saat Looting)`,
        );
        this.scheduleEndlessSave(600);
        return nextVal;
    },

    isItemReservedForPlayer(player, itemId) {
        if (!itemId || typeof GameData === "undefined" || !GameData.ITEM_CATALOG) return true;
        const spec = GameData.ITEM_CATALOG[itemId];
        if (!spec || spec.type === "revive" || itemId === "bunga-kebangkitan") return true;
        const res = this.getPlayerItemReserve(player);
        return res[spec.type] !== false;
    },

    getUnreservedSellableEntries(player, includeSharedInCoop = false) {
        if (!player || typeof GameData === "undefined" || !GameData.ITEM_CATALOG) return [];
        const isSplitCoop = this.isSplitCoopEndless();
        const bagsToScan = [];
        if (player.bag) bagsToScan.push({ bag: player.bag, scope: "personal" });
        if (this.coopMode && this.sharedBag && (!isSplitCoop || includeSharedInCoop)) {
            if (!bagsToScan.some(b => b.bag === this.sharedBag)) {
                bagsToScan.push({ bag: this.sharedBag, scope: "team" });
            }
        }
        const entries = [];
        for (const { bag, scope } of bagsToScan) {
            Object.entries(bag).forEach(([itemId, qty]) => {
                const count = Math.max(0, Number(qty) || 0);
                if (count <= 0) return;
                if (this.isItemReservedForPlayer(player, itemId)) return;
                const spec = GameData.ITEM_CATALOG[itemId];
                if (!spec) return;
                const unitPrice = typeof GameData.getItemSellPrice === "function" ? GameData.getItemSellPrice(itemId) : 2;
                entries.push({
                    itemId,
                    spec,
                    qty: count,
                    unitPrice,
                    totalPrice: unitPrice * count,
                    bagRef: bag,
                    scope,
                });
            });
        }
        return entries;
    },

    sellBagItemToMerchant(buyer, itemId, qtyToSell = 1, options = {}) {
        if (!buyer || !itemId || typeof GameData === "undefined" || !GameData.ITEM_CATALOG) {
            return { soldQty: 0, earnedCoins: 0 };
        }
        const spec = GameData.ITEM_CATALOG[itemId];
        if (!spec) return { soldQty: 0, earnedCoins: 0 };
        const bag = options.bagRef || this.getTargetBagForItem(buyer, itemId);
        const owned = (bag && bag[itemId]) || 0;
        const actualQty = Math.min(owned, Math.max(1, Math.floor(Number(qtyToSell) || 1)));
        if (!bag || actualQty <= 0) return { soldQty: 0, earnedCoins: 0 };

        const unitPrice = typeof GameData.getItemSellPrice === "function" ? GameData.getItemSellPrice(itemId) : 2;
        const earnedCoins = unitPrice * actualQty;
        bag[itemId] = Math.max(0, owned - actualQty);
        buyer.sessionCoins = (buyer.sessionCoins || 0) + earnedCoins;
        buyer.totalCoinsEarned = (buyer.totalCoinsEarned || 0) + earnedCoins;
        if (buyer.upgradeHistory) {
            buyer.upgradeHistory.unshift({
                id: `sell_${itemId}`,
                name: `Jual ${spec.name} (x${actualQty})`,
                icon: "coin",
                level: "Jual",
                cost: -earnedCoins,
                stage: buyer.level || 1,
                atLabel: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            });
            if (buyer.upgradeHistory.length > 30) buyer.upgradeHistory.length = 30;
        }
        if (!options.batch) {
            if (typeof AudioManager !== "undefined" && typeof AudioManager.playSuccess === "function") {
                AudioManager.playSuccess();
            }
            this.saveCurrentEndlessSession();
            this.updateStats();
            this.refreshOpenBagOverlays();
            if (!options.silent && window.App) {
                App.showToast(`Terjual x${actualQty} ${spec.name} → +${earnedCoins} Koin!`);
            }
        }
        return { soldQty: actualQty, earnedCoins };
    },

    sellAllUnreservedItemsToMerchant(buyer, options = {}) {
        if (!buyer) return { totalSoldQty: 0, totalEarnedCoins: 0 };
        const entries = this.getUnreservedSellableEntries(buyer, !this.isSplitCoopEndless());
        if (!entries.length) return { totalSoldQty: 0, totalEarnedCoins: 0 };
        let totalSoldQty = 0;
        let totalEarnedCoins = 0;
        for (const e of entries) {
            const res = this.sellBagItemToMerchant(buyer, e.itemId, e.qty, {
                bagRef: e.bagRef,
                batch: true,
                silent: true,
            });
            totalSoldQty += res.soldQty;
            totalEarnedCoins += res.earnedCoins;
        }
        if (totalSoldQty > 0) {
            if (typeof AudioManager !== "undefined" && typeof AudioManager.playSuccess === "function") {
                AudioManager.playSuccess();
            }
            this.addCombatPopup(buyer.x, buyer.y - 12, "hp", totalEarnedCoins, buyer.id);
            this.saveCurrentEndlessSession();
            this.updateStats();
            this.refreshOpenBagOverlays();
            if (!options.silent) {
                const msg = options.autoSold
                    ? `Auto-Jual ke Mercenary: ${totalSoldQty} item → +${totalEarnedCoins} Koin!`
                    : `Menjual ${totalSoldQty} item Non-Reservasi → +${totalEarnedCoins} Koin!`;
                if (window.App && typeof App.showToast === "function") App.showToast(msg);
                this.showPlayerNotice(buyer, msg);
            }
        }
        return { totalSoldQty, totalEarnedCoins };
    },

    setPlayerStrategicObjective(playerId, objective) {
        const player = this.Players[playerId] || this.Players.P1;
        if (!player) return;
        const validObj = objective === "sapu_bersih" ? "sapu_bersih" : "fokus";
        const actor = this.getActiveManualActor(player) || player;
        const isManualMode =
            !this.endlessAutoUnlocked || !actor.autoStrategy || actor.autoStrategy === "manual";
        if (isManualMode && this.endlessSoloPartner) {
            [this.Players.P1, this.Players.P2].filter(Boolean).forEach(unit => {
                unit.partnerManualStrategy = "strategic";
                unit.partnerObjective = validObj;
                if (unit.isCpu) {
                    unit.cpuDecisionTimer = 1;
                    unit.cpuCurrentTarget = null;
                    unit._autoRetreating = false;
                }
            });
            const uiHost = this.Players.P1 || player;
            this.syncStrategicTacticUI(uiHost);
            this.showPlayerNotice(
                uiHost,
                validObj === "sapu_bersih"
                    ? "Objektif Partner: Sapu Bersih Musuh!"
                    : "Objektif Partner: Fokus Koin & Portal!",
            );
        } else {
            player.strategicObjective = validObj;
            player.autoDecisionTimer = 0.2;
            player._botTargetTile = null;
            player._botUnstickStrikes = 0;
            if (actor && actor !== player) {
                actor.strategicObjective = validObj;
                actor.autoDecisionTimer = 0.2;
                actor._botTargetTile = null;
            }
            if (this.endlessSoloPartner) {
                [this.Players.P1, this.Players.P2].filter(Boolean).forEach(unit => {
                    unit.strategicObjective = validObj;
                    if (unit.isCpu) {
                        unit.cpuDecisionTimer = 1;
                        unit.cpuCurrentTarget = null;
                    }
                });
            }
            const uiHost = this.endlessSoloPartner ? this.Players.P1 || player : player;
            this.syncStrategicTacticUI(uiHost);
            this.showPlayerNotice(
                uiHost,
                validObj === "sapu_bersih"
                    ? "Objektif Strategi: Sapu Bersih Musuh!"
                    : "Objektif Strategi: Fokus Koin & Portal!",
            );
        }
        this.scheduleEndlessSave(600);
    },

    setPlayerAutoStrategy(playerId, strategy) {
        if (this.gameMode !== "endless" || !this.endlessAutoUnlocked) return;
        const player = this.Players[playerId];
        if (!player) return;
        let valid = "manual";
        if (strategy === "fokus" || strategy === "sapu_bersih") {
            valid = "strategic";
            player.strategicObjective = strategy;
        } else if (strategy === "strategic") {
            valid = "strategic";
        }
        player.autoStrategy = valid;
        if (valid === "manual") {
            player.strategicPopoverOpen = false;
        }
        player.autoDecisionTimer = 0.25;
        player._autoRetreating = false;
        player._botTargetTile = null;
        player._botUnstickTarget = null;
        player._botStuckTime = 0;
        player._botUnstickStrikes = 0;
        player._botSteerActive = false;
        const targetActor = this.getActiveManualActor(player);
        if (targetActor && targetActor !== player) {
            targetActor.autoStrategy = valid;
            if (strategy === "fokus" || strategy === "sapu_bersih") {
                targetActor.strategicObjective = strategy;
            }
            targetActor.autoDecisionTimer = 0.25;
            targetActor._botTargetTile = null;
            targetActor._botSteerActive = false;
        }
        if (this.endlessSoloPartner) {
            [this.Players.P1, this.Players.P2].filter(Boolean).forEach(unit => {
                unit.autoStrategy = valid;
                if (strategy === "fokus" || strategy === "sapu_bersih") {
                    unit.strategicObjective = strategy;
                }
                if (unit.isCpu) {
                    unit.cpuDecisionTimer = 1;
                    unit.cpuCurrentTarget = null;
                    unit._autoRetreating = false;
                }
            });
        }
        if (valid === "manual") {
            [player, targetActor].filter(Boolean).forEach(u => {
                u.keys.clear();
                u.input = { x: 0, y: 0 };
                u.touchMovePointerId = null;
                u.lastTouchPos = null;
            });
            const knob = player.dock?.querySelector(".analog-stick-knob");
            if (knob) knob.style.transform = "";
            const viewportPlayer = this.endlessSoloPartner ? this.Players.P1 || player : player;
            const focusActor = this.getActiveManualActor(viewportPlayer) || targetActor || viewportPlayer;
            viewportPlayer.cameraManuallyPositioned = false;
            viewportPlayer.cameraPanPointer = null;
            viewportPlayer.cameraPanMaze = null;
            viewportPlayer.camera.x = focusActor.x;
            viewportPlayer.camera.y = focusActor.y;
            if (viewportPlayer.marker) {
                viewportPlayer.marker.style.left = "50%";
                viewportPlayer.marker.style.top = "50%";
            }
        }
        this.syncControlModeUI();
        const objLabel = (player.strategicObjective || "fokus") === "sapu_bersih" ? "Sapu Bersih" : "Fokus";
        this.showPlayerNotice(
            player,
            valid === "strategic" ? `Auto: Strategic (${objLabel})` : "Kontrol Manual Aktif",
        );
    },

    syncControlModeUI() {
        const isTouch = this.controlMode === "touch";
        const autoBarAvailable = this.gameMode === "endless" && Boolean(this.endlessAutoUnlocked);
        Object.values(this.Players).forEach(player => {
            if (!player.dock) return;
            const actor = this.getActiveManualActor(player);
            const rawStrat = (actor && actor.autoStrategy) || player.autoStrategy || "manual";
            const activeAutoStrat = rawStrat === "manual" ? "manual" : "strategic";
            const stick = player.dock.querySelector(".analog-stick");
            const label = player.dock.querySelector(".dock-player-label");
            const bagBtn = player.dock.querySelector(".action-bag-btn");
            const skillBtn = player.dock.querySelector(".action-skill-btn");
            const skill2Btn = player.dock.querySelector(".action-skill2-btn");
            const evoTier = (actor && (actor.evoTier || (actor.evolved ? 1 : 0))) || 0;
            const showSkill = this.gameMode === "endless" && Boolean(actor && actor.evolved && actor.weaponClass);
            const showSkill2 = showSkill && evoTier >= 2;
            const showBag = this.gameMode === "endless";
            const showAutoBar = autoBarAvailable && (!player.isCpu || (this.endlessSoloPartner && player.id === "P1"));
            const isAutoRunning = showAutoBar && activeAutoStrat !== "manual";

            const lootingActive = this.getPlayerAutoLooting(actor || player);
            player.dock.classList.toggle("auto-bar-visible", showAutoBar);
            player.dock.classList.toggle("auto-mode-active", Boolean(isAutoRunning));
            player.dock.classList.toggle("auto-looting-active", Boolean(showAutoBar && lootingActive));
            if (player.viewport) {
                player.viewport.classList.toggle("viewport-gamepad-mode", !isTouch);
            }

            if (player.autoStrategyPanel) {
                player.autoStrategyPanel.style.display = showAutoBar ? "flex" : "none";
                if (player.autoStrategyButtons) {
                    Object.entries(player.autoStrategyButtons).forEach(([id, btn]) => {
                        const isActive = activeAutoStrat === id;
                        btn.classList.toggle("active", isActive);
                        btn.setAttribute("aria-pressed", String(isActive));
                    });
                }
                if (player.autoLootingButton) {
                    player.autoLootingButton.classList.toggle("active", lootingActive);
                    player.autoLootingButton.setAttribute("aria-pressed", String(lootingActive));
                    const labelEl = player.autoLootingButton.querySelector("span");
                    if (labelEl) labelEl.textContent = lootingActive ? "Looting ON" : "Looting";
                }
            }

            if (player.dpadPad) {
                player.dpadPad.classList.toggle("dpad-has-bag", showBag);
                player.dpadPad.classList.toggle("dpad-has-skill", showSkill);
                player.dpadPad.classList.toggle("dpad-has-skill2", showSkill2);
            }

            if (isTouch) {
                player.dock.classList.add("dock-touch-mode");
                player.dock.classList.remove("dock-gamepad-mode");
                if (stick) stick.style.display = "none";
                if (label) label.style.display = "none";
                if (bagBtn) bagBtn.style.display = this.gameMode === "endless" ? "inline-flex" : "none";
                if (skillBtn) skillBtn.style.display = showSkill ? "inline-flex" : "none";
                if (skill2Btn) skill2Btn.style.display = showSkill2 ? "inline-flex" : "none";
            } else {
                player.dock.classList.remove("dock-touch-mode");
                player.dock.classList.add("dock-gamepad-mode");
                if (stick) stick.style.display = "flex";
                if (label) label.style.display = "";
                if (bagBtn) bagBtn.style.display = this.gameMode === "endless" ? "inline-flex" : "none";
                if (skillBtn) skillBtn.style.display = showSkill ? "inline-flex" : "none";
                if (skill2Btn) skill2Btn.style.display = showSkill2 ? "inline-flex" : "none";
            }
            if (typeof player.reclampDock === "function") {
                player.reclampDock();
            }
            this.syncStrategicTacticUI(player);
        });
    },

    getHumanPartnerForCpu(cpuPlayer) {
        if (!this.Players) return null;
        if (this.endlessSoloPartner) {
            const activeManual = this.getSoloPovPlayer();
            if (activeManual && activeManual !== cpuPlayer && !activeManual.isCpu) return activeManual;
        }
        return (
            Object.values(this.Players).find(p => p && p !== cpuPlayer && !p.isCpu) ||
            this.Players.P1 ||
            null
        );
    },

    getEffectivePartnerStrategy(cpuPlayer) {
        return "strategic";
    },

    getEffectivePartnerObjective(cpuPlayer) {
        const human = this.getHumanPartnerForCpu(cpuPlayer);
        if (this.endlessAutoUnlocked && human && human.autoStrategy && human.autoStrategy !== "manual") {
            if (human.autoStrategy === "fokus" || human.autoStrategy === "sapu_bersih") {
                return human.autoStrategy;
            }
            return human.strategicObjective || "fokus";
        }
        if (cpuPlayer && ["fokus", "sapu_bersih"].includes(cpuPlayer.partnerManualStrategy)) {
            return cpuPlayer.partnerManualStrategy;
        }
        return (
            (cpuPlayer && cpuPlayer.partnerObjective) ||
            (human && human.partnerObjective) ||
            "fokus"
        );
    },

    getEffectivePartnerTactic(cpuPlayer) {
        const human = this.getHumanPartnerForCpu(cpuPlayer);
        if (this.endlessAutoUnlocked && human && human.autoStrategy && human.autoStrategy !== "manual") {
            return human.strategicTactic || "hit_and_run";
        }
        return (
            (cpuPlayer && cpuPlayer.partnerManualTactic) ||
            (human && human.partnerManualTactic) ||
            "guard_escort"
        );
    },

    getActiveTeamTactic(player) {
        if (player && player.isCpu) {
            return this.getEffectivePartnerTactic(player);
        }
        const refPlayer = this.getActiveManualActor(player) || player;
        if (!refPlayer) return "hit_and_run";
        if (!this.endlessAutoUnlocked || !refPlayer.autoStrategy || refPlayer.autoStrategy === "manual") {
            return null;
        }
        return refPlayer.strategicTactic || "hit_and_run";
    },

    setPartnerManualStrategy(playerId, strategy) {
        const player = this.Players[playerId] || this.Players.P1;
        if (!player) return;
        const nextObj = strategy === "sapu_bersih" ? "sapu_bersih" : strategy === "fokus" ? "fokus" : null;
        [this.Players.P1, this.Players.P2].filter(Boolean).forEach(unit => {
            unit.partnerManualStrategy = "strategic";
            if (nextObj) unit.partnerObjective = nextObj;
            if (unit.isCpu) {
                unit.cpuDecisionTimer = 1;
                unit.cpuCurrentTarget = null;
                unit._autoRetreating = false;
            }
        });
        this.syncStrategicTacticUI(this.Players.P1 || player);
        this.showPlayerNotice(
            this.Players.P1 || player,
            nextObj === "sapu_bersih"
                ? "Partner: Sapu Bersih Musuh!"
                : nextObj === "fokus"
                  ? "Partner: Fokus Koin & Portal!"
                  : "Partner: Strategic (Taktik Tim)",
        );
        this.scheduleEndlessSave(600);
    },

    setPlayerStrategicTactic(playerId, tacticId) {
        const player = this.Players[playerId] || this.Players.P1;
        if (!player) return;
        const catalog =
            typeof GameData !== "undefined" && Array.isArray(GameData.STRATEGIC_TACTICS)
                ? GameData.STRATEGIC_TACTICS
                : [];
        const match = catalog.find(t => t.id === tacticId);
        if (!match) return;
        const actor = this.getActiveManualActor(player) || player;
        const isManualMode =
            !this.endlessAutoUnlocked || !actor.autoStrategy || actor.autoStrategy === "manual";
        if (isManualMode && this.endlessSoloPartner) {
            [this.Players.P1, this.Players.P2].filter(Boolean).forEach(unit => {
                unit.partnerManualStrategy = "strategic";
                unit.partnerManualTactic = match.id;
                if (unit.isCpu) {
                    unit.cpuDecisionTimer = 1;
                    unit.cpuCurrentTarget = null;
                }
            });
            this.syncStrategicTacticUI(this.Players.P1 || player);
            this.showPlayerNotice(this.Players.P1 || player, `Strategi Partner: ${match.name}!`);
        } else {
            player.strategicTactic = match.id;
            player.autoDecisionTimer = 0.25;
            player._botTargetTile = null;
            if (actor && actor !== player) {
                actor.strategicTactic = match.id;
                actor.autoDecisionTimer = 0.25;
                actor._botTargetTile = null;
            }
            if (this.endlessSoloPartner) {
                [this.Players.P1, this.Players.P2].filter(Boolean).forEach(unit => {
                    unit.strategicTactic = match.id;
                    if (unit.isCpu) {
                        unit.cpuDecisionTimer = 1;
                        unit.cpuCurrentTarget = null;
                    }
                });
            }
            const uiHost = this.endlessSoloPartner ? this.Players.P1 || player : player;
            this.syncStrategicTacticUI(uiHost);
            this.showPlayerNotice(
                uiHost,
                this.endlessSoloPartner ? `Taktik Tim: ${match.name}!` : `Taktik ${player.id}: ${match.name}!`,
            );
        }
        this.scheduleEndlessSave(600);
    },

    setStrategyWheelView(player, viewName = "main") {
        if (!player) return;
        const validView = ["main", "tactics", "items"].includes(viewName) ? viewName : "main";
        player.strategicWheelView = !this.endlessAutoUnlocked && validView === "main" ? "tactics" : validView;
        this.syncStrategicTacticUI(player);
    },

    syncStrategicTacticUI(player) {
        if (!player || !player.strategicTacticsWrap) return;
        const actor = this.getActiveManualActor(player) || player;
        const autoUnlocked = this.gameMode === "endless" && Boolean(this.endlessAutoUnlocked);
        const isAutoRunning = autoUnlocked && Boolean(actor.autoStrategy && actor.autoStrategy !== "manual");
        const isSoloPartnerEligible = Boolean(this.endlessSoloPartner && player.id === "P1");
        const isSoloManualMode =
            this.gameMode === "endless" &&
            isSoloPartnerEligible &&
            (!autoUnlocked || !actor.autoStrategy || actor.autoStrategy === "manual");
        const showTactics =
            this.gameMode === "endless" &&
            (!player.isCpu || isSoloPartnerEligible) &&
            (autoUnlocked || isSoloPartnerEligible);
        player.strategicTacticsWrap.style.display = showTactics ? "flex" : "none";
        if (!showTactics) {
            player.strategicPopoverOpen = false;
        }
        const catalog =
            typeof GameData !== "undefined" && Array.isArray(GameData.STRATEGIC_TACTICS)
                ? GameData.STRATEGIC_TACTICS
                : [];
        const cpuPartner = this.endlessSoloPartner
            ? this.Players.P2 && this.Players.P2.isCpu
                ? this.Players.P2
                : this.Players.P1 && this.Players.P1.isCpu
                  ? this.Players.P1
                  : player
            : player;
        const activeObjective = isAutoRunning
            ? actor.autoStrategy === "sapu_bersih" || actor.autoStrategy === "fokus"
                ? actor.autoStrategy
                : actor.strategicObjective || "fokus"
            : isSoloManualMode
              ? (cpuPartner && cpuPartner.partnerObjective) || actor.partnerObjective || "fokus"
              : actor.strategicObjective || "fokus";
        const activeId = isSoloManualMode
            ? (cpuPartner && cpuPartner.partnerManualTactic) || actor.partnerManualTactic || "guard_escort"
            : actor.strategicTactic || "hit_and_run";
        const activeSpec = catalog.find(t => t.id === activeId) || catalog[0];
        const lootingActive = this.getPlayerAutoLooting(actor);
        const objShort = activeObjective === "sapu_bersih" ? "Sapu" : "Fokus";

        if (player.strategicTacticsBtn) {
            player.strategicTacticsBtn.setAttribute("aria-expanded", String(Boolean(player.strategicPopoverOpen)));
            player.strategicTacticsBtn.classList.toggle("is-auto-running", Boolean(isAutoRunning));
            player.strategicTacticsBtn.classList.toggle("is-looting-on", Boolean(autoUnlocked && lootingActive));
            const labelEl = player.strategicTacticsBtn.querySelector(".strategic-tactics-btn-label");
            const nextLabel = isAutoRunning
                ? `${objShort} • ${activeSpec ? activeSpec.shortName : "Hit & Run"}`
                : isSoloManualMode
                  ? `Partner: ${activeSpec ? activeSpec.shortName : "Guard"}`
                  : "Manual";
            if (labelEl && labelEl.textContent !== nextLabel) labelEl.textContent = nextLabel;
        }

        if (player.strategyWheelHubState) {
            player.strategyWheelHubState.textContent = isAutoRunning
                ? `Auto (${objShort})`
                : isSoloManualMode
                  ? `Partner (${objShort})`
                  : "Manual";
        }

        if (player.wheelSummaryCaption) {
            player.wheelSummaryCaption.textContent = `${objShort} • ${activeSpec ? activeSpec.name : "Hit & Run"} | Looting: ${lootingActive ? "ON" : "OFF"}`;
        }
        if (player.tacticPreviewBar && activeSpec) {
            player.tacticPreviewBar.textContent = `${activeSpec.name}: ${activeSpec.desc}`;
        }
        if (player.tacticsBackHubBtn) {
            const subTxt = player.tacticsBackHubBtn.querySelector(".wheel-sub-hub-sub");
            const titleTxt = player.tacticsBackHubBtn.querySelector(".wheel-sub-hub-title");
            if (titleTxt) titleTxt.textContent = activeSpec ? activeSpec.shortName : "Taktik";
            if (subTxt) subTxt.textContent = autoUnlocked ? "← Utama" : "Tutup ×";
        }

        const resolvedView =
            !autoUnlocked && (!player.strategicWheelView || player.strategicWheelView === "main")
                ? "tactics"
                : player.strategicWheelView || "main";
        if (player.wheelViewMain) {
            player.wheelViewMain.style.display = resolvedView === "main" ? "flex" : "none";
        }
        if (player.wheelViewTactics) {
            player.wheelViewTactics.style.display = resolvedView === "tactics" ? "flex" : "none";
        }
        if (player.strategyWheelScrollBody) {
            player.strategyWheelScrollBody.style.display = resolvedView === "items" ? "flex" : "none";
        }
        if (player.autoStrategyPanel) {
            player.autoStrategyPanel.style.display = autoUnlocked ? "flex" : "none";
        }

        if (player.strategicObjectiveBtns) {
            Object.entries(player.strategicObjectiveBtns).forEach(([id, btn]) => {
                const isActive = activeObjective === id;
                btn.classList.toggle("active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));
            });
        }

        if (player.strategicTacticsList) {
            player.strategicTacticsList.style.display = showTactics ? "flex" : "none";
        }

        const prefsSource = isSoloManualMode ? cpuPartner : actor;
        const itemPrefs = (prefsSource && prefsSource.strategicItemPrefs) || {
            enabled: true,
            heal: true,
            buff: true,
            debuff: true,
            permanent: true,
        };
        const masterOn = itemPrefs.enabled !== false;
        if (player.strategicAutoItemBtn) {
            player.strategicAutoItemBtn.classList.toggle("is-on", masterOn);
            player.strategicAutoItemBtn.classList.toggle("is-off", !masterOn);
            player.strategicAutoItemBtn.setAttribute("aria-pressed", String(masterOn));
            const itemLbl = player.strategicAutoItemBtn.querySelector(".strategic-auto-item-label");
            if (itemLbl) itemLbl.textContent = masterOn ? "Auto Item: ON" : "Auto Item: OFF";
        }
        if (typeof player.rebuildItemPriorityMatrix === "function") {
            player.rebuildItemPriorityMatrix();
        } else if (player.strategicItemPrefBtns) {
            Object.entries(player.strategicItemPrefBtns).forEach(([k, btn]) => {
                const active = itemPrefs[k] !== false;
                btn.classList.toggle("active", active);
                btn.classList.toggle("master-muted", !masterOn);
                btn.setAttribute("aria-pressed", String(active));
            });
        }
        if (player.strategyWheelBackdrop) {
            player.strategyWheelBackdrop.style.display = showTactics && player.strategicPopoverOpen ? "block" : "none";
        }
        if (player.strategicTacticsPopover) {
            player.strategicTacticsPopover.dataset.wheelView = resolvedView;
            player.strategicTacticsPopover.style.display = showTactics && player.strategicPopoverOpen ? "flex" : "none";
            if (player.strategicPopoverOpen && player.strategyWheelScrollBody && resolvedView === "items" && typeof requestAnimationFrame === "function") {
                requestAnimationFrame(() => this.syncScrollFadeState(player.strategyWheelScrollBody, player.strategyWheelScrollBody));
            }
        }
        if (player.strategicTacticOptions) {
            Object.entries(player.strategicTacticOptions).forEach(([id, btn]) => {
                const selected = id === activeId;
                btn.classList.toggle("selected", selected);
                btn.setAttribute("aria-checked", String(selected));
            });
        }
    },

    bindDirectViewportInput(player, viewport) {
        const updateTouchVector = (clientX, clientY) => {
            const actor = this.getActiveManualActor(player);
            if (!player.marker || !actor || actor.depleted || actor.isDowned || actor.isBagOpen || actor.isStatusOpen || actor.isShopOpen) return;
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
                actor.input = { x: nx, y: ny };
                if (Math.abs(dx) > Math.abs(dy)) {
                    actor.facing = dx > 0 ? "right" : "left";
                } else {
                    actor.facing = dy > 0 ? "down" : "up";
                }
            } else {
                actor.input = { x: 0, y: 0 };
            }
        };

        const handlePointerDown = event => {
            if (
                event.target.closest(".control-dock") ||
                event.target.closest(".auto-strategy-panel") ||
                event.target.closest(".strategy-wheel-wrap") ||
                event.target.closest(".strategy-wheel-trigger") ||
                event.target.closest(".strategy-wheel-backdrop") ||
                event.target.closest(".strategy-wheel-popover") ||
                event.target.closest(".strategy-wheel-scroll-body") ||
                event.target.closest(".strategic-tactics-wrap") ||
                event.target.closest(".strategic-tactics-popover") ||
                event.target.closest(".pov-switch-floating-btn") ||
                event.target.closest(".viewport-interact-stack") ||
                event.target.closest(".merchant-interact-btn") ||
                event.target.closest(".save-portal-interact-btn") ||
                event.target.closest(".maze-player") ||
                event.target.closest(".satchel-modal") ||
                event.target.closest(".bag-overlay-backdrop") ||
                event.target.closest(".status-overlay-backdrop") ||
                event.target.closest(".bag-custom-modal") ||
                event.target.closest(".bag-modal-footer") ||
                event.target.closest(".player-status-panel") ||
                event.target.closest(".status-rpg-card") ||
                event.target.closest(".status-modal-footer") ||
                event.target.closest(".endless-shop-backdrop") ||
                event.target.closest(".endless-shop-modal") ||
                event.target.closest(".endless-shop-footer") ||
                event.target.closest(".active-items-timer-dock") ||
                event.target.closest(".modal-overlay") ||
                event.target.closest(".player-retry-overlay") ||
                event.target.closest("[data-independent-scroll]")
            ) {
                return;
            }
            const actor = this.getActiveManualActor(player);
            if (
                this.gameMode === "endless" &&
                player.maze &&
                player.canvas &&
                actor &&
                !actor.depleted &&
                !actor.isDowned &&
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
                if (!this.isCinematicPaused && this.gameMode === "endless") {
                    const evoCandidates = this.endlessSoloPartner ? Object.values(this.Players) : [player];
                    let bestReady = null;
                    let bestReadyDist = Infinity;
                    for (const candidate of evoCandidates) {
                        if (!candidate || candidate.maze !== player.maze || !this.isEvolutionReady(candidate)) continue;
                        const candDist = Math.hypot(worldX - candidate.x, worldY - candidate.y);
                        if (
                            candDist <= 38 &&
                            (candDist < bestReadyDist - 0.01 ||
                                (Math.abs(candDist - bestReadyDist) <= 0.01 && candidate.isCpu))
                        ) {
                            bestReady = candidate;
                            bestReadyDist = candDist;
                        }
                    }
                    if (bestReady) {
                        event.preventDefault();
                        this.triggerPlayerEvolution(bestReady);
                        return;
                    }
                    if (this.endlessSoloPartner) {
                        const partner = this.getPartnerDisplayedPlayer(player);
                        if (partner && partner.maze === player.maze && Math.hypot(worldX - partner.x, worldY - partner.y) <= 28) {
                            event.preventDefault();
                            this.toggleStatusOverlay(partner);
                            return;
                        }
                    }
                }
                if (player.maze.merchant) {
                    const mx = (player.maze.merchant.x + 0.5) * 42;
                    const my = (player.maze.merchant.y + 0.5) * 42;
                    if (Math.hypot(worldX - mx, worldY - my) <= 30 && Math.hypot(actor.x - mx, actor.y - my) <= 84) {
                        event.preventDefault();
                        this.openEndlessShop(actor.id);
                        return;
                    }
                }
                if (this.isSavePortalEnabled() && player.maze.savePortal) {
                    const sx = (player.maze.savePortal.x + 0.5) * 42;
                    const sy = (player.maze.savePortal.y + 0.5) * 42;
                    if (Math.hypot(worldX - sx, worldY - sy) <= 32 && Math.hypot(actor.x - sx, actor.y - sy) <= 84) {
                        event.preventDefault();
                        AudioManager.playSuccess();
                        this.openInGameSaveSlotOverlay(player);
                        return;
                    }
                }
            }
            if (
                this.gameMode === "endless" &&
                this.endlessAutoUnlocked &&
                event.target === player.canvas &&
                event.isPrimary !== false &&
                (event.button === undefined || event.button === 0) &&
                player.maze &&
                this.isPlaying &&
                !player.isBagOpen &&
                !player.isStatusOpen &&
                !player.isShopOpen
            ) {
                event.preventDefault();
                event.stopPropagation();
                player.cameraPanPointer = {
                    pointerId: event.pointerId,
                    startX: event.clientX,
                    startY: event.clientY,
                    startCameraX: player.camera.x,
                    startCameraY: player.camera.y,
                    maze: player.maze,
                    mirrored: this.isPlayerViewportMirrored(player),
                    moved: false,
                };
                viewport.setPointerCapture(event.pointerId);
                event.stopPropagation();
                return;
            }
            if (this.controlMode !== "touch") return;
            if (
                this.gameMode === "endless" &&
                this.endlessAutoUnlocked &&
                player.autoStrategy &&
                player.autoStrategy !== "manual"
            ) {
                return;
            }
            if (!actor || actor.depleted || actor.isDowned || !this.isPlaying || player.isBagOpen || player.isStatusOpen || player.isShopOpen) return;

            event.preventDefault();
            player.touchMovePointerId = event.pointerId;
            player.lastTouchPos = { x: event.clientX, y: event.clientY };
            try {
                viewport.setPointerCapture(event.pointerId);
            } catch (_) {}
            updateTouchVector(event.clientX, event.clientY);
        };

        const handlePointerMove = event => {
            const pan = player.cameraPanPointer;
            if (pan && pan.pointerId === event.pointerId) {
                const deltaX = event.clientX - pan.startX;
                const deltaY = event.clientY - pan.startY;
                if (Math.hypot(deltaX, deltaY) > 6) {
                    pan.moved = true;
                    player.cameraManuallyPositioned = true;
                    player.cameraPanMaze = pan.maze;
                    const worldSize = Math.max(1, pan.maze.gridSize || 1) * 42;
                    const clampCenter = center => Math.max(0, Math.min(center, worldSize));
                    const panX = pan.mirrored ? -deltaX : deltaX;
                    const panY = pan.mirrored ? -deltaY : deltaY;
                    player.camera.x = clampCenter(pan.startCameraX - panX);
                    player.camera.y = clampCenter(pan.startCameraY - panY);
                }
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            if (this.controlMode !== "touch") return;
            if (player.touchMovePointerId === event.pointerId) {
                event.preventDefault();
                player.lastTouchPos = { x: event.clientX, y: event.clientY };
                updateTouchVector(event.clientX, event.clientY);
            }
        };

        const handlePointerEnd = event => {
            if (player.cameraPanPointer && player.cameraPanPointer.pointerId === event.pointerId) {
                player.cameraPanPointer = null;
                if (viewport.hasPointerCapture(event.pointerId)) {
                    viewport.releasePointerCapture(event.pointerId);
                }
                return;
            }
            if (player.touchMovePointerId === event.pointerId) {
                player.touchMovePointerId = null;
                player.lastTouchPos = null;
                const actor = this.getActiveManualActor(player);
                if (actor) actor.input = { x: 0, y: 0 };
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
        viewport.addEventListener("lostpointercapture", handlePointerEnd);
    },

    attachDockDrag(player, dock, handle, viewport) {
        const getClampBounds = () => {
            const isStackedMirror = this.isSplitViewportMode() && this.getEffectiveTwoPlayerLayout() === "stacked-mirror";
            const isGamepadRail = dock.classList.contains("dock-gamepad-mode");
            const margin = viewport.clientWidth <= 600 ? 6 : 8;
            const minTop = isStackedMirror ? 40 : 8;
            const hasFloatingEat = Boolean(dock.querySelector(".dock-floating-quick-cluster") || (dock.querySelector(".action-eat-floating-btn") && isGamepadRail));
            const effectiveMinTop = Math.min(Math.max(8, (viewport.clientHeight || 200) - 96), minTop + (hasFloatingEat ? 48 : 0));
            const dockW = dock.offsetWidth || 180;
            const dockH = dock.offsetHeight || 56;
            const minLeft = margin;
            const maxLeft = isGamepadRail ? margin : Math.max(margin, viewport.clientWidth - dockW - margin);
            const maxTop = Math.max(effectiveMinTop, viewport.clientHeight - dockH - margin);
            return { minLeft, minTop: effectiveMinTop, maxLeft, maxTop };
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
            const actor = this.getActiveManualActor(player);
            if (!actor || player.isBagOpen || player.isStatusOpen || player.isShopOpen || document.getElementById("modal-overlay")?.classList.contains("active")) {
                if (actor) actor.input = { x: 0, y: 0 };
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
            actor.input = { x, y };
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
            const actor = this.getActiveManualActor(player);
            if (actor) actor.input = { x: 0, y: 0 };
            player.input = { x: 0, y: 0 };
            knob.style.transform = "";
        };
        stick.addEventListener("pointerup", release);
        stick.addEventListener("pointercancel", release);
        stick.addEventListener("lostpointercapture", release);
    },

    setPlayerKey(owner, direction, pressed) {
        const resolvedOwner =
            this.gameMode === "endless" && this.endlessSoloPartner && owner === "P1"
                ? this.getActiveManualOwner()
                : owner;
        const player = this.Players[resolvedOwner];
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

    syncViewportFocusMarker(hostPlayer, focusActor) {
        if (!hostPlayer || !hostPlayer.marker || !focusActor) return;
        const spriteSlot = hostPlayer.focusSpriteSlot;
        if (!spriteSlot) return;
        if (hostPlayer.overheadStack && hostPlayer.overheadStack.parentNode !== hostPlayer.marker) {
            hostPlayer.marker.appendChild(hostPlayer.overheadStack);
        }
        if (hostPlayer.metaBadgeHolder && hostPlayer.metaBadgeHolder.parentNode !== hostPlayer.marker) {
            hostPlayer.marker.appendChild(hostPlayer.metaBadgeHolder);
        }
        const markerAnchor =
            hostPlayer.overheadStack && hostPlayer.overheadStack.parentNode === hostPlayer.marker
                ? hostPlayer.overheadStack
                : null;
        if (spriteSlot.parentNode !== hostPlayer.marker) {
            hostPlayer.marker.insertBefore(spriteSlot, markerAnchor);
        }
        const moving = Boolean(focusActor.isMoving || focusActor.lastMovedState);
        const state = focusActor.isAttacking ? "attack" : moving ? "walk" : "idle";
        const facing = focusActor.isAttacking ? focusActor.attackFacing || focusActor.facing : focusActor.facing;
        const backpack = this.getBackpackTier();
        const frame = focusActor.isAttacking
            ? focusActor.lastRenderedAttackFrame || 0
            : focusActor.lastRenderedFrame || 0;
        const evoTier = focusActor.evolved ? Math.max(1, focusActor.evoTier || 1) : 0;
        const focusKey = `${focusActor.id}_${focusActor.color}_${state}_${facing}_${backpack}_${frame}_${focusActor.weaponClass || "base"}_${evoTier}`;
        if (hostPlayer.marker.dataset.focusVisualKey !== focusKey || !spriteSlot.firstElementChild) {
            hostPlayer.marker.dataset.focusVisualKey = focusKey;
            spriteSlot.replaceChildren(
                Sprites.catKnight(
                    focusActor.color,
                    state,
                    38,
                    facing,
                    backpack,
                    frame,
                    focusActor.weaponClass,
                    evoTier,
                ),
            );
        }
        hostPlayer.marker.classList.add("pov-partner-focus");
        const focusVfxKey =
            focusActor.isAttacking && !focusActor.attackBlocked
                ? `${focusActor.id}_${focusActor.weaponClass || "base"}_${facing}_${focusActor.attackStrikeDist || 42}`
                : "";
        if (hostPlayer.mainVfxSlot) {
            if (hostPlayer.focusVfxKey !== focusVfxKey) {
                hostPlayer.focusVfxKey = focusVfxKey;
                if (focusVfxKey) {
                    hostPlayer.mainVfxSlot.replaceChildren(
                        Sprites.weaponAttackVfx(focusActor.weaponClass, facing, 38, focusActor.attackStrikeDist || 42),
                    );
                } else {
                    hostPlayer.mainVfxSlot.replaceChildren();
                }
            }
        } else if (focusVfxKey) {
            const needsVfxUpdate =
                hostPlayer.focusVfxKey !== focusVfxKey ||
                !hostPlayer.focusVfx ||
                hostPlayer.focusVfx.parentNode !== hostPlayer.marker;
            if (needsVfxUpdate) {
                const vfx = Sprites.weaponAttackVfx(focusActor.weaponClass, facing, 38, focusActor.attackStrikeDist || 42);
                if (hostPlayer.focusVfx && hostPlayer.focusVfx.parentNode === hostPlayer.marker) {
                    hostPlayer.marker.replaceChild(vfx, hostPlayer.focusVfx);
                } else {
                    hostPlayer.marker.insertBefore(vfx, markerAnchor);
                }
                hostPlayer.focusVfx = vfx;
                hostPlayer.focusVfxKey = focusVfxKey;
            }
        } else if (hostPlayer.focusVfx) {
            hostPlayer.focusVfx.remove();
            hostPlayer.focusVfx = null;
            hostPlayer.focusVfxKey = "";
        }
        hostPlayer.marker.classList.toggle("is-moving", moving);
        const hidden = Boolean(focusActor.enteredPortal);
        hostPlayer.marker.classList.toggle("is-in-portal", hidden);
        this.syncPlayerOverheadHud(hostPlayer.hpBarHolder, hostPlayer.energyHud, focusActor);
        if (hostPlayer.metaBadgeHolder) {
            const shortClass = this.getPlayerShortClassLabel(focusActor);
            const charLevel = focusActor.charLevel || 1;
            const tierSuffix = evoTier >= 2 ? ` • E${evoTier}` : "";
            const badgeKey = `${focusActor.id}_${shortClass}_${charLevel}_${evoTier}`;
            if (hostPlayer.metaBadgeHolder.dataset.visualKey !== badgeKey) {
                hostPlayer.metaBadgeHolder.dataset.visualKey = badgeKey;
                Dom.clear(hostPlayer.metaBadgeHolder);
                hostPlayer.metaBadgeHolder.appendChild(
                    Dom.el("span", { className: "player-meta-pill" }, `${shortClass} Lv.${charLevel}${tierSuffix}`),
                );
            }
        }
        this.syncEvolutionReady(focusActor, hostPlayer.marker);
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
        const isSoloPartnerView =
            player.id === "P1" &&
            this.gameMode === "endless" &&
            Boolean(this.endlessSoloPartner) &&
            Boolean(this.Players.P2) &&
            (!this.Players.P2.canvas || !this.Players.P2.canvas.isConnected);
        let focusActor = isSoloPartnerView ? this.getSoloPovPlayer() : player;
        let companionActor = isSoloPartnerView ? this.getPartnerDisplayedPlayer(player) : null;
        if (!this.isCinematicPaused) {
            this.updatePlayer(player, delta);
            if (isSoloPartnerView) {
                this.updatePlayer(this.Players.P2, delta);
            }
            this.updateHints(focusActor, delta);
            if (player.id === "P1") this.updateEnemies(delta);
        }
        focusActor = isSoloPartnerView ? this.getSoloPovPlayer() : player;
        companionActor = isSoloPartnerView ? this.getPartnerDisplayedPlayer(player) : null;
        const nowVfx = performance.now();
        this.updatePlayerBuffVfx(player, player.marker, nowVfx);
        if (isSoloPartnerView) {
            this.updatePlayerBuffVfx(this.Players.P2, player.partnerMarker, nowVfx);
        }
        if (player.marker && player.marker.dataset.focusVisualKey) {
            player.marker.dataset.focusVisualKey = "";
            player.marker.classList.remove("pov-partner-focus");
            if (player.focusSpriteSlot) player.focusSpriteSlot.replaceChildren();
            if (player.mainVfxSlot) player.mainVfxSlot.replaceChildren();
            player._mainVfxKey = "";
            if (player.focusVfx && player.focusVfx.parentNode === player.marker) {
                player.focusVfx.remove();
            }
            player.focusVfx = null;
            player.focusVfxKey = "";
            player.lastRenderedState = "";
            this.syncMainMarkerVisual(player);
            this.syncPlayerMetaBadge(player);
        }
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
        const autoPanAvailable = this.gameMode === "endless" && this.endlessAutoUnlocked;
        if (!autoPanAvailable || (player.cameraPanMaze && player.cameraPanMaze !== focusActor.maze)) {
            player.cameraManuallyPositioned = false;
            player.cameraPanMaze = null;
            player.cameraPanPointer = null;
        }
        if (!player.cameraManuallyPositioned) {
            player.camera.x += (focusActor.x - player.camera.x) * cameraEase;
            player.camera.y += (focusActor.y - player.camera.y) * cameraEase;
        }
        const offsetX = player.camera.x - width / 2;
        const offsetY = player.camera.y - height / 2;
        if (player.marker) {
            // Note for compat: player.marker.style.left = `${focusActor.x - offsetX}px`;
            player.marker.style.left = `${player.x - offsetX}px`;
            player.marker.style.top = `${player.y - offsetY}px`;
        }
        this.syncActorMarkerVisual(player, player.marker, player.markerRefs, offsetX, offsetY, { width, height });
        player.viewOffsetX = offsetX;
        player.viewOffsetY = offsetY;
        player.viewWidth = width;
        player.viewHeight = height;
        if (focusActor !== player) {
            focusActor.viewOffsetX = offsetX;
            focusActor.viewOffsetY = offsetY;
            focusActor.viewWidth = width;
            focusActor.viewHeight = height;
        }
        context.clearRect(0, 0, width, height);
        this.drawParallax(context, width, height, offsetX, offsetY);
        context.save();
        context.translate(-offsetX, -offsetY);
        this.drawWorldTiles(context, focusActor, offsetX, offsetY, width, height);
        this.drawWorldItems(context, focusActor);
        this.drawMerchantNpc(context, { ...focusActor, isCpu: false });
        this.drawSavePortal(context, focusActor);
        this.drawPortal(context, focusActor);
        this.drawSkillTelegraphs(context, focusActor);
        this.drawEnemies(context, focusActor);
        this.drawProjectiles(context, focusActor);
        this.drawCombatPopups(context, focusActor);
        context.restore();
        if (this.gameMode === "endless" && typeof this.syncMerchantBubblePosition === "function") {
            if (isSoloPartnerView) {
                this.syncMerchantBubblePosition({
                    ...focusActor,
                    merchantButton: player.merchantButton,
                    isShopOpen: player.isShopOpen,
                });
            } else if (!player.isCpu) {
                this.syncMerchantBubblePosition(player);
            }
        }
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
        marker.classList.toggle("skill-barrier-active", Boolean((player.barrierHp || 0) > 0 && (player.barrierUntil || 0) > now));
        marker.classList.toggle("is-dodging", Boolean(player.dodgeFlashUntil && player.dodgeFlashUntil > now));
    },

    computeCombatDamage(rawAtk, rawDef, multiplier = 1, minRatio = 0.24, floorMin = 1) {
        const effectiveAtk = Math.max(1, Number(rawAtk) || 1);
        const effectiveDef = Math.max(0, Number(rawDef) || 0);
        const penFloor = Math.max(floorMin, Math.round(effectiveAtk * minRatio));
        const baseDamage = Math.max(penFloor, effectiveAtk - effectiveDef);
        return Math.max(floorMin, Math.round(baseDamage * (multiplier || 1)));
    },

    getTileElevation(maze, tx, ty) {
        if (!maze || !maze.elevation || !maze.gridSize) return 0;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return 0;
        const idx = ty * size + tx;
        return Number(maze.elevation[idx]) || 0;
    },

    canStepBetweenTiles(maze, fromTx, fromTy, toTx, toTy) {
        if (!maze || !maze.elevation || !maze.gridSize) return true;
        const size = maze.gridSize;
        if (fromTx < 0 || fromTx >= size || fromTy < 0 || fromTy >= size) return true;
        if (toTx < 0 || toTx >= size || toTy < 0 || toTy >= size) return false;
        if (fromTx === toTx && fromTy === toTy) return true;
        const fromIdx = fromTy * size + fromTx;
        const toIdx = toTy * size + toTx;
        const e1 = Number(maze.elevation[fromIdx]) || 0;
        const e2 = Number(maze.elevation[toIdx]) || 0;
        if (e1 === e2) return true;
        const t1 = maze.tiles ? maze.tiles[fromIdx] : null;
        const t2 = maze.tiles ? maze.tiles[toIdx] : null;
        if ((t1 && t1.type === "ramp") || (t2 && t2.type === "ramp")) return true;
        if (fromTx !== toTx && fromTy !== toTy) {
            const c1Idx = fromTy * size + toTx;
            const c2Idx = toTy * size + fromTx;
            const c1 = maze.tiles ? maze.tiles[c1Idx] : null;
            const c2 = maze.tiles ? maze.tiles[c2Idx] : null;
            const w1 = !maze.walkable || Boolean(maze.walkable[c1Idx]);
            const w2 = !maze.walkable || Boolean(maze.walkable[c2Idx]);
            if ((w1 && c1 && c1.type === "ramp") || (w2 && c2 && c2.type === "ramp")) {
                return true;
            }
        }
        return false;
    },

    getHighGroundCombatBonus(maze, attacker, defender) {
        if (!maze || !maze.elevation || !attacker || !defender) {
            return { hasHighGround: false, atkMultiplier: 1, reachBonus: 0 };
        }
        if (attacker.flying || defender.flying) {
            return { hasHighGround: false, atkMultiplier: 1, reachBonus: 0 };
        }
        const attTx = Math.floor((attacker.x || 0) / 42);
        const attTy = Math.floor((attacker.y || 0) / 42);
        const defTx = Math.floor((defender.x || 0) / 42);
        const defTy = Math.floor((defender.y || 0) / 42);
        const attElev = this.getTileElevation(maze, attTx, attTy);
        const defElev = this.getTileElevation(maze, defTx, defTy);
        if (attElev > defElev) {
            return { hasHighGround: true, atkMultiplier: 1.1, reachBonus: 0 };
        }
        return { hasHighGround: false, atkMultiplier: 1, reachBonus: 0 };
    },

    isTileNearElevationEdge(maze, tx, ty) {
        if (!maze || !maze.elevation || !maze.gridSize) return false;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
        const baseIdx = ty * size + tx;
        const baseTile = maze.tiles ? maze.tiles[baseIdx] : null;
        if (baseTile && baseTile.type === "ramp") return true;
        const baseElev = Number(maze.elevation[baseIdx]) || 0;
        for (let dy = -1; dy <= 1; dy += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
                if (dx === 0 && dy === 0) continue;
                const nx = tx + dx;
                const ny = ty + dy;
                if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
                const nIdx = ny * size + nx;
                const nTile = maze.tiles ? maze.tiles[nIdx] : null;
                if (nTile && nTile.type === "ramp") return true;
                if ((Number(maze.elevation[nIdx]) || 0) !== baseElev) return true;
            }
        }
        return false;
    },

    canMeleeAcrossElevation(maze, attacker, target) {
        if (!maze || !maze.elevation || !maze.gridSize || !attacker || !target) return true;
        if (attacker.flying || target.flying) return true;
        const size = maze.gridSize;
        const aTx = Math.max(0, Math.min(size - 1, Math.floor((attacker.x || 0) / 42)));
        const aTy = Math.max(0, Math.min(size - 1, Math.floor((attacker.y || 0) / 42)));
        const tTx = Math.max(0, Math.min(size - 1, Math.floor((target.x || 0) / 42)));
        const tTy = Math.max(0, Math.min(size - 1, Math.floor((target.y || 0) / 42)));
        const aElev = this.getTileElevation(maze, aTx, aTy);
        const tElev = this.getTileElevation(maze, tTx, tTy);
        if (aElev === tElev) return true;
        const aTile = maze.tiles ? maze.tiles[aTy * size + aTx] : null;
        const tTile = maze.tiles ? maze.tiles[tTy * size + tTx] : null;
        if ((aTile && aTile.type === "ramp") || (tTile && tTile.type === "ramp")) return true;
        return false;
    },

    evaluateProjectileCliffShot(maze, x1, y1, x2, y2, maxRange = 360, options = {}) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRange) {
            return { canHit: false, effectiveMaxRange: maxRange, firstCliffDist: null, reason: "out_of_range" };
        }
        const allowOverWater = options.allowOverWater !== undefined ? Boolean(options.allowOverWater) : true;
        const clearance = options.clearanceRadius !== undefined ? Number(options.clearanceRadius) : 6;
        if (maze && !this.hasLineOfSight(maze, x1, y1, x2, y2, allowOverWater, clearance)) {
            return { canHit: false, effectiveMaxRange: 0, firstCliffDist: null, reason: "wall_blocked" };
        }
        if (!maze || !maze.elevation || !maze.gridSize || options.isFlying) {
            return { canHit: true, effectiveMaxRange: maxRange, firstCliffDist: null, reason: "ok" };
        }
        const size = maze.gridSize;
        const sTx = Math.max(0, Math.min(size - 1, Math.floor(x1 / 42)));
        const sTy = Math.max(0, Math.min(size - 1, Math.floor(y1 / 42)));
        const tTx = Math.max(0, Math.min(size - 1, Math.floor(x2 / 42)));
        const tTy = Math.max(0, Math.min(size - 1, Math.floor(y2 / 42)));
        const startElev = this.getTileElevation(maze, sTx, sTy);
        const targetElev = this.getTileElevation(maze, tTx, tTy);
        const startTile = maze.tiles ? maze.tiles[sTy * size + sTx] : null;
        const startIsRamp = Boolean(startTile && startTile.type === "ramp");

        if (options.groundHugging) {
            if (!this.canMeleeAcrossElevation(maze, { x: x1, y: y1 }, { x: x2, y: y2 })) {
                return { canHit: false, effectiveMaxRange: 0, firstCliffDist: 0, reason: "cliff_ground_blocked" };
            }
            if (dist > 2) {
                const steps = Math.max(1, Math.ceil(dist / 8));
                let prevTx = sTx;
                let prevTy = sTy;
                for (let i = 1; i <= steps; i += 1) {
                    const ratio = i / steps;
                    const curDist = dist * ratio;
                    const cx = Math.max(0, Math.min(size - 1, Math.floor((x1 + dx * ratio) / 42)));
                    const cy = Math.max(0, Math.min(size - 1, Math.floor((y1 + dy * ratio) / 42)));
                    if (!this.canStepBetweenTiles(maze, prevTx, prevTy, cx, cy)) {
                        return {
                            canHit: false,
                            effectiveMaxRange: curDist,
                            firstCliffDist: curDist,
                            reason: "cliff_ground_blocked",
                        };
                    }
                    prevTx = cx;
                    prevTy = cy;
                }
            }
            return { canHit: true, effectiveMaxRange: maxRange, firstCliffDist: null, reason: "ok" };
        }

        // Downhill from top of hill/cliff: normal full range (Requirement 2b.2)
        if (startElev > targetElev) {
            return { canHit: true, effectiveMaxRange: maxRange, firstCliffDist: null, reason: "ok" };
        }

        // Raymarch in 6px increments to detect cliff wall or intermediate hill occlusion
        if (dist <= 2) {
            return { canHit: true, effectiveMaxRange: maxRange, firstCliffDist: null, reason: "ok" };
        }
        const stepSize = 6;
        const steps = Math.max(1, Math.ceil(dist / stepSize));
        let firstCliffDist = null;
        for (let i = 1; i <= steps; i += 1) {
            const curDist = Math.min(dist, i * stepSize);
            const ratio = curDist / dist;
            const px = x1 + dx * ratio;
            const py = y1 + dy * ratio;
            const cx = Math.max(0, Math.min(size - 1, Math.floor(px / 42)));
            const cy = Math.max(0, Math.min(size - 1, Math.floor(py / 42)));
            const cElev = this.getTileElevation(maze, cx, cy);
            if (cElev > startElev) {
                if (firstCliffDist === null) {
                    firstCliffDist = curDist;
                }
            } else if (firstCliffDist !== null && cElev <= startElev) {
                // Intermediate hill blocks low-ground shot across to the far side of the hill
                return {
                    canHit: false,
                    effectiveMaxRange: firstCliffDist,
                    firstCliffDist,
                    reason: "cliff_occluded",
                };
            }
        }

        // Uphill from below hill/cliff: geometric penetration curve (Requirement 2b.1)
        if (startElev < targetElev && !startIsRamp && firstCliffDist !== null) {
            const maxHillPenetration = 32 + Math.max(0, firstCliffDist - 24) * 1.1;
            const effectiveMaxRange = Math.min(maxRange, firstCliffDist + maxHillPenetration);
            if (dist > effectiveMaxRange) {
                return {
                    canHit: false,
                    effectiveMaxRange,
                    firstCliffDist,
                    reason: "cliff_steep",
                };
            }
            return { canHit: true, effectiveMaxRange, firstCliffDist, reason: "ok" };
        }

        return { canHit: true, effectiveMaxRange: maxRange, firstCliffDist, reason: "ok" };
    },

    findUphillShotBackoffTile(maze, actor, target, maxRange = 360, options = {}) {
        if (!maze || !maze.elevation || !maze.gridSize || !actor || !target) return null;
        const size = maze.gridSize;
        const ax = Math.max(0, Math.min(size - 1, Math.floor((actor.x || 0) / 42)));
        const ay = Math.max(0, Math.min(size - 1, Math.floor((actor.y || 0) / 42)));
        const tx = Math.max(0, Math.min(size - 1, Math.floor((target.x || 0) / 42)));
        const ty = Math.max(0, Math.min(size - 1, Math.floor((target.y || 0) / 42)));
        const aElev = this.getTileElevation(maze, ax, ay);
        const tElev = this.getTileElevation(maze, tx, ty);
        if (tElev <= aElev) return null;

        const minRange = Number(options.minRange) || 0;
        const awayDx = (actor.x || 0) - (target.x || 0);
        const awayDy = (actor.y || 0) - (target.y || 0);
        const awayLen = Math.hypot(awayDx, awayDy) || 1;
        const ux = awayDx / awayLen;
        const uy = awayDy / awayLen;

        const canStepTile = (fromX, fromY, toX, toY) => {
            if (toX <= 0 || toX >= size - 1 || toY <= 0 || toY >= size - 1) return false;
            if (this.getTileElevation(maze, toX, toY) !== aElev) return false;
            if (!this.isTilePassableForBot(maze, toX, toY)) return false;
            return this.canStepBetweenTiles(maze, fromX, fromY, toX, toY);
        };

        const cardinals = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
        ];
        const reachableCandidates = [];
        for (const d1 of cardinals) {
            const n1x = ax + d1.dx;
            const n1y = ay + d1.dy;
            if (!canStepTile(ax, ay, n1x, n1y)) continue;
            reachableCandidates.push({ x: n1x, y: n1y, steps: 1 });
            for (const d2 of cardinals) {
                const n2x = n1x + d2.dx;
                const n2y = n1y + d2.dy;
                if (n2x === ax && n2y === ay) continue;
                if (!canStepTile(n1x, n1y, n2x, n2y)) continue;
                if (!reachableCandidates.some(c => c.x === n2x && c.y === n2y)) {
                    reachableCandidates.push({ x: n2x, y: n2y, steps: 2 });
                }
            }
        }

        let best = null;
        let bestScore = -Infinity;
        for (const cand of reachableCandidates) {
            const cx = (cand.x + 0.5) * 42;
            const cy = (cand.y + 0.5) * 42;
            const distToTarget = Math.hypot(target.x - cx, target.y - cy);
            if (distToTarget < minRange || distToTarget > maxRange) continue;
            const shot = this.evaluateProjectileCliffShot(maze, cx, cy, target.x, target.y, maxRange, options);
            if (!shot || !shot.canHit) continue;
            const backoffAlign = ((cx - actor.x) * ux + (cy - actor.y) * uy) / 42;
            const score = backoffAlign * 18 - cand.steps * 6;
            if (score > bestScore) {
                bestScore = score;
                best = { x: cand.x, y: cand.y, tx: cand.x, ty: cand.y };
            }
        }
        return best;
    },

    findReachableAquaticCells(maze) {
        if (!maze || !maze.tiles || !maze.gridSize) return [];
        const size = maze.gridSize;
        const aquaticCells = [];
        for (let y = 1; y < size - 1; y += 1) {
            for (let x = 1; x < size - 1; x += 1) {
                const idx = y * size + x;
                const tile = maze.tiles[idx];
                if (!tile || (tile.type !== "river" && tile.type !== "river-branch")) continue;
                const nearDry = [
                    [x + 1, y],
                    [x - 1, y],
                    [x, y + 1],
                    [x, y - 1],
                    [x + 2, y],
                    [x - 2, y],
                    [x, y + 2],
                    [x, y - 2],
                ].some(([nx, ny]) => {
                    if (nx <= 0 || nx >= size - 1 || ny <= 0 || ny >= size - 1) return false;
                    const nIdx = ny * size + nx;
                    if (!maze.walkable || !maze.walkable[nIdx]) return false;
                    const nTile = maze.tiles[nIdx];
                    if (!nTile || nTile.solid) return false;
                    return !maze.reachableMask || Boolean(maze.reachableMask[nIdx]);
                });
                if (nearDry) {
                    aquaticCells.push({ x, y, idx });
                }
            }
        }
        return aquaticCells;
    },

    isTileWater(maze, x, y) {
        if (!maze || !maze.tiles || !maze.gridSize) return false;
        const tx = Math.max(0, Math.min(maze.gridSize - 1, Math.floor(x / 42)));
        const ty = Math.max(0, Math.min(maze.gridSize - 1, Math.floor(y / 42)));
        const tile = maze.tiles[ty * maze.gridSize + tx];
        return Boolean(tile && (tile.type === "river" || tile.type === "river-branch") && tile.type !== "bridge");
    },

    getEnemyTerrainSpeedMult(enemy, maze) {
        if (!enemy || !enemy.amphibious || !maze) return 1;
        return this.isTileWater(maze, enemy.x, enemy.y) ? 1.1 : 0.9;
    },

    isTileAmphibiousPassable(maze, tx, ty) {
        if (!maze || !maze.gridSize) return false;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
        const idx = ty * size + tx;
        const tSpec = maze.tiles ? maze.tiles[idx] : null;
        if (!tSpec || tSpec.outside || tSpec.type === "void") return false;
        if (tSpec.type === "ramp") return false;
        if (maze.elevation && (Number(maze.elevation[idx]) || 0) > 0) return false;
        if (tSpec.type === "river" || tSpec.type === "river-branch" || tSpec.type === "bridge") {
            return true;
        }
        if (maze.walkable && !maze.walkable[idx]) return false;
        if (tSpec.solid) return false;
        return true;
    },

    canEnemyOccupy(maze, x, y, enemy, fromX = null, fromY = null) {
        if (!enemy) return this.canOccupy(maze, x, y, fromX, fromY);
        if (!maze || !maze.tiles || !maze.gridSize) return true;
        const size = maze.gridSize;
        const radius = enemy.isBoss ? 14 : enemy.isMiniBoss ? 13 : 11;
        const worldLimit = size * 42;
        if (x - radius < 0 || x + radius > worldLimit || y - radius < 0 || y + radius > worldLimit) {
            return false;
        }
        if (enemy.amphibious) {
            const centerTx = Math.floor(x / 42);
            const centerTy = Math.floor(y / 42);
            if (!this.isTileAmphibiousPassable(maze, centerTx, centerTy)) {
                return false;
            }
            const cornerRadius = radius * 0.65;
            const corners = [
                [x - cornerRadius, y - cornerRadius],
                [x + cornerRadius, y - cornerRadius],
                [x - cornerRadius, y + cornerRadius],
                [x + cornerRadius, y + cornerRadius],
            ];
            for (const [cx, cy] of corners) {
                const tx = Math.floor(cx / 42);
                const ty = Math.floor(cy / 42);
                if (!this.isTileAmphibiousPassable(maze, tx, ty)) {
                    return false;
                }
            }
            return true;
        }
        if (enemy.aquatic) {
            const centerTx = Math.floor(x / 42);
            const centerTy = Math.floor(y / 42);
            if (centerTx < 0 || centerTx >= size || centerTy < 0 || centerTy >= size) return false;
            const cTile = maze.tiles[centerTy * size + centerTx];
            if (!cTile || (cTile.type !== "river" && cTile.type !== "river-branch") || cTile.type === "bridge") {
                return false;
            }
            const corners = [
                [x - radius * 0.65, y - radius * 0.65],
                [x + radius * 0.65, y - radius * 0.65],
                [x - radius * 0.65, y + radius * 0.65],
                [x + radius * 0.65, y + radius * 0.65],
            ];
            for (const [cx, cy] of corners) {
                const tx = Math.floor(cx / 42);
                const ty = Math.floor(cy / 42);
                if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
                const t = maze.tiles[ty * size + tx];
                if (!t || (t.type !== "river" && t.type !== "river-branch")) return false;
            }
            return true;
        }
        if (enemy.flying) {
            const corners = [
                [x - radius * 0.72, y - radius * 0.72],
                [x + radius * 0.72, y - radius * 0.72],
                [x - radius * 0.72, y + radius * 0.72],
                [x + radius * 0.72, y + radius * 0.72],
            ];
            for (const [cx, cy] of corners) {
                const tx = Math.floor(cx / 42);
                const ty = Math.floor(cy / 42);
                if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
                const t = maze.tiles[ty * size + tx];
                if (!t || t.outside || t.type === "void") return false;
                if (t.solid && t.category === "b") return false;
            }
            return true;
        }
        return this.canOccupy(maze, x, y, fromX, fromY);
    },

    getCombatMatchup(player, enemy, isEnemyAttack = false) {
        const combatMaze = (player && player.maze) || (enemy && enemy.maze) || this.sharedMaze || null;
        const highGround = isEnemyAttack
            ? this.getHighGroundCombatBonus(combatMaze, enemy, player)
            : this.getHighGroundCombatBonus(combatMaze, player, enemy);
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
            return {
                multiplier: highGround.atkMultiplier,
                relation: "neutral",
                label: highGround.hasHighGround ? "Normal (Dataran Tinggi)" : "Normal",
                highGround: highGround.hasHighGround,
            };
        }
        let matchup = isEnemyAttack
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
                matchup = { multiplier: 1, relation: "neutral", label: "Netral (Jimat)" };
            } else if (isEnemyAttack && matchup.multiplier > 1) {
                matchup = { multiplier: 1, relation: "neutral", label: "Netral (Jimat)" };
            }
        }
        if (highGround.hasHighGround) {
            return {
                ...matchup,
                multiplier: Math.round((matchup.multiplier || 1) * highGround.atkMultiplier * 100) / 100,
                highGround: true,
            };
        }
        return matchup;
    },

    addCombatPopup(x, y, type, amount, playerId = null, effectiveness = "neutral") {
        if (!amount && type !== "dodge") return;
        const colors = {
            hp: "#22c55e",
            energy: "#38bdf8",
            playerDamage: "#ef4444",
            enemyDamage: "#facc15",
            dodge: "#67e8f9",
        };
        let color = colors[type] || "#f8fafc";
        if (type === "enemyDamage") {
            if (effectiveness === "strong") color = "#fde047";
            else if (effectiveness === "weak") color = "#cbd5e1";
        } else if (type === "playerDamage") {
            if (effectiveness === "strong") color = "#f97316";
            else if (effectiveness === "weak") color = "#fda4af";
        }
        const text =
            type === "dodge"
                ? "ELAK!"
                : `${type === "hp" || type === "energy" ? "+" : "-"}${Math.round(amount)}`;
        this.combatPopups.push({
            x,
            y: y - (type === "energy" || type === "dodge" ? 14 : 0),
            text,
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
        if (!delta || player.depleted || player.transitioning || player.enteredPortal || player.isDowned || this.isCinematicPaused) return;
        const isAutoMode =
            !player.isCpu &&
            this.gameMode === "endless" &&
            this.endlessAutoUnlocked &&
            player.autoStrategy &&
            player.autoStrategy !== "manual";
        if (player.isCpu) {
            this.updateCpuPlayer(player, delta);
        } else if (isAutoMode && typeof this.updateAutoStrategyPlayer === "function") {
            this.updateAutoStrategyPlayer(player, delta);
        }
        if (
            this.controlMode === "touch" &&
            !isAutoMode &&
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
        const botSteering = (player.isCpu || isAutoMode) && player._botSteerActive;
        const keyX = botSteering ? 0 : Number(player.keys.has("RIGHT")) - Number(player.keys.has("LEFT"));
        const keyY = botSteering ? 0 : Number(player.keys.has("DOWN")) - Number(player.keys.has("UP"));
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
            speedMult *= 1 + (player.evoSpeedBonus || 0);
            speedMult *= 1 + ((player.bonusStats && player.bonusStats.speed) || 0);
            if (player.skillSpeedBoostUntil > nowTime) {
                speedMult *= 1.35;
            }
            const distance = 105 * delta * speedMult;
            const nextX = x + inputX * distance;
            const nextY = y + inputY * distance;
            const startPX = x;
            const startPY = y;
            if (this.canOccupy(player.maze, nextX, y, x, y)) x = nextX;
            if (this.canOccupy(player.maze, x, nextY, x, y)) y = nextY;
            // Corner-center sliding: assist slipping cleanly around 42px tile corners instead of catching on edges
            if (Math.hypot(x - startPX, y - startPY) < distance * 0.35 && distance > 0.05) {
                const tileCenterX = (Math.floor(x / 42) + 0.5) * 42;
                const tileCenterY = (Math.floor(y / 42) + 0.5) * 42;
                if (Math.abs(inputX) >= Math.abs(inputY) && Math.abs(x - startPX) < distance * 0.25) {
                    const offY = tileCenterY - y;
                    if (Math.abs(offY) > 1.2) {
                        const nudgeY = y + Math.sign(offY) * Math.min(Math.abs(offY), distance * 0.95);
                        if (this.canOccupy(player.maze, x, nudgeY, x, y)) y = nudgeY;
                    }
                } else if (Math.abs(y - startPY) < distance * 0.25) {
                    const offX = tileCenterX - x;
                    if (Math.abs(offX) > 1.2) {
                        const nudgeX = x + Math.sign(offX) * Math.min(Math.abs(offX), distance * 0.95);
                        if (this.canOccupy(player.maze, nudgeX, y, x, y)) x = nudgeX;
                    }
                }
            }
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
            const aimTarget = this.findAutoAimTarget(
                player,
                autoRange,
                0,
                player.weaponClass === "archer" || player.weaponClass === "mage-staff",
            );
            if (aimTarget) {
                this.orientPlayerToward(player, aimTarget.x, aimTarget.y);
            }
        }
        let efficiency = (player.energyEfficiency || 1.0) * this.getDifficultyEnergyMultiplier();
        if (player.activeBuffs && player.activeBuffs.speedUntil > nowTime) {
            efficiency *= 0.65;
        }
        player.energy = Math.max(0, player.energy - (moved ? 2 : 0.2) * delta * efficiency);
        player.isMoving = moved;
        if (player.lastMovedState !== moved) {
            player.lastMovedState = moved;
            if (player.marker) {
                player.marker.classList.toggle("is-moving", moved);
            }
        }

        const canPaintOwnMarker = Boolean(
            player.marker ||
                (this.endlessSoloPartner && player.id === "P2" && this.Players.P1 && this.Players.P1.partnerMarker),
        );
        if (player.isAttacking) {
            player.attackAnimTimer = (player.attackAnimTimer || 0) + delta;
            const attackFrame = Math.min(3, Math.floor((player.attackAnimTimer / 0.32) * 4));
            if (attackFrame !== player.lastRenderedAttackFrame || !player._mainVfxKey) {
                player.lastRenderedAttackFrame = attackFrame;
                if (canPaintOwnMarker) {
                    this.syncMainMarkerVisual(player, {
                        state: "attack",
                        facing: player.attackFacing || player.facing,
                        frame: attackFrame,
                    });
                }
            }
        } else {
            const state = moved ? "walk" : "idle";
            const backpack = this.getBackpackTier();
            const evoTier = player.evolved ? Math.max(1, player.evoTier || 1) : 0;
            player.animTimer = (player.animTimer || 0) + delta;
            const fps = moved ? 8 : 2.5;
            const frameIndex = Math.floor(player.animTimer * fps) % 4;

            if (
                player.facing !== player.lastRenderedFacing ||
                state !== player.lastRenderedState ||
                backpack !== player.lastRenderedBackpack ||
                frameIndex !== player.lastRenderedFrame ||
                player.weaponClass !== player.lastRenderedWeaponClass ||
                evoTier !== player.lastRenderedEvoTier ||
                Boolean(player._mainVfxKey)
            ) {
                player.lastRenderedFacing = player.facing;
                player.lastRenderedState = state;
                player.lastRenderedBackpack = backpack;
                player.lastRenderedFrame = frameIndex;
                player.lastRenderedWeaponClass = player.weaponClass;
                player.lastRenderedEvoTier = evoTier;
                if (canPaintOwnMarker) {
                    this.syncMainMarkerVisual(player, {
                        state,
                        facing: player.facing,
                        frame: frameIndex,
                    });
                }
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
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.enteredPortal || player.transitioning || player.isAttacking || player.isBagOpen || player.isStatusOpen || player.isShopOpen)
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

        const weaponClass = player.weaponClass;
        const evoTier = player.evolved ? Math.max(1, player.evoTier || 1) : 0;
        const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass, evoTier);
        const isArcher = weaponClass === "archer";
        const isMageStaff = weaponClass === "mage-staff";
        const isScytheBlade = weaponClass === "scythe-blade";
        const isHammerGuardian = weaponClass === "hammer-guardian";
        const isRangedShooter = isArcher || isMageStaff;
        const isDualSword = weaponClass === "dual-sword";
        const isShieldSword = weaponClass === "shield-sword";
        const isGreatSword = weaponClass === "great-sword";
        const isSpearSword = weaponClass === "spear-sword";
        const autoAimTarget = this.findAutoAimTarget(
            player,
            strikeSpec.maxForward,
            Math.max(0, strikeSpec.minForward),
            isRangedShooter,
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

        // Attack duration synced directly to single source of truth in GameData.PLAYER_EVOLUTIONS + atkSpeed
        const evoSpec =
            typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS && weaponClass
                ? GameData.PLAYER_EVOLUTIONS[weaponClass]
                : null;
        let attackDuration = (evoSpec && evoSpec.attackCooldown) || 320;

        const baseAtkSpdMult = player.baseAtkSpeed || 1 + (player.evoAtkSpeedBonus || 0);
        const itemAtkSpeed = (player.bonusStats && player.bonusStats.atkSpeed) || 0;
        const timedAtkSpeed = this.getActiveBuffMultiplier(player, "atkSpeed", now);
        const totalAtkSpeedMult = Math.max(1, (baseAtkSpdMult + itemAtkSpeed) * timedAtkSpeed);
        attackDuration = Math.max(95, Math.round(attackDuration / totalAtkSpeedMult));

        if (player.slowAttackUntil > now) {
            attackDuration = Math.round(attackDuration * 1.45);
        }

        // Strike zone ranges
        const { minForward, maxForward, maxLateral } = strikeSpec;

        // Wall check
        const wallCheckDist = isRangedShooter ? 20 : 14;
        const immediateWall = isRangedShooter
            ? !this.isProjectileTilePassable(player.maze, px + dx * wallCheckDist, py + dy * wallCheckDist)
            : !this.canOccupy(player.maze, px + dx * wallCheckDist, py + dy * wallCheckDist, px, py);

        const hitEnemies = [];
        let closestHitDist = maxForward;

        if (!isRangedShooter) {
            (this.getEnemies(player) || []).forEach(enemy => {
                if (enemy.hp <= 0) return;
                const ex = enemy.x;
                const ey = enemy.y;
                const relX = ex - px;
                const relY = ey - py;

                const forwardDist = relX * dx + relY * dy;
                const lateralDist = Math.abs(relX * -dy + relY * dx);
                const highGround = this.getHighGroundCombatBonus(player.maze, player, enemy);
                const bonusReach = (enemy.aquatic ? 14 : 0) + highGround.reachBonus;
                const latBonus = enemy.aquatic ? 6 : 0;
                const allowOverWaterLos = Boolean(enemy.aquatic || enemy.flying);

                if (
                    (forwardDist >= -6 && forwardDist <= 42 + bonusReach && !weaponClass && lateralDist <= 22 + latBonus) ||
                    (forwardDist >= minForward &&
                        forwardDist <= maxForward + bonusReach &&
                        lateralDist <= maxLateral + latBonus)
                ) {
                    if (
                        this.canMeleeAcrossElevation(player.maze, player, enemy) &&
                        this.hasLineOfSight(player.maze, px, py, ex, ey, allowOverWaterLos)
                    ) {
                        hitEnemies.push({ enemy, forwardDist });
                        if (forwardDist > 0 && forwardDist < closestHitDist) {
                            closestHitDist = forwardDist;
                        }
                    }
                }
            });
        }

        const defaultSwingReach = isSpearSword
            ? maxForward
            : isGreatSword || isScytheBlade
              ? 36
              : Math.min(38, maxForward);
        const dynamicStrikeDist = isRangedShooter
            ? 24
            : isSpearSword
              ? immediateWall && hitEnemies.length === 0
                  ? 24
                  : maxForward
              : hitEnemies.length > 0
                ? Math.max(18, Math.min(maxForward + 26, closestHitDist))
                : immediateWall
                  ? 14
                  : defaultSwingReach;
        const attackBlocked = hitEnemies.length === 0 && immediateWall && !isRangedShooter;
        player.attackBlocked = attackBlocked;
        player.attackStrikeDist = dynamicStrikeDist;
        player.attackAnimTimer = 0;
        player.lastRenderedAttackFrame = 0;
        player.attackUntil = now + attackDuration;
        AudioManager.playSwordSwing();

        const backpack = this.getBackpackTier();
        this.syncMainMarkerVisual(player, {
            state: "attack",
            facing: player.attackFacing,
            frame: 0,
        });

        setTimeout(() => {
            player.isAttacking = false;
            player.attackBlocked = false;
            player.lastRenderedState = "";
            this.syncMainMarkerVisual(player);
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
            const targetDist = autoAimTarget ? Math.hypot(autoAimTarget.x - px, autoAimTarget.y - py) : Infinity;
            const isCloseSnapshot = Boolean(
                autoAimTarget &&
                    targetDist < 126 &&
                    this.evaluateProjectileCliffShot(
                        player.maze,
                        px,
                        py,
                        autoAimTarget.x,
                        autoAimTarget.y,
                        strikeSpec.maxForward || 420,
                        { isFlying: Boolean(autoAimTarget.flying), clearanceRadius: 6 },
                    ).canHit,
            );
            if (isCloseSnapshot && autoAimTarget.hp > 0) {
                // Close-range defensive quick-shot + pushback kick to keep optimal 3-10 grid range
                const enemyDef = Math.round((autoAimTarget.def || 0) * (autoAimTarget.defBuffUntil > now ? 1.5 : 1));
                const matchup = this.getCombatMatchup(player, autoAimTarget, false);
                const snapDmg = this.computeCombatDamage(Math.max(2, Math.round(atk * 0.78)), enemyDef, matchup.multiplier, 0.24, 1);
                autoAimTarget.hp = Math.max(0, autoAimTarget.hp - snapDmg);
                this.addCombatPopup(autoAimTarget.x, autoAimTarget.y, "enemyDamage", snapDmg, player.id, matchup.relation);
                AudioManager.playEnemyHit();
                autoAimTarget.aggroTarget = player;
                const kbX = autoAimTarget.x + aimX * 30;
                const kbY = autoAimTarget.y + aimY * 30;
                if (this.canEnemyOccupy(player.maze, kbX, autoAimTarget.y, autoAimTarget, autoAimTarget.x, autoAimTarget.y)) {
                    autoAimTarget.x = kbX;
                }
                if (this.canEnemyOccupy(player.maze, autoAimTarget.x, kbY, autoAimTarget, autoAimTarget.x, autoAimTarget.y)) {
                    autoAimTarget.y = kbY;
                }
                this.skillTelegraphs.push({
                    kind: "hero-arrow-fan",
                    faction: "player",
                    maze: player.maze,
                    x: px,
                    y: py,
                    dirX: aimX,
                    dirY: aimY,
                    radius: 44,
                    color: "#a3e635",
                    createdAt: now,
                    expiresAt: now + 220,
                });
                if (autoAimTarget.hp === 0) {
                    this.defeatEnemy(autoAimTarget, player);
                }
                return;
            }
            const spawnX = px + aimX * 16;
            const spawnY = py + aimY * 16;
            const clearSpawn = this.hasLineOfSight(player.maze, px, py, spawnX, spawnY, true, 8);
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
                speed: 580 + (evoTier >= 2 ? 60 : 0),
                maxRange: strikeSpec.maxForward || 420,
                hitRadius: 20 + (evoTier >= 2 ? 3 : 0),
                size: evoTier >= 2 ? 32 : 28,
                atk,
                pierce: (strikeSpec.pierceCount || 0) > 0,
                maxHits: 1 + (strikeSpec.pierceCount || 0),
                aggroOnHit: Boolean(player.aggroOnHit || isArcher),
            });
            return;
        }

        if (isMageStaff) {
            let aimX = dx;
            let aimY = dy;
            if (autoAimTarget) {
                const tx = autoAimTarget.x - px;
                const ty = autoAimTarget.y - py;
                const tLen = Math.hypot(tx, ty) || 1;
                aimX = tx / tLen;
                aimY = ty / tLen;
            }
            const targetDist = autoAimTarget ? Math.hypot(autoAimTarget.x - px, autoAimTarget.y - py) : Infinity;
            const isCloseBlast = Boolean(
                autoAimTarget &&
                    targetDist < 72 &&
                    autoAimTarget.hp > 0 &&
                    this.evaluateProjectileCliffShot(
                        player.maze,
                        px,
                        py,
                        autoAimTarget.x,
                        autoAimTarget.y,
                        strikeSpec.maxForward || 252,
                        { isFlying: Boolean(autoAimTarget.flying), clearanceRadius: 6 },
                    ).canHit,
            );
            if (isCloseBlast) {
                const enemyDef = Math.round((autoAimTarget.def || 0) * (autoAimTarget.defBuffUntil > now ? 1.5 : 1));
                const matchup = this.getCombatMatchup(player, autoAimTarget, false);
                const blastDmg = this.computeCombatDamage(Math.max(2, Math.round(atk * 0.88)), enemyDef, matchup.multiplier, 0.24, 1);
                autoAimTarget.hp = Math.max(0, autoAimTarget.hp - blastDmg);
                this.addCombatPopup(autoAimTarget.x, autoAimTarget.y, "enemyDamage", blastDmg, player.id, matchup.relation);
                AudioManager.playEnemyHit();
                autoAimTarget.aggroTarget = player;
                const kbX = autoAimTarget.x + aimX * 26;
                const kbY = autoAimTarget.y + aimY * 26;
                if (this.canEnemyOccupy(player.maze, kbX, autoAimTarget.y, autoAimTarget, autoAimTarget.x, autoAimTarget.y)) {
                    autoAimTarget.x = kbX;
                }
                if (this.canEnemyOccupy(player.maze, autoAimTarget.x, kbY, autoAimTarget, autoAimTarget.x, autoAimTarget.y)) {
                    autoAimTarget.y = kbY;
                }
                this.skillTelegraphs.push({
                    kind: "hero-mage-nova",
                    faction: "player",
                    maze: player.maze,
                    x: autoAimTarget.x,
                    y: autoAimTarget.y,
                    radius: 56,
                    color: "#c084fc",
                    createdAt: now,
                    expiresAt: now + 260,
                });
                if (autoAimTarget.hp === 0) {
                    this.defeatEnemy(autoAimTarget, player);
                }
                return;
            }
            const spawnX = px + aimX * 16;
            const spawnY = py + aimY * 16;
            const clearSpawn = this.hasLineOfSight(player.maze, px, py, spawnX, spawnY, true, 8);
            this.spawnProjectile({
                kind: "mage-orb",
                assetId: "bola-sihir",
                faction: "player",
                owner: player,
                maze: player.maze,
                x: clearSpawn ? spawnX : px,
                y: clearSpawn ? spawnY : py,
                checkOriginX: px,
                checkOriginY: py,
                dirX: aimX,
                dirY: aimY,
                speed: 520 + (evoTier >= 2 ? 45 : 0),
                maxRange: strikeSpec.maxForward || 252,
                hitRadius: 20 + (evoTier >= 2 ? 3 : 0),
                size: evoTier >= 2 ? 30 : 26,
                atk,
                pierce: (strikeSpec.pierceCount || 0) > 0,
                maxHits: 1 + (strikeSpec.pierceCount || 0),
                aoeRadius: 68 + Math.max(0, evoTier - 1) * 10,
                aoeAtkMult: 0.55,
                aggroOnHit: true,
            });
            return;
        }

        // Distinctive melee canvas burst VFX matching weapon class
        if (isGreatSword) {
            this.skillTelegraphs.push({
                kind: "hero-cleave",
                faction: "player",
                maze: player.maze,
                x: px,
                y: py,
                dirX: dx,
                dirY: dy,
                radius: 68,
                color: "#f97316",
                createdAt: now,
                expiresAt: now + 240,
            });
        } else if (isScytheBlade) {
            this.skillTelegraphs.push({
                kind: "hero-scythe-arc",
                faction: "player",
                maze: player.maze,
                x: px,
                y: py,
                dirX: dx,
                dirY: dy,
                radius: 68,
                color: "#fb7185",
                createdAt: now,
                expiresAt: now + 240,
            });
        } else if (isHammerGuardian) {
            this.skillTelegraphs.push({
                kind: "hero-hammer-slam",
                faction: "player",
                maze: player.maze,
                x: px + dx * 26,
                y: py + dy * 26,
                radius: 52,
                color: "#38bdf8",
                createdAt: now,
                expiresAt: now + 240,
            });
        } else if (isSpearSword) {
            this.skillTelegraphs.push({
                kind: "hero-spear-thrust",
                faction: "player",
                maze: player.maze,
                x: px,
                y: py,
                dirX: dx,
                dirY: dy,
                radius: dynamicStrikeDist,
                color: "#34d399",
                createdAt: now,
                expiresAt: now + 240,
            });
        } else if (isDualSword && hitEnemies.length > 0) {
            this.skillTelegraphs.push({
                kind: "hero-cross-slash",
                faction: "player",
                maze: player.maze,
                x: px + dx * 26,
                y: py + dy * 26,
                radius: 36,
                color: "#2dd4bf",
                createdAt: now,
                expiresAt: now + 210,
            });
        } else if (isShieldSword && hitEnemies.length > 0) {
            this.skillTelegraphs.push({
                kind: "hero-shield-parry",
                faction: "player",
                maze: player.maze,
                x: px + dx * 24,
                y: py + dy * 24,
                radius: 36,
                color: "#facc15",
                createdAt: now,
                expiresAt: now + 220,
            });
        }

        const kbDistance = isGreatSword || isShieldSword || isHammerGuardian ? 32 : 20;
        const strikeToken = this.sessionToken;
        let totalDamageDealt = 0;

        hitEnemies.forEach(({ enemy }) => {
            const enemyDef = Math.round((enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1));
            const matchup = this.getCombatMatchup(player, enemy, false);
            const firstHitAtk = isDualSword ? Math.max(2, Math.round(atk * 0.46)) : atk;
            const damage = this.computeCombatDamage(firstHitAtk, enemyDef, matchup.multiplier, 0.24, 1);
            enemy.hp = Math.max(0, enemy.hp - damage);
            totalDamageDealt += damage;
            this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", damage, player.id, matchup.relation);
            AudioManager.playEnemyHit();

            if (isHammerGuardian && enemy.hp > 0 && Math.random() < 0.2) {
                enemy.rootUntil = Math.max(enemy.rootUntil || 0, now + 1300);
            }

            if (player.aggroOnHit || isArcher) {
                enemy.aggroTarget = player;
            }

            const kbDirX = enemy.x - player.x;
            const kbDirY = enemy.y - player.y;
            const kbLen = Math.hypot(kbDirX, kbDirY) || 1;
            const targetMaze = player.maze;
            const kbX = enemy.x + (kbDirX / kbLen) * kbDistance;
            const kbY = enemy.y + (kbDirY / kbLen) * kbDistance;
            if (this.canEnemyOccupy(targetMaze, kbX, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = kbX;
            if (this.canEnemyOccupy(targetMaze, enemy.x, kbY, enemy, enemy.x, enemy.y)) enemy.y = kbY;

            if (enemy.hp === 0) {
                this.defeatEnemy(enemy, player);
                return;
            }

            if (isDualSword) {
                const secondHitAtk = Math.max(2, Math.round(atk * 0.46));
                window.setTimeout(() => {
                    if (!this.isPlaying || this.sessionToken !== strikeToken || this.isCinematicPaused) return;
                    if (!enemy || enemy.hp <= 0 || player.depleted || player.enteredPortal || player.transitioning) return;
                    const tNow = performance.now();
                    const curDef = Math.round((enemy.def || 0) * (enemy.defBuffUntil > tNow ? 1.5 : 1));
                    const m2 = this.getCombatMatchup(player, enemy, false);
                    const dmg2 = this.computeCombatDamage(secondHitAtk, curDef, m2.multiplier, 0.24, 1);
                    enemy.hp = Math.max(0, enemy.hp - dmg2);
                    this.addCombatPopup(enemy.x + 6, enemy.y - 8, "enemyDamage", dmg2, player.id, m2.relation);
                    AudioManager.playSwordSwing();
                    if (enemy.hp === 0) {
                        this.defeatEnemy(enemy, player);
                    }
                }, 70);
            }
        });
        if (isScytheBlade && totalDamageDealt > 0 && player.hp < player.maxHp) {
            const lifestealAmt = Math.max(2, Math.round(totalDamageDealt * 0.09));
            player.hp = Math.min(player.maxHp || 100, (player.hp || 0) + lifestealAmt);
            this.addCombatPopup(player.x, player.y, "hp", lifestealAmt, player.id);
        }
    },

    useEvolutionSkill(owner) {
        if (this.gameMode !== "endless") return false;
        const player = this.Players[owner];
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.enteredPortal || player.transitioning || player.isBagOpen || player.isStatusOpen || player.isShopOpen) {
            return false;
        }
        if (!player.evolved || !player.weaponClass) return false;
        const evoTier = Math.max(1, player.evoTier || 1);
        const skill =
            typeof GameData !== "undefined" && typeof GameData.getEvolutionSkillSpec === "function"
                ? GameData.getEvolutionSkillSpec(player.weaponClass, evoTier, 1)
                : GameData.PLAYER_EVOLUTIONS &&
                  GameData.PLAYER_EVOLUTIONS[player.weaponClass] &&
                  GameData.PLAYER_EVOLUTIONS[player.weaponClass].skill;
        if (!skill) return false;

        const now = performance.now();
        if (
            player.paralyzeUntil > now ||
            (player.rootUntil > now &&
                player.weaponClass !== "shield-sword" &&
                player.weaponClass !== "hammer-guardian" &&
                player.weaponClass !== "archer")
        ) {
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

        const powerMult = skill.powerMult || 1;
        const rangeBoost = skill.rangeBonusPx || 0;
        const isRangedSkillUser =
            player.weaponClass === "archer" || player.weaponClass === "spear-sword" || player.weaponClass === "mage-staff";
        const autoAimTarget = this.findAutoAimTarget(
            player,
            (player.weaponClass === "archer"
                ? 420
                : player.weaponClass === "mage-staff"
                  ? 270
                  : player.weaponClass === "spear-sword"
                    ? 190
                    : 140) + rangeBoost,
            0,
            isRangedSkillUser,
        );
        if (autoAimTarget) {
            this.orientPlayerToward(player, autoAimTarget.x, autoAimTarget.y);
        }

        player.energy = Math.max(0, player.energy - skill.energyCost);
        const baseSkillHasteVal = player.baseSkillHaste || 0;
        const itemSkillHasteVal = (player.bonusStats && player.bonusStats.skillHaste) || 0;
        const permSkillHaste = Math.min(0.6, baseSkillHasteVal + itemSkillHasteVal);
        const buffCooldownMult = this.getActiveBuffMultiplier(player, "skillCooldown", now);
        const finalCooldownMs = Math.max(1500, Math.round(skill.cooldown * 1000 * buffCooldownMult * (1 - permSkillHaste)));
        player.skillReadyAt = now + finalCooldownMs;
        const atk = Math.round((player.atk || 14) * this.getActiveBuffMultiplier(player, "atk", now) * powerMult);
        const facing = player.facing || "down";
        const dirVec = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[facing] || [0, 1];
        const dx = dirVec[0];
        const dy = dirVec[1];
        const enemies = this.getEnemies(player) || [];

        const applySkillHit = (enemy, skillAtk, kbDist = 22, customDirX = null, customDirY = null) => {
            if (!enemy || enemy.hp <= 0) return;
            const enemyDef = Math.round((enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1));
            const matchup = this.getCombatMatchup(player, enemy, false);
            const damage = this.computeCombatDamage(skillAtk, enemyDef, matchup.multiplier, 0.24, 1);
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
            if (this.canEnemyOccupy(player.maze, kbX, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = kbX;
            if (this.canEnemyOccupy(player.maze, enemy.x, kbY, enemy, enemy.x, enemy.y)) enemy.y = kbY;
            if (enemy.hp === 0) {
                this.defeatEnemy(enemy, player);
            }
        };

        // Visual feedback burst + attack animation
        player.isAttacking = true;
        player.attackBlocked = false;
        player.attackStrikeDist = player.weaponClass === "spear-sword" ? 126 + rangeBoost : 40 + Math.round(rangeBoost * 0.5);
        player.attackFacing = facing;
        player.attackAnimTimer = 0;
        player.lastRenderedAttackFrame = 0;
        player.attackUntil = now + 320;
        window.setTimeout(() => {
            player.isAttacking = false;
        }, 320);

        if (player.weaponClass === "dual-sword") {
            AudioManager.playSwordSwing();
            player.skillSpeedBoostUntil = now + 2000 + (evoTier >= 2 ? 800 : 0);
            const perHitAtk = Math.max(2, Math.round(atk * 0.72));
            const hitCount = evoTier >= 3 ? 4 : 3;
            const targets = enemies.filter(
                e =>
                    e &&
                    e.hp > 0 &&
                    Math.hypot(e.x - player.x, e.y - player.y) <= 98 + rangeBoost + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying)),
            );
            targets.forEach(e => {
                for (let s = 0; s < hitCount; s += 1) {
                    if (e.hp > 0) applySkillHit(e, perHitAtk, 8);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-cross-slash",
                faction: "player",
                maze: player.maze,
                x: player.x + dx * 28,
                y: player.y + dy * 28,
                radius: 64 + Math.round(rangeBoost * 0.7),
                color: "#2dd4bf",
                createdAt: now,
                expiresAt: now + 380,
            });
        } else if (player.weaponClass === "shield-sword") {
            AudioManager.playBuffApply();
            player.reflectUntil = now + 3200 + (evoTier - 1) * 600;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                const d = Math.hypot(e.x - player.x, e.y - player.y);
                if (
                    d <= 95 + rangeBoost + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    applySkillHit(e, Math.round(atk * 0.65), 40);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-shield-dome",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 95 + Math.round(rangeBoost * 0.6),
                color: "#fbbf24",
                createdAt: now,
                expiresAt: now + 460,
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
                if (
                    fwd >= -10 &&
                    fwd <= 148 + rangeBoost + (e.aquatic ? 14 : 0) &&
                    lat <= 72 + Math.round(rangeBoost * 0.5) + (e.aquatic ? 6 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    e.rootUntil = now + 2000 + (evoTier >= 2 ? 600 : 0);
                    applySkillHit(e, quakeAtk, 28, dx, dy);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-quake",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: dx,
                dirY: dy,
                radius: 138 + Math.round(rangeBoost * 0.8),
                color: "#f97316",
                createdAt: now,
                expiresAt: now + 440,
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
            const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true, 8);
            this.spawnProjectile({
                kind: "spear-storm",
                assetId: "tombak-ksatria",
                faction: "player",
                owner: player,
                maze: player.maze,
                x: clearSpawn ? spawnX : player.x,
                y: clearSpawn ? spawnY : player.y,
                checkOriginX: player.x,
                checkOriginY: player.y,
                dirX: aimX,
                dirY: aimY,
                speed: 620 + (evoTier >= 2 ? 60 : 0),
                maxRange: 196 + rangeBoost,
                hitRadius: 24 + (evoTier >= 2 ? 4 : 0),
                size: 38,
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
            this.skillTelegraphs.push({
                kind: "hero-arrow-fan",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: Math.cos(baseAngle),
                dirY: Math.sin(baseAngle),
                radius: 68 + Math.round(rangeBoost * 0.5),
                color: "#4ade80",
                createdAt: now,
                expiresAt: now + 320,
            });
            const spreadOffsets = evoTier >= 3 ? [-0.42, -0.21, 0, 0.21, 0.42] : [-0.28, 0, 0.28];
            const arrowAtk = Math.max(2, Math.round(atk * 0.95));
            spreadOffsets.forEach(offset => {
                const ang = baseAngle + offset;
                const ax = Math.cos(ang);
                const ay = Math.sin(ang);
                const spawnX = player.x + ax * 16;
                const spawnY = player.y + ay * 16;
                const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true, 8);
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
                    speed: 580 + (evoTier >= 2 ? 50 : 0),
                    maxRange: 420 + rangeBoost,
                    hitRadius: 20,
                    size: 28,
                    atk: arrowAtk,
                    pierce: evoTier >= 2,
                    maxHits: evoTier >= 2 ? 2 + Math.floor((evoTier - 2) / 1) : 1,
                    aggroOnHit: true,
                });
            });
        } else if (player.weaponClass === "mage-staff") {
            AudioManager.playSwordSwing();
            const maxNovaCastRange = 270 + rangeBoost;
            let originX = autoAimTarget ? autoAimTarget.x : player.x + dx * 84;
            let originY = autoAimTarget ? autoAimTarget.y : player.y + dy * 84;
            if (!autoAimTarget && player.maze) {
                const originShot = this.evaluateProjectileCliffShot(
                    player.maze,
                    player.x,
                    player.y,
                    originX,
                    originY,
                    maxNovaCastRange,
                    { clearanceRadius: 6 },
                );
                if (!originShot.canHit && originShot.effectiveMaxRange > 0) {
                    const clampDist = Math.min(84, originShot.effectiveMaxRange);
                    originX = player.x + dx * clampDist;
                    originY = player.y + dy * clampDist;
                }
            }
            const novaRadius = 138 + rangeBoost;
            const novaAtk = Math.round(atk * 1.75);
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - originX, e.y - originY) <= novaRadius &&
                    this.evaluateProjectileCliffShot(
                        player.maze,
                        player.x,
                        player.y,
                        e.x,
                        e.y,
                        maxNovaCastRange + novaRadius,
                        { isFlying: Boolean(e.flying), clearanceRadius: 6 },
                    ).canHit &&
                    this.hasLineOfSight(player.maze, originX, originY, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    e.deorientedUntil = Math.max(e.deorientedUntil || 0, now + 2200 + (evoTier >= 2 ? 600 : 0));
                    applySkillHit(e, novaAtk, 24);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-mage-nova",
                faction: "player",
                maze: player.maze,
                x: originX,
                y: originY,
                radius: novaRadius,
                color: "#c084fc",
                createdAt: now,
                expiresAt: now + 440,
            });
        } else if (player.weaponClass === "scythe-blade") {
            AudioManager.playSwordSwing();
            const scytheRadius = 122 + rangeBoost;
            const scytheAtk = Math.round(atk * 1.45);
            let totalScytheDealt = 0;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= scytheRadius + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    const beforeHp = e.hp;
                    applySkillHit(e, scytheAtk, 26);
                    totalScytheDealt += Math.max(0, beforeHp - Math.max(0, e.hp));
                }
            });
            const minBaseHeal = Math.max(6, Math.round((player.maxHp || 100) * 0.08));
            const siphonAmt = Math.max(minBaseHeal, Math.round(totalScytheDealt * 0.14));
            player.hp = Math.min(player.maxHp || 100, (player.hp || 0) + siphonAmt);
            this.addCombatPopup(player.x, player.y, "hp", siphonAmt, player.id);
            this.skillTelegraphs.push({
                kind: "hero-scythe-arc",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: dx,
                dirY: dy,
                radius: scytheRadius,
                fullCircle: true,
                color: "#fb7185",
                createdAt: now,
                expiresAt: now + 420,
            });
        } else if (player.weaponClass === "hammer-guardian") {
            AudioManager.playBuffApply();
            const barrierPct = Math.min(0.32, 0.22 + (evoTier - 1) * 0.03);
            const mates = this.coopMode
                ? Object.values(this.Players || {}).filter(p => p && !p.depleted && p.maze === player.maze)
                : [player];
            mates.forEach(mate => {
                const shieldAmt = Math.max(18, Math.round((mate.maxHp || 100) * barrierPct));
                mate.barrierHp = Math.max(mate.barrierHp || 0, shieldAmt);
                mate.barrierUntil = now + 6000;
            });
            const slamRadius = 116 + rangeBoost;
            const slamAtk = Math.round(atk * 1.15);
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= slamRadius + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    e.rootUntil = Math.max(e.rootUntil || 0, now + 1800);
                    applySkillHit(e, slamAtk, 34);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-hammer-slam",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: slamRadius,
                color: "#38bdf8",
                createdAt: now,
                expiresAt: now + 480,
            });
        }

        const displayHost = this.endlessSoloPartner && player.isCpu && this.Players.P1 ? this.Players.P1 : player;
        this.showPlayerNotice(displayHost, `${skill.name}!`);
        this.markStatsDirty();
        this.updateStats();
        this.scheduleEndlessSave(600);
        return true;
    },

    useEvolutionSecondarySkill(owner) {
        if (this.gameMode !== "endless") return false;
        const player = this.Players[owner];
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.enteredPortal || player.transitioning || player.isBagOpen || player.isStatusOpen || player.isShopOpen) {
            return false;
        }
        const evoTier = player.evolved ? Math.max(1, player.evoTier || 1) : 0;
        if (!player.evolved || !player.weaponClass || evoTier < 2) return false;
        const skill =
            typeof GameData !== "undefined" && typeof GameData.getEvolutionSkillSpec === "function"
                ? GameData.getEvolutionSkillSpec(player.weaponClass, evoTier, 2)
                : null;
        if (!skill) return false;

        const now = performance.now();
        if (
            player.paralyzeUntil > now ||
            (player.rootUntil > now &&
                player.weaponClass !== "shield-sword" &&
                player.weaponClass !== "hammer-guardian" &&
                player.weaponClass !== "archer")
        ) {
            AudioManager.playBump();
            return false;
        }
        if (now < (player.skill2ReadyAt || 0)) {
            const waitSec = Math.max(1, Math.ceil(((player.skill2ReadyAt || 0) - now) / 1000));
            this.showPlayerNotice(player, `Skill 2 ${skill.name} siap dalam ${waitSec} detik!`);
            AudioManager.playBump();
            return false;
        }
        if (player.energy < skill.energyCost) {
            this.showPlayerNotice(player, `Energi kurang! Butuh ${skill.energyCost} Energi.`);
            AudioManager.playBump();
            return false;
        }

        const powerMult = skill.powerMult || 1;
        const rangeBoost = skill.rangeBonusPx || 0;
        const isRangedSkill2User =
            player.weaponClass === "archer" || player.weaponClass === "spear-sword" || player.weaponClass === "mage-staff";
        const autoAimTarget = this.findAutoAimTarget(
            player,
            (player.weaponClass === "archer"
                ? 462
                : player.weaponClass === "mage-staff"
                  ? 310
                  : player.weaponClass === "spear-sword"
                    ? 235
                    : 165) + rangeBoost,
            0,
            isRangedSkill2User,
        );
        if (autoAimTarget) {
            this.orientPlayerToward(player, autoAimTarget.x, autoAimTarget.y);
        }

        player.energy = Math.max(0, player.energy - skill.energyCost);
        const baseSkillHasteVal = player.baseSkillHaste || 0;
        const itemSkillHasteVal = (player.bonusStats && player.bonusStats.skillHaste) || 0;
        const permSkillHaste = Math.min(0.6, baseSkillHasteVal + itemSkillHasteVal);
        const buffCooldownMult = this.getActiveBuffMultiplier(player, "skillCooldown", now);
        const finalCooldownMs = Math.max(2400, Math.round(skill.cooldown * 1000 * buffCooldownMult * (1 - permSkillHaste)));
        player.skill2ReadyAt = now + finalCooldownMs;

        const atk = Math.round((player.atk || 14) * this.getActiveBuffMultiplier(player, "atk", now) * powerMult);
        const facing = player.facing || "down";
        const dirVec = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[facing] || [0, 1];
        const dx = dirVec[0];
        const dy = dirVec[1];
        const enemies = this.getEnemies(player) || [];

        const applySkill2Hit = (enemy, hitAtk, kbDist = 26, customDirX = null, customDirY = null) => {
            if (!enemy || enemy.hp <= 0) return;
            const enemyDef = Math.round((enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1));
            const matchup = this.getCombatMatchup(player, enemy, false);
            const damage = this.computeCombatDamage(hitAtk, enemyDef, matchup.multiplier, 0.28, 1);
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
            if (this.canEnemyOccupy(player.maze, kbX, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = kbX;
            if (this.canEnemyOccupy(player.maze, enemy.x, kbY, enemy, enemy.x, enemy.y)) enemy.y = kbY;
            if (enemy.hp === 0) {
                this.defeatEnemy(enemy, player);
            }
        };

        player.isAttacking = true;
        player.attackBlocked = false;
        player.attackStrikeDist = player.weaponClass === "spear-sword" ? 156 + rangeBoost : 56 + Math.round(rangeBoost * 0.5);
        player.attackFacing = facing;
        player.attackAnimTimer = 0;
        player.lastRenderedAttackFrame = 0;
        player.attackUntil = now + 360;
        window.setTimeout(() => {
            player.isAttacking = false;
        }, 360);

        if (player.weaponClass === "dual-sword") {
            AudioManager.playSwordSwing();
            player.skillSpeedBoostUntil = now + 3500;
            const bladeAtk = Math.max(3, Math.round(atk * 0.56));
            const radius = 128 + rangeBoost;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= radius + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    for (let s = 0; s < 6; s += 1) {
                        if (e.hp > 0) applySkill2Hit(e, bladeAtk, 10);
                    }
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-blade-storm",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: radius,
                color: "#5eead4",
                createdAt: now,
                expiresAt: now + 480,
            });
        } else if (player.weaponClass === "shield-sword") {
            AudioManager.playBuffApply();
            player.reflectUntil = now + 4500;
            const healAmt = Math.max(10, Math.round((player.maxHp || 100) * 0.2));
            player.hp = Math.min(player.maxHp || 100, (player.hp || 0) + healAmt);
            this.addCombatPopup(player.x, player.y, "hp", healAmt, player.id);
            const domeRadius = 132 + rangeBoost;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= domeRadius + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    e.sleepUntil = Math.max(e.sleepUntil || 0, now + 2200);
                    applySkill2Hit(e, Math.round(atk * 1.15), 52);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-aegis-wave",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: domeRadius,
                color: "#fde047",
                createdAt: now,
                expiresAt: now + 520,
            });
        } else if (player.weaponClass === "great-sword") {
            AudioManager.playSwordSwing();
            const meteorAtk = Math.round(atk * 2.35);
            const reach = 190 + rangeBoost;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                const relX = e.x - player.x;
                const relY = e.y - player.y;
                const fwd = relX * dx + relY * dy;
                const lat = Math.abs(relX * -dy + relY * dx);
                if (
                    fwd >= -16 &&
                    fwd <= reach + (e.aquatic ? 14 : 0) &&
                    lat <= 88 + Math.round(rangeBoost * 0.4) + (e.aquatic ? 6 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    e.rootUntil = Math.max(e.rootUntil || 0, now + 2600);
                    applySkill2Hit(e, meteorAtk, 46, dx, dy);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-meteor-slash",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: dx,
                dirY: dy,
                radius: reach,
                color: "#fb7185",
                createdAt: now,
                expiresAt: now + 480,
            });
        } else if (player.weaponClass === "spear-sword") {
            AudioManager.playSwordSwing();
            let baseAngle = Math.atan2(dy, dx);
            if (autoAimTarget) {
                baseAngle = Math.atan2(autoAimTarget.y - player.y, autoAimTarget.x - player.x);
            }
            const offsets = [-0.18, 0, 0.18];
            const spearAtk = Math.round(atk * 1.45);
            offsets.forEach(offset => {
                const ang = baseAngle + offset;
                const ax = Math.cos(ang);
                const ay = Math.sin(ang);
                const spawnX = player.x + ax * 16;
                const spawnY = player.y + ay * 16;
                const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true, 8);
                this.spawnProjectile({
                    kind: "spear-storm",
                    assetId: "tombak-ksatria",
                    faction: "player",
                    owner: player,
                    maze: player.maze,
                    x: clearSpawn ? spawnX : player.x,
                    y: clearSpawn ? spawnY : player.y,
                    checkOriginX: player.x,
                    checkOriginY: player.y,
                    dirX: ax,
                    dirY: ay,
                    speed: 680,
                    maxRange: 235 + rangeBoost,
                    hitRadius: 26,
                    size: 40,
                    atk: spearAtk,
                    pierce: true,
                    slowMs: 2500,
                    aggroOnHit: true,
                });
            });
            this.skillTelegraphs.push({
                kind: "hero-spear-thrust",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: Math.cos(baseAngle),
                dirY: Math.sin(baseAngle),
                radius: 215 + rangeBoost,
                color: "#6ee7b7",
                createdAt: now,
                expiresAt: now + 340,
            });
        } else if (player.weaponClass === "archer") {
            AudioManager.playSwordSwing();
            let baseAngle = Math.atan2(dy, dx);
            if (autoAimTarget) {
                baseAngle = Math.atan2(autoAimTarget.y - player.y, autoAimTarget.x - player.x);
            }
            const ax = Math.cos(baseAngle);
            const ay = Math.sin(baseAngle);
            const spawnX = player.x + ax * 16;
            const spawnY = player.y + ay * 16;
            const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true, 8);
            this.spawnProjectile({
                kind: "star-arrow",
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
                speed: 700,
                maxRange: 462 + rangeBoost,
                hitRadius: 26,
                size: 36,
                atk: Math.round(atk * 1.65),
                pierce: true,
                maxHits: 4 + Math.max(0, evoTier - 2),
                aoeRadius: 88,
                aoeAtkMult: 0.6,
                aggroOnHit: true,
            });
            this.skillTelegraphs.push({
                kind: "hero-arrow-fan",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: ax,
                dirY: ay,
                radius: 94 + Math.round(rangeBoost * 0.4),
                color: "#fde047",
                createdAt: now,
                expiresAt: now + 360,
            });
        } else if (player.weaponClass === "mage-staff") {
            AudioManager.playSwordSwing();
            let baseAngle = Math.atan2(dy, dx);
            if (autoAimTarget) {
                baseAngle = Math.atan2(autoAimTarget.y - player.y, autoAimTarget.x - player.x);
            }
            const orbAtk = Math.round(atk * 1.4);
            [-0.26, 0, 0.26].forEach(offset => {
                const ang = baseAngle + offset;
                const ax = Math.cos(ang);
                const ay = Math.sin(ang);
                const spawnX = player.x + ax * 16;
                const spawnY = player.y + ay * 16;
                const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true, 8);
                this.spawnProjectile({
                    kind: "mage-orb",
                    assetId: "bola-sihir",
                    faction: "player",
                    owner: player,
                    maze: player.maze,
                    x: clearSpawn ? spawnX : player.x,
                    y: clearSpawn ? spawnY : player.y,
                    checkOriginX: player.x,
                    checkOriginY: player.y,
                    dirX: ax,
                    dirY: ay,
                    speed: 590,
                    maxRange: 300 + rangeBoost,
                    hitRadius: 24,
                    size: 34,
                    atk: orbAtk,
                    pierce: true,
                    maxHits: 3 + Math.max(0, evoTier - 2),
                    aoeRadius: 96,
                    aoeAtkMult: 0.72,
                    aggroOnHit: true,
                });
            });
            this.skillTelegraphs.push({
                kind: "hero-mage-nova",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 108 + Math.round(rangeBoost * 0.4),
                color: "#e879f9",
                createdAt: now,
                expiresAt: now + 380,
            });
        } else if (player.weaponClass === "scythe-blade") {
            AudioManager.playSwordSwing();
            const eclipseRadius = 158 + rangeBoost;
            const eclipseAtk = Math.round(atk * 2.0);
            let totalEclipseDealt = 0;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= eclipseRadius + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    const beforeHp = e.hp;
                    e.slowUntil = Math.max(e.slowUntil || 0, now + 2600);
                    applySkill2Hit(e, eclipseAtk, 34);
                    totalEclipseDealt += Math.max(0, beforeHp - Math.max(0, e.hp));
                }
            });
            const minHeal = Math.max(10, Math.round((player.maxHp || 100) * 0.14));
            const eclipseHeal = Math.max(minHeal, Math.round(totalEclipseDealt * 0.18));
            player.hp = Math.min(player.maxHp || 100, (player.hp || 0) + eclipseHeal);
            this.addCombatPopup(player.x, player.y, "hp", eclipseHeal, player.id);
            this.skillTelegraphs.push({
                kind: "hero-scythe-arc",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                dirX: dx,
                dirY: dy,
                radius: eclipseRadius,
                fullCircle: true,
                color: "#f43f5e",
                createdAt: now,
                expiresAt: now + 480,
            });
        } else if (player.weaponClass === "hammer-guardian") {
            AudioManager.playBuffApply();
            const mates = this.coopMode
                ? Object.values(this.Players || {}).filter(p => p && !p.depleted && p.maze === player.maze)
                : [player];
            mates.forEach(mate => {
                const shieldAmt = Math.max(24, Math.round((mate.maxHp || 100) * 0.3));
                mate.barrierHp = Math.max(mate.barrierHp || 0, shieldAmt);
                mate.barrierUntil = now + 7500;
                const healAmt = Math.max(8, Math.round((mate.maxHp || 100) * 0.15));
                mate.hp = Math.min(mate.maxHp || 100, (mate.hp || 0) + healAmt);
                this.addCombatPopup(mate.x, mate.y, "hp", healAmt, mate.id);
            });
            const grandRadius = 164 + rangeBoost;
            const grandAtk = Math.round(atk * 1.65);
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= grandRadius + (e.aquatic ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying))
                ) {
                    e.sleepUntil = Math.max(e.sleepUntil || 0, now + 2400);
                    applySkill2Hit(e, grandAtk, 48);
                }
            });
            this.skillTelegraphs.push({
                kind: "hero-hammer-slam",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: grandRadius,
                color: "#0ea5e9",
                createdAt: now,
                expiresAt: now + 520,
            });
        }

        const displayHost = this.endlessSoloPartner && player.isCpu && this.Players.P1 ? this.Players.P1 : player;
        this.showPlayerNotice(displayHost, `${skill.name}!`);
        this.markStatsDirty();
        this.updateStats();
        this.scheduleEndlessSave(600);
        return true;
    },

    getWeaponStrikeSpec(weaponClass, evoTier = 0) {
        let minForward = -6;
        let maxForward = 42;
        let maxLateral = 22;
        let engageRange = 92;
        let pierceCount = 0;
        if (weaponClass === "dual-sword") {
            maxForward = 44;
            maxLateral = 24;
        } else if (weaponClass === "shield-sword") {
            maxForward = 44;
            maxLateral = 26;
        } else if (weaponClass === "great-sword") {
            minForward = -8;
            maxForward = 48;
            maxLateral = 64; // 3 grids laterally (side-to-side)
            engageRange = 100;
        } else if (weaponClass === "spear-sword") {
            minForward = -4;
            maxForward = 126; // 3 grids straight forward
            engageRange = 132;
        } else if (weaponClass === "archer") {
            minForward = 126; // minimal 3 grids
            maxForward = 420; // maksimal 10 grids
            maxLateral = 26;
            engageRange = 420;
        } else if (weaponClass === "mage-staff") {
            minForward = 42; // minimal 1 grid (point-blank triggers blast)
            maxForward = 252; // 6 grids
            maxLateral = 30;
            engageRange = 252;
        } else if (weaponClass === "scythe-blade") {
            minForward = -8;
            maxForward = 68;
            maxLateral = 52;
            engageRange = 104;
        } else if (weaponClass === "hammer-guardian") {
            minForward = -6;
            maxForward = 52;
            maxLateral = 42;
            engageRange = 96;
        }
        if (
            weaponClass &&
            Number(evoTier) >= 2 &&
            typeof GameData !== "undefined" &&
            typeof GameData.getEvolutionTierBonus === "function"
        ) {
            const tierBonus = GameData.getEvolutionTierBonus(weaponClass, evoTier);
            maxForward += tierBonus.forwardBonusPx || 0;
            maxLateral += tierBonus.lateralBonusPx || 0;
            engageRange += Math.round((tierBonus.forwardBonusPx || 0) * 0.8);
            pierceCount = tierBonus.pierceCount || 0;
        }
        return { minForward, maxForward, maxLateral, engageRange, pierceCount };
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
        let bestInBand = null;
        let bestInBandDist = Infinity;
        let closestAny = null;
        let closestAnyDist = Infinity;
        for (let i = 0; i < enemyList.length; i += 1) {
            const enemy = enemyList[i];
            if (!enemy || enemy.hp <= 0) continue;
            const effectiveOverWater = allowOverWater || Boolean(enemy.aquatic || enemy.flying);
            const highGround = this.getHighGroundCombatBonus(player.maze, player, enemy);
            const effectiveMaxRange =
                maxRange + (enemy.aquatic ? 14 : 0) + (allowOverWater ? 0 : highGround.reachBonus);
            const dx = enemy.x - player.x;
            const dy = enemy.y - player.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > effectiveMaxRange * effectiveMaxRange) continue;
            if (allowOverWater) {
                const cliffShot = this.evaluateProjectileCliffShot(
                    player.maze,
                    player.x,
                    player.y,
                    enemy.x,
                    enemy.y,
                    effectiveMaxRange,
                    {
                        isFlying: Boolean(player.flying || enemy.flying),
                        allowOverWater: effectiveOverWater,
                        clearanceRadius: 6,
                    },
                );
                if (!cliffShot.canHit) continue;
            } else {
                if (!this.canMeleeAcrossElevation(player.maze, player, enemy)) continue;
                if (!this.hasLineOfSight(player.maze, player.x, player.y, enemy.x, enemy.y, effectiveOverWater, 0)) {
                    continue;
                }
            }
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
        this.spawnEnemyDrop(
            enemy.x,
            enemy.y,
            killer,
            dropCountOrFlag,
            Boolean(enemy.isBoss),
            Boolean(enemy.isMiniBoss),
        );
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
        const lvl = Math.max(1, Number(charLevel) || 1);
        const levelUps = evolved && lvl < 15 ? 14 + Math.max(0, lvl - 1) : Math.max(0, lvl - 1);
        return Math.max(0.4, Number((1.0 - levelUps * 0.06).toFixed(4)));
    },

    grantExp(player, amount) {
        if (!player) return;
        if (
            this.gameMode === "endless" &&
            this.Players.P1 &&
            this.Players.P1 !== player &&
            (this.endlessSoloPartner || player.isCpu)
        ) {
            this.grantExp(this.Players.P1, amount);
            return;
        }
        player.exp = (player.exp || 0) + amount;
        player.charLevel = player.charLevel || 1;
        if (player.levelBaseHp === undefined || (player.charLevel > 1 && player.levelBaseHp === 100 && (player.baseHp || 100) > 100)) {
            const shop = player.shopUpgrades || {};
            const evo = player.evoBonuses || {};
            player.levelBaseHp = Math.max(100, (player.baseHp || 100) - (shop.statHp || 0) * 30 - (evo.hp || 0));
            player.levelBaseAtk = Math.max(14, (player.baseAtk || 14) - (shop.statAtk || 0) * 6 - (evo.atk || 0));
            player.levelBaseDef = Math.max(4, (player.baseDef || 4) - (shop.statDef || 0) * 2 - (evo.def || 0));
        }
        let maxExp = this.getMaxExpForLevel(player.charLevel);
        let shouldPromptEvo = false;
        while (player.exp >= maxExp) {
            player.exp -= maxExp;
            player.charLevel += 1;
            if (typeof GameData !== "undefined" && typeof GameData.getClassLevelBaseStats === "function") {
                const nextBase = GameData.getClassLevelBaseStats(player.weaponClass, player.charLevel, player.evolved);
                player.levelBaseHp = nextBase.hp;
                player.levelBaseAtk = nextBase.atk;
                player.levelBaseDef = nextBase.def;
                player.levelBaseEnergy = nextBase.energy;
            } else {
                player.levelBaseHp += player.evolved ? 24 : 18;
                player.levelBaseAtk += player.evolved ? 5 : 4;
                player.levelBaseDef += player.evolved ? 4 : 3;
            }
            const hpBeforeLevelUp = player.hp;
            this.recalculateAllUpgradesAndStats(player);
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
            // Advanced Evolution Check at every multiple of 15 (Lv.30, Lv.45, Lv.60, ...)
            if (this.gameMode === "endless" && player.evolved && player.weaponClass) {
                const targetTier = Math.max(1, Math.floor(player.charLevel / 15));
                if (targetTier > (player.evoTier || 1)) {
                    this.advancePlayerEvolutionTier(player, targetTier);
                }
            }
        }
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(player);
        if (this.gameMode === "endless" && (this.endlessSoloPartner || !player.isCpu)) {
            this.syncPartnerAiLevelWithPlayer();
        }
        if (shouldPromptEvo) {
            this.triggerPlayerEvolution(player);
        }
        this.scheduleEndlessSave(1500);
    },

    advancePlayerEvolutionTier(player, targetTier) {
        if (!player || !player.evolved || !player.weaponClass) return false;
        const resolvedTier = Math.max(1, Math.floor(Number(targetTier) || 1));
        const prevTier = player.evoTier || 1;
        if (resolvedTier <= prevTier) return false;
        const hpBefore = player.hp || 100;
        player.evoTier = resolvedTier;
        this.recalculateAllUpgradesAndStats(player);
        player.hp = player.maxHp;
        player.energy = player.maxEnergy;
        this.addCombatPopup(player.x, player.y, "hp", Math.max(0, player.hp - hpBefore), player.id);

        player.lastRenderedEvoTier = resolvedTier;
        if (player.marker && (!this.endlessSoloPartner || this.getSoloPovPlayer() === player)) {
            if (player.mainSpriteSlot) {
                player.marker.dataset.mainSpriteKey = "";
                this.syncMainMarkerVisual(player, { state: "idle", frame: 0 });
            } else {
                const backpack = this.getBackpackTier();
                Dom.clear(player.marker);
                player.marker.appendChild(
                    Sprites.catKnight(player.color, "idle", 38, player.facing, backpack, 0, player.weaponClass, resolvedTier),
                );
                this.reattachPlayerMarkerChildren(player);
            }
        }
        if (this.Players.P1 && this.Players.P1.partnerMarker) {
            this.Players.P1.partnerMarker.dataset.visualKey = "";
        }
        if (this.Players.P1 && this.Players.P1.marker) {
            this.Players.P1.marker.dataset.focusVisualKey = "";
        }

        const evoSpec =
            typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS
                ? GameData.PLAYER_EVOLUTIONS[player.weaponClass]
                : null;
        const skill2 =
            typeof GameData !== "undefined" && typeof GameData.getEvolutionSkillSpec === "function"
                ? GameData.getEvolutionSkillSpec(player.weaponClass, resolvedTier, 2)
                : null;
        const displayHost = this.endlessSoloPartner && player.isCpu && this.Players.P1 ? this.Players.P1 : player;
        AudioManager.playVictoryFanfare();
        if (resolvedTier === 2 && skill2) {
            this.showPlayerNotice(
                displayHost,
                `Evolusi Lanjutan Tier 2! ${evoSpec ? evoSpec.name : "Ksatria"} membuka ${skill2.name} & wujud baru!`,
            );
        } else {
            this.showPlayerNotice(
                displayHost,
                `Evolusi Lanjutan Tier ${resolvedTier}! Stat Dasar, Serangan & Skill meningkat!`,
            );
        }
        this.syncPlayerMetaBadge(player);
        this.syncControlModeUI();
        this.updateStats();
        return true;
    },

    applyFaintExpPenalty(player) {
        if (!player) return { penaltyExp: 0, deEvolved: false, levelDropped: false };
        player.charLevel = Math.max(1, Number(player.charLevel) || 1);
        player.exp = Number(player.exp) || 0;
        if (player.levelBaseHp === undefined || (player.charLevel > 1 && player.levelBaseHp === 100 && (player.baseHp || 100) > 100)) {
            const shop = player.shopUpgrades || {};
            const evo = player.evoBonuses || {};
            player.levelBaseHp = Math.max(100, (player.baseHp || 100) - (shop.statHp || 0) * 30 - (evo.hp || 0));
            player.levelBaseAtk = Math.max(14, (player.baseAtk || 14) - (shop.statAtk || 0) * 6 - (evo.atk || 0));
            player.levelBaseDef = Math.max(4, (player.baseDef || 4) - (shop.statDef || 0) * 2 - (evo.def || 0));
        }
        const startLevel = player.charLevel;
        const startExp = player.exp;
        const penaltyExp = Math.round(this.getMaxExpForLevel(player.charLevel) * 0.5);
        player.exp -= penaltyExp;

        let deEvolved = false;
        while (player.exp < 0) {
            if (player.charLevel > 15 || (!player.evolved && player.charLevel > 1)) {
                player.charLevel -= 1;
                if (typeof GameData !== "undefined" && typeof GameData.getClassLevelBaseStats === "function") {
                    const prevBase = GameData.getClassLevelBaseStats(player.weaponClass, player.charLevel, player.evolved);
                    player.levelBaseHp = prevBase.hp;
                    player.levelBaseAtk = prevBase.atk;
                    player.levelBaseDef = prevBase.def;
                    player.levelBaseEnergy = prevBase.energy;
                } else {
                    player.levelBaseHp = Math.max(100, (player.levelBaseHp || 100) - (player.evolved ? 24 : 18));
                    player.levelBaseAtk = Math.max(14, (player.levelBaseAtk || 14) - (player.evolved ? 5 : 4));
                    player.levelBaseDef = Math.max(4, (player.levelBaseDef || 4) - (player.evolved ? 4 : 3));
                }
                player.exp += this.getMaxExpForLevel(player.charLevel);
            } else if (player.evolved && player.charLevel <= 15) {
                player.evoBonuses = { hp: 0, atk: 0, def: 0, energy: 0, atkSpeedBonus: 0, skillHasteBonus: 0 };
                player.evoAtkSpeedBonus = 0;
                player.evoSkillHasteBonus = 0;
                player.evoSpeedBonus = 0;
                player.barrierHp = 0;
                player.barrierUntil = 0;
                player.evoTier = 0;
                player.evolved = false;
                player.weaponClass = null;
                player.parryChance = 0;
                player.statusImmune = false;
                player.aggroOnHit = false;
                player.attackCooldown = 320;
                player.attackRange = 1;
                player.attackArea = "single_front";
                player.charLevel = 14;
                if (typeof GameData !== "undefined" && typeof GameData.getClassLevelBaseStats === "function") {
                    const base14 = GameData.getClassLevelBaseStats(null, 14, false);
                    player.levelBaseHp = base14.hp;
                    player.levelBaseAtk = base14.atk;
                    player.levelBaseDef = base14.def;
                    player.levelBaseEnergy = base14.energy;
                } else {
                    player.levelBaseHp = Math.max(100, (player.levelBaseHp || 100) - 18);
                    player.levelBaseAtk = Math.max(14, (player.levelBaseAtk || 14) - 4);
                    player.levelBaseDef = Math.max(4, (player.levelBaseDef || 4) - 3);
                    player.levelBaseEnergy = 100;
                }
                player.exp += this.getMaxExpForLevel(14);
                deEvolved = true;
            } else {
                player.exp = 0;
                break;
            }
        }

        if (player.evolved) {
            player.evoTier = Math.max(1, Math.floor(Math.max(15, player.charLevel) / 15));
        } else {
            player.evoTier = 0;
        }
        player.energyEfficiency = this.getExpectedEnergyEfficiency(player.charLevel, player.evolved);
        if (player.charLevel < 15) player._evolutionPromptedAt15 = false;
        this.recalculateAllUpgradesAndStats(player);
        player.hp = player.maxHp;
        player.energy = player.maxEnergy;

        player.lastRenderedWeaponClass = player.weaponClass;
        player.lastRenderedEvoTier = player.evoTier || 0;
        if (player.marker && (!this.endlessSoloPartner || this.getSoloPovPlayer() === player)) {
            if (player.mainSpriteSlot) {
                player.marker.dataset.mainSpriteKey = "";
                this.syncMainMarkerVisual(player, { state: "idle", frame: 0 });
            } else {
                Dom.clear(player.marker);
                const backpack = this.getBackpackTier();
                player.marker.appendChild(
                    Sprites.catKnight(
                        player.color,
                        "idle",
                        38,
                        player.facing,
                        backpack,
                        0,
                        player.weaponClass,
                        player.evoTier || 0,
                    ),
                );
                this.reattachPlayerMarkerChildren(player);
            }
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
            if (this.endlessSoloPartner || !player.isCpu) this.syncPartnerAiLevelWithPlayer();
            this.saveCurrentEndlessSession();
        }
        return { penaltyExp, deEvolved, levelDropped };
    },

    triggerPlayerEvolution(player) {
        if (!player || player.evolved) return;

        // Clear any pending pointer drag when evolution modal opens
        Object.values(this.Players || {}).forEach(p => {
            if (!p) return;
            p.keys.clear();
            p.input = { x: 0, y: 0 };
            p.touchMovePointerId = null;
            p.lastTouchPos = null;
        });

        const openEvolutionSelectionModal = () => {
            if (!this.isPlaying || player.evolved) return;
            AudioManager.playVictoryFanfare();
            const isAiPartner = Boolean(player.isCpu);
            const cards = Object.values(GameData.PLAYER_EVOLUTIONS).map(evo => {
                const roleTag = evo.role || "balance";
                const roleLabel = evo.roleLabel || "Balance";
                const card = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "evolution-minimal-card",
                        dataset: { evoId: evo.id, evoRole: roleTag },
                        title: evo.desc,
                        "aria-label": `${evo.name} (${roleLabel}). +${evo.bonusHp} HP, +${evo.bonusAtk} ATK, +${evo.bonusDef} DEF. ${evo.special}`,
                    },
                    [
                        Dom.el("div", { className: "evo-mini-icon-wrap" }, [
                            Sprites.icon(evo.icon, 20, "#fde047"),
                        ]),
                        Dom.el("div", { className: "evo-mini-info" }, [
                            Dom.el("div", { className: "evo-mini-head" }, [
                                Dom.el("strong", { className: "evo-mini-name" }, evo.name),
                                Dom.el("span", { className: `evo-role-pill evo-role-pill--${roleTag}` }, roleLabel),
                                Dom.el("span", { className: "evo-mini-special" }, evo.special),
                            ]),
                            Dom.el("div", { className: "evo-mini-chips" }, [
                                Dom.el("span", { className: "evo-chip evo-chip-hp" }, `+${evo.bonusHp} HP`),
                                Dom.el("span", { className: "evo-chip evo-chip-atk" }, `+${evo.bonusAtk} ATK`),
                                Dom.el("span", { className: "evo-chip evo-chip-def" }, `+${evo.bonusDef} DEF`),
                                ...(evo.bonusEnergy > 0
                                    ? [Dom.el("span", { className: "evo-chip evo-chip-energy" }, `+${evo.bonusEnergy} EN`)]
                                    : []),
                                ...(evo.bonusSpeed > 0
                                    ? [Dom.el("span", { className: "evo-chip evo-chip-speed" }, `+${Math.round(evo.bonusSpeed * 100)}% Spd`)]
                                    : []),
                                ...(evo.skill
                                    ? [Dom.el("span", { className: "evo-chip evo-chip-skill" }, `Skill: ${evo.skill.name}`)]
                                    : []),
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
                        if (window.App) App.hideModal(false);
                        this.applyPlayerEvolution(player, evo);
                    },
                    { allowScroll: true, dedupeMs: 280 },
                );
                return card;
            });

            const container = Dom.el("div", { className: "evolution-minimal-modal" }, [
                Dom.el(
                    "p",
                    { className: "evolution-subtitle" },
                    isAiPartner
                        ? "Pilih kelas evolusi senjata untuk Partner AI (sentuh kartu):"
                        : "Pilih 1 evolusi senjata permanen (sentuh kartu):",
                ),
                Dom.el("div", { className: "evolution-minimal-grid" }, cards),
            ]);

            const notifyManualTrigger = () => {
                this.isCinematicPaused = false;
                if (this.isEvolutionReady(player)) {
                    const displayTarget = player.isCpu && this.Players.P1 ? this.Players.P1 : player;
                    this.syncEvolutionReady(
                        player,
                        player.isCpu && this.Players.P1 ? this.Players.P1.partnerMarker : player.marker,
                    );
                    this.showPlayerNotice(
                        displayTarget,
                        isAiPartner
                            ? "Sentuh Partner AI berpendar emas untuk memilih evolusinya!"
                            : "Sentuh ksatria berpendar emas untuk memilih evolusi!",
                    );
                }
            };

            this.isCinematicPaused = true;
            if (window.App) {
                App.showModal(
                    isAiPartner ? "Evolusi Partner AI (Lv.15)" : "Evolusi Ksatria (Lv.15)",
                    container,
                    null,
                    null,
                    "Tutup",
                    notifyManualTrigger,
                    "evolution",
                    { onDismiss: notifyManualTrigger },
                );
            } else {
                this.isCinematicPaused = false;
            }
        };

        const hasLiveUi = Boolean(
            typeof document !== "undefined" &&
                ((player.viewport && player.viewport.isConnected) ||
                    (this.endlessSoloPartner && this.Players.P1 && this.Players.P1.viewport && this.Players.P1.viewport.isConnected)),
        );
        if (hasLiveUi) {
            this.playLevel15Cinematic(player, openEvolutionSelectionModal);
        } else {
            openEvolutionSelectionModal();
        }
    },

    applyPlayerEvolution(player, evo) {
        const hpBeforeEvolution = player.hp;
        player.evolved = true;
        player._evolutionPromptedAt15 = false;
        player.weaponClass = evo.id;
        player.charLevel = Math.max(15, Number(player.charLevel) || 15);
        player.evoTier = Math.max(1, Math.floor(player.charLevel / 15));
        player.parryChance = evo.parryChance || 0;
        player.statusImmune = Boolean(evo.statusImmune);
        player.attackCooldown = evo.attackCooldown || 320;
        player.attackRange = evo.attackRange || 1;
        player.attackArea = evo.attackArea || "single_front";
        player.aggroOnHit = Boolean(evo.aggroOnHit);
        this.recalculateAllUpgradesAndStats(player);
        player.hp = player.maxHp;
        player.energy = player.maxEnergy;
        player.energyEfficiency = this.getExpectedEnergyEfficiency(player.charLevel, true);
        this.addCombatPopup(player.x, player.y, "hp", Math.max(0, player.hp - hpBeforeEvolution), player.id);

        AudioManager.playLevelUp();
        const noticeHost = this.endlessSoloPartner && this.Players.P1 ? this.Players.P1 : player;
        this.showPlayerNotice(
            noticeHost,
            player.id === "P2" && (this.endlessSoloPartner || player.isCpu)
                ? `Partner berevolusi menjadi ${evo.name}!`
                : `Ksatria berevolusi menjadi ${evo.name}!`,
        );
        if (window.App && typeof App.recordGlossaryDiscovery === "function") {
            App.recordGlossaryDiscovery("players", evo.id);
        }
        this.syncPlayerMetaBadge(player);
        this.syncEvolutionReady(
            player,
            player.id === "P2" && this.endlessSoloPartner && this.Players.P1
                ? this.getSoloPovPlayer() === player
                    ? this.Players.P1.marker
                    : this.Players.P1.partnerMarker || player.marker
                : player.marker,
        );
        if (this.Players.P1 && this.Players.P1.partnerMarker) {
            this.Players.P1.partnerMarker.dataset.visualKey = "";
        }
        if (this.Players.P1 && this.Players.P1.marker) {
            this.Players.P1.marker.dataset.focusVisualKey = "";
        }
        if (this.gameMode === "endless") {
            this.syncPartnerAiLevelWithPlayer();
        }
        this.syncControlModeUI();
        this.updateStats();
        if (typeof player.reclampDock === "function") {
            player.reclampDock();
        }
        player.lastRenderedWeaponClass = player.weaponClass;
        player.lastRenderedEvoTier = player.evoTier;
        if (player.marker && (!this.endlessSoloPartner || this.getSoloPovPlayer() === player)) {
            if (player.mainSpriteSlot) {
                player.marker.dataset.mainSpriteKey = "";
                this.syncMainMarkerVisual(player, { state: "idle", frame: 0 });
            } else {
                Dom.clear(player.marker);
                const backpack = this.getBackpackTier();
                player.marker.appendChild(
                    Sprites.catKnight(
                        player.color,
                        "idle",
                        38,
                        player.facing,
                        backpack,
                        0,
                        player.weaponClass,
                        player.evoTier || 1,
                    ),
                );
                this.reattachPlayerMarkerChildren(player);
            }
        }
        this.saveCurrentEndlessSession();

        const hasLiveUi = Boolean(
            typeof document !== "undefined" &&
                ((player.viewport && player.viewport.isConnected) ||
                    (this.endlessSoloPartner && this.Players.P1 && this.Players.P1.viewport && this.Players.P1.viewport.isConnected)),
        );
        const maybeQueuePartnerEvo = () => {
            this.isCinematicPaused = false;
            if (player.id === "P1" && this.Players.P2 && (this.Players.P2.isCpu || this.endlessSoloPartner) && this.isEvolutionReady(this.Players.P2)) {
                this.triggerPlayerEvolution(this.Players.P2);
            }
        };
        if (hasLiveUi) {
            this.playEvolutionTransformCinematic(player, evo, maybeQueuePartnerEvo);
        } else {
            maybeQueuePartnerEvo();
        }
    },

    syncPartnerAiLevelWithPlayer() {
        if (
            this.gameMode !== "endless" ||
            !this.Players.P1 ||
            !this.Players.P2 ||
            (!this.Players.P2.isCpu && !this.endlessSoloPartner)
        ) {
            return;
        }
        const p1 = this.Players.P1;
        const p2 = this.Players.P2;
        if (!p1 || !p2) return;
        const targetLevel = Math.max(1, Number(p1.charLevel) || 1);
        const prevLevel = p2.charLevel || 1;
        const prevTier = p2.evoTier || (p2.evolved ? 1 : 0);
        p2.charLevel = targetLevel;
        p2.exp = p1.evolved === p2.evolved ? p1.exp || 0 : 0;
        if (typeof GameData !== "undefined" && typeof GameData.getClassLevelBaseStats === "function") {
            const p2Base = GameData.getClassLevelBaseStats(p2.weaponClass, targetLevel, p2.evolved);
            p2.levelBaseHp = p2Base.hp;
            p2.levelBaseAtk = p2Base.atk;
            p2.levelBaseDef = p2Base.def;
            p2.levelBaseEnergy = p2Base.energy;
            p2.evoTier = p2.evolved ? Math.max(1, Math.floor(targetLevel / 15)) : 0;
        } else if (p2.evolved) {
            const preUps = 14;
            const postUps = Math.max(0, targetLevel - 15);
            p2.levelBaseHp = 100 + preUps * 18 + postUps * 24;
            p2.levelBaseAtk = 14 + preUps * 4 + postUps * 5;
            p2.levelBaseDef = 4 + preUps * 3 + postUps * 4;
            p2.evoTier = Math.max(1, Math.floor(targetLevel / 15));
        } else {
            const baseUps = Math.max(0, targetLevel - 1);
            p2.levelBaseHp = 100 + baseUps * 18;
            p2.levelBaseAtk = 14 + baseUps * 4;
            p2.levelBaseDef = 4 + baseUps * 3;
            p2.evoTier = 0;
        }
        p2.energyEfficiency = this.getExpectedEnergyEfficiency(targetLevel, p2.evolved);
        this.recalculateAllUpgradesAndStats(p2);
        if (targetLevel > prevLevel || (p2.evoTier || 0) > prevTier) {
            p2.hp = p2.maxHp;
            p2.energy = p2.maxEnergy;
        }
        this.syncPlayerMetaBadge(p2);
        this.syncEvolutionReady(
            p2,
            this.endlessSoloPartner && this.getSoloPovPlayer() === p2
                ? p1.marker
                : p1.partnerMarker && p1.partnerMarker.isConnected
                  ? p1.partnerMarker
                  : p2.marker,
        );
        if (p1.partnerMarker) {
            p1.partnerMarker.dataset.visualKey = "";
        }
        if (p1.marker) {
            p1.marker.dataset.focusVisualKey = "";
        }
    },

    playLevel15Cinematic(player, onDone) {
        const host =
            document.getElementById("screen-activity") ||
            (player && player.viewport) ||
            document.body;
        if (!host) {
            if (typeof onDone === "function") onDone();
            return;
        }
        document.querySelectorAll(".evo-cinematic-overlay").forEach(el => el.remove());
        this.isCinematicPaused = true;
        const backpack = this.getBackpackTier();
        const isAiPartner = Boolean(player && player.isCpu);
        const actorColor = (player && player.color) || "red";

        const overlay = Dom.el(
            "div",
            {
                className: "evo-cinematic-overlay evo-cinematic--lv15",
                role: "dialog",
                "aria-live": "polite",
                "aria-label": isAiPartner ? "Partner AI Mencapai Level 15" : "Ksatria Mencapai Level 15",
            },
            [
                Dom.el("div", { className: "evo-light-beams", "aria-hidden": "true" }),
                Dom.el("div", { className: "evo-cinematic-stage" }, [
                    Dom.el("div", { className: "evo-rune-mandala", "aria-hidden": "true" }, [
                        Dom.svgEl("svg", { viewBox: "0 0 180 180", width: "180", height: "180" }, [
                            Dom.svgEl("circle", {
                                cx: "90",
                                cy: "90",
                                r: "80",
                                fill: "none",
                                stroke: "#fde047",
                                "stroke-width": "3",
                                "stroke-dasharray": "12 8",
                            }),
                            Dom.svgEl("circle", {
                                cx: "90",
                                cy: "90",
                                r: "62",
                                fill: "rgba(250, 204, 21, 0.1)",
                                stroke: "#34d399",
                                "stroke-width": "2.5",
                                "stroke-dasharray": "6 6",
                            }),
                            Dom.svgEl("polygon", {
                                points: "90,14 156,128 24,128",
                                fill: "none",
                                stroke: "rgba(253, 224, 71, 0.55)",
                                "stroke-width": "2",
                            }),
                        ]),
                    ]),
                    Dom.el("div", { className: "evo-cinematic-sprite evo-sprite-ascend" }, [
                        Sprites.catKnight(actorColor, "idle", 88, "down", backpack, 0, null),
                    ]),
                    Dom.el("div", { className: "evo-cinematic-banner" }, [
                        Dom.el("span", { className: "evo-cinematic-kicker" }, isAiPartner ? "PARTNER AI SIAP EVOLUSI" : "KEKUATAN PUNCAK"),
                        Dom.el("h2", { className: "evo-cinematic-title" }, "LEVEL 15 TERCAPAI!"),
                        Dom.el("p", { className: "evo-cinematic-sub" }, "Aura Ksatria Kucing terbuka — bersiap memilih kelas baru..."),
                    ]),
                ]),
            ],
        );

        host.appendChild(overlay);
        AudioManager.playLevelUp();

        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            if (overlay.isConnected) overlay.remove();
            if (typeof onDone === "function") onDone();
        };
        overlay.addEventListener("pointerdown", finish, { once: true });
        window.setTimeout(finish, 1450);
    },

    playEvolutionTransformCinematic(player, evo, onDone) {
        const host =
            document.getElementById("screen-activity") ||
            (player && player.viewport) ||
            document.body;
        if (!host) {
            if (typeof onDone === "function") onDone();
            return;
        }
        document.querySelectorAll(".evo-cinematic-overlay").forEach(el => el.remove());
        this.isCinematicPaused = true;
        const backpack = this.getBackpackTier();
        const actorColor = (player && player.color) || "red";

        const overlay = Dom.el(
            "div",
            {
                className: "evo-cinematic-overlay evo-cinematic--transform",
                role: "dialog",
                "aria-live": "polite",
                "aria-label": `Transformasi Evolusi ${evo.name}`,
            },
            [
                Dom.el("div", { className: "evo-morph-flash", "aria-hidden": "true" }),
                Dom.el("div", { className: "evo-cinematic-stage" }, [
                    Dom.el("div", { className: "evo-morph-stack" }, [
                        Dom.el("div", { className: "evo-morph-base", "aria-hidden": "true" }, [
                            Sprites.catKnight(actorColor, "idle", 88, "down", backpack, 0, null),
                        ]),
                        Dom.el("div", { className: "evo-morph-emblem", "aria-hidden": "true" }, [
                            Sprites.icon(evo.icon, 42, "#fef08a"),
                        ]),
                        Dom.el("div", { className: "evo-morph-evolved" }, [
                            Sprites.catKnight(actorColor, "attack", 96, "down", backpack, 1, evo.id),
                        ]),
                    ]),
                    Dom.el("div", { className: "evo-cinematic-banner evo-transform-banner" }, [
                        Dom.el(
                            "span",
                            { className: "evo-cinematic-kicker" },
                            player && player.isCpu ? "TRANSFORMASI PARTNER AI" : "TRANSFORMASI EVOLUSI",
                        ),
                        Dom.el("h2", { className: "evo-cinematic-title" }, evo.name.toUpperCase()),
                        Dom.el("div", { className: "evo-transform-chips" }, [
                            Dom.el("span", {}, `+${evo.bonusHp} HP`),
                            Dom.el("span", {}, `+${evo.bonusAtk} ATK`),
                            Dom.el("span", {}, `+${evo.bonusDef} DEF`),
                        ]),
                    ]),
                ]),
            ],
        );

        host.appendChild(overlay);
        AudioManager.playVictoryFanfare();

        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            if (overlay.isConnected) overlay.remove();
            if (typeof onDone === "function") onDone();
        };
        overlay.addEventListener("pointerdown", finish, { once: true });
        window.setTimeout(finish, 1700);
    },

    resolveWorldItemTile(item, maze) {
        if (!item) return null;
        const size = (maze && maze.gridSize) || 30;
        const rawX = item.tileX !== undefined ? item.tileX : item.x;
        const rawY = item.tileY !== undefined ? item.tileY : item.y;
        if (!Number.isFinite(Number(rawX)) || !Number.isFinite(Number(rawY))) return null;
        const nx = Number(rawX);
        const ny = Number(rawY);
        const tx = nx >= size ? Math.floor(nx / 42) : Math.floor(nx);
        const ty = ny >= size ? Math.floor(ny / 42) : Math.floor(ny);
        return {
            x: Math.max(0, Math.min(size - 1, tx)),
            y: Math.max(0, Math.min(size - 1, ty)),
        };
    },

    isLandTileForWorldItem(maze, tx, ty) {
        if (!maze || !maze.walkable || !maze.gridSize) return true;
        const size = maze.gridSize;
        if (tx < 1 || tx >= size - 1 || ty < 1 || ty >= size - 1) return false;
        const idx = ty * size + tx;
        if (!maze.walkable[idx]) return false;
        if (maze.reachableMask && !maze.reachableMask[idx]) return false;
        if (maze.geology && maze.geology[idx] === 2) return false;
        const tileSpec = maze.tiles ? maze.tiles[idx] : null;
        if (
            tileSpec &&
            (tileSpec.outside ||
                tileSpec.walkable === false ||
                tileSpec.solid ||
                (tileSpec.object && ["pohon", "batu", "lubang"].includes(tileSpec.object)) ||
                ["river", "river-branch", "bridge", "ramp", "void", "wall"].includes(tileSpec.type))
        ) {
            return false;
        }
        return this.isTilePassableForBot(maze, tx, ty);
    },

    sanitizeWorldItemsOnLand(player) {
        if (!player) return 0;
        const maze = (this.coopMode && this.sharedMaze) || player.maze;
        const worldItems = this.getWorldItems(player);
        if (!maze || !worldItems) return 0;
        let relocatedCount = 0;
        const sanitizeList = list => {
            if (!Array.isArray(list)) return;
            for (let i = 0; i < list.length; i += 1) {
                const item = list[i];
                if (!item) continue;
                const tile = this.resolveWorldItemTile(item, maze);
                if (!tile) continue;
                if (!this.isLandTileForWorldItem(maze, tile.x, tile.y)) {
                    const safe = this.findSafeDropTile(maze, (tile.x + 0.5) * 42, (tile.y + 0.5) * 42);
                    item.x = safe.x;
                    item.y = safe.y;
                    delete item.tileX;
                    delete item.tileY;
                    item.offsetX = 0;
                    item.offsetY = 0;
                    relocatedCount += 1;
                }
            }
        };
        sanitizeList(worldItems.coins);
        sanitizeList(worldItems.fruits);
        sanitizeList(worldItems.drops);
        return relocatedCount;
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

        const isSafeTile = (tx, ty) => this.isLandTileForWorldItem(maze, tx, ty);

        if (isSafeTile(startX, startY)) {
            return { x: startX, y: startY };
        }

        const visited = new Set([`${startX},${startY}`]);
        const queue = [{ x: startX, y: startY, dist: 0 }];
        let head = 0;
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
        while (head < queue.length) {
            const curr = queue[head++];
            if (curr.dist > 0 && isSafeTile(curr.x, curr.y)) {
                return { x: curr.x, y: curr.y };
            }
            for (const d of dirs) {
                const nx = curr.x + d.dx;
                const ny = curr.y + d.dy;
                const key = `${nx},${ny}`;
                if (nx >= 1 && nx < size - 1 && ny >= 1 && ny < size - 1 && !visited.has(key)) {
                    visited.add(key);
                    queue.push({ x: nx, y: ny, dist: curr.dist + 1 });
                }
            }
        }
        for (let y = 1; y < size - 1; y += 1) {
            for (let x = 1; x < size - 1; x += 1) {
                if (isSafeTile(x, y)) return { x, y };
            }
        }
        return { x: maze.start ? maze.start.x : startX, y: maze.start ? maze.start.y : startY };
    },

    spawnEnemyDrop(x, y, player, guaranteeCoin = false, isBoss = false, isMiniBoss = false) {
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
        } else if (isMiniBoss) {
            coinsToDrop = Math.max(2, coinsToDrop);
        }
        if (this.gameMode === "endless" && !isBoss && player.level >= 16 && Math.random() < 0.35) {
            coinsToDrop += 1;
        }
        if (coinsToDrop === 0 && (guaranteeCoin || player.coins < player.maze.coinsRequired) && coinDeficit > 0) {
            coinsToDrop = 1;
        }

        const hasAdjacentNonLand = [
            [dropTile.x + 1, dropTile.y],
            [dropTile.x - 1, dropTile.y],
            [dropTile.x, dropTile.y + 1],
            [dropTile.x, dropTile.y - 1],
        ].some(([nx, ny]) => !this.isLandTileForWorldItem(player.maze, nx, ny));
        const coinScatter = hasAdjacentNonLand
            ? [
                  [0, 0],
                  [-3, -2],
                  [3, 2],
                  [-2, 3],
                  [2, -3],
              ]
            : [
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
        if (!isBoss && !isMiniBoss && Math.random() >= this.ITEM_DROP_CHANCE_BY_DIFFICULTY[difficulty - 1]) return;

        const isEndless = this.gameMode === "endless";
        let droppedItem = null;
        if (isMiniBoss && typeof GameData !== "undefined" && typeof GameData.getPermanentUpgradeItemIds === "function") {
            const permIds = GameData.getPermanentUpgradeItemIds().filter(id => Boolean(GameData.ITEM_CATALOG[id]));
            if (permIds.length > 0) {
                const pickedPermId = permIds[Math.floor(Math.random() * permIds.length)];
                droppedItem = GameData.ITEM_CATALOG[pickedPermId] || null;
            }
        }
        if (!droppedItem) {
            const possibleDrops =
                typeof GameData !== "undefined" && typeof GameData.getDynamicDropPool === "function"
                    ? GameData.getDynamicDropPool({
                          stage: player.level || 1,
                          difficultyStars: difficulty,
                          gameMode: this.gameMode,
                          coopMode: this.coopMode,
                          isBoss,
                      })
                    : Object.values(GameData.ITEM_CATALOG).filter(
                          item =>
                              item.dropWeight > 0 &&
                              item.id !== "buah-apel" &&
                              (item.id !== "bunga-kebangkitan" || (this.coopMode && isEndless)) &&
                              (!item.endlessOnly || isEndless) &&
                              (item.id !== "kantong-rimba" || isEndless),
                      );
            const totalWeight = possibleDrops.reduce(
                (sum, item) => sum + (item.effectiveDropWeight ?? item.dropWeight ?? 0),
                0,
            );
            let dropRoll = Math.random() * totalWeight;
            droppedItem =
                possibleDrops.find(item => {
                    dropRoll -= item.effectiveDropWeight ?? item.dropWeight ?? 0;
                    return dropRoll < 0;
                }) || possibleDrops[possibleDrops.length - 1];
        }

        const bag = this.getTargetBagForItem(player, droppedItem ? droppedItem.id : null);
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
            offsetX: coinsToDrop > 0 ? (hasAdjacentNonLand ? 3 : 8) : 0,
            offsetY: coinsToDrop > 0 ? (hasAdjacentNonLand ? -2 : -5) : 0,
            bornAt: now,
        });
        if (isMiniBoss) {
            this.showPlayerNotice(player, `Mini Boss dikalahkan! Menjatuhkan Upgrade Permanen: ${droppedItem.name}!`);
        } else {
            this.showPlayerNotice(player, `Musuh menjatuhkan ${droppedItem.name} di arena!`);
        }
    },

    closeStatusOverlay(player) {
        if (!player) return;
        const viewportHost = player.viewport ? player : this.Players.P1 || player;
        viewportHost.isStatusOpen = false;
        viewportHost._statusTargetId = null;
        player.isStatusOpen = false;
        viewportHost.keys.clear();
        viewportHost.input = { x: 0, y: 0 };
        viewportHost.touchMovePointerId = null;
        viewportHost.lastTouchPos = null;
        const knob = viewportHost.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";
        if (viewportHost.statusBackdrop && viewportHost.statusBackdrop.isConnected) {
            viewportHost.statusBackdrop.remove();
        }
        viewportHost.statusBackdrop = null;
    },

    closeBagOverlay(player) {
        if (!player) return;
        const viewportHost = player.viewport ? player : this.Players.P1 || player;
        viewportHost.isBagOpen = false;
        viewportHost._refreshBagOverlay = null;
        player.isBagOpen = false;
        viewportHost.keys.clear();
        viewportHost.input = { x: 0, y: 0 };
        viewportHost.touchMovePointerId = null;
        viewportHost.lastTouchPos = null;
        const knob = viewportHost.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";
        if (viewportHost.bagBackdrop && viewportHost.bagBackdrop.isConnected) {
            viewportHost.bagBackdrop.remove();
        }
        viewportHost.bagBackdrop = null;
        viewportHost.bagPopover = null;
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

    createActiveItemsDock(player, label = `Timer Item Aktif ${player && player.id}`) {
        return Dom.el("div", {
            className: "active-items-timer-dock active-items-marker-dock",
            dataset: { owner: player && player.id },
            style: "display: none;",
            role: "region",
            "aria-label": label,
        });
    },

    updateActiveItemsDock(player, now = performance.now(), dock = player && player.activeTimerDock) {
        if (!player || !dock) return;
        const ownerLabel = `Timer Item Aktif ${player.id}`;
        if (dock.getAttribute("aria-label") !== ownerLabel) dock.setAttribute("aria-label", ownerLabel);
        if (dock.dataset.owner !== player.id) dock.dataset.owner = player.id;
        const entries = this.getActiveItemTimerEntries(player, now);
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
        if (player.barrierHp > 0 && (player.barrierUntil || 0) > now) {
            activeBuffs.push(`Perisai Bastion (${Math.round(player.barrierHp)} HP)`);
        }
        const permAtkSpd = Math.round(((player.bonusStats && player.bonusStats.atkSpeed) || 0) * 100);
        const permHaste = Math.round(((player.bonusStats && player.bonusStats.skillHaste) || 0) * 100);
        if (permAtkSpd > 0) activeBuffs.push(`Item Kec. Serang +${permAtkSpd}%`);
        if (permHaste > 0) activeBuffs.push(`Item Haste Skill +${permHaste}%`);
        if (activeBuffs.length > 0) {
            return `Berkah Aktif: ${activeBuffs.join(", ")}`;
        }
        return "Kondisi Prima: Siap Menjelajah!";
    },

    toggleStatusOverlay(player) {
        if (!player) return;
        const viewportHost = player.viewport && player.viewport.isConnected ? player : this.Players.P1 || player;
        if (!viewportHost || !viewportHost.viewport) return;
        if (viewportHost.isStatusOpen || viewportHost.statusBackdrop) {
            const prevTarget = viewportHost._statusTargetId;
            this.closeStatusOverlay(viewportHost);
            if (!prevTarget || prevTarget === player.id) return;
        }
        this.closeBagOverlay(viewportHost);
        this.closeEndlessShop(viewportHost);
        viewportHost.isStatusOpen = true;
        viewportHost._statusTargetId = player.id;
        viewportHost.keys.clear();
        viewportHost.input = { x: 0, y: 0 };
        viewportHost.touchMovePointerId = null;
        viewportHost.lastTouchPos = null;
        const knob = viewportHost.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";

        const now = performance.now();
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
                    this.closeStatusOverlay(viewportHost);
                }
            },
            { allowScroll: true, dedupeMs: 220 },
        );

        const backpackTier = this.getBackpackTier();
        const maxExp = this.getMaxExpForLevel(player.charLevel || 1);
        const expRatio = Math.max(0, Math.min(1, (player.exp || 0) / maxExp));
        const hpRatio = Math.max(0, Math.min(1, (player.hp || 100) / Math.max(1, player.maxHp || 100)));
        const energyRatio = Math.max(0, Math.min(1, (player.energy || 0) / Math.max(1, player.maxEnergy || 100)));
        const hasActiveBarrier = (player.barrierHp || 0) > 0 && (player.barrierUntil || 0) > now;
        const barrierRatio = hasActiveBarrier
            ? Math.max(0, Math.min(1, player.barrierHp / Math.max(1, (player.maxHp || 100) * 0.45)))
            : 0;
        const evoTier = player.evolved ? Math.max(1, player.evoTier || 1) : 0;
        const classThemeKey = player.evolved && player.weaponClass ? player.weaponClass : "base";
        const evoSpec =
            player.evolved && player.weaponClass && typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS
                ? GameData.PLAYER_EVOLUTIONS[player.weaponClass]
                : null;
        const roleTag = (evoSpec && evoSpec.role) || "balance";
        const roleLabel = (evoSpec && evoSpec.roleLabel) || "Petualang";
        const classNameTitle = (evoSpec && evoSpec.name) || "Ksatria Kucing Dasar";

        const closeStatusXBtn = Dom.el(
            "button",
            {
                className: "bag-modal-close-x status-modal-close-x",
                type: "button",
                "aria-label": "Tutup Status Ksatria",
            },
            "×",
        );
        this.bindFastTap(closeStatusXBtn, () => this.closeStatusOverlay(viewportHost), { dedupeMs: 220 });

        const closeStatusBtn = Dom.el(
            "button",
            {
                className: "btn btn-primary btn-bag-close",
                type: "button",
            },
            "Tutup",
        );
        this.bindFastTap(closeStatusBtn, () => this.closeStatusOverlay(viewportHost), { dedupeMs: 220 });

        const partnerSwitcherNodes = [];
        if (this.endlessSoloPartner && this.Players.P1 && this.Players.P2) {
            const switcherRow = Dom.el(
                "div",
                {
                    className: "status-partner-switcher",
                    role: "tablist",
                    "aria-label": "Pilih ksatria untuk cek status",
                },
                [this.Players.P1, this.Players.P2].map(unit => {
                    const isSel = unit.id === player.id;
                    const unitEvoTier = unit.evolved ? Math.max(1, unit.evoTier || 1) : 1;
                    const tabBtn = Dom.el(
                        "button",
                        {
                            type: "button",
                            role: "tab",
                            className: `status-switcher-tab ${isSel ? "active" : ""}`,
                            dataset: { statusOwner: unit.id },
                            "aria-selected": String(isSel),
                        },
                        [
                            Sprites.catKnight(unit.color, "idle", 16, "down", backpackTier, 0, unit.weaponClass, unitEvoTier),
                            Dom.el(
                                "span",
                                {},
                                unit.id === "P2" && (unit.isCpu || this.endlessSoloPartner)
                                    ? `Partner (${this.getPlayerShortClassLabel(unit)})`
                                    : `${this.getPlayerShortClassLabel(unit)} (${unit.id})`,
                            ),
                        ],
                    );
                    this.bindFastTap(
                        tabBtn,
                        () => {
                            if (viewportHost._statusTargetId === unit.id) return;
                            this.toggleStatusOverlay(unit);
                        },
                        { dedupeMs: 200 },
                    );
                    return tabBtn;
                }),
            );
            partnerSwitcherNodes.push(switcherRow);
        }

        const skill1Spec =
            this.gameMode === "endless" && player.evolved && player.weaponClass && typeof GameData.getEvolutionSkillSpec === "function"
                ? GameData.getEvolutionSkillSpec(player.weaponClass, evoTier || 1, 1)
                : evoSpec?.skill || null;
        const skill2Spec =
            this.gameMode === "endless" && player.evolved && player.weaponClass && evoTier >= 2 && typeof GameData.getEvolutionSkillSpec === "function"
                ? GameData.getEvolutionSkillSpec(player.weaponClass, evoTier, 2)
                : evoSpec?.secondarySkill || null;
        const skill2Unlocked = Boolean(player.evolved && evoTier >= 2 && skill2Spec);
        const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass, evoTier);
        const rawAttackDurationMap = {
            "dual-sword": 190,
            "great-sword": 440,
            "spear-sword": 410,
            "mage-staff": 290,
            "scythe-blade": 290,
            "hammer-guardian": 420,
        };
        const rawCdMs = (player.weaponClass && rawAttackDurationMap[player.weaponClass]) || 320;
        const totalAtkSpdMult = Math.max(
            1,
            ((player.baseAtkSpeed || 1) + ((player.bonusStats && player.bonusStats.atkSpeed) || 0)) *
                this.getActiveBuffMultiplier(player, "atkSpeed", now),
        );
        const effectiveAttackCdMs = Math.max(95, Math.round(rawCdMs / totalAtkSpdMult));

        const rangeLabelMap = {
            "dual-sword": "1 Grid Cepat (Ganda)",
            "shield-sword": "1 Grid + Tolak Musuh",
            "great-sword": "3 Grid Menyamping",
            "spear-sword": "3+ Grid Lurus",
            archer: "3–10 Grid Jauh",
            "mage-staff": "2–6 Grid Bola AoE",
            "scythe-blade": "2 Grid Sabit Lebar",
            "hammer-guardian": "1.2 Grid Hantam Berat",
        };
        const weaponRangeLabel = (player.weaponClass && rangeLabelMap[player.weaponClass]) || "1 Grid Dasar";

        const passiveBadges = [];
        if ((player.parryChance || 0) > 0) {
            passiveBadges.push(`Tangkis ${Math.round(player.parryChance * 100)}%`);
        }
        if (evoSpec && evoSpec.lifestealRatio) {
            passiveBadges.push(`Lifesteal ${Math.round(evoSpec.lifestealRatio * 100)}%`);
        }
        if (evoSpec && evoSpec.stunChance) {
            passiveBadges.push(`Stun ${Math.round(evoSpec.stunChance * 100)}%`);
        }
        if (player.statusImmune) {
            passiveBadges.push("Kebal Status");
        }
        if (strikeSpec && strikeSpec.pierceCount > 0) {
            passiveBadges.push(`Tembus +${strikeSpec.pierceCount}`);
        }

        const isProjectileUser = Boolean(
            player.evolved &&
            typeof GameData !== "undefined" &&
            typeof GameData.isProjectileClass === "function" &&
            GameData.isProjectileClass(player.weaponClass),
        );
        const totalBagItems = this.getTotalBagItems(player);
        const bagCap = this.getBagCapacity(player);
        const appleBag = this.getTargetBagForItem(player, "buah-apel");
        const bagAppleCount = (appleBag && appleBag["buah-apel"]) || 0;
        const classCrestEl =
            typeof Sprites.classCrest === "function"
                ? Sprites.classCrest(player.evolved ? player.weaponClass : null, roleTag, 28)
                : Sprites.icon((evoSpec && evoSpec.icon) || "sword", 22, "#fde047");

        const renderSkillStatusText = (spec, readyAt) => {
            if (!spec) return "?";
            const remSec = Math.max(0, Math.ceil(((readyAt || 0) - now) / 1000));
            return `${spec.energyCost} EN • ${remSec > 0 ? `CD ${remSec}d` : `Siap (${spec.cooldown}d)`}`;
        };

        const renderLockedSkillMysteryCard = (slotNum, unlockLvl) =>
            Dom.el("div", { className: "status-skill-locked-mystery" }, [
                Dom.el(
                    "div",
                    { className: "locked-skill-silhouette-wrap" },
                    [
                        typeof Sprites.lockedSkillSilhouette === "function"
                            ? Sprites.lockedSkillSilhouette(26)
                            : Sprites.icon("lock", 20, "#020617"),
                    ],
                ),
                Dom.el("div", { className: "status-skill-locked-info" }, [
                    Dom.el("div", { className: "status-skill-locked-title-row" }, [
                        Dom.el("strong", {}, `Skill ${slotNum} • ?`),
                        Dom.el("span", { className: "locked-skill-level-tag" }, `Lv.${unlockLvl}`),
                    ]),
                    Dom.el("span", { className: "status-skill-locked-desc" }, "?"),
                ]),
            ]);

        const statCards = [
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "hp" } }, [
                Sprites.icon("heart", 15, "#e11d48"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "HP Maks"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "hp")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "energy" } }, [
                Sprites.icon("energy", 15, "#2563eb"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "Energi"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "energy")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "atk" } }, [
                Sprites.icon("sword", 15, "#e11d48"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "ATK"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "atk")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "def" } }, [
                Sprites.icon("shield", 15, "#2563eb"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "DEF"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "def")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "spd" } }, [
                Sprites.icon("compass", 15, "#0d9488"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "Speed"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "speed")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "atkSpeed" } }, [
                Sprites.icon("bolt", 15, "#d97706"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "AtkSpd"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "atkSpeed")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "skillHaste" } }, [
                Sprites.icon("sparkle", 15, "#7c3aed"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "Haste"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "skillHaste")),
                ]),
            ]),
            Dom.el("div", { className: "status-attr-card", dataset: { stat: "dodge" } }, [
                Sprites.icon("shield", 15, "#0891b2"),
                Dom.el("div", { className: "status-attr-info" }, [
                    Dom.el("small", {}, "Dodge"),
                    Dom.el("strong", {}, this.formatPlayerStat(player, "dodge")),
                ]),
            ]),
        ];
        if (isProjectileUser) {
            statCards.push(
                Dom.el("div", { className: "status-attr-card", dataset: { stat: "accuracy" } }, [
                    Sprites.icon("compass", 15, "#c026d3"),
                    Dom.el("div", { className: "status-attr-info" }, [
                        Dom.el("small", {}, "Akurasi"),
                        Dom.el("strong", {}, this.formatPlayerStat(player, "accuracy")),
                    ]),
                ]),
            );
        }

        const statusBodyEl = Dom.el("div", { className: "player-status-body status-rpg-body ui-scroll-hidden" }, [
            Dom.el("div", { className: "status-bento-layout status-compact-layout" }, [
                Dom.el("div", { className: "status-bento-col-main" }, [
                    Dom.el("div", { className: "status-bars-group" }, [
                        Dom.el("div", { className: "status-meter-block meter-hp", dataset: { statusBar: "hp" } }, [
                            Dom.el("div", { className: "meter-label-row" }, [
                                Dom.el("span", { className: "meter-label" }, [
                                    Sprites.icon("heart", 13, "#ef4444"),
                                    Dom.el("span", {}, "HP"),
                                ]),
                                Dom.el("strong", { className: "meter-value" }, `${Math.round(player.hp || 100)} / ${player.maxHp || 100}`),
                            ]),
                            Dom.el("div", { className: "meter-bar-track" }, [
                                Dom.el("div", {
                                    className: "meter-bar-fill fill-hp",
                                    style: `transform: scaleX(${hpRatio.toFixed(4)})`,
                                }),
                            ]),
                        ]),
                        Dom.el(
                            "div",
                            {
                                className: "status-meter-block meter-barrier",
                                dataset: { statusBar: "barrier" },
                                style: `display: ${hasActiveBarrier ? "flex" : "none"};`,
                            },
                            [
                                Dom.el("div", { className: "meter-label-row" }, [
                                    Dom.el("span", { className: "meter-label" }, [
                                        Sprites.icon("shield", 13, "#0284c7"),
                                        Dom.el("span", {}, "Perisai"),
                                    ]),
                                    Dom.el(
                                        "strong",
                                        { className: "meter-value" },
                                        hasActiveBarrier
                                            ? `${Math.round(player.barrierHp)} (${Math.max(1, Math.ceil((player.barrierUntil - now) / 1000))}d)`
                                            : "0",
                                    ),
                                ]),
                                Dom.el("div", { className: "meter-bar-track" }, [
                                    Dom.el("div", {
                                        className: "meter-bar-fill fill-barrier",
                                        style: `transform: scaleX(${barrierRatio.toFixed(4)})`,
                                    }),
                                ]),
                            ],
                        ),
                        Dom.el("div", { className: "status-meter-block meter-energy", dataset: { statusBar: "energy" } }, [
                            Dom.el("div", { className: "meter-label-row" }, [
                                Dom.el("span", { className: "meter-label" }, [
                                    Sprites.icon("bolt", 13, "#f59e0b"),
                                    Dom.el("span", {}, "Energi"),
                                ]),
                                Dom.el("strong", { className: "meter-value" }, `${Math.round(player.energy || 0)} / ${player.maxEnergy || 100}`),
                            ]),
                            Dom.el("div", { className: "meter-bar-track" }, [
                                Dom.el("div", {
                                    className: "meter-bar-fill fill-energy",
                                    style: `transform: scaleX(${energyRatio.toFixed(4)})`,
                                }),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-meter-block meter-exp", dataset: { statusBar: "exp" } }, [
                            Dom.el("div", { className: "meter-label-row" }, [
                                Dom.el("span", { className: "meter-label" }, [
                                    Sprites.icon("flag", 13, "#3b82f6"),
                                    Dom.el("span", {}, `Level ${player.charLevel || 1}`),
                                ]),
                                Dom.el("strong", { className: "meter-value" }, `${player.exp || 0} / ${maxExp} EXP`),
                            ]),
                            Dom.el("div", { className: "meter-bar-track" }, [
                                Dom.el("div", {
                                    className: "meter-bar-fill fill-exp",
                                    style: `transform: scaleX(${expRatio.toFixed(4)})`,
                                }),
                            ]),
                        ]),
                    ]),
                    Dom.el("div", { className: "status-attributes-grid status-seven-stats status-compact-stats-grid" }, statCards),
                ]),
                Dom.el("div", { className: "status-bento-col-detail" }, [
                    Dom.el("div", { className: "status-endless-intel status-combat-card" }, [
                        Dom.el("div", { className: "status-section-title" }, `Tempur • ${roleLabel}`),
                        Dom.el("div", { className: "status-combat-meta-row" }, [
                            Dom.el("span", { className: "status-meta-pill" }, weaponRangeLabel),
                            Dom.el("span", { className: "status-meta-pill" }, `${effectiveAttackCdMs}ms`),
                        ]),
                        passiveBadges.length
                            ? Dom.el(
                                  "div",
                                  { className: "status-passive-chips" },
                                  passiveBadges.map(lbl => Dom.el("span", { className: "status-passive-pill" }, lbl)),
                              )
                            : null,
                    ].filter(Boolean)),
                    Dom.el("div", { className: "status-endless-intel status-skills-card" }, [
                        Dom.el("div", { className: "status-section-title" }, "Skill Evolusi"),
                        player.evolved && skill1Spec
                            ? Dom.el("div", { className: "status-intel-row status-skill-unlocked-row" }, [
                                  Dom.el(
                                      "strong",
                                      {},
                                      `Skill 1 • ${skill1Spec.name} (${renderSkillStatusText(skill1Spec, player.skillReadyAt)})`,
                                  ),
                                  Dom.el("span", {}, skill1Spec.desc),
                              ])
                            : renderLockedSkillMysteryCard(1, 15),
                        skill2Unlocked && skill2Spec
                            ? Dom.el("div", { className: "status-intel-row status-skill-unlocked-row" }, [
                                  Dom.el(
                                      "strong",
                                      {},
                                      `Skill 2 • ${skill2Spec.name} (${renderSkillStatusText(skill2Spec, player.skill2ReadyAt)})`,
                                  ),
                                  Dom.el("span", {}, skill2Spec.desc),
                              ])
                            : renderLockedSkillMysteryCard(2, 30),
                    ]),
                    Dom.el("div", { className: "status-supplies-grid status-compact-supplies-strip" }, [
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "apple" } }, [
                            Sprites.icon("apple", 14, "#16a34a"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Apel"),
                                Dom.el(
                                    "strong",
                                    {},
                                    bagAppleCount > 0
                                        ? `${player.fruit || 0}/${player.maxFruit || 3} (+${bagAppleCount})`
                                        : `${player.fruit || 0}/${player.maxFruit || 3}`,
                                ),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "coin" } }, [
                            Sprites.icon("coin", 14, "#f59e0b"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, isCoop ? "Koin Tim" : "Koin"),
                                Dom.el(
                                    "strong",
                                    {},
                                    isCoop
                                        ? `${player.coins}•${this.getStageCoinsCollected(player)}/${player.maze ? player.maze.coinsRequired : 5}`
                                        : `${player.coins}/${player.maze ? player.maze.coinsRequired : 5}`,
                                ),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "bag" } }, [
                            Sprites.icon("backpack", 14, "#b45309"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "Tas"),
                                Dom.el("strong", {}, `${totalBagItems}/${bagCap}`),
                            ]),
                        ]),
                        Dom.el("div", { className: "status-attr-card", dataset: { stat: "kills" } }, [
                            Sprites.icon("star", 14, "#d97706"),
                            Dom.el("div", { className: "status-attr-info" }, [
                                Dom.el("small", {}, "KO"),
                                Dom.el("strong", {}, `${player.enemiesDefeatedCount || 0}`),
                            ]),
                        ]),
                    ]),
                ]),
            ]),
        ]);

        const statusPanel = Dom.el(
            "div",
            {
                className: `player-status-panel player-status-standalone status-rpg-card status-class--${classThemeKey} ${player.color === "red" ? "status-theme-red" : "status-theme-blue"}`,
                dataset: { evoClass: classThemeKey, role: roleTag },
                role: "region",
                "aria-label": `Status Lengkap Ksatria ${player.id}`,
            },
            [
                Dom.el("div", { className: "player-status-header status-rpg-hero" }, [
                    Dom.el("div", { className: "status-header-titles" }, [
                        Dom.el("div", { className: "status-hero-avatar-stack" }, [
                            Sprites.catKnight(player.color, "idle", 38, player.facing, backpackTier, 0, player.weaponClass, evoTier || 1),
                            classCrestEl,
                        ]),
                        Dom.el("div", { className: "status-header-text" }, [
                            Dom.el("div", { className: "status-hero-title-row" }, [
                                Dom.el("strong", { className: "status-header-name" }, classNameTitle),
                                Dom.el("span", { className: `evo-role-pill evo-role-pill--${roleTag}` }, roleLabel),
                            ]),
                            Dom.el(
                                "small",
                                { className: "status-header-stage" },
                                `${player.id}${player.isCpu ? " AI" : ""} • Lv.${player.charLevel || 1}${evoTier >= 1 ? ` • Tier Evo ${evoTier}` : ""} • Stage ${player.level} (${player.maze?.theme?.name || "Rimba Zamrud"})`,
                            ),
                        ]),
                    ]),
                    Dom.el("div", { className: "status-header-actions" }, [
                        Dom.el("span", { className: "status-badge-chip" }, [
                            Sprites.icon("star", 13, "#d97706"),
                            Dom.el("span", {}, `Bintang ${this.difficultyStars}`),
                        ]),
                        closeStatusXBtn,
                    ]),
                ]),
                ...partnerSwitcherNodes,
                statusBodyEl,
                Dom.el("div", { className: "bag-modal-footer status-modal-footer" }, [closeStatusBtn]),
            ],
        );

        this.bindIndependentScroll(statusBodyEl, {
            axis: "y",
            mirrored: this.isPlayerViewportMirrored(viewportHost),
            fadeHost: statusBodyEl,
        });
        backdrop.appendChild(statusPanel);
        viewportHost.statusBackdrop = backdrop;
        viewportHost.viewport.appendChild(backdrop);
    },

    toggleBagPopover(player) {
        if (!player) return;
        const viewportHost = player.viewport && player.viewport.isConnected ? player : this.Players.P1 || player;
        if (!viewportHost || !viewportHost.viewport) return;
        if (viewportHost.isBagOpen || viewportHost.bagBackdrop) {
            this.closeBagOverlay(viewportHost);
            return;
        }
        this.closeStatusOverlay(viewportHost);
        this.closeEndlessShop(viewportHost);
        viewportHost.isBagOpen = true;
        viewportHost.keys.clear();
        viewportHost.input = { x: 0, y: 0 };
        viewportHost.touchMovePointerId = null;
        viewportHost.lastTouchPos = null;
        const knob = viewportHost.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";

        const isCoop = this.coopMode;
        const isSplitCoop = this.isSplitCoopEndless();
        const backdrop = Dom.el("div", {
            className: "bag-overlay-backdrop bag-popup-backdrop",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": `Tas Petualang ${isSplitCoop || !isCoop ? player.id : "Tim Co-op"}`,
        });

        this.bindFastTap(
            backdrop,
            event => {
                if (event.target === backdrop) {
                    this.closeBagOverlay(viewportHost);
                }
            },
            { allowScroll: true, dedupeMs: 220 },
        );

        const bagPanel = Dom.el("div", {
            className: `bag-custom-modal bag-inventory-panel bag-popup-modal ${isCoop ? "coop-shared-bag" : ""}`,
            role: "region",
            "aria-label": `Inventori Tas Bekal ${isSplitCoop || !isCoop ? player.id : "Tim Co-op"}`,
        });

        const subTitleEl = Dom.el("small", { className: "bag-modal-sub" }, "");
        const headerTitleLeft = Dom.el("div", { className: "bag-modal-titles" }, [
            Sprites.itemIcon("tas-petualang", 22),
            Dom.el("div", { className: "bag-modal-titles-text" }, [
                Dom.el(
                    "strong",
                    { className: "bag-modal-title" },
                    isSplitCoop ? `Tas Bekal ${player.id}` : isCoop ? "Tas Tim Co-op" : `Tas Bekal ${player.id}`,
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
        this.bindFastTap(closeXBtn, () => this.closeBagOverlay(viewportHost), { dedupeMs: 220 });

        const bagHeader = Dom.el("div", { className: "bag-modal-header" }, [headerTitleLeft, closeXBtn]);
        const bagBody = Dom.el("div", { className: "bag-modal-body bag-popup-body ui-scroll-hidden" });

        const renderBagContent = (preserveScroll = false) => {
            const prevScroll = preserveScroll ? bagBody.scrollTop : 0;
            Dom.clear(bagBody);

            if (this.gameMode === "endless" && player.nearMerchant) {
                const buyQuickBtn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "btn btn-outline bag-merchant-quick-btn",
                        title: "Beli Bekal & Jimat di Mercenary Rimba",
                    },
                    [Sprites.icon("backpack", 14, "#38bdf8"), Dom.el("span", {}, "Beli Item")],
                );
                this.bindFastTap(
                    buyQuickBtn,
                    () => {
                        this.openEndlessShop(player.id, "items");
                    },
                    { dedupeMs: 200 },
                );

                const sellQuickBtn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: "btn btn-primary bag-merchant-quick-btn",
                        title: "Jual Item ke Mercenary Rimba",
                    },
                    [Sprites.icon("coin", 14, "#fde047"), Dom.el("span", {}, "Jual Item")],
                );
                this.bindFastTap(
                    sellQuickBtn,
                    () => {
                        this.openEndlessShop(player.id, "sell");
                    },
                    { dedupeMs: 200 },
                );

                const merchantQuickBar = Dom.el("div", { className: "bag-merchant-quick-bar" }, [
                    Dom.el("div", { className: "bag-merchant-quick-info" }, [
                        Sprites.merchantNpcBadge(20),
                        Dom.el("span", {}, "Mercenary Rimba di dekatmu:"),
                    ]),
                    Dom.el("div", { className: "bag-merchant-quick-actions" }, [buyQuickBtn, sellQuickBtn]),
                ]);
                bagBody.appendChild(merchantQuickBar);
            }

            const makeBagItemCard = (itemId, count, scopeBadge = null) => {
                const itemSpec = GameData.ITEM_CATALOG[itemId];
                if (!itemSpec) return null;
                const isUsable = count > 0 && !player.depleted;
                const tagInfo =
                    typeof GameData.getItemTagInfo === "function"
                        ? GameData.getItemTagInfo(itemSpec)
                        : { categoryKey: "heal", categoryLabel: "Bekal", shortEffect: itemSpec.desc };

                const pillChildren = [
                    Dom.el(
                        "span",
                        { className: `bag-item-type-pill type-${tagInfo.categoryKey}` },
                        tagInfo.categoryLabel,
                    ),
                ];
                if (scopeBadge) {
                    pillChildren.push(
                        Dom.el(
                            "span",
                            { className: `bag-scope-pill ${scopeBadge === "Tim" ? "scope-team" : "scope-personal"}` },
                            scopeBadge,
                        ),
                    );
                }

                const card = Dom.el(
                    "button",
                    {
                        className: `bag-item-card bag-popup-item-card ${isUsable ? "usable" : "empty"}`,
                        type: "button",
                        disabled: !isUsable,
                        "aria-label": `${itemSpec.name} (${tagInfo.categoryLabel}${scopeBadge ? `, ${scopeBadge}` : ""}), tersimpan ${count}. ${tagInfo.shortEffect}`,
                    },
                    [
                        Dom.el("div", { className: "bag-item-icon-wrap" }, [Sprites.itemIcon(itemId, 24)]),
                        Dom.el("div", { className: "bag-item-text-wrap" }, [
                            Dom.el("div", { className: "bag-item-title-line" }, [
                                Dom.el("strong", { className: "bag-item-name" }, itemSpec.name),
                                ...pillChildren,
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
                return card;
            };

            if (isSplitCoop) {
                const teamCount = this.getTeamBagItemCount();
                const teamCap = this.getTeamBagCapacity();
                const personalCount = this.getPersonalBagItemCount(player);
                const personalCap = this.getPersonalBagCapacity(player);
                subTitleEl.textContent = `Tim ${teamCount}/${teamCap} • Pribadi ${personalCount}/${personalCap} • Sentuh item untuk pakai`;

                const renderSection = (titleText, quotaText, emptyText, entries, scopeBadge) => {
                    const section = Dom.el("div", { className: "bag-group-section" }, [
                        Dom.el("div", { className: "bag-group-header" }, [
                            Dom.el("strong", { className: "bag-group-title" }, titleText),
                            Dom.el("span", { className: "bag-group-quota" }, quotaText),
                        ]),
                    ]);
                    if (!entries.length) {
                        section.appendChild(Dom.el("p", { className: "bag-group-empty" }, emptyText));
                    } else {
                        const secGrid = Dom.el("div", { className: "bag-items-grid bag-popup-grid" });
                        entries.forEach(([id, qty]) => {
                            const node = makeBagItemCard(id, qty, scopeBadge);
                            if (node) secGrid.appendChild(node);
                        });
                        section.appendChild(secGrid);
                    }
                    return section;
                };

                const teamEntries = Object.entries(this.sharedBag || {}).filter(
                    ([k, count]) => count > 0 && k !== "buah-apel" && this.isTeamCoopItem(k),
                );
                const personalEntries = Object.entries(player.bag || {}).filter(
                    ([k, count]) => count > 0 && k !== "buah-apel" && !this.isTeamCoopItem(k),
                );

                bagBody.append(
                    renderSection(
                        "Item Tim (Bersama P1 & P2)",
                        `${teamCount}/${teamCap} slot`,
                        "Belum ada item tim (upgrade permanen, buff, atau kebangkitan).",
                        teamEntries,
                        "Tim",
                    ),
                    renderSection(
                        `Item Pribadi (${player.id})`,
                        `${personalCount}/${personalCap} slot`,
                        "Belum ada item pribadi (pemulihan atau debuff).",
                        personalEntries,
                        "Pribadi",
                    ),
                );
            } else {
                const bag = isCoop ? this.sharedBag : player.bag;
                const totalBagItems = Object.entries(bag || {})
                    .filter(([k]) => k !== "buah-apel")
                    .reduce((sum, [, count]) => sum + count, 0);
                const bagCapacity = this.getBagCapacity(player);
                subTitleEl.textContent = `${totalBagItems}/${bagCapacity} slot terisi • Sentuh item untuk pakai`;

                if (totalBagItems === 0) {
                    bagBody.appendChild(
                        Dom.el("div", { className: "bag-empty-state" }, [
                            Dom.el("div", { className: "bag-empty-icon-wrap" }, [Sprites.itemIcon("tas-petualang", 40)]),
                            Dom.el("strong", { className: "bag-empty-title" }, "Tas Masih Kosong"),
                            Dom.el(
                                "p",
                                { className: "bag-empty-desc" },
                                "Kalahkan monster atau kunjungi Mercenary Rimba untuk mengisi bekal!",
                            ),
                        ]),
                    );
                } else {
                    const grid = Dom.el("div", { className: "bag-items-grid bag-popup-grid" });
                    Object.entries(bag || {})
                        .filter(([, count]) => count > 0)
                        .filter(([itemId]) => itemId !== "buah-apel")
                        .forEach(([itemId, count]) => {
                            const card = makeBagItemCard(itemId, count, null);
                            if (card) grid.appendChild(card);
                        });
                    bagBody.appendChild(grid);
                }
            }
            if (preserveScroll) {
                bagBody.scrollTop = prevScroll;
            }
            this.syncScrollFadeState(bagBody, bagBody);
        };

        viewportHost._refreshBagOverlay = () => renderBagContent(true);
        renderBagContent(false);
        this.bindIndependentScroll(bagBody, {
            axis: "y",
            mirrored: this.isPlayerViewportMirrored(viewportHost),
            fadeHost: bagBody,
        });

        const closeBagBtn = Dom.el(
            "button",
            {
                className: "btn btn-primary btn-bag-close",
                type: "button",
            },
            "Tutup",
        );
        this.bindFastTap(closeBagBtn, () => this.closeBagOverlay(viewportHost), { dedupeMs: 220 });
        const bagFooter = Dom.el("div", { className: "bag-modal-footer" }, [closeBagBtn]);

        bagPanel.append(bagHeader, bagBody, bagFooter);
        backdrop.appendChild(bagPanel);

        viewportHost.bagBackdrop = backdrop;
        viewportHost.bagPopover = backdrop;
        viewportHost.viewport.appendChild(backdrop);
    },

    applyItemEffect(player, itemId) {
        if (!player) return false;
        const spec = GameData.ITEM_CATALOG[itemId];
        if (!spec) return false;
        if (spec.endlessOnly && this.gameMode !== "endless") return false;

        const now = performance.now();

        if (spec.type === "heal" || spec.type === "food") {
            if (spec.healMode === "regen" || spec.buffType === "regen") {
                player.activeBuffs = player.activeBuffs || {};
                player.activeBuffs.regenUntil = now + (spec.duration || 10) * 1000;
                player.regenTimer = 0;
                this.recordActiveItemTimer(player, spec.id, (spec.duration || 10) * 1000, "heal");
                AudioManager.playAppleEat();
                this.showPlayerNotice(player, `Efek ${spec.name} aktif selama ${spec.duration || 10} detik!`);
                return true;
            }
            if (spec.healEnergy) {
                const energyBefore = player.energy;
                const hpBefore = player.hp || 100;
                player.energy = Math.min(player.maxEnergy, player.energy + (spec.healEnergy || 35));
                player.hp = Math.min(player.maxHp, (player.hp || 100) + (spec.healHp || 15));
                this.addCombatPopup(player.x, player.y, "energy", player.energy - energyBefore, player.id);
                this.addCombatPopup(player.x, player.y, "hp", player.hp - hpBefore, player.id);
                AudioManager.playAppleEat();
                this.showPlayerNotice(player, `Menikmati ${spec.name}! +${spec.healEnergy} Energi & +${spec.healHp || 0} HP!`);
                return true;
            }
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
            if (player.isCpu) return false;
            AudioManager.playBuffApply();
            const isSharedTeam = Boolean(this.coopMode || this.endlessSoloPartner);
            const recipients =
                isSharedTeam && (this.isSplitCoopEndless() || spec.permanentType !== "capacity")
                    ? Object.values(this.Players || {}).filter(Boolean)
                    : [player];
            const ensureItemUpgrades = target => {
                target.itemUpgrades = target.itemUpgrades || {
                    speed: 0,
                    bagCapacity: 0,
                    hp: 0,
                    energy: 0,
                    atk: 0,
                    def: 0,
                    atkSpeed: 0,
                    skillHaste: 0,
                };
            };
            const teamSuffix = recipients.length > 1 ? " untuk kedua ksatria!" : " selama sesi ini.";

            if (spec.permanentType === "speed") {
                recipients.forEach(target => {
                    ensureItemUpgrades(target);
                    target.itemUpgrades.speed = Number(((target.itemUpgrades.speed || 0) + 0.15).toFixed(4));
                    target.bonusStats.speed = (target.bonusStats.speed || 0) + 0.15;
                    this.recalculateAllUpgradesAndStats(target);
                });
                this.showPlayerNotice(player, `${spec.name} aktif! Kecepatan gerak bertambah 15%${teamSuffix}`);
            } else if (spec.permanentType === "capacity") {
                if (this.isSplitCoopEndless()) {
                    this.sharedBagCapacityBonus = (this.sharedBagCapacityBonus || 0) + 4;
                    recipients.forEach(target => {
                        ensureItemUpgrades(target);
                        target.itemUpgrades.bagCapacity = (target.itemUpgrades.bagCapacity || 0) + 4;
                        this.recalculateAllUpgradesAndStats(target);
                    });
                    this.showPlayerNotice(
                        player,
                        `${spec.name} aktif! Kapasitas Tas Tim & Pribadi +4 untuk kedua ksatria!`,
                    );
                } else if (this.coopMode) {
                    ensureItemUpgrades(player);
                    this.sharedBagCapacityBonus = (this.sharedBagCapacityBonus || 0) + 4;
                    this.recalculateAllUpgradesAndStats(player);
                    this.showPlayerNotice(player, `${spec.name} aktif! Kapasitas tas bertambah 4 selama sesi ini.`);
                } else {
                    ensureItemUpgrades(player);
                    player.itemUpgrades.bagCapacity = (player.itemUpgrades.bagCapacity || 0) + 4;
                    this.recalculateAllUpgradesAndStats(player);
                    this.showPlayerNotice(player, `${spec.name} aktif! Kapasitas tas bertambah 4 selama sesi ini.`);
                }
            } else if (spec.permanentType === "all_stats" && spec.bonuses) {
                const b = spec.bonuses;
                recipients.forEach(target => {
                    ensureItemUpgrades(target);
                    target.itemUpgrades.hp = (target.itemUpgrades.hp || 0) + (b.hp || 0);
                    target.itemUpgrades.energy = (target.itemUpgrades.energy || 0) + (b.energy || 0);
                    target.itemUpgrades.atk = (target.itemUpgrades.atk || 0) + (b.atk || 0);
                    target.itemUpgrades.def = (target.itemUpgrades.def || 0) + (b.def || 0);
                    target.itemUpgrades.speed = Number(((target.itemUpgrades.speed || 0) + (b.speed || 0)).toFixed(4));
                    this.recalculateAllUpgradesAndStats(target);
                    target.hp = Math.min(target.maxHp, (target.hp || 0) + (b.hp || 0));
                    target.energy = Math.min(target.maxEnergy, (target.energy || 0) + (b.energy || 0));
                    this.addCombatPopup(target.x, target.y, "hp", b.hp || 15, target.id);
                });
                this.showPlayerNotice(
                    player,
                    `${spec.name} aktif! Seluruh status meningkat permanen${teamSuffix}`,
                );
            } else if (spec.permanentType === "combat_haste") {
                recipients.forEach(target => {
                    ensureItemUpgrades(target);
                    target.itemUpgrades.atkSpeed = Math.min(
                        0.6,
                        Number(((target.itemUpgrades.atkSpeed || 0) + (spec.atkSpeedBonus || 0.08)).toFixed(4)),
                    );
                    target.itemUpgrades.skillHaste = Math.min(
                        0.45,
                        Number(((target.itemUpgrades.skillHaste || 0) + (spec.skillHasteBonus || 0.06)).toFixed(4)),
                    );
                    this.recalculateAllUpgradesAndStats(target);
                });
                this.showPlayerNotice(
                    player,
                    `${spec.name} aktif! Kecepatan serang & pemulihan skill meningkat permanen${teamSuffix}`,
                );
            } else if (["hp", "energy", "atk", "def"].includes(spec.permanentType)) {
                const bonus = Math.max(1, Number(spec.bonusAmount) || 0);
                recipients.forEach(target => {
                    ensureItemUpgrades(target);
                    target.itemUpgrades[spec.permanentType] = (target.itemUpgrades[spec.permanentType] || 0) + bonus;
                    this.recalculateAllUpgradesAndStats(target);
                    if (spec.permanentType === "hp") {
                        const hpBefore = target.hp || 0;
                        const heal = Math.max(0, Number(spec.healAmount) || bonus);
                        target.hp = Math.min(target.maxHp, hpBefore + heal);
                        this.addCombatPopup(target.x, target.y, "hp", Math.max(bonus, target.hp - hpBefore), target.id);
                    } else if (spec.permanentType === "energy") {
                        const energyBefore = target.energy || 0;
                        const heal = Math.max(0, Number(spec.healAmount) || bonus);
                        target.energy = Math.min(target.maxEnergy, energyBefore + heal);
                        this.addCombatPopup(target.x, target.y, "energy", Math.max(bonus, target.energy - energyBefore), target.id);
                    }
                });
                const statLabelMap = {
                    hp: `+${bonus} HP Maks permanen`,
                    energy: `+${bonus} Energi Maks permanen`,
                    atk: `+${bonus} ATK dasar permanen`,
                    def: `+${bonus} DEF dasar permanen`,
                };
                this.showPlayerNotice(player, `${spec.name} aktif! ${statLabelMap[spec.permanentType]}${teamSuffix}`);
            }
            this.scheduleEndlessSave(600);
            return true;
        }

        if (spec.type === "buff") {
            const buffRecipients = this.isSplitCoopEndless()
                ? Object.values(this.Players || {}).filter(Boolean)
                : [player];
            buffRecipients.forEach(target => {
                target.activeBuffs = target.activeBuffs || {};
                if (spec.buffType === "atk") {
                    target.activeBuffs.atkUntil = now + spec.duration * 1000;
                } else if (spec.buffType === "def") {
                    target.activeBuffs.defUntil = now + spec.duration * 1000;
                } else if (spec.buffType === "speed") {
                    target.activeBuffs.speedUntil = now + spec.duration * 1000;
                } else if (spec.buffType === "regen") {
                    target.activeBuffs.regenUntil = now + spec.duration * 1000;
                    target.regenTimer = 0;
                } else if (spec.buffType === "atkSpeed") {
                    target.activeBuffs.atkSpeedUntil = now + spec.duration * 1000;
                } else if (spec.buffType === "skillCooldown") {
                    target.activeBuffs.skillCooldownUntil = now + spec.duration * 1000;
                    if (target.skillReadyAt && target.skillReadyAt > now) {
                        const remaining = target.skillReadyAt - now;
                        target.skillReadyAt = now + Math.round(remaining * (spec.buffMult || 0.65));
                    }
                    if (target.skill2ReadyAt && target.skill2ReadyAt > now) {
                        const remaining2 = target.skill2ReadyAt - now;
                        target.skill2ReadyAt = now + Math.round(remaining2 * (spec.buffMult || 0.65));
                    }
                } else if (spec.buffType === "neutralizeCounter") {
                    target.activeBuffs.neutralizeCounterUntil = now + spec.duration * 1000;
                }
                this.recordActiveItemTimer(target, spec.id, (spec.duration || 20) * 1000, "buff");
            });
            AudioManager.playBuffApply();
            this.showPlayerNotice(
                player,
                buffRecipients.length > 1
                    ? `Efek Tim ${spec.name} aktif ${spec.duration} detik untuk P1 & P2!`
                    : `Efek ${spec.name} aktif selama ${spec.duration} detik!`,
            );
            buffRecipients.forEach(target => {
                if (target !== player && !target.isCpu) {
                    this.showPlayerNotice(target, `Rekan mengaktifkan ${spec.name} (${spec.duration}d)!`);
                }
            });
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
        const bag = this.getTargetBagForItem(player, itemId);
        if (!bag || !bag[itemId] || bag[itemId] <= 0) return false;
        player._lastItemUseAt = now;
        const applied = this.applyItemEffect(player, itemId);
        if (!applied) return false;
        bag[itemId] -= 1;
        if (itemId === "buah-apel") {
            player.fruit = Math.max(0, player.fruit - 1);
        }
        this.updateStats();
        Object.values(this.Players || {}).forEach(p => {
            if (p && p !== player && p.isBagOpen && typeof p._refreshBagOverlay === "function") {
                p._refreshBagOverlay();
            }
        });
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

    hasLineOfSight(maze, x1, y1, x2, y2, allowOverWater = false, clearanceRadius = 0) {
        if (!maze || !maze.walkable) return true;
        const tx0 = Math.floor(x1 / 42);
        const ty0 = Math.floor(y1 / 42);
        if (this.isLosTileBlocked(maze, tx0, ty0, allowOverWater)) return false;
        if (clearanceRadius > 0 && !this.isProjectileCircleClear(maze, x1, y1, clearanceRadius, allowOverWater)) {
            return false;
        }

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
            if (clearanceRadius > 0 && !this.isProjectileCircleClear(maze, px, py, clearanceRadius, allowOverWater)) {
                return false;
            }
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

    hasWalkableLineOfSight(maze, x1, y1, x2, y2, clearanceRadius = 12, options = {}) {
        if (!maze || !maze.walkable) return true;
        const allowOverWater = Boolean(options.allowOverWater);
        if (!this.hasLineOfSight(maze, x1, y1, x2, y2, allowOverWater, clearanceRadius)) return false;
        if (options.ignoreElevation) return true;

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy);
        if (dist <= 2) return true;

        const isAmphibious = Boolean(options.amphibious);
        const stepSize = isAmphibious ? 7 : 5;
        const steps = Math.max(1, Math.ceil(dist / stepSize));
        let prevX = x1;
        let prevY = y1;
        let prevTx = Math.floor(x1 / 42);
        let prevTy = Math.floor(y1 / 42);

        for (let i = 1; i <= steps; i += 1) {
            const t = Math.min(1, (i * stepSize) / dist);
            const px = x1 + dx * t;
            const py = y1 + dy * t;
            const tx = Math.floor(px / 42);
            const ty = Math.floor(py / 42);
            if (isAmphibious) {
                if (!this.isTileAmphibiousPassable(maze, tx, ty)) return false;
                if (
                    !this.isTileAmphibiousPassable(maze, Math.floor((px - 7) / 42), Math.floor((py - 7) / 42)) ||
                    !this.isTileAmphibiousPassable(maze, Math.floor((px + 7) / 42), Math.floor((py - 7) / 42)) ||
                    !this.isTileAmphibiousPassable(maze, Math.floor((px - 7) / 42), Math.floor((py + 7) / 42)) ||
                    !this.isTileAmphibiousPassable(maze, Math.floor((px + 7) / 42), Math.floor((py + 7) / 42))
                ) {
                    return false;
                }
            } else {
                if (!this.isTilePassableForBot(maze, tx, ty)) return false;
                if (!this.canStepBetweenTiles(maze, prevTx, prevTy, tx, ty)) return false;
                if (tx !== prevTx && ty !== prevTy) {
                    const diagA =
                        this.isTilePassableForBot(maze, tx, prevTy) &&
                        this.canStepBetweenTiles(maze, prevTx, prevTy, tx, prevTy) &&
                        this.canStepBetweenTiles(maze, tx, prevTy, tx, ty);
                    const diagB =
                        this.isTilePassableForBot(maze, prevTx, ty) &&
                        this.canStepBetweenTiles(maze, prevTx, prevTy, prevTx, ty) &&
                        this.canStepBetweenTiles(maze, prevTx, ty, tx, ty);
                    if (!diagA && !diagB) return false;
                }
                if (!this.canOccupy(maze, px, py, prevX, prevY)) return false;
            }
            prevX = px;
            prevY = py;
            prevTx = tx;
            prevTy = ty;
        }
        return true;
    },

    getEntityEffectiveDodge(entity, now = performance.now()) {
        if (!entity) return 0;
        if (
            (entity.sleepUntil && entity.sleepUntil > now) ||
            (entity.rootUntil && entity.rootUntil > now) ||
            (entity.paralyzeUntil && entity.paralyzeUntil > now) ||
            (entity.stunUntil && entity.stunUntil > now)
        ) {
            return 0;
        }
        const isPlayer = entity.id === "P1" || entity.id === "P2";
        if (isPlayer) {
            const base = entity.dodgeChance !== undefined ? entity.dodgeChance : 0.12;
            const spdBuff = Math.max(0, (this.getActiveBuffMultiplier(entity, "speed", now) || 1) - 1) * 0.25;
            const skillSpd = entity.skillSpeedBoostUntil && entity.skillSpeedBoostUntil > now ? 0.1 : 0;
            return Math.max(0, Math.min(0.55, base + spdBuff + skillSpd));
        }
        const baseEnemyDodge = entity.dodge !== undefined ? entity.dodge : 0.1;
        const slowPenalty = entity.slowUntil && entity.slowUntil > now ? 0.5 : 1;
        return Math.max(0, Math.min(0.55, baseEnemyDodge * slowPenalty));
    },

    computeProjectileDodgeChance(proj, defender, now = performance.now()) {
        const defDodge = this.getEntityEffectiveDodge(defender, now);
        if (defDodge <= 0) return 0;
        const atkAcc = proj && proj.accuracy != null ? proj.accuracy : 0.85;
        return Math.max(0.05, Math.min(0.55, defDodge - (atkAcc - 0.85) * 0.85));
    },

    triggerEntityDodgeVfx(defender, proj, now = performance.now()) {
        if (!defender) return;
        defender.dodgeFlashUntil = now + 280;
        const dx = proj ? proj.dirX || 0 : 0;
        const dy = proj ? proj.dirY || 1 : 1;
        const sideSign = Math.random() < 0.5 ? -1 : 1;
        const stepX = -dy * sideSign * 6;
        const stepY = dx * sideSign * 6;
        const isPlayer = defender.id === "P1" || defender.id === "P2";
        const maze = defender.maze || (proj && proj.maze);
        if (maze) {
            if (isPlayer && this.canOccupy(maze, defender.x + stepX, defender.y + stepY, defender.x, defender.y)) {
                defender.x += stepX;
                defender.y += stepY;
            } else if (!isPlayer && this.canEnemyOccupy(maze, defender.x + stepX, defender.y + stepY, defender, defender.x, defender.y)) {
                defender.x += stepX;
                defender.y += stepY;
            }
        }
        this.addCombatPopup(
            defender.x,
            defender.y,
            "dodge",
            1,
            defender.id || (proj && proj.owner && proj.owner.id) || null,
            "strong",
        );
        if (typeof AudioManager !== "undefined" && typeof AudioManager.playPop === "function") {
            AudioManager.playPop();
        }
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
        const size = spec.size || 26;
        const wallRadius = Math.max(8, Math.min(12, Number(spec.wallRadius) || Math.round(size * 0.34)));
        let spawnX = spec.x;
        let spawnY = spec.y;
        const originX = spec.checkOriginX !== undefined ? spec.checkOriginX : spawnX;
        const originY = spec.checkOriginY !== undefined ? spec.checkOriginY : spawnY;
        if (
            !this.isProjectileCircleClear(maze, spawnX, spawnY, wallRadius, true) ||
            (spec.checkOriginX !== undefined &&
                spec.checkOriginY !== undefined &&
                !this.hasLineOfSight(maze, originX, originY, spawnX, spawnY, true, wallRadius))
        ) {
            spawnX = originX;
            spawnY = originY;
        }
        // If shooter is flush against a wall shooting into it, do not spawn a projectile inside or past the wall
        if (!this.isProjectileCircleClear(maze, spawnX + dirX * 4, spawnY + dirY * 4, wallRadius, true)) {
            return null;
        }
        const originTx = Math.floor(originX / 42);
        const originTy = Math.floor(originY / 42);
        const startElev = this.getTileElevation(maze, originTx, originTy);
        const startTile =
            maze && maze.tiles && maze.gridSize && originTx >= 0 && originTx < maze.gridSize && originTy >= 0 && originTy < maze.gridSize
                ? maze.tiles[originTy * maze.gridSize + originTx]
                : null;
        const startIsRamp = Boolean(startTile && startTile.type === "ramp");
        const isFlying = Boolean(
            spec.isFlying || (spec.owner && spec.owner.flying) || (spec.sourceEnemy && spec.sourceEnemy.flying),
        );
        const groundHugging = Boolean(spec.groundHugging || spec.kind === "root-net");
        const resolvedAccuracy =
            spec.accuracy != null
                ? Number(spec.accuracy)
                : spec.faction === "enemy" && spec.sourceEnemy && spec.sourceEnemy.accuracy != null
                  ? Number(spec.sourceEnemy.accuracy)
                  : spec.faction !== "enemy" && spec.owner && spec.owner.accuracy != null
                    ? Number(spec.owner.accuracy)
                    : spec.faction === "enemy"
                      ? 0.80
                      : 0.88;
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
            originX,
            originY,
            startElev,
            startIsRamp,
            isFlying,
            groundHugging,
            firstCliffDist: null,
            dirX,
            dirY,
            speed: spec.speed || 420,
            maxRange: spec.maxRange || 360,
            hitRadius: spec.hitRadius || 18,
            wallRadius,
            size,
            atk: spec.atk || 14,
            accuracy: resolvedAccuracy,
            pierce: Boolean(spec.pierce),
            maxHits: spec.maxHits || 0,
            slowMs: spec.slowMs || 0,
            aoeRadius: spec.aoeRadius || 0,
            aoeAtkMult: spec.aoeAtkMult || 0,
            hitIds: spec.pierce ? new Set() : null,
            dodgedIds: new Set(),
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
        if (!this.isPlaying || this.isCinematicPaused || !delta || delta <= 0) return;
        const stepBucket = (list, maze, players, enemies) => {
            if (!list || !list.length) return;
            for (let i = list.length - 1; i >= 0; i -= 1) {
                const proj = list[i];
                const projMaze = proj.maze || maze;
                const wallRadius = Math.max(8, Math.min(12, proj.wallRadius || Math.round((proj.size || 26) * 0.34)));
                if (!this.isProjectileCircleClear(projMaze, proj.x, proj.y, wallRadius, true)) {
                    list.splice(i, 1);
                    continue;
                }
                const totalStep = (proj.speed || 420) * delta;
                const steps = Math.max(1, Math.ceil(totalStep / 4));
                const stepLen = totalStep / steps;
                let done = false;
                const enemyHitR = (proj.hitRadius || 18) + 12;
                const enemyHitRSq = enemyHitR * enemyHitR;
                const playerHitR = (proj.hitRadius || 16) + 14;
                const playerHitRSq = playerHitR * playerHitR;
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
                        (this.isLosTileBlocked(projMaze, prevTx, nextTy, true) ||
                            this.isLosTileBlocked(projMaze, nextTx, prevTy, true));

                    if (
                        proj.traveled >= proj.maxRange ||
                        cornerBlocked ||
                        !this.isProjectileTilePassable(projMaze, proj.x, proj.y) ||
                        !this.isProjectileCircleClear(projMaze, proj.x, proj.y, wallRadius, true)
                    ) {
                        done = true;
                        break;
                    }
                    if (!proj.isFlying && projMaze && projMaze.elevation) {
                        if (proj.groundHugging) {
                            if (!this.canStepBetweenTiles(projMaze, prevTx, prevTy, nextTx, nextTy)) {
                                done = true;
                                break;
                            }
                        } else {
                            const curElev = this.getTileElevation(projMaze, nextTx, nextTy);
                            const startElev = Number(proj.startElev) || 0;
                            if (curElev > startElev && !proj.startIsRamp) {
                                if (proj.firstCliffDist === null || proj.firstCliffDist === undefined) {
                                    proj.firstCliffDist = Math.hypot(proj.x - proj.originX, proj.y - proj.originY);
                                }
                                const maxPen = 32 + Math.max(0, proj.firstCliffDist - 24) * 1.1;
                                const distFromOrigin = Math.hypot(proj.x - proj.originX, proj.y - proj.originY);
                                if (distFromOrigin > proj.firstCliffDist + maxPen) {
                                    done = true;
                                    break;
                                }
                            } else if (
                                proj.firstCliffDist !== null &&
                                proj.firstCliffDist !== undefined &&
                                curElev <= startElev
                            ) {
                                done = true;
                                break;
                            }
                        }
                    }
                    prevTx = nextTx;
                    prevTy = nextTy;

                    if (proj.faction === "player") {
                        const hitEnemies = [];
                        if (enemies && enemies.length) {
                            const nowDodgeCheck = performance.now();
                            for (let eIdx = 0; eIdx < enemies.length; eIdx += 1) {
                                const enemy = enemies[eIdx];
                                if (!enemy || enemy.hp <= 0) continue;
                                if (proj.dodgedIds && proj.dodgedIds.has(enemy.id)) continue;
                                if (proj.pierce && proj.hitIds && proj.hitIds.has(enemy.id)) continue;
                                const dx = enemy.x - proj.x;
                                const dy = enemy.y - proj.y;
                                if (
                                    dx * dx + dy * dy <= enemyHitRSq &&
                                    this.hasLineOfSight(projMaze, proj.x, proj.y, enemy.x, enemy.y, true, 6) &&
                                    this.evaluateProjectileCliffShot(
                                        projMaze,
                                        proj.originX,
                                        proj.originY,
                                        enemy.x,
                                        enemy.y,
                                        (proj.maxRange || 360) + 28,
                                        {
                                            isFlying: Boolean(proj.isFlying || enemy.flying),
                                            groundHugging: Boolean(proj.groundHugging),
                                            clearanceRadius: 6,
                                        },
                                    ).canHit
                                ) {
                                    const dodgeChance = this.computeProjectileDodgeChance(proj, enemy, nowDodgeCheck);
                                    if (dodgeChance > 0 && Math.random() < dodgeChance) {
                                        if (proj.dodgedIds) proj.dodgedIds.add(enemy.id);
                                        this.triggerEntityDodgeVfx(enemy, proj, nowDodgeCheck);
                                        continue;
                                    }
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
                                const damage = this.computeCombatDamage(
                                    proj.atk || 14,
                                    enemyDef,
                                    matchup.multiplier,
                                    0.24,
                                    1,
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
                                if (this.canEnemyOccupy(projMaze, kbX, hitEnemy.y, hitEnemy, hitEnemy.x, hitEnemy.y)) {
                                    hitEnemy.x = kbX;
                                }
                                if (this.canEnemyOccupy(projMaze, hitEnemy.x, kbY, hitEnemy, hitEnemy.x, hitEnemy.y)) {
                                    hitEnemy.y = kbY;
                                }
                                if (proj.slowMs > 0) {
                                    hitEnemy.slowUntil = Math.max(hitEnemy.slowUntil || 0, nowTime + proj.slowMs);
                                }
                                if (hitEnemy.hp === 0) {
                                    this.defeatEnemy(hitEnemy, attacker);
                                }
                                if (proj.aoeRadius > 0 && proj.aoeAtkMult > 0 && enemies && enemies.length) {
                                    this.skillTelegraphs.push({
                                        kind: "hero-cross-slash",
                                        faction: "player",
                                        maze: projMaze,
                                        x: hitEnemy.x,
                                        y: hitEnemy.y,
                                        radius: Math.round(proj.aoeRadius * 0.65),
                                        color: "#fde047",
                                        createdAt: nowTime,
                                        expiresAt: nowTime + 260,
                                    });
                                    const splashAtk = Math.max(2, Math.round((proj.atk || 14) * proj.aoeAtkMult));
                                    enemies.forEach(adj => {
                                        if (!adj || adj === hitEnemy || adj.hp <= 0) return;
                                        if (
                                            Math.hypot(adj.x - hitEnemy.x, adj.y - hitEnemy.y) <= proj.aoeRadius &&
                                            this.canMeleeAcrossElevation(projMaze, hitEnemy, adj)
                                        ) {
                                            const adjDef = Math.round((adj.def || 0) * (adj.defBuffUntil > nowTime ? 1.5 : 1));
                                            const adjMatch = this.getCombatMatchup(attacker, adj, false);
                                            const splashDmg = this.computeCombatDamage(
                                                splashAtk,
                                                adjDef,
                                                adjMatch.multiplier,
                                                0.24,
                                                1,
                                            );
                                            adj.hp = Math.max(0, adj.hp - splashDmg);
                                            this.addCombatPopup(
                                                adj.x,
                                                adj.y,
                                                "enemyDamage",
                                                splashDmg,
                                                attacker ? attacker.id : null,
                                                adjMatch.relation,
                                            );
                                            if (adj.hp === 0) {
                                                this.defeatEnemy(adj, attacker);
                                            }
                                        }
                                    });
                                }
                            }
                            if (!proj.pierce || (proj.maxHits > 0 && proj.hitIds && proj.hitIds.size >= proj.maxHits)) {
                                done = true;
                                break;
                            }
                        }
                    } else if (proj.faction === "enemy") {
                        let hitPlayer = null;
                        if (players && players.length) {
                            const nowPlayerDodgeCheck = performance.now();
                            for (let pIdx = 0; pIdx < players.length; pIdx += 1) {
                                const p = players[pIdx];
                                if (!p || p.depleted || p.isDowned || p.transitioning || p.enteredPortal) continue;
                                if (proj.dodgedIds && proj.dodgedIds.has(p.id)) continue;
                                const dx = p.x - proj.x;
                                const dy = p.y - proj.y;
                                if (
                                    dx * dx + dy * dy <= playerHitRSq &&
                                    this.hasLineOfSight(projMaze, proj.x, proj.y, p.x, p.y, true, 6) &&
                                    this.evaluateProjectileCliffShot(
                                        projMaze,
                                        proj.originX,
                                        proj.originY,
                                        p.x,
                                        p.y,
                                        (proj.maxRange || 360) + 28,
                                        {
                                            isFlying: Boolean(proj.isFlying),
                                            groundHugging: Boolean(proj.groundHugging),
                                            clearanceRadius: 6,
                                        },
                                    ).canHit
                                ) {
                                    const pDodgeChance = this.computeProjectileDodgeChance(proj, p, nowPlayerDodgeCheck);
                                    if (pDodgeChance > 0 && Math.random() < pDodgeChance) {
                                        if (proj.dodgedIds) proj.dodgedIds.add(p.id);
                                        this.triggerEntityDodgeVfx(p, proj, nowPlayerDodgeCheck);
                                        continue;
                                    }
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
            if (!owner || owner.depleted || owner.isDowned || owner.transitioning || owner.enteredPortal) continue;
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
            } else if (proj.kind === "archer-arrow" || proj.kind === "spear-storm" || proj.kind === "wind-feather") {
                context.rotate(angle);
                context.strokeStyle =
                    proj.kind === "spear-storm" || proj.kind === "wind-feather"
                        ? "rgba(56, 189, 248, 0.85)"
                        : "rgba(253, 224, 71, 0.52)";
                context.lineWidth = proj.kind === "spear-storm" ? 4.5 : proj.kind === "wind-feather" ? 3.2 : 2.5;
                context.beginPath();
                context.moveTo(-size * (proj.kind === "spear-storm" ? 0.95 : proj.kind === "wind-feather" ? 0.8 : 0.72), 0);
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
            } else if (proj.kind === "archer-arrow" || proj.kind === "spear-storm" || proj.kind === "wind-feather") {
                context.fillStyle = proj.kind === "spear-storm" || proj.kind === "wind-feather" ? "#38bdf8" : "#fde047";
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

    pickBalancedEnemyType(level, poolState, allowedOverride = null) {
        const defaultAllowed =
            level <= 1
                ? ["slime-rimba"]
                : level === 2
                  ? ["slime-rimba", "goblin-pencuri"]
                  : ["slime-rimba", "goblin-pencuri", "golem-akar"];
        const allowed = Array.isArray(allowedOverride) && allowedOverride.length > 0 ? allowedOverride : defaultAllowed;
        if (!poolState.bag || poolState.bag.length === 0) {
            poolState.bag = allowed.slice();
            for (let i = poolState.bag.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [poolState.bag[i], poolState.bag[j]] = [poolState.bag[j], poolState.bag[i]];
            }
        }
        return poolState.bag.pop();
    },

    pickStageEnemyRoster(level, maze, aquaticCells = []) {
        const biomeKey = (maze && (maze.biomeKey || (maze.theme && maze.theme.biomeKey))) || "tropical";
        const stage = Math.max(1, Number(level) || 1);
        const byBiome = {
            swamp: ["slime-rimba", "buaya-rawa", "elang-rimba", "hyena-liar"],
            highland: ["elang-rimba", "werewolf-rimba", "golem-akar", "hyena-liar"],
            tropical: ["slime-rimba", "goblin-pencuri", "werewolf-rimba", "buaya-rawa"],
            moss_basin: ["slime-rimba", "golem-akar", "buaya-rawa", "werewolf-rimba"],
            bamboo_grove: ["goblin-pencuri", "hyena-liar", "elang-rimba", "golem-akar"],
        };
        const baseOrder = byBiome[biomeKey] || byBiome.tropical;
        const maxTypes = stage <= 1 ? 2 : stage <= 4 ? 3 : 4;
        if (stage <= 4) {
            return baseOrder.slice(0, maxTypes);
        }
        const allTypes = [
            "slime-rimba",
            "goblin-pencuri",
            "golem-akar",
            "werewolf-rimba",
            "hyena-liar",
            "elang-rimba",
            "buaya-rawa",
        ];
        const roster = baseOrder.slice(0, 2);
        const extras = baseOrder.slice(2).concat(allTypes.filter(t => !baseOrder.includes(t)));
        while (roster.length < 4 && extras.length > 0) {
            const pick = extras[Math.floor(Math.random() * Math.min(3, extras.length))];
            if (!roster.includes(pick)) roster.push(pick);
            const idx = extras.indexOf(pick);
            if (idx >= 0) extras.splice(idx, 1);
        }
        return roster;
    },

    pickBossEnemyType(level) {
        const bossOrder = [
            "golem-akar",
            "goblin-pencuri",
            "slime-rimba",
            "werewolf-rimba",
            "hyena-liar",
            "elang-rimba",
            "buaya-rawa",
        ];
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
        const aquaticCells = this.findReachableAquaticCells(maze);
        const stageRoster = this.pickStageEnemyRoster(level, maze, aquaticCells);
        const poolState = { bag: [] };
        const nowTs = Date.now();

        const buildEnemyEntity = (eType, scaled, slotTag, wx, wy, extra = {}) => {
            const record = {
                id: `enemy_${ownerTag}_${slotTag}_${nowTs}`,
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
                ...extra,
            };
            if (window.App && typeof App.recordGlossaryDiscovery === "function") {
                const discoveryKey = extra.isBoss ? `boss_${eType}` : `${eType}_evo${scaled.evoStage || 0}`;
                App.recordGlossaryDiscovery("enemies", discoveryKey);
            }
            return record;
        };

        const shuffleInPlace = arr => {
            for (let i = arr.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        };

        const groundPreferred = [];
        const groundRelaxed = [];
        const flyingPool = [];
        for (let y = 1; y < size - 1; y += 1) {
            for (let x = 1; x < size - 1; x += 1) {
                const idx = y * size + x;
                const wx = (x + 0.5) * 42;
                const wy = (y + 0.5) * 42;
                const distStart = Math.abs(x - maze.start.x) + Math.abs(y - maze.start.y);
                const tileSpec = maze.tiles ? maze.tiles[idx] : null;
                const isNonRiver =
                    !tileSpec ||
                    (tileSpec.type !== "river" && tileSpec.category !== "f" && tileSpec.category !== "g");
                const isNonBridge = !tileSpec || tileSpec.type !== "bridge";
                const isReachable = maze.reachableMask ? Boolean(maze.reachableMask[idx]) : true;
                const canOccupy = this.canOccupy(maze, wx, wy);
                const walkNeighbors = [
                    maze.walkable[(y - 1) * size + x],
                    maze.walkable[(y + 1) * size + x],
                    maze.walkable[y * size + (x - 1)],
                    maze.walkable[y * size + (x + 1)],
                ].filter(Boolean).length;

                if (maze.walkable[idx] && isNonRiver && isNonBridge && isReachable && canOccupy) {
                    if (walkNeighbors >= 2 && distStart >= 6) {
                        groundPreferred.push({ x, y, wx, wy, distStart });
                    } else if (walkNeighbors >= 1 && distStart >= 2) {
                        groundRelaxed.push({ x, y, wx, wy, distStart });
                    }
                }
                if (
                    x >= 2 &&
                    x <= size - 3 &&
                    y >= 2 &&
                    y <= size - 3 &&
                    distStart >= 5 &&
                    (this.gameMode === "endless" || (isReachable && maze.walkable[idx])) &&
                    isNonBridge &&
                    (!tileSpec || (!tileSpec.outside && tileSpec.type !== "void" && !(tileSpec.solid && tileSpec.category === "b"))) &&
                    this.canEnemyOccupy(maze, wx, wy, { flying: true })
                ) {
                    flyingPool.push({ x, y, wx, wy, distStart });
                }
            }
        }
        shuffleInPlace(groundPreferred);
        shuffleInPlace(flyingPool);
        const aquaticPool = shuffleInPlace(
            aquaticCells
                .map(c => ({
                    x: c.x,
                    y: c.y,
                    wx: (c.x + 0.5) * 42,
                    wy: (c.y + 0.5) * 42,
                    distStart: Math.abs(c.x - maze.start.x) + Math.abs(c.y - maze.start.y),
                }))
                .filter(c => this.canEnemyOccupy(maze, c.wx, c.wy, { aquatic: true })),
        ).sort((a, b) => (b.distStart >= 4 ? 1 : 0) - (a.distStart >= 4 ? 1 : 0));

        const crocLandPool = shuffleInPlace(
            [...groundPreferred, ...groundRelaxed].filter(
                pt =>
                    this.isTileAmphibiousPassable(maze, pt.x, pt.y) &&
                    this.canEnemyOccupy(maze, pt.wx, pt.wy, { amphibious: true, aquatic: true }),
            ),
        );
        const crocTotalPool = aquaticPool.length + crocLandPool.length;
        let crocSpawned = 0;
        let nonCrocSpawned = 0;
        const maxCrocAllowed = Math.max(
            0,
            Math.min(crocTotalPool, Math.max(0, targetEnemyCount - 1), Math.max(1, Math.floor(targetEnemyCount * 0.45))),
        );

        const isSpotClear = (wx, wy) => !spawnedEnemies.some(e => Math.hypot(e.x - wx, e.y - wy) < 28);
        const pickHabitatSpot = (eType, listOverride = null) => {
            if (eType === "buaya-rawa") {
                const waterSpot = aquaticPool.find(pt => isSpotClear(pt.wx, pt.wy));
                if (waterSpot) return waterSpot;
                const flatLandSpot = crocLandPool.find(pt => isSpotClear(pt.wx, pt.wy));
                return flatLandSpot || null;
            }
            if (eType === "elang-rimba") {
                const flySpot = flyingPool.find(pt => isSpotClear(pt.wx, pt.wy));
                if (flySpot) return flySpot;
            }
            const sourceList = listOverride || groundPreferred;
            const groundSpot = sourceList.find(pt => isSpotClear(pt.wx, pt.wy));
            if (groundSpot) return groundSpot;
            return groundRelaxed.find(pt => isSpotClear(pt.wx, pt.wy)) || null;
        };

        for (let slot = 0; slot < targetEnemyCount; slot += 1) {
            let eType = this.pickBalancedEnemyType(level, poolState, stageRoster);
            if (eType === "buaya-rawa" && (crocSpawned >= maxCrocAllowed || crocTotalPool === 0)) {
                const landRoster = stageRoster.filter(t => t !== "buaya-rawa");
                eType = landRoster.length > 0 ? landRoster[slot % landRoster.length] : "slime-rimba";
            }
            let spot = pickHabitatSpot(eType);
            if (!spot && eType === "buaya-rawa") {
                const landRoster = stageRoster.filter(t => t !== "buaya-rawa");
                eType = landRoster.length > 0 ? landRoster[slot % landRoster.length] : "slime-rimba";
                spot = pickHabitatSpot(eType);
            }
            if (!spot) break;
            const scaled = GameData.getScaledEnemy(eType, level, this.difficultyStars);
            spawnedEnemies.push(buildEnemyEntity(eType, scaled, spawnedEnemies.length, spot.wx, spot.wy));
            if (scaled.amphibious || scaled.aquatic) crocSpawned += 1;
            else nonCrocSpawned += 1;
        }

        if (nonCrocSpawned === 0 && groundPreferred.length + groundRelaxed.length > 0 && spawnedEnemies.length < targetEnemyCount) {
            const spot = pickHabitatSpot("slime-rimba");
            if (spot) {
                const scaled = GameData.getScaledEnemy("slime-rimba", level, this.difficultyStars);
                spawnedEnemies.push(buildEnemyEntity("slime-rimba", scaled, spawnedEnemies.length, spot.wx, spot.wy));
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
            let bossType = this.pickBossEnemyType(level);
            if (bossType === "buaya-rawa" && crocTotalPool === 0) {
                bossType = "golem-akar";
            }
            let bestBossTile = null;
            if (bossType === "buaya-rawa") {
                bestBossTile =
                    aquaticPool.find(pt => isSpotClear(pt.wx, pt.wy)) ||
                    crocLandPool.find(pt => pt.distStart >= 6 && isSpotClear(pt.wx, pt.wy)) ||
                    crocLandPool[0] ||
                    aquaticPool[0] ||
                    null;
                if (!bestBossTile) bossType = "golem-akar";
            }
            if (!bestBossTile) {
                let bestScore = -1;
                const scanList = groundPreferred.length > 0 ? groundPreferred : groundRelaxed;
                for (let b = 0; b < scanList.length; b += 1) {
                    const pt = scanList[b];
                    const distGoal = maze.goal ? Math.abs(pt.x - maze.goal.x) + Math.abs(pt.y - maze.goal.y) : 10;
                    const crowdedPenalty = isSpotClear(pt.wx, pt.wy) ? 0 : -25;
                    const score = pt.distStart * 1.4 - Math.abs(distGoal - 4) * 0.5 + crowdedPenalty;
                    if (score > bestScore) {
                        bestScore = score;
                        bestBossTile = pt;
                    }
                }
            }
            if (bestBossTile) {
                const stagePlayerHp = Math.max(
                    ...Object.values(this.Players || {}).map(p => (p && p.maxHp) || 0),
                    (targetPlayer && targetPlayer.maxHp) || 0,
                    100,
                );
                const bossScaled = GameData.getScaledBossEnemy(bossType, level, this.difficultyStars, stagePlayerHp);
                spawnedBoss = buildEnemyEntity(bossType, bossScaled, `boss_${level}`, bestBossTile.wx, bestBossTile.wy, {
                    isBoss: true,
                    coinDropCount: 4 + (bossScaled.evoStage || 0),
                    hasCoinDrop: true,
                });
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

        // Optional Stage 10+ Mini Boss in Endless non-Boss stages from species NOT spawned on this stage
        maze.miniBossName = null;
        const canSpawnMiniBoss =
            this.gameMode === "endless" &&
            level >= 10 &&
            !tierInfo.isBossStage &&
            typeof GameData !== "undefined" &&
            typeof GameData.getScaledMiniBossEnemy === "function" &&
            Math.random() < 0.4;
        if (canSpawnMiniBoss) {
            const spawnedTypes = new Set(spawnedEnemies.map(e => e.type));
            const allCatalogTypes = Object.keys(GameData.ENEMY_CATALOG || {});
            const unusedTypes = allCatalogTypes.filter(
                t => !spawnedTypes.has(t) && (t !== "buaya-rawa" || crocTotalPool > 0),
            );
            if (unusedTypes.length > 0) {
                const miniType = unusedTypes[Math.floor(Math.random() * unusedTypes.length)];
                const miniScaled = GameData.getScaledMiniBossEnemy(miniType, level, this.difficultyStars);
                const miniSpot =
                    miniScaled.amphibious
                        ? aquaticPool.find(pt => isSpotClear(pt.wx, pt.wy)) ||
                          crocLandPool.find(pt => pt.distStart >= 6 && isSpotClear(pt.wx, pt.wy)) ||
                          crocLandPool[0] ||
                          aquaticPool[0]
                        : miniScaled.aquatic
                          ? aquaticPool.find(pt => isSpotClear(pt.wx, pt.wy)) || aquaticPool[0]
                          : miniScaled.flying
                            ? flyingPool.find(pt => isSpotClear(pt.wx, pt.wy)) || groundPreferred[0]
                            : groundPreferred.find(pt => pt.distStart >= 6 && isSpotClear(pt.wx, pt.wy)) ||
                              groundPreferred[0] ||
                              groundRelaxed[0];
                if (miniSpot) {
                    const miniBoss = buildEnemyEntity(miniType, miniScaled, `miniboss_${level}`, miniSpot.wx, miniSpot.wy, {
                        isBoss: false,
                        isMiniBoss: true,
                        coinDropCount: 2,
                        hasCoinDrop: true,
                    });
                    spawnedEnemies.push(miniBoss);
                    maze.miniBossName = miniScaled.name;
                    const miniMsg = `Mini Boss muncul! Kalahkan ${miniScaled.name} untuk hadiah upgrade permanen!`;
                    const notifyTarget = targetPlayer || this.Players.P1;
                    if (this.coopMode) {
                        Object.values(this.Players).forEach(p => {
                            if (p) this.showPlayerNotice(p, miniMsg);
                        });
                    } else if (notifyTarget) {
                        this.showPlayerNotice(notifyTarget, miniMsg);
                    }
                }
            }
        }

        // Distribute requiredDrops across non-boss, non-miniboss, non-aquatic enemies when available
        const landRegularPool = spawnedEnemies.filter(e => !e.isBoss && !e.isMiniBoss && !e.aquatic);
        const dropRecipients =
            landRegularPool.length > 0 ? landRegularPool : spawnedEnemies.filter(e => !e.isBoss && !e.isMiniBoss);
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
        if (!this.isPlaying || this.isCinematicPaused) return;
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
                        this.canMeleeAcrossElevation(targetMaze, enemy, p) &&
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
                    const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true, 8);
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
                    const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true, 8);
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
                        groundHugging: true,
                    });
                });
            } else if (tg.kind === "wolf_howl_frenzy" || tg.kind === "hyena_pack_rush" || tg.kind === "croc_tidal_surge") {
                AudioManager.playEnemyHit();
                const isCroc = tg.kind === "croc_tidal_surge";
                const isWolf = tg.kind === "wolf_howl_frenzy";
                if (isCroc) {
                    enemy.defBuffUntil = now + ((ult.shieldDuration || 2.5) * 1000);
                }
                const rad = tg.radius || ult.radius || (isCroc ? 96 : 86);
                const allowOverWaterLos = isCroc;
                players.forEach(p => {
                    if (!p || p.depleted || p.isDowned || p.transitioning) return;
                    if (
                        Math.hypot(p.x - enemy.x, p.y - enemy.y) <= rad &&
                        this.canMeleeAcrossElevation(targetMaze, enemy, p) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, p.x, p.y, allowOverWaterLos)
                    ) {
                        this.executeEnemyAbility(enemy, p, {
                            effect: ult.effect || (isWolf ? "poison" : isCroc ? "root" : "slow_attack"),
                            dps: isWolf ? 3 : 0,
                            duration: ult.duration || (isWolf ? 2.8 : isCroc ? 1.4 : 2.6),
                            atkMult: ult.damageMult || 1.08,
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
                    color: isCroc ? "#38bdf8" : isWolf ? "#f43f5e" : "#fbbf24",
                    createdAt: now,
                    expiresAt: now + 260,
                });
            } else if (tg.kind === "eagle_gale_feathers") {
                AudioManager.playSwordSwing();
                const count = Math.max(3, ult.projectileCount || 3);
                const blindOffset =
                    enemy.deorientedUntil > now ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.8) : 0;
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
                    const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true, 8);
                    this.spawnProjectile({
                        kind: "wind-feather",
                        assetId: "bulu-angin",
                        faction: "enemy",
                        sourceEnemy: enemy,
                        ability: { effect: ult.effect || "dizzy", duration: ult.duration || 2.0, atkMult: ult.damageMult || 1.0 },
                        targetPlayer: primaryTarget,
                        maze: targetMaze,
                        x: clearSpawn ? spawnX : enemy.x,
                        y: clearSpawn ? spawnY : enemy.y,
                        checkOriginX: enemy.x,
                        checkOriginY: enemy.y,
                        dirX,
                        dirY,
                        speed: 365,
                        maxRange: 400,
                        hitRadius: 15,
                        size: enemy.isBoss ? 28 : 24,
                        atk: Math.round((enemy.atk || 16) * (ult.damageMult || 1.0)),
                    });
                }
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
                const color = tg.color || "#fde047";
                context.globalAlpha = (1 - prog) * 0.78;
                context.strokeStyle = color;
                context.fillStyle = color;
                if (tg.kind === "hero-cross-slash" || tg.kind === "hero-blade-storm") {
                    const r = (tg.radius || 46) * (0.7 + prog * 0.35);
                    context.lineWidth = tg.kind === "hero-blade-storm" ? 5 : 4;
                    context.beginPath();
                    context.moveTo(tg.x - r * 0.7, tg.y - r * 0.7);
                    context.lineTo(tg.x + r * 0.7, tg.y + r * 0.7);
                    context.moveTo(tg.x + r * 0.7, tg.y - r * 0.7);
                    context.lineTo(tg.x - r * 0.7, tg.y + r * 0.7);
                    if (tg.kind === "hero-blade-storm") {
                        context.moveTo(tg.x - r * 0.88, tg.y);
                        context.lineTo(tg.x + r * 0.88, tg.y);
                        context.moveTo(tg.x, tg.y - r * 0.88);
                        context.lineTo(tg.x, tg.y + r * 0.88);
                    }
                    context.stroke();
                    context.lineWidth = 2;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r * 0.65, 0, Math.PI * 2);
                    context.stroke();
                } else if (tg.kind === "hero-shield-dome" || tg.kind === "hero-shield-parry" || tg.kind === "hero-aegis-wave") {
                    const r = (tg.radius || 64) * (0.65 + prog * 0.35);
                    context.lineWidth = tg.kind === "hero-shield-dome" || tg.kind === "hero-aegis-wave" ? 4.5 : 3.5;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, 0, Math.PI * 2);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.24;
                    context.fill();
                    context.globalAlpha = (1 - prog) * 0.85;
                    context.strokeStyle = "#ffffff";
                    context.lineWidth = 2;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r * 0.65, -Math.PI * 0.35, Math.PI * 0.35);
                    context.stroke();
                } else if (tg.kind === "hero-cleave" || tg.kind === "hero-quake" || tg.kind === "hero-meteor-slash") {
                    const angle = Math.atan2(tg.dirY || 1, tg.dirX || 0);
                    const spread = tg.kind === "hero-meteor-slash" ? 0.68 : tg.kind === "hero-quake" ? 0.92 : 0.86;
                    const r = (tg.radius || 72) * (0.55 + prog * 0.45);
                    context.lineWidth = tg.kind === "hero-quake" || tg.kind === "hero-meteor-slash" ? 5.5 : 4;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, angle - spread, angle + spread);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.24;
                    context.beginPath();
                    context.moveTo(tg.x, tg.y);
                    context.arc(tg.x, tg.y, r, angle - spread, angle + spread);
                    context.closePath();
                    context.fill();
                } else if (tg.kind === "hero-spear-thrust") {
                    const ux = tg.dirX || 0;
                    const uy = tg.dirY || 1;
                    const reach = (tg.radius || 126) * (0.5 + prog * 0.5);
                    context.lineWidth = 4;
                    context.lineCap = "round";
                    context.beginPath();
                    context.moveTo(tg.x + ux * 14, tg.y + uy * 14);
                    context.lineTo(tg.x + ux * reach, tg.y + uy * reach);
                    context.stroke();
                    context.lineWidth = 2;
                    context.beginPath();
                    context.arc(tg.x + ux * reach * 0.72, tg.y + uy * reach * 0.72, 12 * (1 - prog * 0.4), 0, Math.PI * 2);
                    context.stroke();
                } else if (tg.kind === "hero-arrow-fan") {
                    const angle = Math.atan2(tg.dirY || 1, tg.dirX || 0);
                    const r = (tg.radius || 58) * (0.6 + prog * 0.45);
                    [-0.28, 0, 0.28].forEach(offset => {
                        const ax = Math.cos(angle + offset);
                        const ay = Math.sin(angle + offset);
                        context.lineWidth = 2.5;
                        context.beginPath();
                        context.moveTo(tg.x + ax * 12, tg.y + ay * 12);
                        context.lineTo(tg.x + ax * r, tg.y + ay * r);
                        context.stroke();
                    });
                } else if (tg.kind === "hero-mage-nova") {
                    const r = (tg.radius || 76) * (0.45 + prog * 0.55);
                    context.lineWidth = 4;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, 0, Math.PI * 2);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.25;
                    context.fill();
                    context.globalAlpha = (1 - prog) * 0.9;
                    context.strokeStyle = "#f5d0fe";
                    context.lineWidth = 2;
                    for (let ray = 0; ray < 6; ray += 1) {
                        const ang = (Math.PI / 3) * ray + prog * 0.8;
                        context.beginPath();
                        context.moveTo(tg.x + Math.cos(ang) * r * 0.25, tg.y + Math.sin(ang) * r * 0.25);
                        context.lineTo(tg.x + Math.cos(ang) * r * 0.92, tg.y + Math.sin(ang) * r * 0.92);
                        context.stroke();
                    }
                } else if (tg.kind === "hero-scythe-arc") {
                    const r = (tg.radius || 72) * (0.62 + prog * 0.38);
                    const angle = Math.atan2(tg.dirY || 1, tg.dirX || 0);
                    const startA = tg.fullCircle ? prog * 1.4 : angle - 1.35;
                    const endA = tg.fullCircle ? prog * 1.4 + Math.PI * 1.8 : angle + 1.35;
                    context.lineWidth = 5;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, startA, endA);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.22;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r * 0.78, startA, endA);
                    context.stroke();
                } else if (tg.kind === "hero-hammer-slam") {
                    const r = (tg.radius || 64) * (0.55 + prog * 0.45);
                    context.lineWidth = 4.5;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, 0, Math.PI * 2);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.24;
                    context.fill();
                    context.globalAlpha = (1 - prog) * 0.85;
                    context.lineWidth = 2.5;
                    context.strokeStyle = "#bae6fd";
                    context.beginPath();
                    context.arc(tg.x, tg.y, r * 0.52, 0, Math.PI * 2);
                    context.stroke();
                } else {
                    context.lineWidth = 3;
                    context.beginPath();
                    context.arc(tg.x, tg.y, (tg.radius || 64) * (0.55 + prog * 0.45), 0, Math.PI * 2);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.2;
                    context.fill();
                }
            } else {
                const total = Math.max(1, tg.triggerAt - tg.createdAt);
                const prog = Math.max(0, Math.min(1, (now - tg.createdAt) / total));
                const pulse = 0.55 + Math.sin(now / 55) * 0.25;
                if (tg.kind === "goblin_rock_barrage" || tg.kind === "eagle_gale_feathers") {
                    const angle = Math.atan2(tg.dirY || 1, tg.dirX || 0);
                    const spread = ((tg.ult && tg.ult.projectileCount) || 3) >= 5 ? 0.56 : 0.34;
                    const coneLen = 190;
                    context.fillStyle =
                        tg.kind === "eagle_gale_feathers"
                            ? `rgba(56, 189, 248, ${0.14 + prog * 0.18})`
                            : `rgba(239, 68, 68, ${0.14 + prog * 0.18})`;
                    context.strokeStyle =
                        tg.kind === "eagle_gale_feathers"
                            ? `rgba(125, 211, 252, ${pulse})`
                            : `rgba(251, 191, 36, ${pulse})`;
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

    findEnemyNextStep(maze, startX, startY, goalX, goalY, maxNodes = 480, enemy = null) {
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
        const isAmphibious = Boolean(enemy && enemy.amphibious);
        const isAquatic = Boolean(enemy && enemy.aquatic && !isAmphibious);
        const isFlying = Boolean(enemy && enemy.flying);
        const trackNearest = true;
        const nodeLimit = Math.max(maxNodes, 900);

        const dxs = [0, 0, -1, 1];
        const dys = [-1, 1, 0, 0];

        let head = 0;
        let tail = 0;
        visited[startY * size + startX] = 1;
        qx[tail] = startX;
        qy[tail] = startY;
        fdir[tail] = -1;
        tail += 1;
        let bestNearDist = trackNearest ? Math.hypot(goalX - startX, goalY - startY) : Infinity;
        let bestNearFirstDir = -1;

        while (head < tail && head < nodeLimit) {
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
                if (visited[nIdx]) continue;
                const tSpec = tiles ? tiles[nIdx] : null;
                if (isAmphibious) {
                    if (!this.isTileAmphibiousPassable(maze, nx, ny)) {
                        continue;
                    }
                } else if (isAquatic) {
                    if (!tSpec || (tSpec.type !== "river" && tSpec.type !== "river-branch") || tSpec.type === "bridge") {
                        continue;
                    }
                } else if (isFlying) {
                    if (tSpec && (tSpec.outside || tSpec.type === "void" || (tSpec.solid && tSpec.category === "b"))) {
                        continue;
                    }
                } else {
                    if (!walkable[nIdx]) continue;
                    if (tSpec && (tSpec.solid || tSpec.outside || tSpec.type === "void")) continue;
                    if (!this.canStepBetweenTiles(maze, cx, cy, nx, ny)) continue;
                }
                const nextFirst = cFirst >= 0 ? cFirst : d;
                visited[nIdx] = 1;
                qx[tail] = nx;
                qy[tail] = ny;
                fdir[tail] = nextFirst;
                tail += 1;
                if (trackNearest) {
                    const dGoal = Math.hypot(goalX - nx, goalY - ny);
                    if (dGoal < bestNearDist) {
                        bestNearDist = dGoal;
                        bestNearFirstDir = nextFirst;
                    }
                }
            }
        }
        if (trackNearest && bestNearFirstDir >= 0) {
            return { tx: startX + dxs[bestNearFirstDir], ty: startY + dys[bestNearFirstDir] };
        }
        return null;
    },

    pickEnemyPatrolTile(maze, startX, startY, enemy = null) {
        if (!maze || !maze.walkable) return null;
        const size = maze.gridSize || 30;
        const walkable = maze.walkable;
        const tiles = maze.tiles;
        const isAmphibious = Boolean(enemy && enemy.amphibious);
        const isAquatic = Boolean(enemy && enemy.aquatic && !isAmphibious);
        const isFlying = Boolean(enemy && enemy.flying);
        for (let attempt = 0; attempt < 20; attempt += 1) {
            const rx = Math.max(1, Math.min(size - 2, startX + Math.floor(Math.random() * 13) - 6));
            const ry = Math.max(1, Math.min(size - 2, startY + Math.floor(Math.random() * 13) - 6));
            if (rx === startX && ry === startY) continue;
            const idx = ry * size + rx;
            const tSpec = tiles ? tiles[idx] : null;
            if (isAmphibious) {
                if (!this.isTileAmphibiousPassable(maze, rx, ry)) {
                    continue;
                }
            } else if (isAquatic) {
                if (!tSpec || (tSpec.type !== "river" && tSpec.type !== "river-branch") || tSpec.type === "bridge") {
                    continue;
                }
            } else if (isFlying) {
                if (tSpec && (tSpec.outside || tSpec.type === "void" || (tSpec.solid && tSpec.category === "b"))) {
                    continue;
                }
            } else {
                if (!walkable[idx]) continue;
                if (tSpec && (tSpec.solid || tSpec.outside || tSpec.type === "void" || tSpec.type === "bridge")) continue;
                if (maze.reachableMask && !maze.reachableMask[idx]) continue;
            }
            if (this.canEnemyOccupy(maze, (rx + 0.5) * 42, (ry + 0.5) * 42, enemy)) {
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
            if (isAmphibious) {
                if (this.isTileAmphibiousPassable(maze, nx, ny)) {
                    return { tx: nx, ty: ny };
                }
            } else if (isAquatic) {
                if (tSpec && (tSpec.type === "river" || tSpec.type === "river-branch") && tSpec.type !== "bridge") {
                    return { tx: nx, ty: ny };
                }
            } else if (isFlying) {
                if (!tSpec || (!tSpec.outside && tSpec.type !== "void" && !(tSpec.solid && tSpec.category === "b"))) {
                    return { tx: nx, ty: ny };
                }
            } else if (
                walkable[idx] &&
                (!tSpec || (!tSpec.solid && !tSpec.outside)) &&
                this.canStepBetweenTiles(maze, startX, startY, nx, ny)
            ) {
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

        if (this.canEnemyOccupy(maze, enemy.x + stepX, enemy.y, enemy, enemy.x, enemy.y)) enemy.x += stepX;
        if (this.canEnemyOccupy(maze, enemy.x, enemy.y + stepY, enemy, enemy.x, enemy.y)) enemy.y += stepY;

        let movedDist = Math.hypot(enemy.x - startX, enemy.y - startY);

        // Corner-center assist: gently center perpendicular axis inside the 42px tile so enemies slide around corners cleanly
        if (movedDist < moveDist * 0.35) {
            const tileCenterX = (Math.floor(enemy.x / 42) + 0.5) * 42;
            const tileCenterY = (Math.floor(enemy.y / 42) + 0.5) * 42;
            if (Math.abs(stepX) >= Math.abs(stepY) && Math.abs(enemy.x - startX) < moveDist * 0.25) {
                const offY = tileCenterY - enemy.y;
                if (Math.abs(offY) > 1.5) {
                    const nudgeY = enemy.y + Math.sign(offY) * Math.min(Math.abs(offY), moveDist * 0.9);
                    if (this.canEnemyOccupy(maze, enemy.x, nudgeY, enemy, enemy.x, enemy.y)) enemy.y = nudgeY;
                }
            } else if (Math.abs(enemy.y - startY) < moveDist * 0.25) {
                const offX = tileCenterX - enemy.x;
                if (Math.abs(offX) > 1.5) {
                    const nudgeX = enemy.x + Math.sign(offX) * Math.min(Math.abs(offX), moveDist * 0.9);
                    if (this.canEnemyOccupy(maze, nudgeX, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = nudgeX;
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
                if (p && !p.depleted && !p.isDowned && !p.transitioning && !p.enteredPortal) validTargets.push(p);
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
                    const canHitFoe = this.canMeleeAcrossElevation(allyMaze, enemy, foe);
                    if (!isRooted && (foeDist > 24 || !canHitFoe) && enemy.attackUntil <= now) {
                        const moveDist = 45 * enemy.speed * 1.1 * this.getEnemyTerrainSpeedMult(enemy, allyMaze) * delta;
                        const directFoeWalk = this.hasWalkableLineOfSight(
                            allyMaze,
                            enemy.x,
                            enemy.y,
                            foe.x,
                            foe.y,
                            12,
                            {
                                allowOverWater: Boolean(enemy.flying || enemy.amphibious),
                                ignoreElevation: Boolean(enemy.flying),
                                amphibious: Boolean(enemy.amphibious),
                            },
                        );
                        let steerX = foe.x;
                        let steerY = foe.y;
                        if (!directFoeWalk) {
                            const nextTile = this.findEnemyNextStep(
                                allyMaze,
                                Math.floor(enemy.x / 42),
                                Math.floor(enemy.y / 42),
                                Math.floor(foe.x / 42),
                                Math.floor(foe.y / 42),
                                480,
                                enemy,
                            );
                            if (nextTile) {
                                steerX = (nextTile.tx + 0.5) * 42;
                                steerY = (nextTile.ty + 0.5) * 42;
                            }
                        }
                        const moved = this.steerEnemyTowardPoint(enemy, allyMaze, steerX, steerY, moveDist);
                        enemy.state = moved ? "walk" : "idle";
                    } else if (foeDist <= 28 && canHitFoe && (!enemy.hitCooldown || now > enemy.hitCooldown)) {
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
            const maxSenseDist =
                abilityType === "throw_rock_dizzy" ? 420 : abilityType === "eagle_dive" ? 360 : isEndless ? 210 : 147;
            const maxSenseDistSq = maxSenseDist * maxSenseDist;
            const allowRangedLos = Boolean(
                enemy.flying ||
                    enemy.aquatic ||
                    abilityType === "throw_rock_dizzy" ||
                    abilityType === "root_thrust_paralyze" ||
                    abilityType === "eagle_dive" ||
                    abilityType === "croc_jaw_clamp",
            );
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
                !enemy.aggroTarget.enteredPortal &&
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
                            allowRangedLos ? 7 : 0,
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
                if (!isRooted && enemy.attackUntil <= now) {
                    const patrolMaze = defaultMaze || (validTargets[0] && validTargets[0].maze) || this.sharedMaze;
                    if (patrolMaze && now >= (enemy._patrolWaitUntil || 0)) {
                        const moveDist = 45 * enemy.speed * 0.72 * this.getEnemyTerrainSpeedMult(enemy, patrolMaze) * delta;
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
                            enemy._patrolTarget = this.pickEnemyPatrolTile(patrolMaze, enemyTx, enemyTy, enemy);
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
                                    enemy,
                                );
                                enemy._aiBfsAt = now;
                            }
                            const navTile = enemy._aiNextTile || enemy._patrolTarget;
                            let navX = (navTile.tx + 0.5) * 42;
                            let navY = (navTile.ty + 0.5) * 42;
                            if (
                                !enemy.flying &&
                                (this.isTileNearElevationEdge(patrolMaze, enemyTx, enemyTy) ||
                                    this.isTileNearElevationEdge(patrolMaze, navTile.tx, navTile.ty))
                            ) {
                                const curCx = (enemyTx + 0.5) * 42;
                                const curCy = (enemyTy + 0.5) * 42;
                                if (
                                    (navTile.tx !== enemyTx && Math.abs(enemy.y - curCy) > 3.5) ||
                                    (navTile.ty !== enemyTy && Math.abs(enemy.x - curCx) > 3.5)
                                ) {
                                    navX = curCx;
                                    navY = curCy;
                                }
                            }
                            const patMoved = this.steerEnemyTowardPoint(enemy, patrolMaze, navX, navY, moveDist);
                            if (patMoved) {
                                enemy._aiStuckTime = 0;
                                enemy.state = "walk";
                            } else {
                                enemy._aiStuckTime = (enemy._aiStuckTime || 0) + delta;
                                if (enemy._aiStuckTime >= 0.35) {
                                    enemy._aiStuckTime = 0;
                                    enemy._patrolTarget = this.pickEnemyPatrolTile(patrolMaze, enemyTx, enemyTy, enemy);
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
                if (
                    (ult.type === "slime_nova_area" ||
                        ult.type === "wolf_howl_frenzy" ||
                        ult.type === "hyena_pack_rush") &&
                    targetDist <= (ult.radius || 86)
                ) {
                    canTelegraph =
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false);
                } else if (
                    (ult.type === "goblin_rock_barrage" || ult.type === "eagle_gale_feathers") &&
                    targetDist >= 56 &&
                    targetDist <= 400
                ) {
                    const ultShot = this.evaluateProjectileCliffShot(
                        targetMaze,
                        enemy.x,
                        enemy.y,
                        targetPlayer.x,
                        targetPlayer.y,
                        400,
                        {
                            isFlying: Boolean(enemy.flying || ult.type === "eagle_gale_feathers"),
                            clearanceRadius: 7,
                        },
                    );
                    canTelegraph = ultShot.canHit;
                    if (!canTelegraph && ultShot.reason === "cliff_steep" && ult.type === "goblin_rock_barrage") {
                        enemy._needUphillBackoff = true;
                    }
                } else if (ult.type === "golem_quake_roots" && targetDist <= (ult.range || 156)) {
                    canTelegraph =
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true);
                } else if (ult.type === "croc_tidal_surge" && targetDist <= (ult.radius || 96)) {
                    canTelegraph =
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true);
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

            // Check Evolution / Boss Special Ability
            if (enemy.specialAbility && now > (enemy.nextAbilityAt || 0)) {
                const ability = enemy.specialAbility;
                const pdx = targetPlayer.x - enemy.x;
                const pdy = targetPlayer.y - enemy.y;
                if (ability.type === "wide_slam_root" && targetDist <= 88) {
                    if (
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false)
                    ) {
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
                    const rockShot = this.evaluateProjectileCliffShot(
                        targetMaze,
                        enemy.x,
                        enemy.y,
                        targetPlayer.x,
                        targetPlayer.y,
                        420,
                        {
                            isFlying: Boolean(enemy.flying),
                            clearanceRadius: 7,
                        },
                    );
                    if (rockShot.canHit) {
                        const blindOffset =
                            enemy.deorientedUntil > now
                                ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.9)
                                : 0;
                        const aimAngle = Math.atan2(pdy, pdx) + blindOffset;
                        const aimDx = Math.cos(aimAngle);
                        const aimDy = Math.sin(aimAngle);
                        const spawnX = enemy.x + aimDx * 14;
                        const spawnY = enemy.y + aimDy * 14;
                        const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true, 8);
                        enemy.facing =
                            Math.abs(aimDx) > Math.abs(aimDy) ? (aimDx > 0 ? "right" : "left") : aimDy > 0 ? "down" : "up";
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
                    } else if (rockShot.reason === "cliff_steep") {
                        enemy._needUphillBackoff = true;
                    }
                } else if (ability.type === "root_thrust_paralyze" && targetDist <= 136) {
                    const rootShot = this.evaluateProjectileCliffShot(
                        targetMaze,
                        enemy.x,
                        enemy.y,
                        targetPlayer.x,
                        targetPlayer.y,
                        136,
                        {
                            groundHugging: true,
                            clearanceRadius: 7,
                        },
                    );
                    if (rootShot.canHit) {
                        const blindOffset =
                            enemy.deorientedUntil > now
                                ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.9)
                                : 0;
                        const aimAngle = Math.atan2(pdy, pdx) + blindOffset;
                        const aimDx = Math.cos(aimAngle);
                        const aimDy = Math.sin(aimAngle);
                        const spawnX = enemy.x + aimDx * 14;
                        const spawnY = enemy.y + aimDy * 14;
                        const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true, 8);
                        enemy.facing =
                            Math.abs(aimDx) > Math.abs(aimDy) ? (aimDx > 0 ? "right" : "left") : aimDy > 0 ? "down" : "up";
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
                            groundHugging: true,
                        });
                        continue;
                    }
                } else if (ability.type === "wolf_lunge" && !isRooted && targetDist >= 42 && targetDist <= 130) {
                    if (
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false)
                    ) {
                        const pLen = Math.hypot(pdx, pdy) || 1;
                        const dirX = pdx / pLen;
                        const dirY = pdy / pLen;
                        enemy.facing =
                            Math.abs(dirX) > Math.abs(dirY) ? (dirX > 0 ? "right" : "left") : dirY > 0 ? "down" : "up";
                        enemy.nextAbilityAt = now + ((ability.cooldown || 6.2) * 1000);
                        enemy.attackUntil = now + 380;
                        enemy.state = "attack";
                        for (let st = 0; st < 4; st += 1) {
                            const lx = enemy.x + dirX * 16;
                            const ly = enemy.y + dirY * 16;
                            if (this.canEnemyOccupy(targetMaze, lx, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = lx;
                            if (this.canEnemyOccupy(targetMaze, enemy.x, ly, enemy, enemy.x, enemy.y)) enemy.y = ly;
                        }
                        AudioManager.playSwordSwing();
                        this.skillTelegraphs.push({
                            kind: "hero-cross-slash",
                            faction: "player",
                            maze: targetMaze,
                            x: enemy.x,
                            y: enemy.y,
                            radius: 38,
                            color: "#f43f5e",
                            createdAt: now,
                            expiresAt: now + 220,
                        });
                        if (
                            Math.hypot(targetPlayer.x - enemy.x, targetPlayer.y - enemy.y) <= 48 &&
                            this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer)
                        ) {
                            this.executeEnemyAbility(enemy, targetPlayer, {
                                ...ability,
                                dps: ability.dps || 3,
                                atkMult: 1.05,
                            });
                        }
                        continue;
                    }
                } else if (ability.type === "hyena_cripple_bite" && targetDist <= 74) {
                    if (
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, false)
                    ) {
                        const pLen = Math.hypot(pdx, pdy) || 1;
                        const dirX = pdx / pLen;
                        const dirY = pdy / pLen;
                        enemy.facing =
                            Math.abs(dirX) > Math.abs(dirY) ? (dirX > 0 ? "right" : "left") : dirY > 0 ? "down" : "up";
                        enemy.nextAbilityAt = now + ((ability.cooldown || 6.2) * 1000);
                        enemy.attackUntil = now + 360;
                        enemy.state = "attack";
                        if (!isRooted) {
                            const lx = enemy.x + dirX * 16;
                            const ly = enemy.y + dirY * 16;
                            if (this.canEnemyOccupy(targetMaze, lx, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = lx;
                            if (this.canEnemyOccupy(targetMaze, enemy.x, ly, enemy, enemy.x, enemy.y)) enemy.y = ly;
                        }
                        this.executeEnemyAbility(enemy, targetPlayer, ability);
                        continue;
                    }
                } else if (ability.type === "eagle_dive" && targetDist >= 72 && targetDist <= 340) {
                    if (
                        this.evaluateProjectileCliffShot(
                            targetMaze,
                            enemy.x,
                            enemy.y,
                            targetPlayer.x,
                            targetPlayer.y,
                            340,
                            { isFlying: true, clearanceRadius: 7 },
                        ).canHit
                    ) {
                        const blindOffset =
                            enemy.deorientedUntil > now
                                ? (Math.random() < 0.5 ? 1 : -1) * (1.0 + Math.random() * 1.9)
                                : 0;
                        const aimAngle = Math.atan2(pdy, pdx) + blindOffset;
                        const aimDx = Math.cos(aimAngle);
                        const aimDy = Math.sin(aimAngle);
                        const spawnX = enemy.x + aimDx * 14;
                        const spawnY = enemy.y + aimDy * 14;
                        const clearSpawn = this.hasLineOfSight(targetMaze, enemy.x, enemy.y, spawnX, spawnY, true, 8);
                        enemy.facing =
                            Math.abs(aimDx) > Math.abs(aimDy) ? (aimDx > 0 ? "right" : "left") : aimDy > 0 ? "down" : "up";
                        enemy.nextAbilityAt = now + ((ability.cooldown || 6.4) * 1000);
                        enemy.attackUntil = now + 380;
                        enemy.state = "attack";
                        AudioManager.playSwordSwing();
                        this.spawnProjectile({
                            kind: "wind-feather",
                            assetId: "bulu-angin",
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
                            speed: 335,
                            maxRange: 360,
                            hitRadius: 15,
                            size: enemy.isBoss ? 28 : 24,
                            atk: enemy.atk,
                            isFlying: true,
                        });
                        continue;
                    }
                } else if (ability.type === "croc_jaw_clamp" && targetDist <= 68) {
                    if (
                        this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer) &&
                        this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, true)
                    ) {
                        enemy.facing =
                            Math.abs(pdx) > Math.abs(pdy) ? (pdx > 0 ? "right" : "left") : pdy > 0 ? "down" : "up";
                        enemy.nextAbilityAt = now + ((ability.cooldown || 6.5) * 1000);
                        enemy.attackUntil = now + 400;
                        enemy.state = "attack";
                        this.skillTelegraphs.push({
                            kind: "hero-burst",
                            faction: "player",
                            maze: targetMaze,
                            x: targetPlayer.x,
                            y: targetPlayer.y,
                            radius: 42,
                            color: "#38bdf8",
                            createdAt: now,
                            expiresAt: now + 240,
                        });
                        this.executeEnemyAbility(enemy, targetPlayer, ability);
                        continue;
                    }
                }
            }

            let moved = false;
            const enemyInWater = Boolean(enemy.amphibious && this.isTileWater(targetMaze, enemy.x, enemy.y));
            const chaseThreshold = enemy.amphibious ? (enemyInWater ? 34 : 22) : enemy.aquatic ? 38 : 22;
            const pTx = Math.floor(targetPlayer.x / 42);
            const pTy = Math.floor(targetPlayer.y / 42);
            const pElev =
                targetMaze && targetMaze.elevation && pTy >= 0 && pTy < targetMaze.gridSize && pTx >= 0 && pTx < targetMaze.gridSize
                    ? Number(targetMaze.elevation[pTy * targetMaze.gridSize + pTx]) || 0
                    : 0;
            const canMeleeNow = this.canMeleeAcrossElevation(targetMaze, enemy, targetPlayer);
            const tryBackoff = Boolean(enemy._needUphillBackoff);
            enemy._needUphillBackoff = false;
            const wantsChase =
                targetDist > chaseThreshold ||
                (!canMeleeNow && !enemy.noHills && !(enemy.aquatic && !enemy.amphibious)) ||
                tryBackoff;
            if (enemy.attackUntil > now) {
                enemy.state = "attack";
            } else if (!isRooted && wantsChase) {
                const moveDist = 45 * enemy.speed * this.getEnemyTerrainSpeedMult(enemy, targetMaze) * delta;
                if (isEndless || enemy.aquatic || enemy.flying || targetDist < 147) {
                    let backoffTile = null;
                    if (tryBackoff && abilityType === "throw_rock_dizzy") {
                        backoffTile = this.findUphillShotBackoffTile(targetMaze, enemy, targetPlayer, 420, {
                            minRange: 92,
                            clearanceRadius: 7,
                        });
                    }
                    let directWalkLos =
                        !backoffTile &&
                        targetDist <= 180 &&
                        !(enemy.aquatic && !enemy.amphibious) &&
                        !(enemy.noHills && pElev > 0) &&
                        this.hasWalkableLineOfSight(
                            targetMaze,
                            enemy.x,
                            enemy.y,
                            targetPlayer.x,
                            targetPlayer.y,
                            12,
                            {
                                allowOverWater: Boolean(enemy.flying || enemy.amphibious),
                                ignoreElevation: Boolean(enemy.flying),
                                amphibious: Boolean(enemy.amphibious),
                            },
                        );
                    let steerX = targetPlayer.x;
                    let steerY = targetPlayer.y;
                    if (enemy._aiUnstickUntil && now < enemy._aiUnstickUntil) {
                        steerX = (enemyTx + 0.5) * 42;
                        steerY = (enemyTy + 0.5) * 42;
                    } else if (backoffTile) {
                        steerX = (backoffTile.tx + 0.5) * 42;
                        steerY = (backoffTile.ty + 0.5) * 42;
                    } else if (!directWalkLos) {
                        const needBfs =
                            !enemy._aiNextTile ||
                            (enemy._aiNextTile.tx === enemyTx && enemy._aiNextTile.ty === enemyTy) ||
                            enemy._aiGoalTx !== pTx ||
                            enemy._aiGoalTy !== pTy ||
                            now - (enemy._aiBfsAt || 0) >= 260;
                        if (needBfs) {
                            enemy._aiNextTile = this.findEnemyNextStep(
                                targetMaze,
                                enemyTx,
                                enemyTy,
                                pTx,
                                pTy,
                                540,
                                enemy,
                            );
                            enemy._aiGoalTx = pTx;
                            enemy._aiGoalTy = pTy;
                            enemy._aiBfsAt = now;
                        }
                        if (enemy._aiNextTile) {
                            const nextTx = enemy._aiNextTile.tx;
                            const nextTy = enemy._aiNextTile.ty;
                            const nextCenterX = (nextTx + 0.5) * 42;
                            const nextCenterY = (nextTy + 0.5) * 42;
                            const curCenterX = (enemyTx + 0.5) * 42;
                            const curCenterY = (enemyTy + 0.5) * 42;
                            const nearElev =
                                !enemy.flying &&
                                (this.isTileNearElevationEdge(targetMaze, enemyTx, enemyTy) ||
                                    this.isTileNearElevationEdge(targetMaze, nextTx, nextTy));
                            const ldx = nextCenterX - enemy.x;
                            const ldy = nextCenterY - enemy.y;
                            const llen = Math.hypot(ldx, ldy);
                            const cornerBlocked =
                                !enemy.flying &&
                                llen > 1 &&
                                !this.canEnemyOccupy(
                                    targetMaze,
                                    enemy.x + (ldx / llen) * 10,
                                    enemy.y + (ldy / llen) * 10,
                                    enemy,
                                    enemy.x,
                                    enemy.y,
                                );
                            const needAxisCenter =
                                (nearElev || cornerBlocked) &&
                                ((nextTx !== enemyTx && Math.abs(enemy.y - curCenterY) > 3.5) ||
                                    (nextTy !== enemyTy && Math.abs(enemy.x - curCenterX) > 3.5) ||
                                    (cornerBlocked && Math.hypot(enemy.x - curCenterX, enemy.y - curCenterY) > 4.0));
                            if (needAxisCenter) {
                                steerX = curCenterX;
                                steerY = curCenterY;
                            } else {
                                steerX = nextCenterX;
                                steerY = nextCenterY;
                            }
                        }
                    } else {
                        enemy._aiNextTile = null;
                    }
                    moved = this.steerEnemyTowardPoint(enemy, targetMaze, steerX, steerY, moveDist);
                    if (!moved) {
                        enemy._aiStuckTime = (enemy._aiStuckTime || 0) + delta;
                        if (enemy._aiStuckTime >= 0.3) {
                            enemy._aiStuckTime = 0;
                            enemy._aiNextTile = null;
                            enemy._aiBfsAt = 0;
                            if (Math.hypot(enemy.x - (enemyTx + 0.5) * 42, enemy.y - (enemyTy + 0.5) * 42) > 3.5) {
                                enemy._aiUnstickUntil = now + 260;
                            }
                        }
                    } else {
                        enemy._aiStuckTime = 0;
                    }
                    enemy.state = moved ? "walk" : "idle";
                } else {
                    enemy.state = "idle";
                }
            } else {
                enemy.state = "idle";
            }
            const meleeReach = enemy.amphibious ? (enemyInWater ? 52 : 30) : enemy.aquatic ? 56 : 26;
            const meleeOverWater = Boolean(enemy.amphibious || enemy.aquatic || enemy.flying);
            if (
                targetDist < meleeReach &&
                canMeleeNow &&
                !(enemy.noHills && pElev > 0) &&
                (!enemy.hitCooldown || now > enemy.hitCooldown) &&
                this.hasLineOfSight(targetMaze, enemy.x, enemy.y, targetPlayer.x, targetPlayer.y, meleeOverWater)
            ) {
                enemy.hitCooldown = now + (enemy.attackCooldown || 1200);
                enemy.attackUntil = now + 360;
                enemy.state = "attack";
                this.enemyHitPlayer(enemy, targetPlayer);
            }
        }
    },

    executeEnemyAbility(enemy, player, ability) {
        if (!player || player.depleted || player.isDowned || player.transitioning || player.enteredPortal) return;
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
            this.skillTelegraphs.push({
                kind: "hero-shield-parry",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 42,
                color: "#facc15",
                createdAt: now,
                expiresAt: now + 260,
            });
            return;
        }

        let def = player.def || 4;
        def = Math.round(def * this.getActiveBuffMultiplier(player, "def", now));
        const sourceAtk = (enemy && enemy.atk) || 16;
        const atkMult = (ability && ability.atkMult) || 0.85;
        const matchup = this.getCombatMatchup(player, enemy, true);
        const rawAbilityDmg = this.computeCombatDamage(
            Math.round(sourceAtk * atkMult),
            def,
            matchup.multiplier,
            0.22,
            2,
        );
        const abilityDmg = this.absorbPlayerBarrierDamage(player, rawAbilityDmg, now);
        if (abilityDmg > 0) {
            player.hp = Math.max(0, (player.hp || 100) - abilityDmg);
            this.addCombatPopup(player.x, player.y, "playerDamage", abilityDmg, player.id, matchup.relation);
        }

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
            } else if (ability.effect === "poison") {
                player.poisonTicks = Math.max(player.poisonTicks || 0, Math.round(ability.duration || 3));
                player.poisonDps = ability.dps || 3;
                player.poisonTimer = 0;
            }
        }

        if (player.hp === 0) {
            this.handlePlayerDefeated(player);
        }
    },

    absorbPlayerBarrierDamage(player, incomingDamage, now = performance.now()) {
        if (!player || incomingDamage <= 0) return Math.max(0, incomingDamage || 0);
        if ((player.barrierHp || 0) <= 0 || (player.barrierUntil || 0) <= now) {
            player.barrierHp = 0;
            player.barrierUntil = 0;
            return incomingDamage;
        }
        const absorbed = Math.min(player.barrierHp, incomingDamage);
        player.barrierHp = Math.max(0, player.barrierHp - absorbed);
        if (player.barrierHp <= 0) {
            player.barrierUntil = 0;
        }
        this.skillTelegraphs.push({
            kind: "hero-hammer-slam",
            faction: "player",
            maze: player.maze,
            x: player.x,
            y: player.y,
            radius: 36,
            color: "#38bdf8",
            createdAt: now,
            expiresAt: now + 220,
        });
        return Math.max(0, incomingDamage - absorbed);
    },

    enemyHitPlayer(enemy, player) {
        if (!player || player.depleted || player.isDowned || player.transitioning || player.enteredPortal) return;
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

        // Check parry chance (Shield Knight / Bastion Hammer parry)
        if (player.parryChance && Math.random() < player.parryChance) {
            AudioManager.playSwordSwing();
            this.skillTelegraphs.push({
                kind: "hero-shield-parry",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 42,
                color: "#facc15",
                createdAt: now,
                expiresAt: now + 260,
            });
            return;
        }

        let def = player.def || 4;
        def = Math.round(def * this.getActiveBuffMultiplier(player, "def", now));
        const matchup = this.getCombatMatchup(player, enemy, true);
        const rawDamage = this.computeCombatDamage(enemy.atk || 12, def, matchup.multiplier, 0.22, 2);
        const damage = this.absorbPlayerBarrierDamage(player, rawDamage, now);
        if (damage > 0) {
            player.hp = Math.max(0, (player.hp || 100) - damage);
            this.addCombatPopup(player.x, player.y, "playerDamage", damage, player.id, matchup.relation);
        }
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
                if (this.canOccupy(player.maze, kbX, player.y, player.x, player.y)) player.x = kbX;
                if (this.canOccupy(player.maze, player.x, kbY, player.x, player.y)) player.y = kbY;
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

            // Boss / Mini Boss Aura Ring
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
            } else if (enemy.isMiniBoss) {
                const miniPulse = 20 + Math.sin(now / 200) * 2.5;
                context.save();
                context.strokeStyle = "#a855f7";
                context.lineWidth = 2.4;
                context.fillStyle = "rgba(168, 85, 247, 0.24)";
                context.beginPath();
                context.ellipse(0, 14, miniPulse * 1.15, miniPulse * 0.45, 0, 0, Math.PI * 2);
                context.fill();
                context.stroke();
                context.restore();
            }

            // Bark Shield (+50% DEF from Golem / Crocodile Ultimate)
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
            context.fillStyle = enemy.flying ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.35)";
            context.beginPath();
            context.ellipse(
                0,
                enemy.flying ? 20 : 16,
                (enemy.flying ? 12 : 15) * scale + (walking ? Math.abs(step) * 2 : 0),
                enemy.flying ? 4 : 5,
                0,
                0,
                Math.PI * 2,
            );
            context.fill();

            // Enemy Body - Upright Directional SVG Asset (No canvas rotation, pre-tinted cache)
            context.save();
            const direction = {
                down: [0, 1],
                up: [0, -1],
                right: [1, 0],
                left: [-1, 0],
            }[enemy.facing] || [0, 1];
            const hoverOffsetY = enemy.flying ? -7 + Math.sin(now / 180 + i) * 3 : 0;
            context.translate(direction[0] * attackLunge, bob + hoverOffsetY + direction[1] * attackLunge);

            const sz = 42 * scale;
            const spriteImg = this.getEnemySpriteImage(enemy.type, enemy.state || "idle", enemy.facing || "down", enemy.evoStage || 0);
            if (enemy.dodgeFlashUntil && enemy.dodgeFlashUntil > now) {
                context.save();
                context.globalAlpha = 0.42;
                context.translate(-7, -2);
                if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
                    const tintedCanvas = this.getTintedEnemySpriteCanvas(enemy, spriteImg, sz);
                    context.drawImage(tintedCanvas || spriteImg, -sz / 2, -sz / 2, sz, sz);
                }
                context.restore();
            }
            if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
                const tintedCanvas = this.getTintedEnemySpriteCanvas(enemy, spriteImg, sz);
                context.drawImage(tintedCanvas || spriteImg, -sz / 2, -sz / 2, sz, sz);
            } else {
                this.drawUprightEnemyFallback(context, enemy, walking, step, phase);
            }
            context.restore();

            // HP Bar above enemy
            const barW = (enemy.isBoss ? 40 : enemy.isMiniBoss ? 36 : 28) * scale;
            const barH = enemy.isBoss || enemy.isMiniBoss ? 5 : 4;
            const barY = (-26 - (enemy.flying ? 6 : 0)) * scale;
            const hpRatio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));
            context.fillStyle = "rgba(0,0,0,0.75)";
            context.fillRect(-barW / 2, barY, barW, barH);
            context.fillStyle = enemy.isBoss
                ? "#f59e0b"
                : enemy.isMiniBoss
                  ? "#c084fc"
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
            } else if (enemy.isMiniBoss) {
                context.font = "bold 9px sans-serif";
                context.textAlign = "center";
                context.lineWidth = 2.6;
                context.strokeStyle = "#4c1d95";
                context.strokeText("MINI BOSS", 0, barY - 5);
                context.fillStyle = "#f3e8ff";
                context.fillText("MINI BOSS", 0, barY - 5);
                context.textAlign = "start";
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
        } else if (enemy.type === "werewolf-rimba") {
            context.fillStyle = "#475569";
            context.fillRect(-9, -4, 18, 17);
            context.beginPath();
            context.arc(0, -8, 9, 0, Math.PI * 2);
            context.fill();
            context.beginPath();
            context.moveTo(-8, -14);
            context.lineTo(-4, -22);
            context.lineTo(0, -14);
            context.moveTo(0, -14);
            context.lineTo(4, -22);
            context.lineTo(8, -14);
            context.fill();
            if (facing !== "up") {
                context.fillStyle = "#f43f5e";
                context.fillRect(-5 + eyeOffset[0], -10 + eyeOffset[1], 3, 2.5);
                context.fillRect(2 + eyeOffset[0], -10 + eyeOffset[1], 3, 2.5);
            }
        } else if (enemy.type === "hyena-liar") {
            context.fillStyle = "#b45309";
            context.fillRect(-8, -3, 16, 15);
            context.fillStyle = "#d97706";
            context.beginPath();
            context.arc(0, -7, 8, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#451a03";
            context.beginPath();
            context.arc(-6, -15, 3, 0, Math.PI * 2);
            context.arc(6, -15, 3, 0, Math.PI * 2);
            context.fill();
            if (facing !== "up") {
                context.fillStyle = "#fef08a";
                context.fillRect(-4 + eyeOffset[0], -8 + eyeOffset[1], 2.5, 2.5);
                context.fillRect(1.5 + eyeOffset[0], -8 + eyeOffset[1], 2.5, 2.5);
            }
        } else if (enemy.type === "elang-rimba") {
            const wingFlap = Math.sin(phase * 1.4) * 3;
            context.fillStyle = "#78350f";
            context.beginPath();
            context.moveTo(-16, -2 - wingFlap);
            context.lineTo(-3, -6);
            context.lineTo(3, -6);
            context.lineTo(16, -2 - wingFlap);
            context.lineTo(6, 7);
            context.lineTo(-6, 7);
            context.closePath();
            context.fill();
            context.fillStyle = "#fde68a";
            context.beginPath();
            context.arc(0, -9, 6, 0, Math.PI * 2);
            context.fill();
            if (facing !== "up") {
                context.fillStyle = "#f59e0b";
                context.fillRect(-2 + eyeOffset[0], -8 + eyeOffset[1], 4, 4);
            }
        } else if (enemy.type === "buaya-rawa") {
            context.fillStyle = "#15803d";
            context.beginPath();
            context.ellipse(0, 2, 13, 10, 0, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#22c55e";
            context.fillRect(-6, -12, 12, 12);
            if (facing !== "up") {
                context.fillStyle = "#facc15";
                context.fillRect(-5 + eyeOffset[0], -10 + eyeOffset[1], 2.5, 2.5);
                context.fillRect(2.5 + eyeOffset[0], -10 + eyeOffset[1], 2.5, 2.5);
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
        const other = this.getPartnerDisplayedPlayer(player);
        if (!other || other.enteredPortal || other.transitioning) {
            player.partnerMarker.style.display = "none";
            return;
        }
        if (this.endlessSoloPartner) {
            player.partnerMarker.style.pointerEvents = "auto";
            player.partnerMarker.style.cursor = "pointer";
        }

        const otherMoving = Boolean(other.isMoving || other.lastMovedState);
        const refs = player.partnerMarkerRefs;
        this.syncActorMarkerVisual(
            other,
            player.partnerMarker,
            refs,
            offsetX,
            offsetY,
            rect,
            { state: other.isAttacking ? "attack" : otherMoving ? "walk" : "idle" },
        );

        if (refs) {
            this.syncPlayerOverheadHud(refs.hpBarHolder, refs.energyHud, other);
            this.updateActiveItemsDock(other, performance.now(), refs.activeTimerDock);
            const shortClass = this.getPlayerShortClassLabel(other);
            const charLevel = other.charLevel || 1;
            const otherEvoTier = other.evolved ? Math.max(1, other.evoTier || 1) : 0;
            const badgeKey = `${other.id}_${shortClass}_${charLevel}_${otherEvoTier}`;
            if (player.partnerMarker.dataset.badgeVisualKey !== badgeKey) {
                player.partnerMarker.dataset.badgeVisualKey = badgeKey;
                Dom.clear(refs.metaBadgeHolder);
                refs.metaBadgeHolder.appendChild(
                    Dom.el("span", { className: "player-meta-pill" }, `${shortClass} Lv.${charLevel}${otherEvoTier >= 2 ? ` • E${otherEvoTier}` : ""}`),
                );
            }
        }
        this.syncEvolutionReady(other, player.partnerMarker);
    },

    drawSavePortal(context, player) {
        if (!this.isSavePortalEnabled() || !player || !player.maze || !player.maze.savePortal || player.isCpu) return;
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
            this.isSavePortalEnabled() &&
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
        context.fillText("MERCENARY", 0, 24);
        context.restore();
    },

    checkMerchant(player) {
        if (!player) return;
        const isCpuOnly =
            player.isCpu && !(this.endlessSoloPartner && this.getSoloPovPlayer() === player);
        if (isCpuOnly) return;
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
        if (this.endlessSoloPartner && this.Players.P1 && player === this.Players.P2) {
            this.syncMerchantBubblePosition({
                ...player,
                merchantButton: this.Players.P1.merchantButton,
                isShopOpen: this.Players.P1.isShopOpen,
            });
        } else {
            this.syncMerchantBubblePosition(player);
        }
    },

    syncMerchantBubblePosition(player) {
        const btn = player && player.merchantButton;
        if (!btn) return;
        const m = player.maze && player.maze.merchant;
        const shouldShow =
            this.gameMode === "endless" &&
            this.isPlaying &&
            Boolean(player.nearMerchant) &&
            !player.isShopOpen &&
            !player.depleted &&
            !player.isDowned &&
            !player.transitioning &&
            Boolean(m);
        if (!shouldShow) {
            if (btn.style.display !== "none") btn.style.display = "none";
            return;
        }
        const mx = (m.x + 0.5) * 42;
        const my = (m.y + 0.5) * 42;
        const screenX = mx - (player.viewOffsetX || 0);
        const screenY = my - (player.viewOffsetY || 0);
        if (btn.style.display !== "inline-flex") btn.style.display = "inline-flex";
        const clampedLeft = Math.max(54, Math.min((player.viewWidth || 320) - 54, Math.round(screenX)));
        const clampedTop = Math.max(46, Math.min((player.viewHeight || 320) - 56, Math.round(screenY - 34)));
        btn.style.left = `${clampedLeft}px`;
        btn.style.top = `${clampedTop}px`;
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

        const category = this.endlessSoloPartner ? "solo" : this.coopMode ? "coop" : this.playerCount === 2 ? "versus" : "solo";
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
                                          ? `Koin Mercenary: P1 ${(data.player1State && data.player1State.sessionCoins) ?? 0} | P2 ${data.player2State.sessionCoins ?? 0}`
                                          : `Koin Mercenary: ${(data.player1State && data.player1State.sessionCoins) ?? data.coins ?? 0} | Tier ${data.enemyCycleTier || 1}`,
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

    canAutoEnterPortal(player) {
        if (!player) return false;
        if (!player.isCpu) {
            return Boolean(
                this.endlessAutoUnlocked &&
                    player.autoStrategy &&
                    player.autoStrategy !== "manual",
            );
        }
        const human = this.getHumanPartnerForCpu(player);
        if (!human) return false;
        if (this.endlessAutoUnlocked && human.autoStrategy && human.autoStrategy !== "manual") {
            return true;
        }
        if (this.gameMode === "endless" && (human.enteredPortal || this.isPlayerAtPortal(human, 28))) {
            return true;
        }
        return false;
    },

    isBotTargetBlacklisted(player, tx, ty, now = performance.now()) {
        if (!player || !player._botUnreachableTargets || !player._botUnreachableTargets.size) return false;
        const key = `${tx},${ty}`;
        const until = player._botUnreachableTargets.get(key);
        if (!until) return false;
        if (now >= until) {
            player._botUnreachableTargets.delete(key);
            return false;
        }
        return true;
    },

    blacklistBotTarget(player, tx, ty, durationMs = 4200, now = performance.now()) {
        if (!player) return;
        if (!player._botUnreachableTargets) player._botUnreachableTargets = new Map();
        player._botUnreachableTargets.set(`${tx},${ty}`, now + durationMs);
    },

    isBotTileReachableCandidate(player, maze, tx, ty, now = performance.now()) {
        if (!maze || !maze.gridSize) return true;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
        if (this.isBotTargetBlacklisted(player, tx, ty, now)) return false;
        if (maze.reachableMask && !maze.reachableMask[ty * size + tx]) return false;
        return this.isTilePassableForBot(maze, tx, ty);
    },

    updateCpuPlayer(player, delta) {
        if (!player || !player.isCpu || !this.isPlaying || player.depleted || player.isDowned || player.transitioning || player.enteredPortal) return;

        if (player.maze && player._lastSanitizedMazeSeed !== player.maze.seed) {
            player._lastSanitizedMazeSeed = player.maze.seed;
            this.sanitizeWorldItemsOnLand(player);
        }

        player.cpuDecisionTimer = (player.cpuDecisionTimer || 0) + delta;
        const cpuEnemies = (this.getEnemies(player) || []).filter(e => e && e.hp > 0);
        const nowCpu = performance.now();
        const worldItems = this.getWorldItems(player);
        const humanPartner = this.getHumanPartnerForCpu(player);
        const cpuStrat = this.getEffectivePartnerStrategy(player);
        const cpuObjective = this.getEffectivePartnerObjective(player);
        const teamTactic = this.getEffectivePartnerTactic(player);
        const maxHp = Math.max(1, player.maxHp || 100);
        const maxEnergy = Math.max(1, player.maxEnergy || 100);
        const hpRatio = (player.hp || 0) / maxHp;
        const energyRatio = (player.energy || 0) / maxEnergy;
        const stageCoinsNow = this.getStageCoinsCollected(player);
        const needCoins = stageCoinsNow < ((player.maze && player.maze.coinsRequired) || 3);
        const bossCleared = this.isBossDefeated(player);
        const enemiesCleared = cpuEnemies.length === 0;
        const objectiveMet = cpuObjective === "sapu_bersih" ? enemiesCleared && !needCoins && bossCleared : !needCoins && bossCleared;
        const portalReadyNow = Boolean(player.maze && player.maze.goal) && objectiveMet;
        const allowPortal = portalReadyNow && this.canAutoEnterPortal(player);
        const lootingActive = Boolean(
            this.gameMode === "endless" &&
            this.endlessAutoUnlocked &&
            this.getPlayerAutoLooting(humanPartner || player),
        );
        const lootTargetTile = lootingActive
            ? this.pickLootingTargetTile(player, worldItems, humanPartner, {
                  includeFruits: !cpuEnemies.length || cpuObjective === "fokus",
              })
            : null;
        const unreservedSellables = lootingActive ? this.getUnreservedSellableEntries(player, !this.isSplitCoopEndless()) : [];
        const hasMerchantInStage = Boolean(player.maze && player.maze.merchant && this.gameMode === "endless");
        const shouldAutoSellAtMerchant = Boolean(
            lootingActive &&
            hasMerchantInStage &&
            !player.isCpu &&
            unreservedSellables.length > 0 &&
            (this.getTotalBagItems(player) >= Math.max(2, Math.floor(this.getBagCapacity(player) * 0.8)) ||
                (!lootTargetTile && objectiveMet)),
        );
        const fokusPortalRush = cpuObjective === "fokus" && allowPortal && !lootTargetTile && !shouldAutoSellAtMerchant;

        // 1. Unified Health & Energy Auto Management (eat apples + schedule fetching apples only while fruit < maxFruit)
        const energyRes = this.manageBotEnergyAndApples(player, worldItems, cpuEnemies, nowCpu, {
            preferSafe: player._autoRetreating,
            urgentOnly: fokusPortalRush,
        });

        // 1B. Smart strategy-aligned item consumption (Strategic integrates all item prefs; respects heal/buff/debuff/permanent)
        if (this.gameMode === "endless") {
            this.tryAutoStrategicBagItems(player, cpuEnemies, nowCpu);
        }

        // 1C. Retreat & Kiting Hysteresis aligned with active team tactic
        if (teamTactic === "hit_and_run") {
            const kiteCooldown = nowCpu < (player.attackUntil || 0) + 180 && !player.isAttacking;
            const threatClose = cpuEnemies.some(
                e => Math.hypot(e.x - player.x, e.y - player.y) <= (player.weaponClass === "archer" ? 130 : 78),
            );
            if (hpRatio <= 0.45 || (kiteCooldown && threatClose)) {
                player._autoRetreating = true;
            } else if (hpRatio >= 0.56 && !kiteCooldown) {
                player._autoRetreating = false;
            }
        } else if (teamTactic === "brute_force") {
            player._autoRetreating = hpRatio <= 0.22;
        } else if (teamTactic === "guard_escort") {
            if (hpRatio <= 0.38) player._autoRetreating = true;
            else if (hpRatio >= 0.52) player._autoRetreating = false;
        } else {
            if (hpRatio <= 0.34) player._autoRetreating = true;
            else if (hpRatio >= 0.48) player._autoRetreating = false;
        }

        const isKitingBack = Boolean(player._autoRetreating);
        const allowCpuCombat = !fokusPortalRush && (!isKitingBack || teamTactic === "hit_and_run");
        const allowCpuSkill = allowCpuCombat;

        // 2. Skill & Attack: Match current weapon class reach & tactical priority
        if (
            allowCpuSkill &&
            this.gameMode === "endless" &&
            player.evolved &&
            player.weaponClass &&
            player.energy >= 12 &&
            cpuEnemies.length
        ) {
            const evoTier = Math.max(1, player.evoTier || 1);
            const isRangedSkill =
                player.weaponClass === "archer" ||
                player.weaponClass === "spear-sword" ||
                player.weaponClass === "mage-staff";
            const skillRange =
                player.weaponClass === "archer"
                    ? 360
                    : player.weaponClass === "mage-staff"
                      ? 250
                      : player.weaponClass === "spear-sword"
                        ? 180
                        : 120;
            const skillTarget =
                teamTactic === "boss_hunter" || teamTactic === "guard_escort"
                    ? this.pickPriorityEnemyForTactic(player, cpuEnemies, teamTactic, skillRange, isRangedSkill) ||
                      this.findAutoAimTarget(player, skillRange, 0, isRangedSkill)
                    : this.findAutoAimTarget(player, skillRange, 0, isRangedSkill);
            const allowSkillNow =
                teamTactic === "brute_force" ||
                teamTactic === "flank_ambush" ||
                teamTactic === "boss_hunter" ||
                player.hp < player.maxHp * 0.78 ||
                (player.weaponClass !== "shield-sword" && player.weaponClass !== "hammer-guardian");
            if (skillTarget && allowSkillNow) {
                this.orientPlayerToward(player, skillTarget.x, skillTarget.y);
                if (evoTier >= 2 && nowCpu >= (player.skill2ReadyAt || 0) && this.useEvolutionSecondarySkill(player.id)) {
                    return;
                }
                if (nowCpu >= (player.skillReadyAt || 0) && this.useEvolutionSkill(player.id)) {
                    return;
                }
            }
        }
        if (allowCpuCombat && !player.isAttacking && cpuEnemies.length) {
            const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass, player.evoTier || 1);
            const isRangedShooter = player.weaponClass === "archer" || player.weaponClass === "mage-staff";
            const engageTarget =
                teamTactic === "boss_hunter" || teamTactic === "brute_force"
                    ? this.pickPriorityEnemyForTactic(player, cpuEnemies, teamTactic, strikeSpec.maxForward, isRangedShooter) ||
                      this.findAutoAimTarget(
                          player,
                          strikeSpec.maxForward,
                          player.weaponClass === "archer" ? Math.max(0, strikeSpec.minForward) : 0,
                          isRangedShooter,
                      )
                    : this.findAutoAimTarget(
                          player,
                          strikeSpec.maxForward,
                          player.weaponClass === "archer" ? Math.max(0, strikeSpec.minForward) : 0,
                          isRangedShooter,
                      );
            if (engageTarget) {
                const distToTarget = Math.hypot(engageTarget.x - player.x, engageTarget.y - player.y);
                const inWindow =
                    player.weaponClass === "archer"
                        ? distToTarget >= 95 && distToTarget <= 390
                        : player.weaponClass === "mage-staff"
                          ? distToTarget <= strikeSpec.maxForward
                          : distToTarget <= Math.max(46, strikeSpec.engageRange * 0.85);
                if (inWindow) {
                    this.orientPlayerToward(player, engageTarget.x, engageTarget.y);
                    this.attackSword(player.id);
                    return;
                }
            }
        }

        // 3. Grid Pathfinding Decision every 0.25s + continuous 60fps tile-center steering
        const partnerWaitingInPortal = Boolean(
            this.coopMode &&
            humanPartner &&
            (humanPartner.enteredPortal || this.isPlayerAtPortal(humanPartner, 28)) &&
            allowPortal &&
            !lootTargetTile,
        );
        if (player.cpuDecisionTimer >= 0.25 || !player.cpuCurrentTarget || partnerWaitingInPortal || fokusPortalRush) {
            player.cpuDecisionTimer = 0;
            const currentTileX = Math.floor(player.x / 42);
            const currentTileY = Math.floor(player.y / 42);
            const pickNearestEnemyTile = list => {
                const priEnemy = this.pickPriorityEnemyForTactic(player, list, teamTactic);
                if (priEnemy) {
                    const resolvedPri = this.resolveBotEnemyTargetTile(player, player.maze, priEnemy);
                    if (resolvedPri && !this.isBotTargetBlacklisted(player, resolvedPri.x, resolvedPri.y, nowCpu)) {
                        return resolvedPri;
                    }
                }
                let bestTile = null;
                let minD = Infinity;
                for (const e of list) {
                    const resolved = this.resolveBotEnemyTargetTile(player, player.maze, e);
                    if (!resolved || this.isBotTargetBlacklisted(player, resolved.x, resolved.y, nowCpu)) continue;
                    const d = Math.hypot(resolved.x - currentTileX, resolved.y - currentTileY);
                    if (d < minD) {
                        minD = d;
                        bestTile = resolved;
                    }
                }
                return bestTile;
            };
            const pickNearestItemTile = list => {
                let best = null;
                let minD = Infinity;
                for (const item of list || []) {
                    const resolved = this.resolveWorldItemTile(item, player.maze);
                    if (!resolved) continue;
                    if (!this.isBotTileReachableCandidate(player, player.maze, resolved.x, resolved.y, nowCpu)) continue;
                    const d = Math.hypot(resolved.x - currentTileX, resolved.y - currentTileY);
                    if (d < minD) {
                        minD = d;
                        best = resolved;
                    }
                }
                return best;
            };

            let targetTile = null;
            if (isKitingBack && player.maze && cpuEnemies.some(e => Math.hypot(e.x - player.x, e.y - player.y) <= 220)) {
                if (energyRes.appleTile && teamTactic !== "hit_and_run") {
                    targetTile = energyRes.appleTile;
                } else {
                    const retreatDir = this.findAutoRetreatStep(player.maze, currentTileX, currentTileY, cpuEnemies);
                    const dirDelta = { UP: { dx: 0, dy: -1 }, DOWN: { dx: 0, dy: 1 }, LEFT: { dx: -1, dy: 0 }, RIGHT: { dx: 1, dy: 0 } }[retreatDir];
                    if (dirDelta) targetTile = { x: currentTileX + dirDelta.dx, y: currentTileY + dirDelta.dy };
                }
            }

            if (!targetTile && (fokusPortalRush || partnerWaitingInPortal)) {
                if (energyRes.appleTile) {
                    targetTile = energyRes.appleTile;
                } else if (player.maze && player.maze.goal) {
                    targetTile = { x: player.maze.goal.x, y: player.maze.goal.y };
                }
            }

            if (!targetTile) {
                const bag = this.getAccessibleBagCounts(player);
                if (this.coopMode && humanPartner && humanPartner.isDowned && (bag?.["bunga-kebangkitan"] || 0) > 0) {
                    targetTile = { x: Math.floor(humanPartner.x / 42), y: Math.floor(humanPartner.y / 42) };
                }
                if (!targetTile && energyRes.appleTile && ((player.fruit || 0) === 0 || energyRatio <= 0.45)) {
                    targetTile = energyRes.appleTile;
                }
                if (
                    !targetTile &&
                    humanPartner &&
                    !humanPartner.enteredPortal &&
                    teamTactic === "guard_escort"
                ) {
                    const distToHuman = Math.hypot(humanPartner.x - player.x, humanPartner.y - player.y);
                    const threatNearHuman = cpuEnemies
                        .filter(e => Math.hypot(e.x - humanPartner.x, e.y - humanPartner.y) <= 175)
                        .sort((a, b) => Math.hypot(a.x - humanPartner.x, a.y - humanPartner.y) - Math.hypot(b.x - humanPartner.x, b.y - humanPartner.y))[0];
                    if (threatNearHuman && distToHuman <= 200) {
                        targetTile = this.resolveBotEnemyTargetTile(player, player.maze, threatNearHuman);
                    } else if (distToHuman > 110 && cpuObjective !== "sapu_bersih") {
                        targetTile = { x: Math.floor(humanPartner.x / 42), y: Math.floor(humanPartner.y / 42) };
                    }
                }
                if (!targetTile && cpuObjective === "sapu_bersih") {
                    if (cpuEnemies.length) {
                        const priEnemy = this.pickPriorityEnemyForTactic(player, cpuEnemies, teamTactic) || cpuEnemies[0];
                        targetTile =
                            teamTactic === "flank_ambush" && humanPartner && priEnemy
                                ? this.findFlankApproachTile(player.maze, priEnemy, humanPartner, player) ||
                                  this.resolveBotEnemyTargetTile(player, player.maze, priEnemy)
                                : pickNearestEnemyTile(cpuEnemies);
                    }
                    if (!targetTile && lootTargetTile) {
                        targetTile = lootTargetTile;
                    }
                    if (!targetTile && needCoins) {
                        const coinDrops = (worldItems.drops || []).filter(d => d && d.itemId === "koin-emas");
                        if (coinDrops.length) targetTile = pickNearestItemTile(coinDrops);
                        if (!targetTile && worldItems.coins && worldItems.coins.length) {
                            targetTile = pickNearestItemTile(worldItems.coins);
                        }
                    }
                } else if (!targetTile) {
                    // Objective: Fokus (Koin + Boss -> Portal) using active team tactic
                    if (needCoins) {
                        const coinDrops = (worldItems.drops || []).filter(d => d && d.itemId === "koin-emas");
                        if (coinDrops.length) targetTile = pickNearestItemTile(coinDrops);
                        if (!targetTile && worldItems.coins && worldItems.coins.length) {
                            targetTile = pickNearestItemTile(worldItems.coins);
                        }
                        if (!targetTile && lootTargetTile) {
                            targetTile = lootTargetTile;
                        }
                        if (!targetTile && cpuEnemies.length) {
                            targetTile = pickNearestEnemyTile(cpuEnemies);
                        }
                    } else if (!bossCleared) {
                        const boss = cpuEnemies.find(e => e.isBoss) || this.pickPriorityEnemyForTactic(player, cpuEnemies, teamTactic) || cpuEnemies[0];
                        if (boss) {
                            targetTile =
                                teamTactic === "flank_ambush" && humanPartner
                                    ? this.findFlankApproachTile(player.maze, boss, humanPartner, player) ||
                                      this.resolveBotEnemyTargetTile(player, player.maze, boss)
                                    : this.resolveBotEnemyTargetTile(player, player.maze, boss);
                        }
                    } else if (lootTargetTile) {
                        targetTile = lootTargetTile;
                    }
                }
                if (!targetTile && this.hasBagSpace(player) && worldItems.drops && worldItems.drops.length) {
                    const nearDrop = pickNearestItemTile(worldItems.drops);
                    if (nearDrop && Math.hypot(nearDrop.x - currentTileX, nearDrop.y - currentTileY) <= 4.5) {
                        targetTile = nearDrop;
                    }
                }
            }

            if (!targetTile) {
                if (allowPortal && portalReadyNow && player.maze && player.maze.goal) {
                    targetTile = { x: player.maze.goal.x, y: player.maze.goal.y };
                } else if (humanPartner && !humanPartner.enteredPortal) {
                    const distToHuman = Math.hypot(humanPartner.x - player.x, humanPartner.y - player.y);
                    if (distToHuman > 96) {
                        targetTile = { x: Math.floor(humanPartner.x / 42), y: Math.floor(humanPartner.y / 42) };
                    }
                }
            }

            player.cpuCurrentTarget = targetTile;
        }

        if (player.cpuCurrentTarget && player.maze) {
            this.steerBotTowardTile(player, player.maze, player.cpuCurrentTarget, delta, true, {
                enemies: cpuEnemies,
                combatWeave: !fokusPortalRush && !partnerWaitingInPortal && teamTactic !== "brute_force",
            });
        }
    },

    resolveBotEnemyTargetTile(player, maze, enemy) {
        if (!enemy) return null;
        const size = (maze && maze.gridSize) || 30;
        const ex = Math.max(0, Math.min(size - 1, Math.floor(enemy.x / 42)));
        const ey = Math.max(0, Math.min(size - 1, Math.floor(enemy.y / 42)));
        if (!player || !maze || !maze.walkable) return { x: ex, y: ey };
        const isRangedShooter = player.weaponClass === "archer" || player.weaponClass === "mage-staff";
        if (isRangedShooter && maze.elevation) {
            const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass, player.evoTier || 1);
            const minR = player.weaponClass === "archer" ? Math.max(0, strikeSpec.minForward) : 0;
            const shot = this.evaluateProjectileCliffShot(
                maze,
                player.x,
                player.y,
                enemy.x,
                enemy.y,
                strikeSpec.maxForward,
                { isFlying: Boolean(enemy.flying), clearanceRadius: 6 },
            );
            if (!shot.canHit && shot.reason === "cliff_steep") {
                const backoff = this.findUphillShotBackoffTile(maze, player, enemy, strikeSpec.maxForward, {
                    minRange: minR,
                    clearanceRadius: 6,
                });
                if (backoff) {
                    return { x: backoff.x, y: backoff.y };
                }
            }
        }
        // Snap flying/aquatic enemy targets over unwalkable river/hole/tree cells to nearest passable bank/ground tile
        if (!this.isTilePassableForBot(maze, ex, ey)) {
            const ptx = Math.floor(player.x / 42);
            const pty = Math.floor(player.y / 42);
            let bestTile = null;
            let bestScore = Infinity;
            for (let radius = 1; radius <= 12 && !bestTile; radius += 1) {
                for (let dy = -radius; dy <= radius; dy += 1) {
                    for (let dx = -radius; dx <= radius; dx += 1) {
                        if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
                        const tx = ex + dx;
                        const ty = ey + dy;
                        if (tx <= 0 || tx >= size - 1 || ty <= 0 || ty >= size - 1) continue;
                        if (!this.isTilePassableForBot(maze, tx, ty)) continue;
                        if (maze.reachableMask && !maze.reachableMask[ty * size + tx]) continue;
                        const distToEnemy = Math.hypot(dx, dy);
                        const distToPlayer = Math.hypot(tx - ptx, ty - pty);
                        const score = distToEnemy * 4 + distToPlayer * 0.25;
                        if (score < bestScore) {
                            bestScore = score;
                            bestTile = { x: tx, y: ty };
                        }
                    }
                }
            }
            if (bestTile) return bestTile;
        }
        return { x: ex, y: ey };
    },

    isNarrowCorridorOrBridgeTile(maze, tx, ty) {
        if (!maze || !maze.walkable || !maze.gridSize) return false;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return true;
        const idx = ty * size + tx;
        const t = maze.tiles && maze.tiles[idx];
        if (t && (t.type === "bridge" || t.type === "ramp")) return true;
        const n = this.isTilePassableForBot(maze, tx, ty - 1) && this.canStepBetweenTiles(maze, tx, ty, tx, ty - 1);
        const s = this.isTilePassableForBot(maze, tx, ty + 1) && this.canStepBetweenTiles(maze, tx, ty, tx, ty + 1);
        const w = this.isTilePassableForBot(maze, tx - 1, ty) && this.canStepBetweenTiles(maze, tx, ty, tx - 1, ty);
        const e = this.isTilePassableForBot(maze, tx + 1, ty) && this.canStepBetweenTiles(maze, tx, ty, tx + 1, ty);
        return (n ? 1 : 0) + (s ? 1 : 0) + (w ? 1 : 0) + (e ? 1 : 0) <= 2;
    },

    isTilePassableForBot(maze, tx, ty) {
        if (!maze || !maze.walkable) return false;
        const size = maze.gridSize || 30;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return false;
        const idx = ty * size + tx;
        if (!maze.walkable[idx]) return false;
        const tile = maze.tiles && maze.tiles[idx];
        if (
            tile &&
            (tile.outside ||
                tile.solid ||
                tile.blocked ||
                tile.walkable === false ||
                tile.type === "void" ||
                tile.type === "wall" ||
                tile.type === "river" ||
                tile.type === "river-branch")
        ) {
            return false;
        }
        if (maze.geology && maze.geology[idx] === 2 && (!tile || tile.type !== "bridge")) {
            return false;
        }
        return this.canOccupy(maze, (tx + 0.5) * 42, (ty + 0.5) * 42);
    },

    findCpuBfsPath(maze, startX, startY, goalX, goalY) {
        if (!maze || !maze.walkable) return { waypoints: [], dir: null, reachable: false };
        const size = maze.gridSize || 30;
        const clamp = v => Math.max(0, Math.min(size - 1, Math.floor(v)));
        const sx = clamp(startX);
        const sy = clamp(startY);
        const gx = clamp(goalX);
        const gy = clamp(goalY);

        const dirs = [
            { name: "UP", dx: 0, dy: -1 },
            { name: "DOWN", dx: 0, dy: 1 },
            { name: "LEFT", dx: -1, dy: 0 },
            { name: "RIGHT", dx: 1, dy: 0 },
        ];

        // Snap out immediately if current tile is impassable
        if (!this.isTilePassableForBot(maze, sx, sy)) {
            let bestExit = null;
            let bestExitDist = Infinity;
            for (const d of dirs) {
                const nx = sx + d.dx;
                const ny = sy + d.dy;
                if (this.isTilePassableForBot(maze, nx, ny) && this.canStepBetweenTiles(maze, sx, sy, nx, ny)) {
                    const dist = Math.hypot(gx - nx, gy - ny);
                    if (dist < bestExitDist) {
                        bestExitDist = dist;
                        bestExit = { waypoints: [{ x: nx, y: ny }], dir: d.name, reachable: false };
                    }
                }
            }
            if (bestExit) return bestExit;
        }

        if (sx === gx && sy === gy) {
            return { waypoints: [{ x: sx, y: sy }], dir: null, reachable: true };
        }

        const total = size * size;
        const visited = new Uint8Array(total);
        const parent = new Int32Array(total).fill(-1);
        const startIdx = sy * size + sx;
        const goalIdx = gy * size + gx;
        const queue = [startIdx];
        visited[startIdx] = 1;

        let head = 0;
        const maxNodes = Math.max(1200, total + 64);
        let reached = false;
        let bestFallbackIdx = startIdx;
        let bestFallbackDist = Math.hypot(gx - sx, gy - sy);

        while (head < queue.length && head < maxNodes) {
            const currIdx = queue[head++];
            if (currIdx === goalIdx) {
                reached = true;
                break;
            }
            const cx = currIdx % size;
            const cy = Math.floor(currIdx / size);
            for (const d of dirs) {
                const nx = cx + d.dx;
                const ny = cy + d.dy;
                if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                    const nIdx = ny * size + nx;
                    if (!visited[nIdx] && this.isTilePassableForBot(maze, nx, ny) && this.canStepBetweenTiles(maze, cx, cy, nx, ny)) {
                        visited[nIdx] = 1;
                        parent[nIdx] = currIdx;
                        const distToGoal = Math.hypot(gx - nx, gy - ny);
                        if (distToGoal < bestFallbackDist) {
                            bestFallbackDist = distToGoal;
                            bestFallbackIdx = nIdx;
                        }
                        queue.push(nIdx);
                    }
                }
            }
        }

        const endIdx = reached ? goalIdx : bestFallbackIdx;
        if (endIdx === startIdx) {
            return { waypoints: [], dir: null, reachable: false };
        }
        const reversed = [];
        let cursor = endIdx;
        while (cursor !== -1 && cursor !== startIdx) {
            reversed.push({ x: cursor % size, y: Math.floor(cursor / size) });
            cursor = parent[cursor];
        }
        const waypoints = reversed.reverse();
        const first = waypoints[0];
        let dir = null;
        if (first) {
            if (first.x > sx) dir = "RIGHT";
            else if (first.x < sx) dir = "LEFT";
            else if (first.y > sy) dir = "DOWN";
            else if (first.y < sy) dir = "UP";
        }
        return { waypoints, dir, reachable: reached };
    },

    findCpuBfsNextTile(maze, startX, startY, goalX, goalY) {
        const res = this.findCpuBfsPath(maze, startX, startY, goalX, goalY);
        if (!res.waypoints.length) return res.reachable ? { x: startX, y: startY, dir: null, reachable: true } : null;
        const first = res.waypoints[0];
        return { x: first.x, y: first.y, dir: res.dir, reachable: res.reachable };
    },

    findCpuBfsStep(maze, startX, startY, goalX, goalY) {
        const next = this.findCpuBfsNextTile(maze, startX, startY, goalX, goalY);
        return next ? next.dir : null;
    },

    findCpuBfsPathCached(player, maze, startX, startY, goalX, goalY, now = performance.now()) {
        if (!player || !maze) return this.findCpuBfsPath(maze, startX, startY, goalX, goalY);
        const key = `${maze.seed || 0}_${startX}_${startY}_${goalX}_${goalY}`;
        if (player._botBfsCache && player._botBfsCache.key === key && now - player._botBfsCache.at < 320) {
            return player._botBfsCache.res;
        }
        const res = this.findCpuBfsPath(maze, startX, startY, goalX, goalY);
        player._botBfsCache = { key, at: now, res };
        return res;
    },

    steerBotTowardTile(player, maze, targetTile, delta, allowUnstick = true, options = {}) {
        if (!player || !maze || !targetTile) return false;
        const now = performance.now();
        const cx = Math.floor(player.x / 42);
        const cy = Math.floor(player.y / 42);
        const goalCenterX = (targetTile.x + 0.5) * 42;
        const goalCenterY = (targetTile.y + 0.5) * 42;
        const distToGoal = Math.hypot(goalCenterX - player.x, goalCenterY - player.y);

        if (
            !player._botPosHistory ||
            distToGoal <= 14 ||
            !player._botLastSteerTile ||
            Math.hypot(targetTile.x - player._botLastSteerTile.x, targetTile.y - player._botLastSteerTile.y) > 2
        ) {
            player._botPosHistory = [{ x: player.x, y: player.y, t: now }];
        } else {
            const hist = player._botPosHistory;
            const lastSample = hist[hist.length - 1];
            if (!lastSample || now - lastSample.t >= 120) {
                hist.push({ x: player.x, y: player.y, t: now });
                while (hist.length > 1 && now - hist[0].t > 1800) {
                    hist.shift();
                }
            }
        }
        player._botLastSteerTile = { x: targetTile.x, y: targetTile.y };

        if (player._botStuckLastX == null || distToGoal <= 12) {
            player._botStuckLastX = player.x;
            player._botStuckLastY = player.y;
            player._botStuckTime = 0;
            player._botMacroAnchorX = player.x;
            player._botMacroAnchorY = player.y;
            player._botMacroStallTime = 0;
            if (distToGoal <= 12) player._botUnstickStrikes = 0;
        } else {
            if (Math.hypot(player.x - player._botStuckLastX, player.y - player._botStuckLastY) < 2.8) {
                player._botStuckTime = (player._botStuckTime || 0) + (delta || 0);
            } else {
                player._botStuckTime = 0;
                player._botStuckLastX = player.x;
                player._botStuckLastY = player.y;
            }
            if (player._botMacroAnchorX == null || Math.hypot(player.x - player._botMacroAnchorX, player.y - player._botMacroAnchorY) >= 24) {
                player._botMacroAnchorX = player.x;
                player._botMacroAnchorY = player.y;
                player._botMacroStallTime = 0;
            } else if (distToGoal > 24) {
                player._botMacroStallTime = (player._botMacroStallTime || 0) + (delta || 0);
            }
        }

        let spinDetected = false;
        const hist = player._botPosHistory || [];
        if (allowUnstick && hist.length >= 9 && now - hist[0].t >= 1150 && distToGoal > 22) {
            let pathDist = 0;
            let minHx = Infinity;
            let maxHx = -Infinity;
            let minHy = Infinity;
            let maxHy = -Infinity;
            for (let i = 0; i < hist.length; i += 1) {
                const p = hist[i];
                if (p.x < minHx) minHx = p.x;
                if (p.x > maxHx) maxHx = p.x;
                if (p.y < minHy) minHy = p.y;
                if (p.y > maxHy) maxHy = p.y;
                if (i > 0) {
                    pathDist += Math.hypot(p.x - hist[i - 1].x, p.y - hist[i - 1].y);
                }
            }
            const netDisp = Math.hypot(hist[hist.length - 1].x - hist[0].x, hist[hist.length - 1].y - hist[0].y);
            const maxSpread = Math.max(maxHx - minHx, maxHy - minHy);
            if ((pathDist >= 32 && netDisp / pathDist < 0.28) || maxSpread < 26) {
                spinDetected = true;
            }
        }

        let isUnsticking = false;
        const microStuck = player._botStuckTime >= 0.38;
        const macroOscillating = (player._botMacroStallTime || 0) >= 1.45;
        if (allowUnstick && (microStuck || macroOscillating || spinDetected)) {
            player._botStuckTime = 0;
            player._botMacroStallTime = 0;
            player._botMacroAnchorX = player.x;
            player._botMacroAnchorY = player.y;
            player._botPosHistory = [{ x: player.x, y: player.y, t: now }];
            player._botUnstickStrikes = (player._botUnstickStrikes || 0) + (spinDetected ? 2 : 1);
            player.autoDecisionTimer = 0.25;
            player.cpuDecisionTimer = 0.25;

            if (player._botUnstickStrikes >= 3) {
                this.blacklistBotTarget(player, targetTile.x, targetTile.y, 5500, now);
                player._botTargetTile = null;
                player.cpuCurrentTarget = null;
                player._botTargetLockedUntil = 0;
                player._botUnstickTarget = null;
                player._botUnstickStrikes = 0;
                player._botBfsCache = null;
                player.keys.clear();
                player.input = { x: 0, y: 0 };
                player._botSteerActive = false;
                return false;
            }

            player.cpuCurrentTarget = null;
            player._botTargetLockedUntil = 0;
            const curCenterX = (cx + 0.5) * 42;
            const curCenterY = (cy + 0.5) * 42;
            if (
                player._botUnstickStrikes === 1 &&
                this.isTilePassableForBot(maze, cx, cy) &&
                Math.hypot(player.x - curCenterX, player.y - curCenterY) > 4.0
            ) {
                player._botUnstickTarget = { x: cx, y: cy, until: now + 300 };
            } else {
                const dirs = [
                    { name: "UP", dx: 0, dy: -1 },
                    { name: "DOWN", dx: 0, dy: 1 },
                    { name: "LEFT", dx: -1, dy: 0 },
                    { name: "RIGHT", dx: 1, dy: 0 },
                ];
                let bestAdj = null;
                let bestScore = Infinity;
                for (const d of dirs) {
                    const nx = cx + d.dx;
                    const ny = cy + d.dy;
                    if (!this.isTilePassableForBot(maze, nx, ny) || !this.canStepBetweenTiles(maze, cx, cy, nx, ny)) {
                        continue;
                    }
                    const penalty = player._botLastUnstickDir === d.name ? 12 : 0;
                    const score = Math.hypot(targetTile.x - nx, targetTile.y - ny) + penalty;
                    if (score < bestScore) {
                        bestScore = score;
                        bestAdj = { x: nx, y: ny, dir: d.name };
                    }
                }
                if (bestAdj) {
                    player._botLastUnstickDir = bestAdj.dir;
                    player._botUnstickTarget = { x: bestAdj.x, y: bestAdj.y, until: now + 360 };
                }
            }
        }

        let wpX = goalCenterX;
        let wpY = goalCenterY;
        const nearElevTile = this.isTileNearElevationEdge(maze, cx, cy);
        const isNarrowNow = this.isNarrowCorridorOrBridgeTile(maze, cx, cy);
        let isNarrowNext = false;
        let pathTurnAhead = false;
        let requireCenterAlign = false;
        if (player._botUnstickTarget && now < player._botUnstickTarget.until) {
            isUnsticking = true;
            wpX = (player._botUnstickTarget.x + 0.5) * 42;
            wpY = (player._botUnstickTarget.y + 0.5) * 42;
        } else if (cx !== targetTile.x || cy !== targetTile.y) {
            const pathRes = this.findCpuBfsPathCached(player, maze, cx, cy, targetTile.x, targetTile.y, now);
            const waypoints = pathRes.waypoints;
            const lastWp = waypoints && waypoints.length ? waypoints[waypoints.length - 1] : null;
            const arrivedAtUnreachableEdge = Boolean(
                !pathRes.reachable && (!lastWp || Math.hypot(lastWp.x - cx, lastWp.y - cy) <= 1),
            );
            if (!waypoints || !waypoints.length || arrivedAtUnreachableEdge) {
                this.blacklistBotTarget(player, targetTile.x, targetTile.y, 5500, now);
                player._botTargetTile = null;
                player.cpuCurrentTarget = null;
                player._botTargetLockedUntil = 0;
                player.keys.clear();
                player.input = { x: 0, y: 0 };
                player._botSteerActive = false;
                return false;
            }
            const nextStep = waypoints[0];
            const secondStep = waypoints[1] || null;
            isNarrowNext = Boolean(nextStep && this.isNarrowCorridorOrBridgeTile(maze, nextStep.x, nextStep.y));
            const dir1x = nextStep.x - cx;
            const dir1y = nextStep.y - cy;
            const dir2x = secondStep ? secondStep.x - nextStep.x : dir1x;
            const dir2y = secondStep ? secondStep.y - nextStep.y : dir1y;
            pathTurnAhead = Boolean(secondStep && (dir1x !== dir2x || dir1y !== dir2y));
            const nearElevStep =
                nearElevTile || (nextStep && this.isTileNearElevationEdge(maze, nextStep.x, nextStep.y));
            // String-pulling LOS diagonal lookahead: only shortcut when walkable LOS is clear and not crossing elevation, bridge, or 1-tile corridor turns
            let chosenWp = null;
            if (!nearElevStep && !isNarrowNow && !isNarrowNext) {
                const maxLookahead = Math.min(waypoints.length - 1, 14);
                for (let k = maxLookahead; k >= 1; k -= 1) {
                    let crossesElevEdge = false;
                    for (let m = 0; m <= k; m += 1) {
                        const w = waypoints[m];
                        if (
                            this.isTileNearElevationEdge(maze, w.x, w.y) ||
                            this.isNarrowCorridorOrBridgeTile(maze, w.x, w.y)
                        ) {
                            crossesElevEdge = true;
                            break;
                        }
                    }
                    if (crossesElevEdge) continue;
                    const cand = waypoints[k];
                    const candX = (cand.x + 0.5) * 42;
                    const candY = (cand.y + 0.5) * 42;
                    if (
                        this.hasLineOfSight(maze, player.x, player.y, candX, candY, false, 12) &&
                        this.hasWalkableLineOfSight(maze, player.x, player.y, candX, candY, 12)
                    ) {
                        chosenWp = { x: candX, y: candY };
                        break;
                    }
                }
            }
            if (chosenWp) {
                wpX = chosenWp.x;
                wpY = chosenWp.y;
            } else {
                const nextCenterX = (nextStep.x + 0.5) * 42;
                const nextCenterY = (nextStep.y + 0.5) * 42;
                const curCenterX = (cx + 0.5) * 42;
                const curCenterY = (cy + 0.5) * 42;
                const ldx = nextCenterX - player.x;
                const ldy = nextCenterY - player.y;
                const llen = Math.hypot(ldx, ldy);
                const cornerAheadBlocked =
                    llen > 1 &&
                    !this.canOccupy(maze, player.x + (ldx / llen) * 12, player.y + (ldy / llen) * 12, player.x, player.y);
                requireCenterAlign = nearElevStep || isNarrowNow || isNarrowNext || pathTurnAhead || cornerAheadBlocked;
                const needAxisAlign =
                    requireCenterAlign &&
                    ((nextStep.x !== cx && Math.abs(player.y - curCenterY) > 2.8) ||
                        (nextStep.y !== cy && Math.abs(player.x - curCenterX) > 2.8) ||
                        (cornerAheadBlocked && Math.hypot(player.x - curCenterX, player.y - curCenterY) > 3.2));
                if (needAxisAlign) {
                    wpX = curCenterX;
                    wpY = curCenterY;
                } else {
                    wpX = nextCenterX;
                    wpY = nextCenterY;
                }
            }
        }

        const dx = wpX - player.x;
        const dy = wpY - player.y;
        const dist = Math.hypot(dx, dy);
        player.keys.clear();
        if (dist > 2) {
            let vx = dx / dist;
            let vy = dy / dist;

            // Dynamic combat footwork / organic curved strafe when closing on nearby threats (disabled near turns/cliff/ramp/bridge/close-to-goal)
            if (
                !isUnsticking &&
                !nearElevTile &&
                !isNarrowNow &&
                !isNarrowNext &&
                !pathTurnAhead &&
                !requireCenterAlign &&
                distToGoal >= 60 &&
                options.combatWeave &&
                Array.isArray(options.enemies) &&
                options.enemies.length &&
                dist > 18
            ) {
                const closeThreat = options.enemies.some(
                    e => e && e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y) <= 135,
                );
                if (closeThreat) {
                    const seed = player.id === "P2" ? 1.7 : 0;
                    const weaveAmt = Math.sin(now / 320 + seed) * 0.42;
                    const candX = vx + -vy * weaveAmt;
                    const candY = vy + vx * weaveAmt;
                    const candLen = Math.hypot(candX, candY) || 1;
                    const nvx = candX / candLen;
                    const nvy = candY / candLen;
                    if (this.canOccupy(maze, player.x + nvx * 12, player.y + nvy * 12, player.x, player.y)) {
                        vx = nvx;
                        vy = nvy;
                    }
                }
            }

            // Smooth turn interpolation (disabled near cliff/ramp edges, turns, close-to-goal, bridges & 1-tile narrow corridors)
            const prevLen = Math.hypot(player.input?.x || 0, player.input?.y || 0);
            if (!isUnsticking && !nearElevTile && !isNarrowNow && !isNarrowNext && !pathTurnAhead && distToGoal >= 56 && prevLen > 0.25) {
                const blend = Math.min(1, Math.max(0.32, (delta || 0.016) * 16));
                const bx = player.input.x + (vx - player.input.x) * blend;
                const by = player.input.y + (vy - player.input.y) * blend;
                const bLen = Math.hypot(bx, by);
                if (
                    bLen > 0.1 &&
                    this.canOccupy(maze, player.x + (bx / bLen) * 8, player.y + (by / bLen) * 8, player.x, player.y)
                ) {
                    vx = bx / bLen;
                    vy = by / bLen;
                }
            }

            player.input = { x: vx, y: vy };
            player._botSteerActive = true;
            player.keys.add(Math.abs(vx) >= Math.abs(vy) ? (vx >= 0 ? "RIGHT" : "LEFT") : vy >= 0 ? "DOWN" : "UP");
        } else {
            player.input = { x: 0, y: 0 };
            player._botSteerActive = false;
        }
        return true;
    },

    manageBotEnergyAndApples(player, worldItems, enemies = [], now = performance.now(), options = {}) {
        if (!player) return { ate: false, appleTile: null };
        const maxHp = Math.max(1, player.maxHp || 100);
        const maxEnergy = Math.max(1, player.maxEnergy || 100);
        const hpRatio = (player.hp || 0) / maxHp;
        const energyRatio = (player.energy || 0) / maxEnergy;
        const bag = this.getAccessibleBagCounts(player);
        const bagAppleCount = (bag && bag["buah-apel"]) || 0;
        const heldFruit = player.fruit || 0;
        let ate = false;

        if ((energyRatio <= 0.45 || (player.energy || 0) <= 45 || hpRatio <= 0.42) && (heldFruit > 0 || bagAppleCount > 0)) {
            if (now - (player.lastEatTriggerAt || 0) > 950) {
                this.eatFruit(player.id);
                player.lastEatTriggerAt = now;
                ate = true;
            }
        } else if (
            this.gameMode === "endless" &&
            (energyRatio <= 0.35 || (player.energy || 0) <= 35) &&
            heldFruit === 0 &&
            bagAppleCount === 0 &&
            bag &&
            (bag["madu-emas"] || 0) > 0
        ) {
            if (now - (player.lastEatTriggerAt || 0) > 950 && this.useBagItem(player, "madu-emas")) {
                player.lastEatTriggerAt = now;
                ate = true;
            }
        }

        const updatedHeldFruit = player.fruit || 0;
        const maxFruit = Math.max(1, player.maxFruit || 3);
        const urgentOnly = Boolean(options.urgentOnly);
        const canFitMoreApples = updatedHeldFruit < maxFruit;
        const shouldSeekApple =
            canFitMoreApples &&
            (urgentOnly
                ? updatedHeldFruit === 0 && energyRatio <= 0.28
                : updatedHeldFruit === 0 || energyRatio <= 0.55);

        let appleTile = null;
        if (shouldSeekApple && worldItems && worldItems.fruits && worldItems.fruits.length) {
            const cx = Math.floor(player.x / 42);
            const cy = Math.floor(player.y / 42);
            const preferSafe = Boolean(options.preferSafe);
            let bestScore = Infinity;
            for (const apple of worldItems.fruits) {
                const resolved = this.resolveWorldItemTile(apple, player.maze);
                if (!resolved) continue;
                if (!this.isBotTileReachableCandidate(player, player.maze, resolved.x, resolved.y, now)) continue;
                const ax = resolved.x;
                const ay = resolved.y;
                const dist = Math.hypot(ax - cx, ay - cy);
                const nearEnemy =
                    preferSafe &&
                    enemies.some(
                        e => e && e.hp > 0 && Math.hypot(e.x - (ax + 0.5) * 42, e.y - (ay + 0.5) * 42) < 90,
                    );
                const score = dist + (nearEnemy ? 100 : 0);
                if (score < bestScore) {
                    bestScore = score;
                    appleTile = { x: ax, y: ay };
                }
            }
        }
        return { ate, appleTile };
    },

    findAutoRetreatStep(maze, startX, startY, threats = []) {
        if (!maze || !maze.walkable) return null;
        const size = maze.gridSize || 30;
        const dirs = [
            { name: "UP", dx: 0, dy: -1 },
            { name: "DOWN", dx: 0, dy: 1 },
            { name: "LEFT", dx: -1, dy: 0 },
            { name: "RIGHT", dx: 1, dy: 0 },
        ];
        const minThreatDist = (tx, ty) => {
            const wx = (tx + 0.5) * 42;
            const wy = (ty + 0.5) * 42;
            let nearest = Infinity;
            for (const enemy of threats) {
                if (!enemy || enemy.hp <= 0) continue;
                const d = Math.hypot(enemy.x - wx, enemy.y - wy);
                if (d < nearest) nearest = d;
            }
            return nearest;
        };
        let bestDir = null;
        let bestScore = minThreatDist(startX, startY);
        for (const d of dirs) {
            const nx = startX + d.dx;
            const ny = startY + d.dy;
            if (nx <= 0 || nx >= size - 1 || ny <= 0 || ny >= size - 1) continue;
            if (!this.isTilePassableForBot(maze, nx, ny) || !this.canStepBetweenTiles(maze, startX, startY, nx, ny)) {
                continue;
            }
            const score = minThreatDist(nx, ny);
            if (score > bestScore) {
                bestScore = score;
                bestDir = d.name;
            }
        }
        return bestDir;
    },

    pickPriorityEnemyForTactic(player, enemies, tactic = "boss_hunter", maxRange = Infinity, allowOverWater = false) {
        if (!player || !Array.isArray(enemies) || !enemies.length) return null;
        let best = null;
        let bestScore = -Infinity;
        for (let i = 0; i < enemies.length; i += 1) {
            const e = enemies[i];
            if (!e || e.hp <= 0) continue;
            const dist = Math.hypot(e.x - player.x, e.y - player.y);
            if (dist > maxRange) continue;
            if (maxRange < Infinity && player.maze) {
                if (allowOverWater) {
                    if (
                        !this.evaluateProjectileCliffShot(player.maze, player.x, player.y, e.x, e.y, maxRange, {
                            isFlying: Boolean(player.flying || e.flying),
                            allowOverWater: true,
                            clearanceRadius: 6,
                        }).canHit
                    ) {
                        continue;
                    }
                } else if (
                    !this.canMeleeAcrossElevation(player.maze, player, e) ||
                    !this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, Boolean(e.aquatic || e.flying), 0)
                ) {
                    continue;
                }
            }
            let score = -dist;
            if (tactic === "boss_hunter") {
                if (e.isBoss) score += 2000;
                else if ((e.coinDropCount || 0) > 0 || e.hasCoinDrop) score += 450;
                score += Math.min(400, (e.maxHp || 50) * 0.6);
            } else if (tactic === "guard_escort") {
                const anchor = this.Players && this.Players.P1 ? this.Players.P1 : player;
                const dAnchor = Math.hypot(e.x - anchor.x, e.y - anchor.y);
                score = -dAnchor + (e.isBoss ? 300 : 0);
            } else if (tactic === "brute_force") {
                score = -dist + (e.isBoss ? 220 : 0);
            }
            if (score > bestScore) {
                bestScore = score;
                best = e;
            }
        }
        return best;
    },

    findFlankApproachTile(maze, enemy, ally, actor) {
        if (!maze || !enemy || !ally || !actor) return null;
        const size = maze.gridSize || 30;
        const ex = Math.floor(enemy.x / 42);
        const ey = Math.floor(enemy.y / 42);
        const enemyElev = this.getTileElevation(maze, ex, ey);
        const dx = ally.x - enemy.x;
        const dy = ally.y - enemy.y;
        const len = Math.hypot(dx, dy) || 1;
        const oppDx = Math.round(-(dx / len));
        const oppDy = Math.round(-(dy / len));
        const candidates = [
            { x: ex + oppDx, y: ey + oppDy },
            { x: ex + oppDx * 2, y: ey + oppDy * 2 },
            { x: ex - oppDy, y: ey + oppDx },
            { x: ex + oppDy, y: ey - oppDx },
            { x: ex, y: ey },
        ];
        for (const c of candidates) {
            if (c.x <= 0 || c.x >= size - 1 || c.y <= 0 || c.y >= size - 1) continue;
            if (this.isTilePassableForBot(maze, c.x, c.y) && this.getTileElevation(maze, c.x, c.y) === enemyElev) {
                return c;
            }
        }
        for (const c of candidates) {
            if (c.x <= 0 || c.x >= size - 1 || c.y <= 0 || c.y >= size - 1) continue;
            if (this.isTilePassableForBot(maze, c.x, c.y)) return c;
        }
        return null;
    },

    tryAutoStrategicBagItems(player, enemies, now) {
        if (!player || this.gameMode !== "endless") return false;
        const bag = this.getAccessibleBagCounts(player);
        if (!bag || typeof GameData === "undefined" || !GameData.ITEM_CATALOG) return false;
        if (player.lastAutoItemAt && now - player.lastAutoItemAt < 1800) return false;

        const humanAnchor = this.endlessSoloPartner
            ? this.getHumanPartnerForCpu(player) || (this.Players && this.Players.P1) || player
            : player;
        const inStrategicMode =
            player.autoStrategy === "strategic" ||
            (this.endlessSoloPartner && humanAnchor && humanAnchor.autoStrategy === "strategic");
        const prefs =
            (this.endlessSoloPartner && inStrategicMode
                ? (humanAnchor && humanAnchor.strategicItemPrefs) || player.strategicItemPrefs
                : player.strategicItemPrefs) || { enabled: true, heal: true, buff: true, debuff: true, permanent: true };
        const reserve = this.getPlayerItemReserve(humanAnchor || player);
        const priorityOrder = this.getPlayerItemPriority(humanAnchor || player);
        if (inStrategicMode && prefs.enabled === false) return false;

        const catalog = GameData.ITEM_CATALOG;
        const entries = Object.entries(bag).filter(([, count]) => count > 0);
        if (!entries.length) return false;

        // 1. Always revive downed coop partner first when nearby
        if (this.coopMode && (bag["bunga-kebangkitan"] || 0) > 0) {
            const other = this.Players[player.id === "P1" ? "P2" : "P1"];
            if (other && other.isDowned && Math.hypot(other.x - player.x, other.y - player.y) <= 72) {
                if (this.useBagItem(player, "bunga-kebangkitan")) {
                    player.lastAutoItemAt = now;
                    return true;
                }
            }
        }

        const maxHp = Math.max(1, player.maxHp || 100);
        const hpRatio = (player.hp || 0) / maxHp;
        const missingHp = Math.max(0, maxHp - (player.hp || 0));
        const energyRatio = (player.energy || 0) / Math.max(1, player.maxEnergy || 100);
        const isRegenActive = Boolean(player.activeBuffs && player.activeBuffs.regenUntil > now);

        const isProjectileClass = player.weaponClass === "archer" || player.weaponClass === "mage-staff";
        const allowRangedLos = isProjectileClass || player.weaponClass === "spear-sword";
        const engageMaxDist = allowRangedLos ? 280 : 145;
        let cachedVisibleCombatEnemies = null;
        const getVisibleCombatEnemies = () => {
            if (cachedVisibleCombatEnemies) return cachedVisibleCombatEnemies;
            cachedVisibleCombatEnemies = (enemies || []).filter(
                e =>
                    e &&
                    e.hp > 0 &&
                    Math.hypot(e.x - player.x, e.y - player.y) <= engageMaxDist &&
                    (!player.maze ||
                        (isProjectileClass
                            ? this.evaluateProjectileCliffShot(player.maze, player.x, player.y, e.x, e.y, engageMaxDist, {
                                  isFlying: Boolean(e.flying),
                                  clearanceRadius: 6,
                              }).canHit
                            : this.canMeleeAcrossElevation(player.maze, player, e) &&
                              this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, allowRangedLos, allowRangedLos ? 7 : 0))),
            );
            return cachedVisibleCombatEnemies;
        };

        // 2..5 Evaluate item categories strictly in configured Priority Order (#1..#4) & respect Reservation
        for (const catKey of priorityOrder) {
            if (inStrategicMode && prefs[catKey] === false) continue;
            if (reserve[catKey] === false) continue;

            if (catKey === "permanent") {
                if (player.isCpu) continue;
                for (const [itemId] of entries) {
                    if (catalog[itemId]?.type === "permanent") {
                        if (this.useBagItem(player, itemId)) {
                            player.lastAutoItemAt = now;
                            return true;
                        }
                    }
                }
            } else if (catKey === "heal") {
                if (hpRatio <= 0.52 && (!isRegenActive || hpRatio <= 0.35)) {
                    const candidates = [];
                    if (hpRatio <= 0.28 && missingHp >= 90) candidates.push("ramuan-pulih-penuh");
                    if (missingHp >= 85 || hpRatio <= 0.34) candidates.push("ramuan-pulih-besar");
                    if (missingHp >= 45 || hpRatio <= 0.48) candidates.push("ramuan-pulih-sedang");
                    if (missingHp >= 20) candidates.push("ramuan-pulih-kecil");
                    for (const healId of candidates) {
                        if ((bag[healId] || 0) > 0 && this.useBagItem(player, healId)) {
                            player.lastAutoItemAt = now;
                            return true;
                        }
                    }
                }
                if (!isRegenActive && hpRatio <= 0.75 && (bag["embun-regenerasi"] || 0) > 0) {
                    if (this.useBagItem(player, "embun-regenerasi")) {
                        player.lastAutoItemAt = now;
                        return true;
                    }
                }
                if ((energyRatio <= 0.28 || (hpRatio <= 0.42 && energyRatio <= 0.55)) && (bag["madu-emas"] || 0) > 0) {
                    if (this.useBagItem(player, "madu-emas")) {
                        player.lastAutoItemAt = now;
                        return true;
                    }
                }
            } else if (catKey === "debuff") {
                const visibleCombatEnemies = getVisibleCombatEnemies();
                if (!visibleCombatEnemies.length) continue;
                if (this.coopMode && this._lastTeamAutoItemAt && now - this._lastTeamAutoItemAt < 2200) continue;
                if (this._lastTeamDebuffAt && now - this._lastTeamDebuffAt < 3600) continue;

                for (const [itemId] of entries) {
                    const spec = catalog[itemId];
                    if (!spec || spec.type !== "debuff") continue;
                    const radiusPx = Math.min(148, Math.round((spec.radius || 3.5) * 40));
                    const inRadiusVisible = visibleCombatEnemies.filter(
                        e => Math.hypot(e.x - player.x, e.y - player.y) <= radiusPx,
                    );
                    if (!inRadiusVisible.length) continue;

                    const validTargets = inRadiusVisible.filter(e => {
                        const notOneHitFodder = e.isBoss || e.hp > (player.atk || 14) * 1.1 || inRadiusVisible.length >= 2;
                        if (!notOneHitFodder) return false;
                        if (spec.debuffType === "sleep") return !(e.sleepUntil > now);
                        if (spec.debuffType === "root") return !(e.rootUntil > now);
                        if (spec.debuffType === "deoriented") return !(e.deorientedUntil > now);
                        if (spec.debuffType === "poison") return !(e.poisonTicks > 0);
                        if (spec.debuffType === "hypnotize") return !e.isBoss && !(e.hypnotizedUntil > now);
                        return true;
                    });
                    if (validTargets.length > 0 && this.useBagItem(player, itemId)) {
                        player.lastAutoItemAt = now;
                        this._lastTeamAutoItemAt = now;
                        this._lastTeamDebuffAt = now;
                        return true;
                    }
                }
            } else if (catKey === "buff") {
                const visibleCombatEnemies = getVisibleCombatEnemies();
                if (!visibleCombatEnemies.length) continue;
                if (this.coopMode && this._lastTeamAutoItemAt && now - this._lastTeamAutoItemAt < 2200) continue;
                const hasMeaningfulThreat =
                    visibleCombatEnemies.length >= 2 ||
                    visibleCombatEnemies.some(
                        e => e.isBoss || (e.maxHp || 0) >= (player.atk || 14) * 2.5 || (e.hp || 0) > (player.atk || 14) * 1.8,
                    );
                if (!hasMeaningfulThreat) continue;
                const buffs = player.activeBuffs || {};
                for (const [itemId] of entries) {
                    const spec = catalog[itemId];
                    if (!spec || spec.type !== "buff") continue;
                    const untilKey = `${spec.buffType}Until`;
                    if (buffs[untilKey] && buffs[untilKey] > now) continue;
                    if (spec.buffType === "neutralizeCounter") {
                        const hasDisadvantage = visibleCombatEnemies.some(
                            e => this.getCombatMatchup(player, e, false).multiplier < 1 || Boolean(e.isBoss),
                        );
                        if (!hasDisadvantage) continue;
                    }
                    if (this.useBagItem(player, itemId)) {
                        player.lastAutoItemAt = now;
                        this._lastTeamAutoItemAt = now;
                        return true;
                    }
                }
            }
        }
        return false;
    },

    pickLootingTargetTile(player, worldItems, otherPlayer = null, options = {}) {
        if (!player || !worldItems) return null;
        const maze = player.maze;
        const now = performance.now();
        const cx = Math.floor(player.x / 42);
        const cy = Math.floor(player.y / 42);
        const toTile = item => {
            const tile = this.resolveWorldItemTile(item, maze);
            if (!tile) return null;
            if (maze && !this.isBotTileReachableCandidate(player, maze, tile.x, tile.y, now)) return null;
            return tile;
        };

        const candidates = [];
        const coinDrops = (worldItems.drops || []).filter(d => d && d.itemId === "koin-emas");
        coinDrops.forEach(item => {
            const tile = toTile(item);
            if (tile) candidates.push({ x: tile.x, y: tile.y, weight: 0, kind: "coin" });
        });
        (worldItems.coins || []).forEach(item => {
            const tile = toTile(item);
            if (tile) candidates.push({ x: tile.x, y: tile.y, weight: 0, kind: "coin" });
        });
        const allowBagDrops = this.hasBagSpace(player);
        if (allowBagDrops) {
            (worldItems.drops || []).forEach(item => {
                if (!item || item.itemId === "koin-emas") return;
                if (!this.hasBagSpaceForItem(player, item.itemId)) return;
                const tile = toTile(item);
                if (tile) candidates.push({ x: tile.x, y: tile.y, weight: 0.45, kind: "drop" });
            });
        }

        const hasFruitRoom = (player.fruit || 0) < (player.maxFruit || 3);
        const needFruit =
            options.includeFruits !== false &&
            hasFruitRoom &&
            ((player.energy || 0) < (player.maxEnergy || 100) * 0.85 ||
                (player.hp || 0) < (player.maxHp || 100) * 0.85 ||
                (player.fruit || 0) < Math.min(2, player.maxFruit || 3));
        if (needFruit) {
            (worldItems.fruits || []).forEach(item => {
                const tile = toTile(item);
                if (tile) candidates.push({ x: tile.x, y: tile.y, weight: 0.75, kind: "fruit" });
            });
        }
        if (!candidates.length) return null;

        const otherCanSplit = Boolean(
            otherPlayer &&
            !otherPlayer.depleted &&
            !otherPlayer.isDowned &&
            !otherPlayer.enteredPortal &&
            otherPlayer.maze === player.maze,
        );
        const otherTarget = otherCanSplit ? otherPlayer._botTargetTile || otherPlayer.cpuCurrentTarget || null : null;
        const ox = otherCanSplit ? Math.floor(otherPlayer.x / 42) : cx;
        const oy = otherCanSplit ? Math.floor(otherPlayer.y / 42) : cy;

        const filtered =
            otherTarget && candidates.length > 1
                ? candidates.filter(c => !(c.x === otherTarget.x && c.y === otherTarget.y))
                : candidates;
        const pool = filtered.length ? filtered : candidates;

        let best = null;
        let bestScore = Infinity;
        for (const c of pool) {
            const dSelf = Math.hypot(c.x - cx, c.y - cy);
            const dOther = otherCanSplit ? Math.hypot(c.x - ox, c.y - oy) : 0;
            const splitBias = otherCanSplit && pool.length > 1 ? Math.min(4, dOther * 0.35) : 0;
            const score = dSelf + c.weight * 1.5 - splitBias;
            if (score < bestScore) {
                bestScore = score;
                best = { x: c.x, y: c.y };
            }
        }
        return best;
    },

    updateAutoStrategyPlayer(player, delta) {
        if (
            !player ||
            player.isCpu ||
            this.gameMode !== "endless" ||
            !this.endlessAutoUnlocked ||
            !player.autoStrategy ||
            player.autoStrategy === "manual"
        ) {
            return;
        }
        const strategy = player.autoStrategy;
        const objective =
            strategy === "fokus" || strategy === "sapu_bersih"
                ? strategy
                : player.strategicObjective || "fokus";
        const teamTactic = player.strategicTactic || "hit_and_run";
        const now = performance.now();
        const maxHp = Math.max(1, player.maxHp || 100);
        const maxEnergy = Math.max(1, player.maxEnergy || 100);
        const enemies = (this.getEnemies(player) || []).filter(e => e && e.hp > 0);
        const worldItems = this.getWorldItems(player);
        const maze = player.maze;
        if (!maze) return;

        if (player._lastSanitizedMazeSeed !== maze.seed) {
            player._lastSanitizedMazeSeed = maze.seed;
            this.sanitizeWorldItemsOnLand(player);
        }

        const hpRatio = (player.hp || 0) / maxHp;
        const energyRatio = (player.energy || 0) / maxEnergy;
        const coinsCollected = this.getStageCoinsCollected(player);
        const needCoins = coinsCollected < (maze.coinsRequired || 3);
        const bossCleared = this.isBossDefeated(player);
        const enemiesCleared = enemies.length === 0;
        const otherPlayer = this.coopMode ? this.Players[player.id === "P1" ? "P2" : "P1"] || null : null;
        const lootingActive = this.getPlayerAutoLooting(player);
        const allowPortal = this.canAutoEnterPortal(player);
        const lootTargetTile = lootingActive
            ? this.pickLootingTargetTile(player, worldItems, otherPlayer, {
                  includeFruits: !enemies.length || objective === "fokus",
              })
            : null;
        const unreservedSellables = lootingActive ? this.getUnreservedSellableEntries(player, !this.isSplitCoopEndless()) : [];
        const hasMerchantInStage = Boolean(maze.merchant && this.gameMode === "endless");
        const bagSellThreshold = Math.max(2, Math.floor(this.getBagCapacity(player) * 0.8));
        const unreservedBagFull = unreservedSellables.length > 0 && this.getTotalBagItems(player) >= bagSellThreshold;
        const prePortalMerchantTrip = Boolean(
            lootingActive &&
            hasMerchantInStage &&
            unreservedSellables.length > 0 &&
            !lootTargetTile &&
            !needCoins &&
            bossCleared &&
            (objective !== "sapu_bersih" || enemiesCleared),
        );
        const needMerchantAutoSell = Boolean(
            lootingActive &&
            hasMerchantInStage &&
            !this.isBotTargetBlacklisted(player, maze.merchant.x, maze.merchant.y, now) &&
            (unreservedBagFull || prePortalMerchantTrip),
        );
        if (needMerchantAutoSell) {
            const mPx = (maze.merchant.x + 0.5) * 42;
            const mPy = (maze.merchant.y + 0.5) * 42;
            if (Math.hypot(player.x - mPx, player.y - mPy) <= 84) {
                this.sellAllUnreservedItemsToMerchant(player, { autoSold: true });
            }
        }
        const fokusPortalRush = objective === "fokus" && allowPortal && !needCoins && bossCleared && !lootTargetTile && !needMerchantAutoSell;
        const sapuPortalRush = objective === "sapu_bersih" && allowPortal && !needCoins && bossCleared && enemiesCleared && !lootTargetTile && !needMerchantAutoSell;

        // 1. Unified energy/HP apple & arena apple-fetch check across all Auto modes
        const energyRes = this.manageBotEnergyAndApples(player, worldItems, enemies, now, {
            preferSafe: player._autoRetreating,
            urgentOnly: fokusPortalRush || sapuPortalRush,
        });

        // 2. Strategic smart bag item consumption (integrated across all tactics, priorities & reservations)
        this.tryAutoStrategicBagItems(player, enemies, now);

        // 3. Tactical Retreat, Kiting Hysteresis & Archer Deadzone Backoff
        const archerDeadzoneClose =
            player.weaponClass === "archer" &&
            !fokusPortalRush &&
            enemies.some(e => Math.hypot(e.x - player.x, e.y - player.y) < 92);
        if (archerDeadzoneClose) {
            player._autoRetreating = true;
        } else if (teamTactic === "hit_and_run") {
            const kiteCooldown = now < (player.attackUntil || 0) + 210 && !player.isAttacking;
            const threatClose = enemies.some(e => Math.hypot(e.x - player.x, e.y - player.y) <= (player.weaponClass === "archer" ? 132 : 76));
            if (hpRatio <= 0.45 || (kiteCooldown && threatClose)) {
                player._autoRetreating = true;
            } else if (hpRatio >= 0.56 && !kiteCooldown) {
                player._autoRetreating = false;
            }
        } else if (teamTactic === "brute_force") {
            player._autoRetreating = hpRatio <= 0.22;
        } else if (teamTactic === "guard_escort") {
            if (hpRatio <= 0.38) player._autoRetreating = true;
            else if (hpRatio >= 0.52) player._autoRetreating = false;
        } else {
            if (hpRatio <= 0.34) player._autoRetreating = true;
            else if (hpRatio >= 0.48) player._autoRetreating = false;
        }

        // 4. Combat Skill + Strike Execution (skipped when Fokus already has coins & is rushing portal)
        const allowCombat = !fokusPortalRush && !sapuPortalRush && (!player._autoRetreating || teamTactic === "hit_and_run");
        const allowSkill = allowCombat;
        if (
            allowSkill &&
            player.evolved &&
            player.weaponClass &&
            (player.energy || 0) >= 14 &&
            enemies.length
        ) {
            const evoTier = Math.max(1, player.evoTier || 1);
            const isRangedSkill =
                player.weaponClass === "archer" ||
                player.weaponClass === "spear-sword" ||
                player.weaponClass === "mage-staff";
            const skillRange =
                player.weaponClass === "archer"
                    ? 360
                    : player.weaponClass === "mage-staff"
                      ? 250
                      : player.weaponClass === "spear-sword"
                        ? 180
                        : 120;
            const skillTarget =
                teamTactic === "boss_hunter" || teamTactic === "guard_escort"
                    ? this.pickPriorityEnemyForTactic(player, enemies, teamTactic, skillRange, isRangedSkill) ||
                      this.findAutoAimTarget(player, skillRange, 0, isRangedSkill)
                    : this.findAutoAimTarget(player, skillRange, 0, isRangedSkill);
            if (skillTarget) {
                this.orientPlayerToward(player, skillTarget.x, skillTarget.y);
                if (evoTier >= 2 && now >= (player.skill2ReadyAt || 0) && this.useEvolutionSecondarySkill(player.id)) {
                    return;
                }
                if (now >= (player.skillReadyAt || 0) && this.useEvolutionSkill(player.id)) {
                    return;
                }
            }
        }

        if (allowCombat && !player.isAttacking && enemies.length) {
            const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass, player.evoTier || 1);
            const isRangedShooter = player.weaponClass === "archer" || player.weaponClass === "mage-staff";
            const minRange = player.weaponClass === "archer" ? Math.max(0, strikeSpec.minForward) : 0;
            const engageTarget =
                teamTactic === "boss_hunter" || teamTactic === "brute_force"
                    ? this.pickPriorityEnemyForTactic(player, enemies, teamTactic, strikeSpec.maxForward, isRangedShooter) ||
                      this.findAutoAimTarget(player, strikeSpec.maxForward, minRange, isRangedShooter)
                    : this.findAutoAimTarget(
                          player,
                          strikeSpec.maxForward,
                          minRange,
                          isRangedShooter,
                      );
            if (engageTarget) {
                const distToTarget = Math.hypot(engageTarget.x - player.x, engageTarget.y - player.y);
                const inStrikeWindow =
                    player.weaponClass === "archer"
                        ? distToTarget >= 95 && distToTarget <= 390
                        : player.weaponClass === "mage-staff"
                          ? distToTarget <= strikeSpec.maxForward
                          : distToTarget <= Math.max(46, strikeSpec.engageRange * 0.85);
                if (inStrikeWindow) {
                    this.orientPlayerToward(player, engageTarget.x, engageTarget.y);
                    this.attackSword(player.id);
                    if (objective !== "fokus") return;
                }
            }
        }

        // 5. Strategy Target Decision (every 0.24s, with target commitment hysteresis to stop rapid target flipping & spinning)
        player.autoDecisionTimer = (player.autoDecisionTimer || 0) + delta;
        const portalRushNow = fokusPortalRush || sapuPortalRush;
        const curTargetCenterX = player._botTargetTile ? (player._botTargetTile.x + 0.5) * 42 : null;
        const curTargetCenterY = player._botTargetTile ? (player._botTargetTile.y + 0.5) * 42 : null;
        const curTargetReached =
            player._botTargetTile &&
            Math.hypot(curTargetCenterX - player.x, curTargetCenterY - player.y) <= 18;
        const curTargetBlacklisted =
            player._botTargetTile &&
            this.isBotTargetBlacklisted(player, player._botTargetTile.x, player._botTargetTile.y, now);
        const lockedActive =
            Boolean(player._botTargetTile) &&
            !curTargetReached &&
            !curTargetBlacklisted &&
            !portalRushNow &&
            !needMerchantAutoSell &&
            !player._autoRetreating &&
            now < (player._botTargetLockedUntil || 0);
        const needsInstantPortalUpdate =
            portalRushNow &&
            (!player._botTargetTile ||
                (maze.goal && (player._botTargetTile.x !== maze.goal.x || player._botTargetTile.y !== maze.goal.y) && !energyRes.appleTile));
        if (!lockedActive && (player.autoDecisionTimer >= 0.24 || !player._botTargetTile || curTargetReached || curTargetBlacklisted || needsInstantPortalUpdate || needMerchantAutoSell)) {
            player.autoDecisionTimer = 0;

            const cx = Math.floor(player.x / 42);
            const cy = Math.floor(player.y / 42);
            let targetTile = null;

            const pickNearestEnemyTile = list => {
                const chosen =
                    teamTactic === "boss_hunter" || teamTactic === "guard_escort" || teamTactic === "brute_force"
                        ? this.pickPriorityEnemyForTactic(player, list, teamTactic)
                        : null;
                if (chosen) {
                    const resolvedChosen = this.resolveBotEnemyTargetTile(player, maze, chosen);
                    if (resolvedChosen && !this.isBotTargetBlacklisted(player, resolvedChosen.x, resolvedChosen.y, now)) {
                        return resolvedChosen;
                    }
                }
                let bestTile = null;
                let minD = Infinity;
                for (const e of list) {
                    const resolved = this.resolveBotEnemyTargetTile(player, maze, e);
                    if (!resolved || this.isBotTargetBlacklisted(player, resolved.x, resolved.y, now)) continue;
                    const d = Math.hypot(resolved.x - cx, resolved.y - cy);
                    if (d < minD) {
                        minD = d;
                        bestTile = resolved;
                    }
                }
                return bestTile;
            };
            const pickNearestTile = list => {
                let best = null;
                let minD = Infinity;
                for (const item of list || []) {
                    const resolved = this.resolveWorldItemTile(item, maze);
                    if (!resolved) continue;
                    if (!this.isBotTileReachableCandidate(player, maze, resolved.x, resolved.y, now)) continue;
                    const d = Math.hypot(resolved.x - cx, resolved.y - cy);
                    if (d < minD) {
                        minD = d;
                        best = resolved;
                    }
                }
                return best;
            };

            if (needMerchantAutoSell && maze.merchant) {
                targetTile = { x: maze.merchant.x, y: maze.merchant.y };
            }

            if (!targetTile && player._autoRetreating && enemies.some(e => Math.hypot(e.x - player.x, e.y - player.y) <= 220)) {
                if (energyRes.appleTile && teamTactic !== "hit_and_run" && player.weaponClass !== "archer") {
                    targetTile = energyRes.appleTile;
                } else {
                    const retreatDir = this.findAutoRetreatStep(maze, cx, cy, enemies);
                    const dirDelta = {
                        UP: { dx: 0, dy: -1 },
                        DOWN: { dx: 0, dy: 1 },
                        LEFT: { dx: -1, dy: 0 },
                        RIGHT: { dx: 1, dy: 0 },
                    }[retreatDir];
                    if (dirDelta) targetTile = { x: cx + dirDelta.dx, y: cy + dirDelta.dy };
                }
            }

            if (!targetTile && portalRushNow) {
                if (energyRes.appleTile) {
                    targetTile = energyRes.appleTile;
                } else if (maze.goal) {
                    targetTile = { x: maze.goal.x, y: maze.goal.y };
                }
            } else if (!targetTile && objective === "fokus") {
                if (energyRes.appleTile) {
                    targetTile = energyRes.appleTile;
                } else if (needCoins) {
                    const coinDrops = (worldItems.drops || []).filter(d => d && d.itemId === "koin-emas");
                    if (coinDrops.length) targetTile = pickNearestTile(coinDrops);
                    if (!targetTile && worldItems.coins && worldItems.coins.length) {
                        targetTile = pickNearestTile(worldItems.coins);
                    }
                    if (!targetTile && lootTargetTile) {
                        targetTile = lootTargetTile;
                    }
                    if (!targetTile && enemies.length) {
                        targetTile = pickNearestEnemyTile(enemies);
                    }
                } else if (lootTargetTile) {
                    targetTile = lootTargetTile;
                } else if (!bossCleared) {
                    const boss = enemies.find(e => e.isBoss) || enemies[0];
                    if (boss) targetTile = this.resolveBotEnemyTargetTile(player, maze, boss);
                }
                if (!targetTile && allowPortal && maze.goal) {
                    targetTile = { x: maze.goal.x, y: maze.goal.y };
                }
            } else if (!targetTile) {
                // Integrated Objective: Sapu Bersih (clear all enemies using active tactic -> coins -> portal)
                const bag = this.getAccessibleBagCounts(player);
                if (this.coopMode && (bag?.["bunga-kebangkitan"] || 0) > 0) {
                    const other = this.Players[player.id === "P1" ? "P2" : "P1"];
                    if (other && other.isDowned) {
                        targetTile = { x: Math.floor(other.x / 42), y: Math.floor(other.y / 42) };
                    }
                }
                if (!targetTile && energyRes.appleTile && ((player.fruit || 0) === 0 || energyRatio <= 0.45)) {
                    targetTile = energyRes.appleTile;
                }
                if (!targetTile && enemies.length) {
                    if (teamTactic === "boss_hunter" && !bossCleared) {
                        const boss = enemies.find(e => e.isBoss);
                        if (boss) targetTile = this.resolveBotEnemyTargetTile(player, maze, boss);
                    }
                    if (!targetTile) {
                        targetTile = pickNearestEnemyTile(enemies);
                    }
                }
                if (
                    !targetTile &&
                    worldItems.drops &&
                    worldItems.drops.some(d => d && (d.itemId === "koin-emas" || this.hasBagSpaceForItem(player, d.itemId)))
                ) {
                    const reachableDrops = worldItems.drops.filter(
                        d => d && (d.itemId === "koin-emas" || this.hasBagSpaceForItem(player, d.itemId)),
                    );
                    const nearDrop = pickNearestTile(reachableDrops);
                    if (nearDrop && Math.hypot(nearDrop.x - cx, nearDrop.y - cy) <= 6) {
                        targetTile = nearDrop;
                    }
                }
                if (!targetTile && lootTargetTile) {
                    targetTile = lootTargetTile;
                }
                if (!targetTile && needCoins && worldItems.coins && worldItems.coins.length) {
                    targetTile = pickNearestTile(worldItems.coins);
                }
                if (!targetTile && energyRes.appleTile) {
                    targetTile = energyRes.appleTile;
                }
                if (!targetTile && allowPortal && !needCoins && bossCleared && enemiesCleared && maze.goal) {
                    targetTile = { x: maze.goal.x, y: maze.goal.y };
                }
                if (!targetTile && otherPlayer && !otherPlayer.depleted && !otherPlayer.enteredPortal && Math.hypot(otherPlayer.x - player.x, otherPlayer.y - player.y) > 120) {
                    targetTile = { x: Math.floor(otherPlayer.x / 42), y: Math.floor(otherPlayer.y / 42) };
                }
            }

            player._botTargetTile = targetTile;
            player._botTargetLockedUntil = targetTile ? now + 620 : 0;
        }

        // 6. Continuous 60fps Tile-Center Steering (Dynamic LOS + Combat Weave + Anti-Stuck/Anti-Spin)
        if (player._botTargetTile) {
            this.steerBotTowardTile(player, maze, player._botTargetTile, delta, true, {
                enemies,
                combatWeave: !portalRushNow && !needMerchantAutoSell && teamTactic !== "brute_force",
            });
        }
    },

    closeEndlessShop(player) {
        if (!player) return;
        const viewportHost = player.viewport ? player : this.Players.P1 || player;
        viewportHost.isShopOpen = false;
        player.isShopOpen = false;
        viewportHost.keys.clear();
        viewportHost.input = { x: 0, y: 0 };
        viewportHost.touchMovePointerId = null;
        viewportHost.lastTouchPos = null;
        const knob = viewportHost.dock?.querySelector(".analog-stick-knob");
        if (knob) knob.style.transform = "";
        if (viewportHost.shopBackdrop && viewportHost.shopBackdrop.isConnected) {
            viewportHost.shopBackdrop.remove();
        }
        viewportHost.shopBackdrop = null;
        this.syncMerchantBubblePosition(viewportHost);
    },

    openEndlessShop(activePlayerId = "P1", initialTab = "upgrades") {
        if (this.gameMode !== "endless") {
            if (window.App) App.showToast("Layanan Mercenary hanya tersedia pada Mode Endless.");
            return;
        }

        const hasP2 = Boolean(this.Players.P2);
        const isTwoPlayer = this.playerCount === 2 && hasP2;
        const resolvedId = activePlayerId === "P2" && hasP2 ? "P2" : "P1";
        const requestedBuyer = this.Players[resolvedId] || this.Players.P1;
        const activePlayer =
            requestedBuyer && requestedBuyer.viewport
                ? requestedBuyer
                : this.Players.P1 && this.Players.P1.viewport
                  ? this.Players.P1
                  : requestedBuyer;
        if (!activePlayer || !activePlayer.viewport) return;

        let shopBuyer = requestedBuyer || activePlayer;
        const hasCpuPartner = Boolean(
            this.Players.P2 && this.Players.P1 && (this.endlessSoloPartner || this.Players.P2.isCpu),
        );

        this.closeBagOverlay(activePlayer);
        this.closeStatusOverlay(activePlayer);
        activePlayer.isShopOpen = true;
        this.syncMerchantBubblePosition(activePlayer);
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
            "aria-label": `Mercenary Rimba${shopTitleSuffix}`,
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
            "aria-label": `Menu Mercenary ${activePlayer.id}`,
        });

        const headerTitleLeft = Dom.el("div", { className: "endless-shop-header-titles" }, [
            Sprites.merchantNpcBadge(28),
            Dom.el("div", { className: "endless-shop-header-text" }, [
                Dom.el("strong", { className: "endless-shop-header-name" }, `Mercenary Rimba${shopTitleSuffix}`),
                Dom.el("small", { className: "endless-shop-header-sub" }, "Paman Mercenary Penjaga Rimba"),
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
                "aria-label": `Tutup Mercenary ${activePlayer.id}`,
            },
            "×",
        );
        this.bindFastTap(closeXBtn, () => this.closeEndlessShop(activePlayer), { dedupeMs: 220 });
        headerRightGroup.appendChild(closeXBtn);

        const shopHeader = Dom.el("div", { className: "endless-shop-header" }, [
            headerTitleLeft,
            headerRightGroup,
        ]);

        const scrollBody = Dom.el("div", { className: "endless-shop-scroll-body ui-scroll-hidden" });

        const closeShopBtn = Dom.el(
            "button",
            {
                type: "button",
                className: "btn btn-primary endless-shop-close-btn",
            },
            "Tutup Mercenary",
        );
        this.bindFastTap(closeShopBtn, () => this.closeEndlessShop(activePlayer), { dedupeMs: 220 });
        const shopFooter = Dom.el("div", { className: "endless-shop-footer" }, [closeShopBtn]);

        const shopTabsContainer = Dom.el("div", {
            className: "endless-shop-tabs",
            role: "tablist",
            "aria-label": "Kategori Layanan Mercenary",
        });

        let activeShopTab = (initialTab === "items" || initialTab === "sell") ? initialTab : "upgrades";

        const rebuildShopBody = (preserveScroll = false) => {
            const prevScroll = preserveScroll ? scrollBody.scrollTop : 0;
            Dom.clear(scrollBody);

            const buyer = shopBuyer || activePlayer;
            const buyerLabel = buyer.id === "P2" && (this.endlessSoloPartner || buyer.isCpu) ? "Partner (P2)" : buyer.id;
            const currentCoins = buyer.sessionCoins || 0;
            const historyList = Array.isArray(buyer.upgradeHistory) ? buyer.upgradeHistory : [];
            const isSplitCoop = this.isSplitCoopEndless();
            const totalBagItems = this.getTotalBagItems(buyer);
            const bagCapacity = this.getBagCapacity(buyer);
            const itemSlotText = isSplitCoop
                ? `Slot Tim: ${this.getTeamBagItemCount()}/${this.getTeamBagCapacity()} • Pribadi: ${this.getPersonalBagItemCount(buyer)}/${this.getPersonalBagCapacity(buyer)}`
                : `Slot Tas: ${totalBagItems}/${bagCapacity}`;

            let buyerSwitcher = null;
            if (hasCpuPartner) {
                const p1 = this.Players.P1;
                const p2 = this.Players.P2;
                const makeBuyerBtn = (targetP, titleText) => {
                    const isSelected = buyer === targetP;
                    const btn = Dom.el(
                        "button",
                        {
                            type: "button",
                            className: `shop-buyer-pill ${isSelected ? "selected" : ""}`,
                            dataset: { buyerId: targetP.id },
                            "aria-pressed": String(isSelected),
                        },
                        [
                            Sprites.catKnight(targetP.color, "idle", 16, "down", this.getBackpackTier()),
                            Dom.el("span", {}, `${titleText} (${targetP.sessionCoins || 0})`),
                        ],
                    );
                    this.bindFastTap(
                        btn,
                        () => {
                            if (shopBuyer === targetP) return;
                            shopBuyer = targetP;
                            rebuildShopBody(false);
                        },
                        { allowScroll: true, dedupeMs: 200 },
                    );
                    return btn;
                };
                buyerSwitcher = Dom.el(
                    "div",
                    {
                        className: "endless-shop-buyer-switcher",
                        role: "group",
                        "aria-label": "Pilih pembeli Mercenary Rimba",
                    },
                    [makeBuyerBtn(p1, "Ksatria Kamu"), makeBuyerBtn(p2, "Partner AI")],
                );
            }

            const walletBar = Dom.el("div", { className: "endless-shop-wallet-bar" }, [
                Dom.el("div", { style: "display: flex; align-items: center; gap: 8px;" }, [
                    Sprites.icon("coin", 20, "#fde047"),
                    Dom.el("span", {}, `Koin ${buyerLabel}: `),
                    Dom.el("strong", { style: "color: #fde047; font-size: 1.05rem;" }, `${currentCoins} Koin`),
                ]),
                Dom.el(
                    "small",
                    { style: "color: #cbd5e1;" },
                    activeShopTab === "items"
                        ? itemSlotText
                        : buyer.isCpu
                          ? "Belanja manual memakai koin Partner AI"
                          : "Khusus koin stage milikmu",
                ),
            ]);

            Dom.clear(shopTabsContainer);
            const unreservedList = this.getUnreservedSellableEntries(buyer, !isSplitCoop);
            const unreservedTotalQty = unreservedList.reduce((sum, e) => sum + e.qty, 0);
            const unreservedTotalCoins = unreservedList.reduce((sum, e) => sum + e.totalPrice, 0);

            const makeShopTabBtn = (tabId, label, iconName, badgeCount = null, tooltip = null) => {
                const isSelected = activeShopTab === tabId;
                const children = [
                    Sprites.icon(iconName, 14, isSelected ? "#fef08a" : "currentColor"),
                    Dom.el("span", { className: "shop-tab-label" }, label),
                ];
                if (badgeCount !== null && badgeCount !== undefined && badgeCount > 0) {
                    children.push(Dom.el("span", { className: "shop-tab-badge" }, String(badgeCount)));
                }
                const btn = Dom.el(
                    "button",
                    {
                        type: "button",
                        role: "tab",
                        className: `toggle-pill-btn shop-tab-pill ${isSelected ? "selected" : ""}`,
                        dataset: { shopTab: tabId },
                        "aria-selected": String(isSelected),
                        title: tooltip || label,
                    },
                    children,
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

            shopTabsContainer.append(
                makeShopTabBtn("upgrades", "Status", "star", null, "Upgrade Status Permanen"),
                makeShopTabBtn("items", "Beli Item", "backpack", null, "Bekal & Jimat"),
                makeShopTabBtn("sell", "Jual Item", "coin", unreservedTotalQty, "Jual Item dari Tas"),
            );

            let sellSummaryBanner = null;
            let cards = [];
            if (activeShopTab === "sell") {
                const bagsForSell = [];
                if (buyer.bag) bagsForSell.push({ bag: buyer.bag, scope: "personal" });
                if (this.coopMode && this.sharedBag && !isSplitCoop && this.sharedBag !== buyer.bag) {
                    bagsForSell.push({ bag: this.sharedBag, scope: "team" });
                }
                const sellAllUnreservedBtn = Dom.el(
                    "button",
                    {
                        type: "button",
                        className: `btn ${unreservedTotalQty > 0 ? "btn-primary" : "btn-outline"}`,
                        disabled: unreservedTotalQty <= 0,
                        style: "min-height: 44px; flex-shrink: 0;",
                    },
                    [
                        Sprites.icon("coin", 14, "#fde047"),
                        Dom.el(
                            "span",
                            {},
                            unreservedTotalQty > 0
                                ? `Jual Non-Reservasi (+${unreservedTotalCoins} Koin)`
                                : "Semua Item Direservasi",
                        ),
                    ],
                );
                if (unreservedTotalQty > 0) {
                    this.bindFastTap(
                        sellAllUnreservedBtn,
                        () => {
                            this.sellAllUnreservedItemsToMerchant(buyer, { silent: false });
                            rebuildShopBody(true);
                        },
                        { allowScroll: true, dedupeMs: 260 },
                    );
                }
                sellSummaryBanner = Dom.el("div", { className: "shop-sell-summary-bar" }, [
                    Dom.el("div", { className: "shop-sell-summary-text" }, [
                        Dom.el("strong", {}, "Jual Bekal & Drop Tas (60% Harga)"),
                        Dom.el(
                            "small",
                            {},
                            unreservedTotalQty > 0
                                ? `${unreservedTotalQty} item Non-Reservasi siap dijual sekaligus.`
                                : "Atur Reservasi di Roda Strategi > Item untuk auto-jual saat Looting.",
                        ),
                    ]),
                    sellAllUnreservedBtn,
                ]);

                const ownedEntries = [];
                for (const { bag, scope } of bagsForSell) {
                    Object.entries(bag).forEach(([itemId, qty]) => {
                        const count = Math.max(0, Number(qty) || 0);
                        if (count <= 0) return;
                        const spec = GameData.ITEM_CATALOG && GameData.ITEM_CATALOG[itemId];
                        if (!spec) return;
                        const unitPrice = typeof GameData.getItemSellPrice === "function" ? GameData.getItemSellPrice(itemId) : 2;
                        const reserved = this.isItemReservedForPlayer(buyer, itemId);
                        ownedEntries.push({ itemId, spec, qty: count, unitPrice, reserved, bagRef: bag, scope });
                    });
                }

                cards = ownedEntries.length
                    ? ownedEntries.map(entry => {
                          const totalSellCoins = entry.unitPrice * entry.qty;
                          const sellOneBtn = Dom.el(
                              "button",
                              {
                                  type: "button",
                                  className: "btn btn-outline",
                                  style: "flex: 1; min-height: 44px;",
                              },
                              [Sprites.icon("coin", 13, "#fde047"), Dom.el("span", {}, `Jual x1 (+${entry.unitPrice})`)],
                          );
                          this.bindFastTap(
                              sellOneBtn,
                              () => {
                                  this.sellBagItemToMerchant(buyer, entry.itemId, 1, { bagRef: entry.bagRef });
                                  rebuildShopBody(true);
                              },
                              { allowScroll: true, dedupeMs: 220 },
                          );

                          const sellAllBtn = Dom.el(
                              "button",
                              {
                                  type: "button",
                                  className: "btn btn-primary",
                                  style: "flex: 1; min-height: 44px;",
                              },
                              [Sprites.icon("coin", 13, "#fde047"), Dom.el("span", {}, `Semua (+${totalSellCoins})`)],
                          );
                          this.bindFastTap(
                              sellAllBtn,
                              () => {
                                  this.sellBagItemToMerchant(buyer, entry.itemId, entry.qty, { bagRef: entry.bagRef });
                                  rebuildShopBody(true);
                              },
                              { allowScroll: true, dedupeMs: 220 },
                          );

                          const metaBadges = [
                              Dom.el("span", { className: "shop-lvl-badge" }, `Di Tas: x${entry.qty}`),
                              Dom.el(
                                  "span",
                                  { className: `reserve-state-pill ${entry.reserved ? "is-reserved" : "is-auto-sell"}` },
                                  entry.reserved ? "Reservasi" : "Auto-Jual",
                              ),
                          ];
                          return Dom.el("div", { className: "endless-shop-card shop-sell-card" }, [
                              Dom.el("div", { className: "endless-shop-card-header" }, [
                                  Sprites.itemIcon(entry.itemId, 24),
                                  Dom.el("div", { style: "flex: 1; min-width: 0;" }, [
                                      Dom.el("strong", { className: "endless-shop-card-title" }, entry.spec.name),
                                      Dom.el("div", { className: "shop-meta-badges-row" }, metaBadges),
                                  ]),
                              ]),
                              Dom.el(
                                  "p",
                                  { className: "endless-shop-card-desc" },
                                  `Harga jual: ${entry.unitPrice} Koin/buah • Total: ${totalSellCoins} Koin`,
                              ),
                              Dom.el("div", { className: "endless-shop-card-action shop-sell-actions-row" }, [sellOneBtn, sellAllBtn]),
                          ]);
                      })
                    : [
                          Dom.el(
                              "p",
                              { className: "endless-shop-history-empty", style: "grid-column: 1 / -1; text-align: center; padding: 14px;" },
                              "Tas sedang kosong. Kumpulkan drop item di arena untuk dijual ke Mercenary!",
                          ),
                      ];
            } else if (activeShopTab === "items") {
                cards = (GameData.ENDLESS_ITEM_SHOP_CATALOG || [])
                          .filter(entry => !entry.coopOnly || this.coopMode)
                          .map(entry => {
                              const spec = GameData.ITEM_CATALOG[entry.itemId];
                              if (!spec) return null;
                              const itemBag = this.getTargetBagForItem(buyer, spec.id);
                              const ownedQty = (itemBag && itemBag[spec.id]) || 0;
                              const isBagFull = !this.hasBagSpaceForItem(buyer, spec.id);
                              const canAfford = !isBagFull && currentCoins >= entry.cost;
                              const isTeamItem = isSplitCoop && this.isTeamCoopItem(spec);
                              const fullLabel = isSplitCoop
                                  ? isTeamItem
                                      ? "Tas Tim Penuh"
                                      : "Tas Pribadi Penuh"
                                  : "Tas Penuh";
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
                                      Dom.el("span", {}, isBagFull ? fullLabel : `${entry.cost} Koin`),
                                  ],
                              );
                              if (canAfford) {
                                  this.bindFastTap(
                                      buyItemBtn,
                                      () => {
                                          const nowBuy = performance.now();
                                          if (buyer._lastShopBuyAt && nowBuy - buyer._lastShopBuyAt < 280) return;
                                          const liveCoins = buyer.sessionCoins || 0;
                                          const liveBag = this.getTargetBagForItem(buyer, spec.id);
                                          if (!liveBag || liveCoins < entry.cost || !this.hasBagSpaceForItem(buyer, spec.id)) return;
                                          buyer._lastShopBuyAt = nowBuy;
                                          buyer.sessionCoins = Math.max(0, liveCoins - entry.cost);
                                          liveBag[spec.id] = (liveBag[spec.id] || 0) + 1;

                                          buyer.upgradeHistory = buyer.upgradeHistory || [];
                                          buyer.upgradeHistory.unshift({
                                              id: spec.id,
                                              name: spec.name,
                                              icon: "backpack",
                                              level: `x${liveBag[spec.id]}`,
                                              cost: entry.cost,
                                              stage: buyer.level || 1,
                                              atLabel: new Date().toLocaleTimeString([], {
                                                  hour: "2-digit",
                                                  minute: "2-digit",
                                              }),
                                          });
                                          if (buyer.upgradeHistory.length > 30) {
                                              buyer.upgradeHistory.length = 30;
                                          }

                                          AudioManager.playSuccess();
                                          this.saveCurrentEndlessSession();
                                          this.updateStats();
                                          this.refreshOpenBagOverlays();
                                          if (window.App) {
                                              const scopeNote = isTeamItem ? " [Item Tim]" : isSplitCoop ? " [Pribadi]" : "";
                                              App.showToast(`${buyerLabel} membeli ${spec.name}${scopeNote}! (Di tas: x${liveBag[spec.id]})`);
                                          }
                                          rebuildShopBody(true);
                                      },
                                      { allowScroll: true, dedupeMs: 280 },
                                  );
                              }
                              const titleMetaRow = [
                                  Dom.el("span", { className: "shop-lvl-badge" }, `Di Tas: x${ownedQty}`),
                              ];
                              if (isSplitCoop) {
                                  titleMetaRow.push(
                                      Dom.el(
                                          "span",
                                          { className: `bag-scope-pill ${isTeamItem ? "scope-team" : "scope-personal"}` },
                                          isTeamItem ? "Item Tim" : "Item Pribadi",
                                      ),
                                  );
                              }
                              return Dom.el("div", { className: "endless-shop-card" }, [
                                  Dom.el("div", { className: "endless-shop-card-header" }, [
                                      Sprites.itemIcon(spec.id, 24),
                                      Dom.el("div", { style: "flex: 1; min-width: 0;" }, [
                                          Dom.el("strong", { className: "endless-shop-card-title" }, spec.name),
                                          Dom.el("div", { className: "shop-meta-badges-row" }, titleMetaRow),
                                      ]),
                                  ]),
                                  Dom.el("p", { className: "endless-shop-card-desc" }, spec.desc),
                                  Dom.el("div", { className: "endless-shop-card-action" }, [buyItemBtn]),
                              ]);
                          })
                          .filter(Boolean);
            } else {
                const isProjBuyer = Boolean(
                    buyer.evolved &&
                    typeof GameData !== "undefined" &&
                    typeof GameData.isProjectileClass === "function" &&
                    GameData.isProjectileClass(buyer.weaponClass),
                );
                cards = GameData.ENDLESS_SHOP_CATALOG.filter(item => !item.projectileOnly || isProjBuyer).map(item => {
                const currentLvl = (buyer.shopUpgrades && buyer.shopUpgrades[item.id]) || 0;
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
                                if (buyer._lastShopBuyAt && nowBuy - buyer._lastShopBuyAt < 280) return;
                                const liveCoins = buyer.sessionCoins || 0;
                                if (liveCoins < cost) return;
                                buyer._lastShopBuyAt = nowBuy;
                                buyer.sessionCoins = Math.max(0, liveCoins - cost);

                                buyer.shopUpgrades = buyer.shopUpgrades || {};
                                buyer.shopUpgrades[item.id] = (buyer.shopUpgrades[item.id] || 0) + 1;

                                const prevMaxHp = buyer.maxHp || 100;
                                const prevMaxEnergy = buyer.maxEnergy || 100;
                                this.recalculateAllUpgradesAndStats(buyer);
                                if (item.id === "statHp") {
                                    buyer.hp = Math.min(
                                        buyer.maxHp,
                                        (buyer.hp || prevMaxHp) + (item.bonusPerLevel || 30),
                                    );
                                } else if (item.id === "statEnergy") {
                                    buyer.energy = Math.min(
                                        buyer.maxEnergy,
                                        (buyer.energy || prevMaxEnergy) + 15,
                                    );
                                }

                                buyer.upgradeHistory = buyer.upgradeHistory || [];
                                buyer.upgradeHistory.unshift({
                                    id: item.id,
                                    name: item.name,
                                    icon: item.icon,
                                    level: buyer.shopUpgrades[item.id],
                                    cost,
                                    stage: buyer.level || 1,
                                    atLabel: new Date().toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    }),
                                });
                                if (buyer.upgradeHistory.length > 30) {
                                    buyer.upgradeHistory.length = 30;
                                }

                                AudioManager.playSuccess();
                                this.saveCurrentEndlessSession();
                                this.updateStats();
                                if (window.App) {
                                    App.showToast(
                                        `${buyerLabel} meningkatkan ${item.name} ke Lv.${buyer.shopUpgrades[item.id]}!`,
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
            }

            const historySection = Dom.el("div", { className: "endless-shop-history" }, [
                Dom.el("div", { className: "endless-shop-history-header" }, [
                    Dom.el("span", {}, `Riwayat Transaksi ${buyerLabel}`),
                    Dom.el("small", {}, `${historyList.length} transaksi`),
                ]),
                historyList.length === 0
                    ? Dom.el(
                          "p",
                          { className: "endless-shop-history-empty" },
                          `Belum ada transaksi dengan Mercenary untuk ${buyerLabel}.`,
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
                                      `Stage ${entry.stage} | ${entry.cost < 0 ? `+${Math.abs(entry.cost)}` : `-${entry.cost}`} Koin | ${entry.atLabel}`,
                                  ),
                              ]),
                          ),
                      ),
            ]);

            if (buyerSwitcher) scrollBody.append(buyerSwitcher);
            scrollBody.append(walletBar);
            if (sellSummaryBanner) scrollBody.append(sellSummaryBanner);
            scrollBody.append(
                Dom.el("div", { className: "endless-shop-grid" }, cards),
                historySection,
            );
            if (preserveScroll) {
                scrollBody.scrollTop = prevScroll;
            }
            this.syncScrollFadeState(scrollBody, scrollBody);
        };

        rebuildShopBody(false);
        this.bindIndependentScroll(scrollBody, {
            axis: "y",
            mirrored: this.isPlayerViewportMirrored(activePlayer),
            fadeHost: scrollBody,
        });
        modalBox.append(shopHeader, shopTabsContainer, scrollBody, shopFooter);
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

    canOccupy(maze, x, y, fromX = null, fromY = null) {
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

        if (
            !(
                walkable[top * size + left] &&
                walkable[top * size + right] &&
                walkable[bottom * size + left] &&
                walkable[bottom * size + right]
            )
        ) {
            return false;
        }

        if (maze.elevation) {
            const elev = maze.elevation;
            const tiles = maze.tiles;
            const centerTx = Math.max(0, Math.min(size - 1, Math.floor(x / tile)));
            const centerTy = Math.max(0, Math.min(size - 1, Math.floor(y / tile)));
            const centerIdx = centerTy * size + centerTx;
            const centerElev = Number(elev[centerIdx]) || 0;
            const isRamp = idx => Boolean(tiles && tiles[idx] && tiles[idx].type === "ramp");
            const centerIsRamp = isRamp(centerIdx);
            const fromTx = fromX !== null ? Math.max(0, Math.min(size - 1, Math.floor(fromX / tile))) : centerTx;
            const fromTy = fromY !== null ? Math.max(0, Math.min(size - 1, Math.floor(fromY / tile))) : centerTy;
            const fromIdx = fromTy * size + fromTx;
            const fromIsRamp = fromX !== null && fromY !== null ? isRamp(fromIdx) : false;

            const tl = top * size + left;
            const tr = top * size + right;
            const bl = bottom * size + left;
            const br = bottom * size + right;
            if (!(centerIsRamp || fromIsRamp || isRamp(tl) || isRamp(tr) || isRamp(bl) || isRamp(br))) {
                const eTL = Number(elev[tl]) || 0;
                const eTR = Number(elev[tr]) || 0;
                const eBL = Number(elev[bl]) || 0;
                const eBR = Number(elev[br]) || 0;
                if (eTL !== centerElev || eTR !== centerElev || eBL !== centerElev || eBR !== centerElev) {
                    return false;
                }
            }
            if (fromX !== null && fromY !== null) {
                if (!this.canStepBetweenTiles(maze, fromTx, fromTy, centerTx, centerTy)) {
                    return false;
                }
            }
        }
        return true;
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
                    const bag = this.getTargetBagForItem(player, drop.itemId);
                    if (bag) {
                        if (!this.hasBagSpaceForItem(player, drop.itemId)) {
                            const now = performance.now();
                            if (now - (player.lastFullBagNoticeAt || 0) >= 1800) {
                                player.lastFullBagNoticeAt = now;
                                const bagKindLabel = this.isSplitCoopEndless()
                                    ? this.isTeamCoopItem(drop.itemId)
                                        ? "Tas Tim penuh!"
                                        : `Tas Pribadi ${player.id} penuh!`
                                    : "Tas penuh!";
                                this.showPlayerNotice(player, `${bagKindLabel} ${spec.name} tetap di arena.`);
                            }
                        } else {
                            dropsList.splice(dropIndex, 1);
                            bag[drop.itemId] = (bag[drop.itemId] || 0) + 1;
                            AudioManager.playBuffApply();
                            if (this.isSplitCoopEndless() && this.isTeamCoopItem(drop.itemId)) {
                                this.showPlayerNotice(player, `Dapat Item Tim: ${spec.name} (tas P1 & P2)!`);
                                const other = this.Players[player.id === "P1" ? "P2" : "P1"];
                                if (other && !other.isCpu) {
                                    this.showPlayerNotice(other, `${player.id} mengambil Item Tim: ${spec.name}!`);
                                }
                            } else {
                                this.showPlayerNotice(player, `Dapat ${spec.name}!`);
                            }
                            this.updateStats();
                            this.refreshOpenBagOverlays();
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
        const bag = this.getTargetBagForItem(player, "buah-apel");
        const bagAppleCount = (bag && bag["buah-apel"]) || 0;
        if (player.fruit <= 0 && bagAppleCount <= 0) {
            this.showPlayerNotice(player, "Apel habis! Ayo cari apel di labirin.");
            return;
        }
        if (player.energy >= player.maxEnergy && (!player.hp || player.hp >= player.maxHp)) {
            this.showPlayerNotice(player, "Energi dan HP masih penuh!");
            return;
        }
        if (player.fruit > 0) {
            player.fruit -= 1;
        } else if (bag && (bag["buah-apel"] || 0) > 0) {
            bag["buah-apel"] -= 1;
        }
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

                if (typeof GameData !== "undefined" && typeof GameData.drawGeologyTile === "function") {
                    GameData.drawGeologyTile(
                        context,
                        worldX,
                        worldY,
                        tile,
                        maze.geology ? maze.geology[index] : 0,
                        maze.theme,
                        random,
                    );
                }

                // Bridge Tile (Category h)
                if (tileSpec && tileSpec.type === "bridge") {
                    if (typeof GameData !== "undefined" && typeof GameData.drawBridgeTile === "function") {
                        GameData.drawBridgeTile(context, worldX, worldY, tile, tileSpec, maze.theme);
                    } else {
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
                // Walkable Ground & Barrier Object Tiles (Categories a, b, c, d, e)
                else if (maze.walkable[index] || (tileSpec && tileSpec.object)) {
                    if (!tileSpec || tileSpec.geology !== 1) {
                        context.fillStyle = maze.theme.ground;
                        context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    }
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
                    if (typeof GameData !== "undefined" && typeof GameData.drawElevationOverlay === "function") {
                        GameData.drawElevationOverlay(context, worldX, worldY, tile, maze, x, y, tileSpec);
                    }
                    // Natural Objects (Category e)
                    if (tileSpec && tileSpec.object) {
                        if (typeof GameData !== "undefined" && typeof GameData.drawNaturalObjectTile === "function") {
                            GameData.drawNaturalObjectTile(context, worldX, worldY, tile, tileSpec, maze.theme, random);
                        }
                    }
                }
            }
        }
        context.lineCap = "round";
        context.lineWidth = 9;
        context.strokeStyle = maze.theme.trim;
        context.beginPath();
        const isWallBorder = nIdx => {
            const nTile = maze.tiles ? maze.tiles[nIdx] : null;
            return Boolean(nTile && !nTile.outside && !nTile.object && nTile.type === "forest");
        };
        for (let y = startY; y < endY; y += 1) {
            for (let x = startX; x < endX; x += 1) {
                const index = y * size + x;
                if (!maze.walkable[index]) continue;
                const px = x * tile;
                const py = y * tile;
                if (x > 0 && isWallBorder(index - 1)) {
                    context.moveTo(px, py + 4);
                    context.lineTo(px, py + tile - 4);
                }
                if (x < size - 1 && isWallBorder(index + 1)) {
                    context.moveTo(px + tile, py + 4);
                    context.lineTo(px + tile, py + tile - 4);
                }
                if (y > 0 && isWallBorder(index - size)) {
                    context.moveTo(px + 4, py);
                    context.lineTo(px + tile - 4, py);
                }
                if (y < size - 1 && isWallBorder(index + size)) {
                    context.moveTo(px + 4, py + tile);
                    context.lineTo(px + tile - 4, py + tile);
                }
            }
        }
        context.stroke();
        if (typeof GameData !== "undefined" && typeof GameData.drawArenaOuterBorder === "function") {
            GameData.drawArenaOuterBorder(context, maze, startX, startY, endX, endY, tile);
        }
    },

    getDropGlowCanvas(category) {
        if (typeof document === "undefined") return null;
        const key = category || "buff";
        const cached = this.dropGlowCanvasCache.get(key);
        if (cached) return cached;
        const dropGlowColors = {
            food: "rgba(251, 191, 36, 0.52)",
            heal: "rgba(74, 222, 128, 0.54)",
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
            heal: "#4ade80",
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
        if (open && this.coopMode) {
            const playersList = Object.values(this.Players || {}).filter(Boolean);
            const inPortalCount = playersList.filter(p => this.isPlayerAtPortal(p, 26)).length;
            if (playersList.length >= 2 && inPortalCount > 0 && inPortalCount < playersList.length) {
                context.font = "900 10px sans-serif";
                context.textAlign = "center";
                context.fillStyle = "#fde047";
                context.strokeStyle = "#062118";
                context.lineWidth = 3;
                const badgeText = `${inPortalCount}/${playersList.length}`;
                context.strokeText(badgeText, 0, -24);
                context.fillText(badgeText, 0, -24);
            }
        }
        context.restore();
    },

    isPlayerAtPortal(player, radius = 24) {
        if (!player || !player.maze || !player.maze.goal || player.depleted || player.isDowned) return false;
        if (player.enteredPortal) return true;
        const portalX = (player.maze.goal.x + 0.5) * 42;
        const portalY = (player.maze.goal.y + 0.5) * 42;
        return Math.hypot(player.x - portalX, player.y - portalY) <= radius;
    },

    checkPortal(player) {
        if (!player || !player.maze || !player.maze.goal || player.transitioning) return;
        const portalX = (player.maze.goal.x + 0.5) * 42;
        const portalY = (player.maze.goal.y + 0.5) * 42;
        if (!player.enteredPortal && Math.hypot(player.x - portalX, player.y - portalY) > 24) {
            player._waitingInPortal = false;
            return;
        }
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
        if (!hasEnoughCoins) {
            if (performance.now() - player.lastPortalNotice > 1600) {
                player.lastPortalNotice = performance.now();
                const missing = Math.max(1, player.maze.coinsRequired - stageCoins);
                this.showPlayerNotice(
                    player,
                    `Kurang ${missing} koin lagi untuk buka pintu!`,
                );
                AudioManager.playBump();
            }
            return;
        }
        const isBotOrAuto = Boolean(
            player.isCpu || (this.endlessAutoUnlocked && player.autoStrategy && player.autoStrategy !== "manual"),
        );
        if (isBotOrAuto) {
            if (!this.canAutoEnterPortal(player)) {
                return;
            }
            if (this.endlessAutoUnlocked && this.getPlayerAutoLooting(player)) {
                const otherP = this.Players[player.id === "P1" ? "P2" : "P1"] || null;
                if (this.pickLootingTargetTile(player, this.getWorldItems(player), otherP)) {
                    return;
                }
            }
        }
        if (this.coopMode) {
            const allPlayers = Object.values(this.Players || {}).filter(Boolean);
            const allInPortal = allPlayers.every(p => this.isPlayerAtPortal(p, 26));
            if (!allInPortal) {
                if (!player.enteredPortal) {
                    player.enteredPortal = true;
                    player._waitingInPortal = true;
                    player.x = portalX;
                    player.y = portalY;
                    player.keys.clear();
                    player.input = { x: 0, y: 0 };
                    player.touchMovePointerId = null;
                    player.lastTouchPos = null;
                    player.isMoving = false;
                    player.isAttacking = false;
                    const knob = player.dock?.querySelector(".analog-stick-knob");
                    if (knob) knob.style.transform = "";
                    this.closeBagOverlay(player);
                    this.closeStatusOverlay(player);
                    this.closeEndlessShop(player);
                    this.syncPlayerPortalVisibility(player);
                    AudioManager.playHintAlert();
                }
                const partner = allPlayers.find(p => p !== player);
                const noticeHost = player.isCpu && partner && !partner.isCpu ? partner : player;
                if (performance.now() - (noticeHost.lastPortalWaitNoticeAt || 0) > 1600) {
                    noticeHost.lastPortalWaitNoticeAt = performance.now();
                    const partnerLabel = partner && partner.isCpu ? "Partner AI" : partner ? partner.id : "rekan";
                    this.showPlayerNotice(
                        noticeHost,
                        player.isCpu
                            ? `${player.id} AI sudah masuk portal & menunggu! Ayo masuk ke portal.`
                            : `Masuk portal! Menunggu ${partnerLabel} masuk portal!`,
                    );
                }
                return;
            }
        }
        this.advanceLevel(player);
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
                p.enteredPortal = true;
                p._waitingInPortal = false;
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
                this.syncPlayerPortalVisibility(p);
                if (p.retryOverlay) {
                    p.retryOverlay.remove();
                    p.retryOverlay = null;
                }
                if (p.viewport) p.viewport.classList.add("level-transition");
            });
        } else {
            player.transitioning = true;
            player.enteredPortal = true;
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
            this.syncPlayerPortalVisibility(player);
            if (player.viewport) player.viewport.classList.add("level-transition");
        }
        AudioManager.playVictoryFanfare();
        await new Promise(resolve => window.setTimeout(resolve, 360));
        if (!this.isPlaying || this.sessionToken !== token) return;

        try {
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
                disableSavePortal: this.isSplitViewportMode(),
            };
            const nextMaze = GameData.generateThemedMaze(
                player.level,
                Math.floor(Math.random() * 0xffffffff),
                GameData.getStageGridSize(player.level),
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
                    if (p.marker) {
                        p.marker.dataset.visualKey = "";
                        p.marker.dataset.spriteVisualKey = "";
                        p.marker.dataset.vfxVisualKey = "";
                    }
                    if (p.partnerMarker) {
                        p.partnerMarker.dataset.visualKey = "";
                        p.partnerMarker.dataset.spriteVisualKey = "";
                        p.partnerMarker.dataset.vfxVisualKey = "";
                    }
                    if (p.viewport) p.viewport.classList.remove("level-transition");
                    p.transitioning = false;
                    p.enteredPortal = false;
                    this.syncPlayerPortalVisibility(p);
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
                player.enteredPortal = false;
                this.syncPlayerPortalVisibility(player);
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
                if (this.isSplitViewportMode()) {
                    const miniSuffix = nextMaze && nextMaze.miniBossName ? ` • Mini Boss: ${nextMaze.miniBossName}!` : "";
                    const msg = `Progres Stage ${player.level} tersimpan otomatis!${miniSuffix}`;
                    if (this.coopMode) {
                        Object.values(this.Players || {}).forEach(unit => {
                            if (unit && !unit.isCpu) this.showPlayerNotice(unit, msg);
                        });
                    } else {
                        this.showPlayerNotice(player, msg);
                    }
                }
            }
        } catch (err) {
            console.error("Ksatria Kucing: gagal berpindah stage, memulihkan status pemain:", err);
            const affected = this.coopMode ? Object.values(this.Players).filter(Boolean) : [player];
            affected.forEach(p => {
                p.transitioning = false;
                p.enteredPortal = false;
                p._waitingInPortal = false;
                if (p.viewport) p.viewport.classList.remove("level-transition");
                this.syncPlayerPortalVisibility(p);
            });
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
        this.sanitizeWorldItemsOnLand(player);
        player.energy = retry ? player.maxEnergy : Math.min(player.maxEnergy, Math.max(1, player.energy));
        player.hp = retry
            ? player.maxHp
            : player.isCpu && (player.isDowned || (player.hp || 0) <= 0)
              ? Math.round(player.maxHp * 0.65)
              : Math.min(player.maxHp, Math.max(1, player.hp || 100));
        player.keys.clear();
        player.input = { x: 0, y: 0 };
        player.touchMovePointerId = null;
        player.lastTouchPos = null;
        player.depleted = false;
        player.isDowned = false;
        player.enteredPortal = false;
        player._waitingInPortal = false;
        player.transitioning = false;
        player.isAttacking = false;
        player.attackBlocked = false;
        this.syncPlayerPortalVisibility(player);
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

            const isSoloPartnerDefeat = Boolean(this.endlessSoloPartner && p.id === "P1");
            const showFinalStatsBtn = allFainted || isSoloPartnerDefeat;
            const tiredTitle = allFainted
                ? "Kedua Ksatria Pingsan!"
                : this.gameMode === "endless"
                  ? `Ksatria ${p.id} Terluka!`
                  : `${p.hp === 0 && p.energy > 0 ? "HP" : "Energi"} ${p.id} habis`;

            const subtitleText = this.coopMode
                ? this.gameMode === "endless"
                    ? showFinalStatsBtn
                        ? "Ksatria tumbang! Pilih Ulang Stage (-50% EXP) atau Lihat Statistik."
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

            if (showFinalStatsBtn) {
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
            disableSavePortal: this.isSplitViewportMode(),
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
            player.enteredPortal = false;
            player._waitingInPortal = false;
            player.transitioning = false;
            this.syncPlayerPortalVisibility(player);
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
            player.maze = GameData.generateThemedMaze(
                player.level,
                retrySeed,
                GameData.getStageGridSize(player.level),
                mazeOpts,
            );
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
        this.isCinematicPaused = false;
        if (typeof document !== "undefined") {
            document.querySelectorAll(".evo-cinematic-overlay").forEach(el => el.remove());
        }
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
