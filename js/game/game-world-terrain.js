/**
 * World Rendering, Elevation & LOS Physics, Portal & Item Pickups.
 */
Object.assign(Game, {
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
        if (typeof this.drawSkillZones === "function") {
            this.drawSkillZones(context, focusActor);
        }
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
        marker.classList.toggle(
            "buff-glow-speed",
            Boolean((player.activeBuffs && player.activeBuffs.speedUntil > now) || (player.escapeSpeedUntil && player.escapeSpeedUntil > now)),
        );
        marker.classList.toggle("buff-glow-regen", Boolean(player.activeBuffs && player.activeBuffs.regenUntil > now));
        marker.classList.toggle("buff-glow-haste", Boolean(player.activeBuffs && (player.activeBuffs.atkSpeedUntil > now || player.activeBuffs.skillCooldownUntil > now)));
        marker.classList.toggle("buff-glow-neutral", Boolean(player.activeBuffs && player.activeBuffs.neutralizeCounterUntil > now));
        marker.classList.toggle("buff-glow-berserk", Boolean(player.berserkUntil && player.berserkUntil > now));
        marker.classList.toggle("buff-glow-sanctuary", Boolean(player.sanctuaryDefUntil && player.sanctuaryDefUntil > now));
        marker.classList.toggle("skill-reflect-active", Boolean(player.reflectUntil && player.reflectUntil > now));
        marker.classList.toggle("skill-barrier-active", Boolean((player.barrierHp || 0) > 0 && (player.barrierUntil || 0) > now));
        marker.classList.toggle("is-dodging", Boolean(player.dodgeFlashUntil && player.dodgeFlashUntil > now));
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
            const permSpeedBonus = Math.min(1.5, (player.evoSpeedBonus || 0) + ((player.bonusStats && player.bonusStats.speed) || 0));
            speedMult *= 1 + permSpeedBonus;
            speedMult *= this.getActiveBuffMultiplier(player, "speed");
            if (player.skillSpeedBoostUntil > nowTime) {
                speedMult *= 1.35;
            }
            if (player.escapeSpeedUntil > nowTime) {
                speedMult *= 1.3;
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
        const isFlying = Boolean(
            options.isFlying ||
            (options.sourceEntity && options.sourceEntity.flying) ||
            (options.targetEntity && options.targetEntity.flying),
        );
        const losOptions = {
            allowOverFlying: isFlying,
            sourceEntity: options.sourceEntity || null,
            targetEntity: options.targetEntity || null,
            ignoreStartCell: options.ignoreStartCell,
            ignoreEndCell: options.ignoreEndCell,
        };
        if (maze && !this.hasLineOfSight(maze, x1, y1, x2, y2, allowOverWater, clearance, losOptions)) {
            return { canHit: false, effectiveMaxRange: 0, firstCliffDist: null, reason: "wall_blocked" };
        }
        if (!maze || !maze.elevation || !maze.gridSize || isFlying) {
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

    isLosTileBlocked(maze, tx, ty, allowOverWater = false, options = null) {
        if (!maze || !maze.walkable) return false;
        const size = maze.gridSize;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) return true;
        const idx = ty * size + tx;
        const tile = maze.tiles ? maze.tiles[idx] : null;
        if (tile && (tile.outside || tile.type === "void")) return true;
        const isBorderWall = Boolean(tile && tile.solid && tile.category === "b");
        if (isBorderWall) return true;
        if (options && options.allowOverFlying) {
            return false;
        }
        if (
            options &&
            ((options.ignoreStartCell && tx === options.startTx && ty === options.startTy) ||
                (options.ignoreEndCell && tx === options.endTx && ty === options.endTy))
        ) {
            return false;
        }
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

    hasLineOfSight(maze, x1, y1, x2, y2, allowOverWater = false, clearanceRadius = 0, options = null) {
        if (!maze || !maze.walkable) return true;
        const srcEnt = options && options.sourceEntity ? options.sourceEntity : null;
        const tgtEnt = options && options.targetEntity ? options.targetEntity : null;
        const allowOverFlying = Boolean(
            (options && options.allowOverFlying) ||
            (srcEnt && srcEnt.flying) ||
            (tgtEnt && tgtEnt.flying),
        );
        const effOverWater = Boolean(
            allowOverWater ||
            allowOverFlying ||
            (srcEnt && (srcEnt.aquatic || srcEnt.amphibious)) ||
            (tgtEnt && (tgtEnt.aquatic || tgtEnt.amphibious)),
        );
        const tx0 = Math.floor(x1 / 42);
        const ty0 = Math.floor(y1 / 42);
        const tx1 = Math.floor(x2 / 42);
        const ty1 = Math.floor(y2 / 42);
        const ignoreStartCell = Boolean(
            (options && options.ignoreStartCell !== undefined ? options.ignoreStartCell : srcEnt && (srcEnt.flying || srcEnt.aquatic || srcEnt.amphibious)),
        );
        const ignoreEndCell = Boolean(
            (options && options.ignoreEndCell !== undefined ? options.ignoreEndCell : tgtEnt && (tgtEnt.flying || tgtEnt.aquatic || tgtEnt.amphibious)),
        );
        const losOpts = {
            allowOverFlying,
            ignoreStartCell,
            ignoreEndCell,
            startTx: tx0,
            startTy: ty0,
            endTx: tx1,
            endTy: ty1,
        };
        if (this.isLosTileBlocked(maze, tx0, ty0, effOverWater, losOpts)) return false;
        if (
            clearanceRadius > 0 &&
            !ignoreStartCell &&
            !this.isProjectileCircleClear(maze, x1, y1, clearanceRadius, effOverWater, losOpts)
        ) {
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
            const curDist = dist * t;
            const px = x1 + dx * t;
            const py = y1 + dy * t;
            const tx = Math.floor(px / 42);
            const ty = Math.floor(py / 42);
            if (this.isLosTileBlocked(maze, tx, ty, effOverWater, losOpts)) return false;
            const nearStart = ignoreStartCell && curDist <= 22;
            const nearEnd = ignoreEndCell && dist - curDist <= 22;
            if (
                clearanceRadius > 0 &&
                !nearStart &&
                !nearEnd &&
                !this.isProjectileCircleClear(maze, px, py, clearanceRadius, effOverWater, losOpts)
            ) {
                return false;
            }
            if (tx !== prevTx && ty !== prevTy) {
                if (
                    this.isLosTileBlocked(maze, prevTx, ty, effOverWater, losOpts) &&
                    this.isLosTileBlocked(maze, tx, prevTy, effOverWater, losOpts)
                ) {
                    return false;
                }
            }
            prevTx = tx;
            prevTy = ty;
        }
        return true;
    },

    canDetectEntity(maze, observer, target, options = {}) {
        if (!observer || !target) return false;
        if (!maze || !maze.walkable) return true;
        const isFlyingPair = Boolean(options.isFlying || observer.flying || target.flying);
        const isWaterPair = Boolean(
            options.allowOverWater ||
            observer.aquatic ||
            observer.amphibious ||
            target.aquatic ||
            target.amphibious,
        );
        return this.hasLineOfSight(
            maze,
            observer.x,
            observer.y,
            target.x,
            target.y,
            isFlyingPair || isWaterPair,
            options.clearanceRadius || 0,
            {
                allowOverFlying: isFlyingPair,
                sourceEntity: observer,
                targetEntity: target,
                ignoreStartCell: Boolean(observer.flying || observer.aquatic || observer.amphibious),
                ignoreEndCell: Boolean(target.flying || target.aquatic || target.amphibious),
            },
        );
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
        player.berserkUntil = 0;
        player.sanctuaryDefUntil = 0;
        player.escapeSpeedUntil = 0;
        if (Array.isArray(this.skillZones)) {
            this.skillZones = this.skillZones.filter(z => z && z.maze !== player.maze);
        }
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

});
