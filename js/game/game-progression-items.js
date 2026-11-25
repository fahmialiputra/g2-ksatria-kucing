/**
 * EXP Progression, Evolution Cinematics, Drops, Status & Bag Overlays.
 */
Object.assign(Game, {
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
        const rawCdMs = (evoSpec && evoSpec.attackCooldown) || 320;
        const berserkAtkSpd = player.berserkUntil > now ? 1.35 : 1;
        const totalAtkSpdMult = Math.max(
            1,
            ((player.baseAtkSpeed || 1) + ((player.bonusStats && player.bonusStats.atkSpeed) || 0)) *
                this.getActiveBuffMultiplier(player, "atkSpeed", now) *
                berserkAtkSpd,
        );
        const effectiveAttackCdMs = Math.max(80, Math.round(rawCdMs / totalAtkSpdMult));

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
                    target.itemUpgrades.atkSpeed = Number(((target.itemUpgrades.atkSpeed || 0) + (spec.atkSpeedBonus || 0.08)).toFixed(4));
                    target.itemUpgrades.skillHaste = Number(((target.itemUpgrades.skillHaste || 0) + (spec.skillHasteBonus || 0.06)).toFixed(4));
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

});
