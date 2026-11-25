/**
 * Auto-Play Strategy, Partner CPU AI, Tactics Wheel & Anti-Stuck.
 */
Object.assign(Game, {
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

    shouldAiCastSkill2(player, enemies, primaryEnemy = null, now = performance.now()) {
        if (!player || this.gameMode !== "endless" || !player.evolved || !player.weaponClass) return false;
        const evoTier = Math.max(1, player.evoTier || 1);
        if (evoTier < 2 || now < (player.skill2ReadyAt || 0)) return false;
        const skill2 =
            typeof GameData !== "undefined" && typeof GameData.getEvolutionSkillSpec === "function"
                ? GameData.getEvolutionSkillSpec(player.weaponClass, evoTier, 2)
                : null;
        if (!skill2 || (player.energy || 0) < (skill2.energyCost || 10)) return false;
        const list = Array.isArray(enemies) ? enemies.filter(e => e && e.hp > 0) : [];
        const wc = player.weaponClass;

        if (wc === "shield-sword") {
            const mates =
                this.coopMode || this.endlessSoloPartner
                    ? Object.values(this.Players || {}).filter(p => p && !p.depleted && p.maze === player.maze)
                    : [player];
            return mates.some(m => {
                const lowHp = (m.hp || 0) < (m.maxHp || 100) * 0.72;
                const debuffed = Boolean(
                    (m.poisonTicks && m.poisonTicks > 0) ||
                    m.slowAttackUntil > now ||
                    m.rootUntil > now ||
                    m.dizzyUntil > now ||
                    m.paralyzeUntil > now,
                );
                return lowHp || debuffed;
            });
        }
        if (!list.length) return false;
        if (wc === "archer") {
            return list.some(
                e => Math.hypot(e.x - player.x, e.y - player.y) < 126 && this.canDetectEntity(player.maze, player, e),
            );
        }
        if (wc === "dual-sword") {
            return list.some(e => {
                const d = Math.hypot(e.x - player.x, e.y - player.y);
                return ((d >= 84 && d <= 252) || e.isBoss || e.isMiniBoss) && d <= 252 && this.canDetectEntity(player.maze, player, e);
            });
        }
        if (wc === "great-sword") {
            return list.some(e => {
                const d = Math.hypot(e.x - player.x, e.y - player.y);
                return d <= 168 && (d <= 115 || e.isBoss || e.isMiniBoss);
            });
        }
        if (wc === "spear-sword") {
            const tgt = primaryEnemy || list[0];
            if (!tgt) return false;
            const d = Math.hypot(tgt.x - player.x, tgt.y - player.y);
            return d >= 63 && d <= 189 && this.canDetectEntity(player.maze, player, tgt);
        }
        if (wc === "mage-staff") {
            const near = list.filter(e => Math.hypot(e.x - player.x, e.y - player.y) <= 252);
            return near.length >= 2 || near.some(e => e.isBoss || e.isMiniBoss);
        }
        if (wc === "scythe-blade") {
            const energyLow = (player.energy || 0) < (player.maxEnergy || 100) * 0.75;
            return list.some(
                e =>
                    Math.hypot(e.x - player.x, e.y - player.y) <= 210 &&
                    (!(e.curseUntil > now) || energyLow || e.isBoss || e.isMiniBoss),
            );
        }
        if (wc === "hammer-guardian") {
            return list.some(e => {
                const d = Math.hypot(e.x - player.x, e.y - player.y);
                return d >= 84 && d <= 273 && this.canDetectEntity(player.maze, player, e);
            });
        }
        return false;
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

        // 1C. Retreat & Kiting Hysteresis aligned with active team tactic & strict projectile minRange
        const cpuStrikeSpec = this.getWeaponStrikeSpec(player.weaponClass, player.evoTier || 1);
        const cpuDeadzonePx =
            player.weaponClass === "archer" || player.weaponClass === "mage-staff"
                ? Math.max(0, cpuStrikeSpec.minForward || 0)
                : 0;
        const cpuDeadzoneClose =
            cpuDeadzonePx > 0 &&
            !fokusPortalRush &&
            cpuEnemies.some(e => e && e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y) < cpuDeadzonePx);
        if (cpuDeadzoneClose) {
            player._autoRetreating = true;
        } else if (teamTactic === "hit_and_run") {
            const kiteCooldown = nowCpu < (player.attackUntil || 0) + 180 && !player.isAttacking;
            const threatClose = cpuEnemies.some(
                e =>
                    Math.hypot(e.x - player.x, e.y - player.y) <=
                    (player.weaponClass === "archer" ? 132 : player.weaponClass === "mage-staff" ? 90 : 78),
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
        const allowCpuSkill = allowCpuCombat || player.weaponClass === "shield-sword" || cpuDeadzoneClose;

        // 2. Skill & Attack: Match current weapon class reach & tactical priority
        if (allowCpuSkill && this.gameMode === "endless" && player.evolved && player.weaponClass) {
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
                      this.findAutoAimTarget(player, skillRange, 0, isRangedSkill, false)
                    : this.findAutoAimTarget(player, skillRange, 0, isRangedSkill, false);
            if (skillTarget) {
                this.orientPlayerToward(player, skillTarget.x, skillTarget.y);
            }
            if (
                this.shouldAiCastSkill2(player, cpuEnemies, skillTarget, nowCpu) &&
                this.useEvolutionSecondarySkill(player.id)
            ) {
                return;
            }
            const allowSkillNow =
                teamTactic === "brute_force" ||
                teamTactic === "flank_ambush" ||
                teamTactic === "boss_hunter" ||
                player.hp < player.maxHp * 0.78 ||
                (player.weaponClass !== "shield-sword" && player.weaponClass !== "hammer-guardian");
            if (skillTarget && allowSkillNow && (player.energy || 0) >= 8 && nowCpu >= (player.skillReadyAt || 0) && this.useEvolutionSkill(player.id)) {
                return;
            }
        }
        if (allowCpuCombat && !player.isAttacking && cpuEnemies.length) {
            const strikeSpec = this.getWeaponStrikeSpec(player.weaponClass, player.evoTier || 1);
            const isRangedShooter = player.weaponClass === "archer" || player.weaponClass === "mage-staff";
            const minRange = isRangedShooter ? Math.max(0, strikeSpec.minForward) : 0;
            const engageTarget =
                teamTactic === "boss_hunter" || teamTactic === "brute_force"
                    ? this.pickPriorityEnemyForTactic(player, cpuEnemies, teamTactic, strikeSpec.maxForward, isRangedShooter) ||
                      this.findAutoAimTarget(player, strikeSpec.maxForward, minRange, isRangedShooter, isRangedShooter)
                    : this.findAutoAimTarget(player, strikeSpec.maxForward, minRange, isRangedShooter, isRangedShooter);
            if (engageTarget) {
                const distToTarget = Math.hypot(engageTarget.x - player.x, engageTarget.y - player.y);
                const inWindow = isRangedShooter
                    ? distToTarget >= minRange && distToTarget <= strikeSpec.maxForward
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
                            sourceEntity: player,
                            targetEntity: e,
                            ignoreEndCell: Boolean(e.flying || e.aquatic || e.amphibious),
                            clearanceRadius: 6,
                        }).canHit
                    ) {
                        continue;
                    }
                } else if (
                    !this.canMeleeAcrossElevation(player.maze, player, e) ||
                    !this.canDetectEntity(player.maze, player, e)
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
                                  isFlying: Boolean(player.flying || e.flying),
                                  sourceEntity: player,
                                  targetEntity: e,
                                  ignoreEndCell: Boolean(e.flying || e.aquatic || e.amphibious),
                                  clearanceRadius: 6,
                              }).canHit
                            : this.canMeleeAcrossElevation(player.maze, player, e) &&
                              (allowRangedLos
                                  ? this.hasLineOfSight(player.maze, player.x, player.y, e.x, e.y, true, 7, {
                                        allowOverFlying: Boolean(player.flying || e.flying),
                                        targetEntity: e,
                                    })
                                  : this.canDetectEntity(player.maze, player, e)))),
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

        // 3. Tactical Retreat, Kiting Hysteresis & Projectile Deadzone Backoff
        const autoStrikeSpec = this.getWeaponStrikeSpec(player.weaponClass, player.evoTier || 1);
        const rangedDeadzonePx =
            player.weaponClass === "archer" || player.weaponClass === "mage-staff"
                ? Math.max(0, autoStrikeSpec.minForward || 0)
                : 0;
        const archerDeadzoneClose =
            rangedDeadzonePx > 0 &&
            !fokusPortalRush &&
            enemies.some(e => e && e.hp > 0 && Math.hypot(e.x - player.x, e.y - player.y) < rangedDeadzonePx);
        if (archerDeadzoneClose) {
            player._autoRetreating = true;
        } else if (teamTactic === "hit_and_run") {
            const kiteCooldown = now < (player.attackUntil || 0) + 210 && !player.isAttacking;
            const threatClose = enemies.some(
                e =>
                    Math.hypot(e.x - player.x, e.y - player.y) <=
                    (player.weaponClass === "archer" ? 132 : player.weaponClass === "mage-staff" ? 90 : 76),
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

        // 4. Combat Skill + Strike Execution (skipped when Fokus already has coins & is rushing portal)
        const allowCombat = !fokusPortalRush && !sapuPortalRush && (!player._autoRetreating || teamTactic === "hit_and_run");
        const allowSkill = allowCombat || player.weaponClass === "shield-sword" || archerDeadzoneClose;
        if (allowSkill && player.evolved && player.weaponClass) {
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
                      this.findAutoAimTarget(player, skillRange, 0, isRangedSkill, false)
                    : this.findAutoAimTarget(player, skillRange, 0, isRangedSkill, false);
            if (skillTarget) {
                this.orientPlayerToward(player, skillTarget.x, skillTarget.y);
            }
            if (this.shouldAiCastSkill2(player, enemies, skillTarget, now) && this.useEvolutionSecondarySkill(player.id)) {
                return;
            }
            if (skillTarget && (player.energy || 0) >= 8 && now >= (player.skillReadyAt || 0) && this.useEvolutionSkill(player.id)) {
                return;
            }
        }

        if (allowCombat && !player.isAttacking && enemies.length) {
            const strikeSpec = autoStrikeSpec;
            const isRangedShooter = player.weaponClass === "archer" || player.weaponClass === "mage-staff";
            const minRange = isRangedShooter ? Math.max(0, strikeSpec.minForward) : 0;
            const engageTarget =
                teamTactic === "boss_hunter" || teamTactic === "brute_force"
                    ? this.pickPriorityEnemyForTactic(player, enemies, teamTactic, strikeSpec.maxForward, isRangedShooter) ||
                      this.findAutoAimTarget(player, strikeSpec.maxForward, minRange, isRangedShooter, isRangedShooter)
                    : this.findAutoAimTarget(player, strikeSpec.maxForward, minRange, isRangedShooter, isRangedShooter);
            if (engageTarget) {
                const distToTarget = Math.hypot(engageTarget.x - player.x, engageTarget.y - player.y);
                const inStrikeWindow = isRangedShooter
                    ? distToTarget >= minRange && distToTarget <= strikeSpec.maxForward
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

});
