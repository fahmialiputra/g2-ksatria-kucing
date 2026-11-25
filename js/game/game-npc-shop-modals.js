/**
 * Mercenary Shop, Item Selling, Save Portal, Game Over & Run Lifecycle.
 */
Object.assign(Game, {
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
});
