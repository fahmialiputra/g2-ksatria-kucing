/**
 * Player Attacks, Evolution Skills 1 & 2, Projectiles & Combat Popups.
 */
Object.assign(Game, {
    computeCombatDamage(rawAtk, rawDef, multiplier = 1, minRatio = 0.24, floorMin = 1) {
        const effectiveAtk = Math.max(1, Number(rawAtk) || 1);
        const effectiveDef = Math.max(0, Number(rawDef) || 0);
        const penFloor = Math.max(floorMin, Math.round(effectiveAtk * minRatio));
        const baseDamage = Math.max(penFloor, effectiveAtk - effectiveDef);
        return Math.max(floorMin, Math.round(baseDamage * (multiplier || 1)));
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

    attackSword(owner) {
        const player = this.Players[owner];
        if (!player || !this.isPlaying || player.depleted || player.isDowned || player.enteredPortal || player.transitioning || player.isAttacking || player.isBagOpen || player.isStatusOpen || player.isShopOpen)
            return;
        const now = performance.now();
        const isBerserk = Boolean(player.berserkUntil && player.berserkUntil > now);

        // Status effect checks on attack (Amarah Baja Rimba grants CC immunity)
        if (!isBerserk && player.paralyzeUntil > now) {
            AudioManager.playBump();
            return;
        }

        if (!isBerserk && player.dizzyUntil > now && Math.random() < 0.5) {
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
            isRangedShooter,
        );
        const px = player.x;
        const py = player.y;

        if (isRangedShooter && !autoAimTarget && strikeSpec.minForward > 0) {
            const tooCloseEnemy = (this.getEnemies(player) || []).some(
                e =>
                    e &&
                    e.hp > 0 &&
                    Math.hypot(e.x - px, e.y - py) < strikeSpec.minForward &&
                    this.canDetectEntity(player.maze, player, e),
            );
            if (tooCloseEnemy) {
                AudioManager.playBump();
                const hasRecentWarn = (this.skillTelegraphs || []).some(
                    t => t && t.kind === "min-range-warning" && t.maze === player.maze && now - (t.createdAt || 0) < 240,
                );
                if (!hasRecentWarn) {
                    this.skillTelegraphs.push({
                        kind: "min-range-warning",
                        faction: "player",
                        maze: player.maze,
                        x: px,
                        y: py,
                        radius: strikeSpec.minForward,
                        color: "#f59e0b",
                        createdAt: now,
                        expiresAt: now + 360,
                    });
                }
                if (!player._lastMinRangeNoticeAt || now - player._lastMinRangeNoticeAt >= 900) {
                    player._lastMinRangeNoticeAt = now;
                    this.showPlayerNotice(
                        player,
                        isArcher
                            ? "Terlalu dekat! Mundur minimal 3 grid untuk memanah!"
                            : "Terlalu dekat! Mundur minimal 2 grid untuk sihir!",
                    );
                }
                return;
            }
        }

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

        // Attack duration synced directly to single source of truth in GameData.PLAYER_EVOLUTIONS + atkSpeed
        const evoSpec =
            typeof GameData !== "undefined" && GameData.PLAYER_EVOLUTIONS && weaponClass
                ? GameData.PLAYER_EVOLUTIONS[weaponClass]
                : null;
        let attackDuration = (evoSpec && evoSpec.attackCooldown) || 320;

        const baseAtkSpdMult = player.baseAtkSpeed || 1 + (player.evoAtkSpeedBonus || 0);
        const itemAtkSpeed = (player.bonusStats && player.bonusStats.atkSpeed) || 0;
        const timedAtkSpeed = this.getActiveBuffMultiplier(player, "atkSpeed", now);
        const berserkAtkSpd = isBerserk ? 1.35 : 1;
        const totalAtkSpeedMult = Math.max(1, (baseAtkSpdMult + itemAtkSpeed) * timedAtkSpeed * berserkAtkSpd);
        attackDuration = Math.max(80, Math.round(attackDuration / totalAtkSpeedMult));

        if (!isBerserk && player.slowAttackUntil > now) {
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
                const isWaterFoe = Boolean(enemy.aquatic || enemy.amphibious);
                const bonusReach = (isWaterFoe ? 14 : 0) + highGround.reachBonus;
                const latBonus = isWaterFoe ? 6 : 0;

                if (
                    (forwardDist >= -6 && forwardDist <= 42 + bonusReach && !weaponClass && lateralDist <= 22 + latBonus) ||
                    (forwardDist >= minForward &&
                        forwardDist <= maxForward + bonusReach &&
                        lateralDist <= maxLateral + latBonus)
                ) {
                    if (
                        this.canMeleeAcrossElevation(player.maze, player, enemy) &&
                        this.canDetectEntity(player.maze, player, enemy)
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
        atk = Math.round(atk * this.getActiveBuffMultiplier(player, "atk", now) * (isBerserk ? 1.4 : 1));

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
                minRange: strikeSpec.minForward || 126,
                maxRange: strikeSpec.maxForward || 420,
                hitRadius: 20 + (evoTier >= 2 ? 3 : 0),
                size: evoTier >= 2 ? 32 : 28,
                atk,
                pierce: (strikeSpec.pierceCount || 0) > 0,
                maxHits: 1 + (strikeSpec.pierceCount || 0),
                isFlying: Boolean(autoAimTarget && autoAimTarget.flying),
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
                minRange: strikeSpec.minForward || 84,
                maxRange: strikeSpec.maxForward || 252,
                hitRadius: 20 + (evoTier >= 2 ? 3 : 0),
                size: evoTier >= 2 ? 30 : 26,
                atk,
                pierce: (strikeSpec.pierceCount || 0) > 0,
                maxHits: 1 + (strikeSpec.pierceCount || 0),
                aoeRadius: 68 + Math.max(0, evoTier - 1) * 10,
                aoeAtkMult: 0.55,
                isFlying: Boolean(autoAimTarget && autoAimTarget.flying),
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
            const enemyDef = Math.round(
                (enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1) * (enemy.defBreakUntil > now ? 0.65 : 1),
            );
            const matchup = this.getCombatMatchup(player, enemy, false);
            const curseMult = enemy.curseUntil > now ? 1.3 : 1;
            const firstHitAtk = isDualSword ? Math.max(2, Math.round(atk * 0.46)) : atk;
            const damage = this.computeCombatDamage(firstHitAtk, enemyDef, matchup.multiplier * curseMult, 0.24, 1);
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
                    const curDef = Math.round(
                        (enemy.def || 0) * (enemy.defBuffUntil > tNow ? 1.5 : 1) * (enemy.defBreakUntil > tNow ? 0.65 : 1),
                    );
                    const m2 = this.getCombatMatchup(player, enemy, false);
                    const curse2 = enemy.curseUntil > tNow ? 1.3 : 1;
                    const dmg2 = this.computeCombatDamage(secondHitAtk, curDef, m2.multiplier * curse2, 0.24, 1);
                    enemy.hp = Math.max(0, enemy.hp - dmg2);
                    this.addCombatPopup(enemy.x + 6, enemy.y - 8, "enemyDamage", dmg2, player.id, m2.relation);
                    AudioManager.playSwordSwing();
                    if (enemy.hp === 0) {
                        this.defeatEnemy(enemy, player);
                    }
                }, 70);
            }
        });
        const totalLifestealRatio = Math.max(isScytheBlade ? 0.09 : 0, isBerserk ? 0.1 : 0);
        if (totalLifestealRatio > 0 && totalDamageDealt > 0 && player.hp < player.maxHp) {
            const lifestealAmt = Math.max(2, Math.round(totalDamageDealt * totalLifestealRatio));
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
        const isBerserk = Boolean(player.berserkUntil && player.berserkUntil > now);
        if (
            !isBerserk &&
            (player.paralyzeUntil > now ||
                (player.rootUntil > now &&
                    player.weaponClass !== "shield-sword" &&
                    player.weaponClass !== "hammer-guardian" &&
                    player.weaponClass !== "archer"))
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
            false,
        );
        if (autoAimTarget) {
            this.orientPlayerToward(player, autoAimTarget.x, autoAimTarget.y);
        }

        player.energy = Math.max(0, player.energy - skill.energyCost);
        const baseSkillHasteVal = player.baseSkillHaste || 0;
        const itemSkillHasteVal = (player.bonusStats && player.bonusStats.skillHaste) || 0;
        const totalSkillHaste = Math.max(0, baseSkillHasteVal + itemSkillHasteVal);
        const buffCooldownMult = this.getActiveBuffMultiplier(player, "skillCooldown", now);
        const finalCooldownMs = Math.max(
            1100,
            Math.round((skill.cooldown * 1000 * buffCooldownMult) / (1 + totalSkillHaste)),
        );
        player.skillReadyAt = now + finalCooldownMs;
        const atk = Math.round(
            (player.atk || 14) * this.getActiveBuffMultiplier(player, "atk", now) * (isBerserk ? 1.4 : 1) * powerMult,
        );
        const facing = player.facing || "down";
        const dirVec = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[facing] || [0, 1];
        const dx = dirVec[0];
        const dy = dirVec[1];
        const enemies = this.getEnemies(player) || [];

        const applySkillHit = (enemy, skillAtk, kbDist = 22, customDirX = null, customDirY = null) => {
            if (!enemy || enemy.hp <= 0) return;
            const enemyDef = Math.round(
                (enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1) * (enemy.defBreakUntil > now ? 0.65 : 1),
            );
            const matchup = this.getCombatMatchup(player, enemy, false);
            const curseMult = enemy.curseUntil > now ? 1.3 : 1;
            const damage = this.computeCombatDamage(skillAtk, enemyDef, matchup.multiplier * curseMult, 0.24, 1);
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
                    Math.hypot(e.x - player.x, e.y - player.y) <= 98 + rangeBoost + (e.aquatic || e.amphibious ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, player, e),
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
                    d <= 95 + rangeBoost + (e.aquatic || e.amphibious ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, player, e)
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
                const isWaterFoe = Boolean(e.aquatic || e.amphibious);
                if (
                    fwd >= -10 &&
                    fwd <= 148 + rangeBoost + (isWaterFoe ? 14 : 0) &&
                    lat <= 72 + Math.round(rangeBoost * 0.5) + (isWaterFoe ? 6 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, player, e)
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
                        {
                            isFlying: Boolean(e.flying),
                            sourceEntity: player,
                            targetEntity: e,
                            ignoreEndCell: Boolean(e.flying || e.aquatic || e.amphibious),
                            clearanceRadius: 6,
                        },
                    ).canHit &&
                    this.hasLineOfSight(player.maze, originX, originY, e.x, e.y, Boolean(e.aquatic || e.amphibious || e.flying), 0, {
                        allowOverFlying: Boolean(e.flying),
                        targetEntity: e,
                        ignoreEndCell: Boolean(e.flying || e.aquatic || e.amphibious),
                    })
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
                    Math.hypot(e.x - player.x, e.y - player.y) <= scytheRadius + (e.aquatic || e.amphibious ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, player, e)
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
                    Math.hypot(e.x - player.x, e.y - player.y) <= slamRadius + (e.aquatic || e.amphibious ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, player, e)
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
        const isBerserk = Boolean(player.berserkUntil && player.berserkUntil > now);
        if (
            !isBerserk &&
            (player.paralyzeUntil > now ||
                (player.rootUntil > now &&
                    player.weaponClass !== "shield-sword" &&
                    player.weaponClass !== "great-sword" &&
                    player.weaponClass !== "hammer-guardian" &&
                    player.weaponClass !== "archer"))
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
        const aimSearchRange =
            (player.weaponClass === "archer"
                ? 210
                : player.weaponClass === "mage-staff" || player.weaponClass === "dual-sword"
                  ? 252
                  : player.weaponClass === "hammer-guardian"
                    ? 273
                    : player.weaponClass === "spear-sword" || player.weaponClass === "scythe-blade"
                      ? 210
                      : 140) + rangeBoost;
        const allowRangedAim =
            player.weaponClass !== "great-sword" && player.weaponClass !== "shield-sword";
        const autoAimTarget = this.findAutoAimTarget(player, aimSearchRange, 0, allowRangedAim, false);
        if (autoAimTarget && player.weaponClass !== "shield-sword" && player.weaponClass !== "great-sword") {
            this.orientPlayerToward(player, autoAimTarget.x, autoAimTarget.y);
        }

        player.energy = Math.max(0, player.energy - skill.energyCost);
        const baseSkillHasteVal = player.baseSkillHaste || 0;
        const itemSkillHasteVal = (player.bonusStats && player.bonusStats.skillHaste) || 0;
        const totalSkillHaste = Math.max(0, baseSkillHasteVal + itemSkillHasteVal);
        const buffCooldownMult = this.getActiveBuffMultiplier(player, "skillCooldown", now);
        const finalCooldownMs = Math.max(
            1100,
            Math.round((skill.cooldown * 1000 * buffCooldownMult) / (1 + totalSkillHaste)),
        );
        player.skill2ReadyAt = now + finalCooldownMs;

        const atk = Math.round(
            (player.atk || 14) * this.getActiveBuffMultiplier(player, "atk", now) * (isBerserk ? 1.4 : 1) * powerMult,
        );
        const facing = player.facing || "down";
        const dirVec = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[facing] || [0, 1];
        const dx = dirVec[0];
        const dy = dirVec[1];
        const enemies = this.getEnemies(player) || [];
        if (!Array.isArray(this.skillZones)) this.skillZones = [];

        const applySkill2Hit = (enemy, hitAtk, kbDist = 22, customDirX = null, customDirY = null) => {
            if (!enemy || enemy.hp <= 0) return;
            const enemyDef = Math.round(
                (enemy.def || 0) * (enemy.defBuffUntil > now ? 1.5 : 1) * (enemy.defBreakUntil > now ? 0.65 : 1),
            );
            const matchup = this.getCombatMatchup(player, enemy, false);
            const curseMult = enemy.curseUntil > now ? 1.3 : 1;
            const damage = this.computeCombatDamage(hitAtk, enemyDef, matchup.multiplier * curseMult, 0.28, 1);
            enemy.hp = Math.max(0, enemy.hp - damage);
            this.addCombatPopup(enemy.x, enemy.y, "enemyDamage", damage, player.id, matchup.relation);
            AudioManager.playEnemyHit();
            if (player.aggroOnHit || player.weaponClass === "archer") {
                enemy.aggroTarget = player;
            }
            if (kbDist > 0) {
                const kdx = customDirX !== null ? customDirX : enemy.x - player.x;
                const kdy = customDirY !== null ? customDirY : enemy.y - player.y;
                const kLen = Math.hypot(kdx, kdy) || 1;
                const kbX = enemy.x + (kdx / kLen) * kbDist;
                const kbY = enemy.y + (kdy / kLen) * kbDist;
                if (this.canEnemyOccupy(player.maze, kbX, enemy.y, enemy, enemy.x, enemy.y)) enemy.x = kbX;
                if (this.canEnemyOccupy(player.maze, enemy.x, kbY, enemy, enemy.x, enemy.y)) enemy.y = kbY;
            }
            if (enemy.hp === 0) {
                this.defeatEnemy(enemy, player);
            }
        };

        player.isAttacking = true;
        player.attackBlocked = false;
        player.attackStrikeDist = player.weaponClass === "spear-sword" ? 189 + rangeBoost : 52 + Math.round(rangeBoost * 0.4);
        player.attackFacing = facing;
        player.attackAnimTimer = 0;
        player.lastRenderedAttackFrame = 0;
        player.attackUntil = now + 340;
        window.setTimeout(() => {
            player.isAttacking = false;
        }, 340);

        if (player.weaponClass === "dual-sword") {
            // Archetype: Ranged Projectile + Armor Break (-35% DEF 4.5s) + Poison (3.5s)
            AudioManager.playSwordSwing();
            let baseAngle = Math.atan2(dy, dx);
            if (autoAimTarget) {
                baseAngle = Math.atan2(autoAimTarget.y - player.y, autoAimTarget.x - player.x);
            }
            const daggerAtk = Math.max(2, Math.round(atk * 1.1));
            const poisonDps = Math.max(2, Math.round(atk * 0.12));
            [-0.1, 0.1].forEach(offset => {
                const ang = baseAngle + offset;
                const ax = Math.cos(ang);
                const ay = Math.sin(ang);
                const spawnX = player.x + ax * 16;
                const spawnY = player.y + ay * 16;
                const clearSpawn = this.hasLineOfSight(player.maze, player.x, player.y, spawnX, spawnY, true, 8);
                this.spawnProjectile({
                    kind: "shadow-dagger",
                    assetId: "pedang-ganda",
                    faction: "player",
                    owner: player,
                    maze: player.maze,
                    x: clearSpawn ? spawnX : player.x,
                    y: clearSpawn ? spawnY : player.y,
                    checkOriginX: player.x,
                    checkOriginY: player.y,
                    dirX: ax,
                    dirY: ay,
                    speed: 620,
                    minRange: 0,
                    maxRange: 252 + rangeBoost,
                    hitRadius: 22,
                    size: 28,
                    atk: daggerAtk,
                    pierce: true,
                    maxHits: 3 + Math.max(0, evoTier - 2),
                    defBreakMs: 4500,
                    poisonMs: 3500,
                    poisonAtk: poisonDps,
                    isFlying: Boolean(autoAimTarget && autoAimTarget.flying),
                    aggroOnHit: true,
                });
            });
            this.skillTelegraphs.push({
                kind: "hero-cross-slash",
                faction: "player",
                maze: player.maze,
                x: player.x + Math.cos(baseAngle) * 26,
                y: player.y + Math.sin(baseAngle) * 26,
                radius: 46,
                color: "#2dd4bf",
                createdAt: now,
                expiresAt: now + 320,
            });
        } else if (player.weaponClass === "shield-sword") {
            // Archetype: Pure Team Heal +28% HP, +20 Energy, Cleanse All Debuffs, +35% DEF Aura 5s
            AudioManager.playBuffApply();
            const mates =
                this.coopMode || this.endlessSoloPartner
                    ? Object.values(this.Players || {}).filter(p => p && !p.depleted && p.maze === player.maze)
                    : [player];
            mates.forEach(mate => {
                const healAmt = Math.max(12, Math.round((mate.maxHp || 100) * 0.28));
                mate.hp = Math.min(mate.maxHp || 100, (mate.hp || 0) + healAmt);
                const energyBefore = mate.energy || 0;
                mate.energy = Math.min(mate.maxEnergy || 100, energyBefore + 20);
                mate.poisonTimer = 0;
                mate.poisonTicks = 0;
                mate.poisonDps = 0;
                mate.burnTimer = 0;
                mate.burnUntil = 0;
                mate.slowAttackUntil = 0;
                mate.rootUntil = 0;
                mate.dizzyUntil = 0;
                mate.paralyzeUntil = 0;
                mate.sanctuaryDefUntil = now + 5000;
                this.addCombatPopup(mate.x, mate.y, "hp", healAmt, mate.id);
                const eGain = Math.max(0, Math.round(mate.energy - energyBefore));
                if (eGain > 0) this.addCombatPopup(mate.x + 12, mate.y - 10, "energy", eGain, mate.id);
                this.updatePlayerBuffVfx(mate, mate.marker, now);
            });
            this.skillTelegraphs.push({
                kind: "hero-sanctuary-aura",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 132 + Math.round(rangeBoost * 0.4),
                color: "#34d399",
                createdAt: now,
                expiresAt: now + 620,
            });
        } else if (player.weaponClass === "great-sword") {
            // Archetype: Self-Buff Berserk Stance (+40% ATK, +35% AtkSpd, CC Immune, 10% Lifesteal, 5.5s)
            AudioManager.playBuffApply();
            player.berserkUntil = now + 5500;
            player.slowAttackUntil = 0;
            player.rootUntil = 0;
            player.dizzyUntil = 0;
            player.paralyzeUntil = 0;
            this.updatePlayerBuffVfx(player, player.marker, now);
            this.addCombatPopup(player.x, player.y, "atk", 40, player.id);
            this.skillTelegraphs.push({
                kind: "hero-berserk-aura",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: 86,
                color: "#f97316",
                createdAt: now,
                expiresAt: now + 620,
            });
        } else if (player.weaponClass === "spear-sword") {
            // Archetype: Mobility Piercing Dash (4.5 grid, 165% ATK, Stun 1.8s) + Wind Barrier (18% HP, 5s)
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
            const startX = player.x;
            const startY = player.y;
            const maxDash = 189 + rangeBoost;
            const dashStep = 12;
            const dashSteps = Math.max(1, Math.floor(maxDash / dashStep));
            let curX = startX;
            let curY = startY;
            for (let s = 1; s <= dashSteps; s += 1) {
                const nx = startX + aimX * (s * dashStep);
                const ny = startY + aimY * (s * dashStep);
                if (!this.canOccupy(player.maze, nx, ny, curX, curY)) break;
                curX = nx;
                curY = ny;
            }
            player.x = curX;
            player.y = curY;

            const segDx = curX - startX;
            const segDy = curY - startY;
            const segLenSq = segDx * segDx + segDy * segDy;
            const dashAtk = Math.round(atk * 1.65);
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                const projT = segLenSq > 1 ? Math.max(0, Math.min(1, ((e.x - startX) * segDx + (e.y - startY) * segDy) / segLenSq)) : 0;
                const nearX = startX + segDx * projT;
                const nearY = startY + segDy * projT;
                if (
                    Math.hypot(e.x - nearX, e.y - nearY) <= 42 + (e.aquatic || e.amphibious ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, { x: startX, y: startY, flying: player.flying }, e)
                ) {
                    e.sleepUntil = Math.max(e.sleepUntil || 0, now + 1800);
                    applySkill2Hit(e, dashAtk, 24, aimX, aimY);
                }
            });
            const barrierAmt = Math.max(18, Math.round((player.maxHp || 100) * 0.18));
            player.barrierHp = Math.max(player.barrierHp || 0, barrierAmt);
            player.barrierUntil = now + 5000;
            this.updatePlayerBuffVfx(player, player.marker, now);
            this.skillTelegraphs.push({
                kind: "hero-lightning-dash",
                faction: "player",
                maze: player.maze,
                startX,
                startY,
                x: curX,
                y: curY,
                radius: 42,
                color: "#38bdf8",
                createdAt: now,
                expiresAt: now + 420,
            });
        } else if (player.weaponClass === "archer") {
            // Archetype: Escape Backflip (3 grid away) + Persistent Snare Root Trap + 30% Speed Boost (3s)
            AudioManager.playSwordSwing();
            const originX = player.x;
            const originY = player.y;
            this.skillZones.push({
                id: `zone_${now}_${Math.random().toString(36).slice(2, 6)}`,
                kind: "snare-trap",
                owner: player,
                maze: player.maze,
                x: originX,
                y: originY,
                radius: 68 + Math.round(rangeBoost * 0.25),
                atk: Math.round(atk * 1.25),
                rootMs: 2500,
                slowMs: 3000,
                triggered: false,
                createdAt: now,
                expiresAt: now + 5000,
            });
            let nearestThreat = null;
            let nearestDistSq = Infinity;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                const dSq = (e.x - originX) ** 2 + (e.y - originY) ** 2;
                if (dSq < nearestDistSq) {
                    nearestDistSq = dSq;
                    nearestThreat = e;
                }
            });
            let jumpX = -dx;
            let jumpY = -dy;
            if (nearestThreat) {
                const vx = originX - nearestThreat.x;
                const vy = originY - nearestThreat.y;
                const vLen = Math.hypot(vx, vy);
                if (vLen > 1) {
                    jumpX = vx / vLen;
                    jumpY = vy / vLen;
                }
            }
            const leapDist = 126;
            const leapStep = 10;
            let curX = originX;
            let curY = originY;
            for (let s = 1; s <= Math.floor(leapDist / leapStep); s += 1) {
                const nx = originX + jumpX * (s * leapStep);
                const ny = originY + jumpY * (s * leapStep);
                if (!this.canOccupy(player.maze, nx, ny, curX, curY)) break;
                curX = nx;
                curY = ny;
            }
            player.x = curX;
            player.y = curY;
            player.escapeSpeedUntil = now + 3000;
            this.updatePlayerBuffVfx(player, player.marker, now);
            this.skillTelegraphs.push({
                kind: "hero-snare-leap",
                faction: "player",
                maze: player.maze,
                startX: originX,
                startY: originY,
                x: curX,
                y: curY,
                radius: 68,
                color: "#4ade80",
                createdAt: now,
                expiresAt: now + 420,
            });
        } else if (player.weaponClass === "mage-staff") {
            // Archetype: Persistent Aether Gravity Well (4.5s, pull inward, -45% Slow, periodic DoT, +3 Energy/s)
            AudioManager.playBuffApply();
            const maxCastRange = 252 + rangeBoost;
            let zoneX = autoAimTarget ? autoAimTarget.x : player.x + dx * 168;
            let zoneY = autoAimTarget ? autoAimTarget.y : player.y + dy * 168;
            if (!autoAimTarget && player.maze) {
                const castShot = this.evaluateProjectileCliffShot(player.maze, player.x, player.y, zoneX, zoneY, maxCastRange, {
                    clearanceRadius: 6,
                });
                if (!castShot.canHit && castShot.effectiveMaxRange > 0) {
                    const cDist = Math.min(168, castShot.effectiveMaxRange);
                    zoneX = player.x + dx * cDist;
                    zoneY = player.y + dy * cDist;
                }
            }
            const wellRadius = 120 + Math.round(rangeBoost * 0.5);
            this.skillZones.push({
                id: `zone_${now}_${Math.random().toString(36).slice(2, 6)}`,
                kind: "gravity-well",
                owner: player,
                maze: player.maze,
                x: zoneX,
                y: zoneY,
                radius: wellRadius,
                pullSpeed: 72,
                tickAtk: Math.max(2, Math.round(atk * 0.42)),
                tickIntervalMs: 750,
                nextTickAt: now + 350,
                energyRegenPerSec: 3,
                energyCarry: 0,
                createdAt: now,
                expiresAt: now + 4500,
            });
            this.skillTelegraphs.push({
                kind: "hero-gravity-cast",
                faction: "player",
                maze: player.maze,
                x: zoneX,
                y: zoneY,
                radius: wellRadius,
                color: "#c084fc",
                createdAt: now,
                expiresAt: now + 480,
            });
        } else if (player.weaponClass === "scythe-blade") {
            // Archetype: Mid-Range Curse Pulse (-35% Enemy ATK & Vulnerable +30% DMG 5s) + 95% ATK + Energy Siphon
            AudioManager.playDebuffApply();
            const curseRadius = 210 + rangeBoost;
            const curseAtk = Math.round(atk * 0.95);
            let hitCount = 0;
            enemies.forEach(e => {
                if (!e || e.hp <= 0) return;
                if (
                    Math.hypot(e.x - player.x, e.y - player.y) <= curseRadius + (e.aquatic || e.amphibious ? 14 : 0) &&
                    this.canMeleeAcrossElevation(player.maze, player, e) &&
                    this.canDetectEntity(player.maze, player, e)
                ) {
                    hitCount += 1;
                    e.curseUntil = Math.max(e.curseUntil || 0, now + 5000);
                    applySkill2Hit(e, curseAtk, 16);
                }
            });
            const siphonE = Math.min(24, hitCount > 0 ? 15 + (hitCount - 1) * 3 : 15);
            const beforeE = player.energy || 0;
            player.energy = Math.min(player.maxEnergy || 100, beforeE + siphonE);
            const gainedE = Math.max(0, Math.round(player.energy - beforeE));
            if (gainedE > 0) this.addCombatPopup(player.x, player.y, "energy", gainedE, player.id);
            this.skillTelegraphs.push({
                kind: "hero-eclipse-curse",
                faction: "player",
                maze: player.maze,
                x: player.x,
                y: player.y,
                radius: curseRadius,
                color: "#fb7185",
                createdAt: now,
                expiresAt: now + 520,
            });
        } else if (player.weaponClass === "hammer-guardian") {
            // Archetype: Boomerang Thunder Hammer Projectile (6.5 grid out & return, Taunt 4.5s, Paralyze 1.5s)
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
                kind: "hammer-boomerang",
                assetId: "palu-ksatria",
                faction: "player",
                owner: player,
                maze: player.maze,
                x: clearSpawn ? spawnX : player.x,
                y: clearSpawn ? spawnY : player.y,
                checkOriginX: player.x,
                checkOriginY: player.y,
                dirX: ax,
                dirY: ay,
                speed: 540,
                minRange: 0,
                maxRange: 273 + rangeBoost,
                hitRadius: 26,
                size: 36,
                atk: Math.round(atk * 1.15),
                pierce: true,
                maxHits: 16,
                boomerang: true,
                boomerangPhase: "out",
                tauntMs: 4500,
                paralyzeMs: 1500,
                isFlying: Boolean(autoAimTarget && autoAimTarget.flying),
                aggroOnHit: true,
            });
            this.skillTelegraphs.push({
                kind: "hero-hammer-slam",
                faction: "player",
                maze: player.maze,
                x: player.x + ax * 24,
                y: player.y + ay * 24,
                radius: 54,
                color: "#38bdf8",
                createdAt: now,
                expiresAt: now + 320,
            });
        }

        const displayHost = this.endlessSoloPartner && player.isCpu && this.Players.P1 ? this.Players.P1 : player;
        this.showPlayerNotice(displayHost, `${skill.name}!`);
        this.markStatsDirty();
        this.updateStats();
        this.scheduleEndlessSave(600);
        return true;
    },

    updateSkillZones(delta, now = performance.now()) {
        if (!Array.isArray(this.skillZones) || !this.skillZones.length || !delta || delta <= 0) return;
        for (let i = this.skillZones.length - 1; i >= 0; i -= 1) {
            const zone = this.skillZones[i];
            if (!zone || !zone.owner || zone.owner.depleted || now >= (zone.expiresAt || 0)) {
                this.skillZones.splice(i, 1);
                continue;
            }
            const enemies = this.getEnemies(zone.owner) || [];
            if (zone.kind === "snare-trap" && !zone.triggered) {
                const caught = enemies.filter(
                    e =>
                        e &&
                        e.hp > 0 &&
                        Math.hypot(e.x - zone.x, e.y - zone.y) <= zone.radius + (e.aquatic || e.amphibious ? 14 : 0) &&
                        this.canDetectEntity(zone.maze, { x: zone.x, y: zone.y, flying: false }, e),
                );
                if (caught.length > 0) {
                    zone.triggered = true;
                    zone.expiresAt = Math.min(zone.expiresAt, now + 320);
                    AudioManager.playDebuffApply();
                    caught.forEach(e => {
                        e.rootUntil = Math.max(e.rootUntil || 0, now + (zone.rootMs || 2500));
                        e.slowUntil = Math.max(e.slowUntil || 0, now + (zone.slowMs || 3000));
                        const eDef = Math.round(
                            (e.def || 0) * (e.defBuffUntil > now ? 1.5 : 1) * (e.defBreakUntil > now ? 0.65 : 1),
                        );
                        const matchup = this.getCombatMatchup(zone.owner, e, false);
                        const dmg = this.computeCombatDamage(zone.atk || 14, eDef, matchup.multiplier * (e.curseUntil > now ? 1.3 : 1), 0.24, 1);
                        e.hp = Math.max(0, e.hp - dmg);
                        this.addCombatPopup(e.x, e.y, "enemyDamage", dmg, zone.owner.id, matchup.relation);
                        if (e.hp === 0) this.defeatEnemy(e, zone.owner);
                    });
                }
            } else if (zone.kind === "gravity-well") {
                const distToOwner = Math.hypot((zone.owner.x || 0) - zone.x, (zone.owner.y || 0) - zone.y);
                if (distToOwner <= 168 && !zone.owner.isDowned) {
                    zone.energyCarry = (zone.energyCarry || 0) + (zone.energyRegenPerSec || 3) * delta;
                    if (zone.energyCarry >= 1) {
                        const addE = Math.floor(zone.energyCarry);
                        zone.energyCarry -= addE;
                        zone.owner.energy = Math.min(zone.owner.maxEnergy || 100, (zone.owner.energy || 0) + addE);
                    }
                }
                const shouldTick = now >= (zone.nextTickAt || 0);
                if (shouldTick) {
                    zone.nextTickAt = now + (zone.tickIntervalMs || 750);
                }
                enemies.forEach(e => {
                    if (!e || e.hp <= 0) return;
                    const dx = zone.x - e.x;
                    const dy = zone.y - e.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > zone.radius + (e.aquatic || e.amphibious ? 14 : 0)) return;
                    e.slowUntil = Math.max(e.slowUntil || 0, now + 350);
                    if (dist > 8) {
                        const pull = Math.min(dist - 6, (zone.pullSpeed || 72) * delta);
                        const nx = e.x + (dx / dist) * pull;
                        const ny = e.y + (dy / dist) * pull;
                        if (this.canEnemyOccupy(zone.maze, nx, e.y, e, e.x, e.y)) e.x = nx;
                        if (this.canEnemyOccupy(zone.maze, e.x, ny, e, e.x, e.y)) e.y = ny;
                    }
                    if (shouldTick && e.hp > 0) {
                        const eDef = Math.round(
                            (e.def || 0) * (e.defBuffUntil > now ? 1.5 : 1) * (e.defBreakUntil > now ? 0.65 : 1),
                        );
                        const matchup = this.getCombatMatchup(zone.owner, e, false);
                        const dmg = this.computeCombatDamage(
                            zone.tickAtk || 8,
                            eDef,
                            matchup.multiplier * (e.curseUntil > now ? 1.3 : 1),
                            0.2,
                            1,
                        );
                        e.hp = Math.max(0, e.hp - dmg);
                        this.addCombatPopup(e.x, e.y, "enemyDamage", dmg, zone.owner.id, matchup.relation);
                        if (e.hp === 0) this.defeatEnemy(e, zone.owner);
                    }
                });
            }
        }
    },

    drawSkillZones(context, viewer) {
        if (!Array.isArray(this.skillZones) || !this.skillZones.length) return;
        const maze = viewer && viewer.maze;
        const now = performance.now();
        this.skillZones.forEach(zone => {
            if (!zone || (maze && zone.maze !== maze)) return;
            const rem = Math.max(0, (zone.expiresAt || 0) - now);
            const alpha = Math.min(0.85, Math.max(0.25, rem / 1200));
            context.save();
            context.translate(zone.x, zone.y);
            if (zone.kind === "snare-trap") {
                const pulse = 1 + Math.sin(now * 0.01) * 0.05;
                context.strokeStyle = `rgba(34, 197, 94, ${alpha})`;
                context.fillStyle = `rgba(22, 163, 74, ${(alpha * 0.22).toFixed(3)})`;
                context.lineWidth = 2.6;
                context.setLineDash([7, 5]);
                context.beginPath();
                context.arc(0, 0, zone.radius * pulse, 0, Math.PI * 2);
                context.fill();
                context.stroke();
                context.setLineDash([]);
                for (let b = 0; b < 6; b += 1) {
                    const ang = (Math.PI * 2 * b) / 6 + now * 0.0015;
                    context.beginPath();
                    context.moveTo(Math.cos(ang) * 14, Math.sin(ang) * 14);
                    context.lineTo(Math.cos(ang) * zone.radius * 0.82, Math.sin(ang) * zone.radius * 0.82);
                    context.stroke();
                }
            } else if (zone.kind === "gravity-well") {
                const spin = now * 0.004;
                const grad = context.createRadialGradient(0, 0, 8, 0, 0, zone.radius);
                grad.addColorStop(0, `rgba(168, 85, 247, ${(alpha * 0.45).toFixed(3)})`);
                grad.addColorStop(0.65, `rgba(126, 34, 206, ${(alpha * 0.22).toFixed(3)})`);
                grad.addColorStop(1, "rgba(88, 28, 135, 0)");
                context.fillStyle = grad;
                context.beginPath();
                context.arc(0, 0, zone.radius, 0, Math.PI * 2);
                context.fill();
                context.strokeStyle = `rgba(192, 132, 252, ${alpha})`;
                context.lineWidth = 2.2;
                for (let ring = 0; ring < 3; ring += 1) {
                    const rr = zone.radius * (0.38 + ring * 0.26);
                    context.beginPath();
                    context.arc(0, 0, rr, spin + ring * 1.4, spin + ring * 1.4 + Math.PI * 1.35);
                    context.stroke();
                }
            }
            context.restore();
        });
    },

    getWeaponStrikeSpec(weaponClass, evoTier = 0) {
        let minForward = -6;
        let minRangeGrid = 0;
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
            minRangeGrid = 3;
            minForward = 126; // minimal 3 grids
            maxForward = 420; // maksimal 10 grids
            maxLateral = 26;
            engageRange = 420;
        } else if (weaponClass === "mage-staff") {
            minRangeGrid = 2;
            minForward = 84; // minimal 2 grids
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
        return { minRangeGrid, minForward, maxForward, maxLateral, engageRange, pierceCount };
    },

    orientPlayerToward(player, targetX, targetY) {
        if (!player) return "down";
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        if (Math.hypot(dx, dy) < 1) return player.facing || "down";
        player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        return player.facing;
    },

    findAutoAimTarget(player, maxRange = 92, minRange = 0, allowOverWater = false, strictMinRange = false) {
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
            const isWaterFoe = Boolean(enemy.aquatic || enemy.amphibious);
            const effectiveOverWater = allowOverWater || isWaterFoe || Boolean(enemy.flying);
            const isFlyingPair = Boolean(player.flying || enemy.flying);
            const highGround = this.getHighGroundCombatBonus(player.maze, player, enemy);
            const effectiveMaxRange =
                maxRange + (isWaterFoe ? 14 : 0) + (allowOverWater ? 0 : highGround.reachBonus);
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
                        isFlying: isFlyingPair,
                        allowOverWater: effectiveOverWater,
                        sourceEntity: player,
                        targetEntity: enemy,
                        ignoreStartCell: Boolean(player.flying || player.aquatic || player.amphibious),
                        ignoreEndCell: Boolean(enemy.flying || enemy.aquatic || enemy.amphibious),
                        clearanceRadius: 6,
                    },
                );
                if (!cliffShot.canHit) continue;
            } else {
                if (!this.canMeleeAcrossElevation(player.maze, player, enemy)) continue;
                if (!this.canDetectEntity(player.maze, player, enemy)) continue;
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
        return strictMinRange ? bestInBand : bestInBand || closestAny;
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
            const skillSpd =
                (entity.skillSpeedBoostUntil && entity.skillSpeedBoostUntil > now ? 0.1 : 0) +
                (entity.escapeSpeedUntil && entity.escapeSpeedUntil > now ? 0.1 : 0);
            return Math.max(0, Math.min(0.95, base + spdBuff + skillSpd));
        }
        const baseEnemyDodge = entity.dodge !== undefined ? entity.dodge : 0.1;
        const slowPenalty = entity.slowUntil && entity.slowUntil > now ? 0.5 : 1;
        return Math.max(0, Math.min(0.55, baseEnemyDodge * slowPenalty));
    },

    computeProjectileDodgeChance(proj, defender, now = performance.now()) {
        const defDodge = this.getEntityEffectiveDodge(defender, now);
        if (defDodge <= 0) return 0;
        const atkAcc = proj && proj.accuracy != null ? proj.accuracy : 0.85;
        return Math.max(0.05, Math.min(0.95, defDodge - (atkAcc - 0.85) * 0.85));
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
            minRange: Math.max(0, Number(spec.minRange) || 0),
            maxRange: spec.maxRange || 360,
            hitRadius: spec.hitRadius || 18,
            wallRadius,
            size,
            atk: spec.atk || 14,
            accuracy: resolvedAccuracy,
            pierce: Boolean(spec.pierce),
            maxHits: spec.maxHits || 0,
            slowMs: spec.slowMs || 0,
            defBreakMs: spec.defBreakMs || 0,
            poisonMs: spec.poisonMs || 0,
            poisonAtk: spec.poisonAtk || 0,
            tauntMs: spec.tauntMs || 0,
            paralyzeMs: spec.paralyzeMs || 0,
            boomerang: Boolean(spec.boomerang),
            boomerangPhase: spec.boomerangPhase || "out",
            boomerangReturnHitIds: spec.boomerang ? new Set() : null,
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
                const projClearOpts = proj.isFlying ? { allowOverFlying: true } : null;
                if (!this.isProjectileCircleClear(projMaze, proj.x, proj.y, wallRadius, true, projClearOpts)) {
                    if (proj.boomerang && proj.boomerangPhase === "out" && proj.owner && !proj.owner.depleted) {
                        proj.boomerangPhase = "return";
                    } else {
                        list.splice(i, 1);
                        continue;
                    }
                }
                const isReturningBoomerang = Boolean(proj.boomerang && proj.boomerangPhase === "return");
                if (isReturningBoomerang) {
                    if (!proj.owner || proj.owner.depleted || proj.owner.maze !== projMaze) {
                        list.splice(i, 1);
                        continue;
                    }
                    const bx = proj.owner.x - proj.x;
                    const by = proj.owner.y - proj.y;
                    const bDist = Math.hypot(bx, by);
                    if (bDist <= 24) {
                        list.splice(i, 1);
                        continue;
                    }
                    proj.dirX = bx / bDist;
                    proj.dirY = by / bDist;
                }
                const totalStep = (proj.speed || 420) * (isReturningBoomerang ? 1.15 : 1) * delta;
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
                    if (proj.kind === "goblin-rock" || proj.kind === "hammer-boomerang") {
                        proj.spinAngle += (delta * (proj.kind === "hammer-boomerang" ? 24 : 11)) / steps;
                    }

                    if (proj.boomerang && proj.boomerangPhase === "return" && proj.owner) {
                        if (Math.hypot(proj.owner.x - proj.x, proj.owner.y - proj.y) <= 24) {
                            done = true;
                            break;
                        }
                    }

                    const nextTx = Math.floor(proj.x / 42);
                    const nextTy = Math.floor(proj.y / 42);
                    const cornerBlocked =
                        nextTx !== prevTx &&
                        nextTy !== prevTy &&
                        (this.isLosTileBlocked(projMaze, prevTx, nextTy, true, projClearOpts) ||
                            this.isLosTileBlocked(projMaze, nextTx, prevTy, true, projClearOpts));

                    const reachedWallOrRange =
                        (proj.boomerangPhase !== "return" && proj.traveled >= proj.maxRange) ||
                        cornerBlocked ||
                        this.isLosTileBlocked(projMaze, nextTx, nextTy, true, projClearOpts) ||
                        !this.isProjectileCircleClear(projMaze, proj.x, proj.y, wallRadius, true, projClearOpts);

                    if (reachedWallOrRange) {
                        if (proj.boomerang && proj.boomerangPhase === "out" && proj.owner && !proj.owner.depleted) {
                            proj.boomerangPhase = "return";
                            proj.x -= proj.dirX * stepLen;
                            proj.y -= proj.dirY * stepLen;
                            break;
                        }
                        done = true;
                        break;
                    }
                    if (!proj.isFlying && !proj.boomerang && projMaze && projMaze.elevation) {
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
                        const activeHitSet =
                            proj.boomerang && proj.boomerangPhase === "return" ? proj.boomerangReturnHitIds : proj.hitIds;
                        if (enemies && enemies.length) {
                            const nowDodgeCheck = performance.now();
                            for (let eIdx = 0; eIdx < enemies.length; eIdx += 1) {
                                const enemy = enemies[eIdx];
                                if (!enemy || enemy.hp <= 0) continue;
                                if (proj.minRange > 0 && Math.hypot(enemy.x - proj.originX, enemy.y - proj.originY) < proj.minRange) {
                                    continue;
                                }
                                if (proj.dodgedIds && proj.dodgedIds.has(enemy.id)) continue;
                                if (proj.pierce && activeHitSet && activeHitSet.has(enemy.id)) continue;
                                const dx = enemy.x - proj.x;
                                const dy = enemy.y - proj.y;
                                const hitLosOpts = {
                                    allowOverFlying: Boolean(proj.isFlying || enemy.flying),
                                    sourceEntity: proj.owner || proj.sourceEnemy,
                                    targetEntity: enemy,
                                    ignoreEndCell: Boolean(enemy.flying || enemy.aquatic || enemy.amphibious),
                                };
                                const cliffOriginX = proj.boomerangPhase === "return" ? proj.x : proj.originX;
                                const cliffOriginY = proj.boomerangPhase === "return" ? proj.y : proj.originY;
                                if (
                                    dx * dx + dy * dy <= enemyHitRSq &&
                                    this.hasLineOfSight(projMaze, proj.x, proj.y, enemy.x, enemy.y, true, 6, hitLosOpts) &&
                                    this.evaluateProjectileCliffShot(
                                        projMaze,
                                        cliffOriginX,
                                        cliffOriginY,
                                        enemy.x,
                                        enemy.y,
                                        (proj.maxRange || 360) + 48,
                                        {
                                            isFlying: Boolean(proj.isFlying || enemy.flying),
                                            groundHugging: Boolean(proj.groundHugging),
                                            sourceEntity: proj.owner || proj.sourceEnemy,
                                            targetEntity: enemy,
                                            ignoreStartCell: proj.boomerangPhase === "return",
                                            ignoreEndCell: Boolean(enemy.flying || enemy.aquatic || enemy.amphibious),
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
                                if (proj.pierce && activeHitSet) activeHitSet.add(hitEnemy.id);
                                const enemyDef = Math.round(
                                    (hitEnemy.def || 0) *
                                        (hitEnemy.defBuffUntil > nowTime ? 1.5 : 1) *
                                        (hitEnemy.defBreakUntil > nowTime ? 0.65 : 1),
                                );
                                const matchup = this.getCombatMatchup(attacker, hitEnemy, false);
                                const curseMult = hitEnemy.curseUntil > nowTime ? 1.3 : 1;
                                const damage = this.computeCombatDamage(
                                    proj.atk || 14,
                                    enemyDef,
                                    matchup.multiplier * curseMult,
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
                                if (proj.defBreakMs > 0) {
                                    hitEnemy.defBreakUntil = Math.max(hitEnemy.defBreakUntil || 0, nowTime + proj.defBreakMs);
                                }
                                if (proj.poisonMs > 0) {
                                    hitEnemy.poisonUntil = Math.max(hitEnemy.poisonUntil || 0, nowTime + proj.poisonMs);
                                    hitEnemy.poisonDps = Math.max(hitEnemy.poisonDps || 0, proj.poisonAtk || 2);
                                    hitEnemy.poisonOwner = attacker || hitEnemy.poisonOwner || null;
                                    if (!hitEnemy.poisonNextTickAt) hitEnemy.poisonNextTickAt = nowTime + 650;
                                }
                                if (proj.tauntMs > 0 && attacker) {
                                    hitEnemy.tauntTarget = attacker;
                                    hitEnemy.tauntUntil = Math.max(hitEnemy.tauntUntil || 0, nowTime + proj.tauntMs);
                                }
                                if (
                                    proj.paralyzeMs > 0 &&
                                    (!proj.boomerang || proj.boomerangPhase === "return" || proj.traveled >= (proj.maxRange || 273) * 0.72)
                                ) {
                                    hitEnemy.paralyzeUntil = Math.max(hitEnemy.paralyzeUntil || 0, nowTime + proj.paralyzeMs);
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
                                            const adjDef = Math.round(
                                                (adj.def || 0) *
                                                    (adj.defBuffUntil > nowTime ? 1.5 : 1) *
                                                    (adj.defBreakUntil > nowTime ? 0.65 : 1),
                                            );
                                            const adjMatch = this.getCombatMatchup(attacker, adj, false);
                                            const adjCurse = adj.curseUntil > nowTime ? 1.3 : 1;
                                            const splashDmg = this.computeCombatDamage(
                                                splashAtk,
                                                adjDef,
                                                adjMatch.multiplier * adjCurse,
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
                            if (!proj.boomerang && (!proj.pierce || (proj.maxHits > 0 && activeHitSet && activeHitSet.size >= proj.maxHits))) {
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
                                const enemyProjLosOpts = {
                                    allowOverFlying: Boolean(proj.isFlying || p.flying),
                                    sourceEntity: proj.sourceEnemy,
                                    targetEntity: p,
                                    ignoreStartCell: Boolean(proj.sourceEnemy && (proj.sourceEnemy.flying || proj.sourceEnemy.aquatic || proj.sourceEnemy.amphibious)),
                                    ignoreEndCell: Boolean(p.flying || p.aquatic || p.amphibious),
                                };
                                if (
                                    dx * dx + dy * dy <= playerHitRSq &&
                                    this.hasLineOfSight(projMaze, proj.x, proj.y, p.x, p.y, true, 6, enemyProjLosOpts) &&
                                    this.evaluateProjectileCliffShot(
                                        projMaze,
                                        proj.originX,
                                        proj.originY,
                                        p.x,
                                        p.y,
                                        (proj.maxRange || 360) + 28,
                                        {
                                            isFlying: Boolean(proj.isFlying || p.flying),
                                            groundHugging: Boolean(proj.groundHugging),
                                            sourceEntity: proj.sourceEnemy,
                                            targetEntity: p,
                                            ignoreStartCell: enemyProjLosOpts.ignoreStartCell,
                                            ignoreEndCell: enemyProjLosOpts.ignoreEndCell,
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
            } else if (proj.kind === "shadow-dagger") {
                context.rotate(angle);
                context.strokeStyle = "rgba(45, 212, 191, 0.72)";
                context.lineWidth = 3.2;
                context.beginPath();
                context.moveTo(-size * 0.8, 0);
                context.lineTo(-size * 0.1, 0);
                context.stroke();
                context.fillStyle = "#99f6e4";
                context.beginPath();
                context.moveTo(size * 0.55, 0);
                context.lineTo(-size * 0.25, -5);
                context.lineTo(-size * 0.1, 0);
                context.lineTo(-size * 0.25, 5);
                context.closePath();
                context.fill();
                context.restore();
                continue;
            } else if (proj.kind === "hammer-boomerang") {
                context.strokeStyle = "rgba(56, 189, 248, 0.6)";
                context.lineWidth = 2.6;
                context.beginPath();
                context.arc(0, 0, size * 0.62, 0, Math.PI * 1.4);
                context.stroke();
                context.rotate(proj.spinAngle || angle);
                context.fillStyle = "#0ea5e9";
                context.fillRect(-size * 0.35, -size * 0.24, size * 0.7, size * 0.48);
                context.fillStyle = "#bae6fd";
                context.fillRect(-size * 0.1, -size * 0.36, size * 0.2, size * 0.72);
                context.restore();
                continue;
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

});
