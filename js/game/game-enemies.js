/**
 * Enemy Spawning, BFS Steering, Enemy AI & Telegraph VFX.
 */
Object.assign(Game, {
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
        if (typeof this.updateSkillZones === "function") {
            this.updateSkillZones(delta, now);
        }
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
                } else if (tg.kind === "min-range-warning") {
                    context.strokeStyle = tg.color || "#f59e0b";
                    context.lineWidth = 2.2;
                    context.setLineDash([7, 5]);
                    context.beginPath();
                    context.arc(tg.x, tg.y, tg.radius || 84, 0, Math.PI * 2);
                    context.stroke();
                    context.setLineDash([]);
                    context.globalAlpha = (1 - prog) * 0.14;
                    context.fill();
                } else if (tg.kind === "hero-sanctuary-aura" || tg.kind === "hero-berserk-aura" || tg.kind === "hero-eclipse-curse") {
                    const r = (tg.radius || 96) * (0.45 + prog * 0.55);
                    context.lineWidth = 3.5;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, 0, Math.PI * 2);
                    context.stroke();
                    context.globalAlpha = (1 - prog) * 0.22;
                    context.fill();
                } else if (tg.kind === "hero-lightning-dash" || tg.kind === "hero-snare-leap") {
                    context.lineWidth = tg.kind === "hero-lightning-dash" ? 8 * (1 - prog * 0.5) : 3.5;
                    if (tg.kind === "hero-snare-leap") context.setLineDash([6, 4]);
                    context.beginPath();
                    context.moveTo(tg.startX ?? tg.x, tg.startY ?? tg.y);
                    context.lineTo(tg.x, tg.y);
                    context.stroke();
                    context.setLineDash([]);
                } else if (tg.kind === "hero-gravity-cast") {
                    const r = (tg.radius || 120) * (1 - prog * 0.25);
                    context.lineWidth = 3;
                    context.beginPath();
                    context.arc(tg.x, tg.y, r, 0, Math.PI * 2);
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

            // Enemy Poison DoT ticks (poisonTicks or poisonUntil)
            if ((enemy.poisonTicks && enemy.poisonTicks > 0) || (enemy.poisonUntil && enemy.poisonUntil > now)) {
                enemy.poisonTimer = (enemy.poisonTimer || 0) + delta;
                if (enemy.poisonTimer >= 0.9) {
                    enemy.poisonTimer -= 0.9;
                    if (enemy.poisonTicks && enemy.poisonTicks > 0) enemy.poisonTicks -= 1;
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

            if (enemy.sleepUntil > now || enemy.paralyzeUntil > now) {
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
                    enemy.amphibious ||
                    abilityType === "throw_rock_dizzy" ||
                    abilityType === "root_thrust_paralyze" ||
                    abilityType === "eagle_dive" ||
                    abilityType === "croc_jaw_clamp",
            );
            const enemyTx = Math.floor(enemy.x / 42);
            const enemyTy = Math.floor(enemy.y / 42);

            let targetPlayer = null;
            let targetDist = Infinity;

            // Prioritize Taunt target first, then Aggro target within this arena's valid players
            if (
                enemy.tauntUntil > now &&
                enemy.tauntTarget &&
                !enemy.tauntTarget.depleted &&
                !enemy.tauntTarget.isDowned &&
                !enemy.tauntTarget.transitioning &&
                !enemy.tauntTarget.enteredPortal &&
                validTargets.includes(enemy.tauntTarget)
            ) {
                targetPlayer = enemy.tauntTarget;
                targetDist = Math.hypot(targetPlayer.x - enemy.x, targetPlayer.y - enemy.y);
            } else if (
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
                            {
                                allowOverFlying: Boolean(enemy.flying || p.flying),
                                sourceEntity: enemy,
                                targetEntity: p,
                                ignoreStartCell: Boolean(enemy.flying || enemy.aquatic || enemy.amphibious),
                            },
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
                const enemySlowMult = enemy.slowUntil > now ? 0.55 : 1;
                const moveDist = 45 * enemy.speed * enemySlowMult * this.getEnemyTerrainSpeedMult(enemy, targetMaze) * delta;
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
            if (
                targetDist < meleeReach &&
                canMeleeNow &&
                !(enemy.noHills && pElev > 0) &&
                (!enemy.hitCooldown || now > enemy.hitCooldown) &&
                this.canDetectEntity(targetMaze, enemy, targetPlayer)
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
        def = Math.round(def * this.getActiveBuffMultiplier(player, "def", now) * (player.sanctuaryDefUntil > now ? 1.35 : 1));
        const curseAtkMult = enemy && enemy.curseUntil > now ? 0.65 : 1;
        const sourceAtk = ((enemy && enemy.atk) || 16) * curseAtkMult;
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

        if (!(player.statusImmune || player.berserkUntil > now) && ability && ability.effect && ability.effect !== "none") {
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
        def = Math.round(def * this.getActiveBuffMultiplier(player, "def", now) * (player.sanctuaryDefUntil > now ? 1.35 : 1));
        const matchup = this.getCombatMatchup(player, enemy, true);
        const curseAtkMult = enemy && enemy.curseUntil > now ? 0.65 : 1;
        const rawDamage = this.computeCombatDamage(Math.round((enemy.atk || 12) * curseAtkMult), def, matchup.multiplier, 0.22, 2);
        const damage = this.absorbPlayerBarrierDamage(player, rawDamage, now);
        if (damage > 0) {
            player.hp = Math.max(0, (player.hp || 100) - damage);
            this.addCombatPopup(player.x, player.y, "playerDamage", damage, player.id, matchup.relation);
        }
        AudioManager.playEnemyHit();

        // Apply unique enemy attack effects (from evoStage >= 2)
        if (enemy.attackEffect && !(player.statusImmune || player.berserkUntil > now)) {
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
            if (enemy.poisonTicks > 0 || enemy.poisonUntil > now) {
                context.strokeStyle = "#a855f7";
                context.lineWidth = 2;
                context.beginPath();
                context.arc(0, 0, 17 * scale, 0, Math.PI * 2);
                context.stroke();
            }
            if (enemy.defBreakUntil > now) {
                context.strokeStyle = "#2dd4bf";
                context.lineWidth = 2;
                context.setLineDash([4, 3]);
                context.beginPath();
                context.arc(0, 4, 15 * scale, 0, Math.PI * 2);
                context.stroke();
                context.setLineDash([]);
            }
            if (enemy.curseUntil > now) {
                context.strokeStyle = "#f43f5e";
                context.lineWidth = 2;
                context.beginPath();
                context.arc(0, 2, 18 * scale, 0, Math.PI * 2);
                context.stroke();
            }
            if (enemy.tauntUntil > now) {
                context.strokeStyle = "#38bdf8";
                context.lineWidth = 2.2;
                context.beginPath();
                context.arc(0, 0, 20 * scale, 0, Math.PI * 2);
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

});
