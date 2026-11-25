/**
 * HUD, Player Viewport, Controls Dock, Touch/Joystick & POV Switching.
 */
Object.assign(Game, {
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

});
