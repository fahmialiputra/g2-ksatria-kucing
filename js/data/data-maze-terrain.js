/**
 * Procedural Maze Generator, Offscreen Terrain Cache & Time-Trial/Endless Maps.
 */
Object.assign(GameData, {
    /**
     * Connect open clearings with narrow trails, leaving forest pockets as natural barriers.
     * Supports custom options: { coopMode: boolean, gameMode: string, difficultyStars: number, biomeKey: string }
     */
    generateThemedMaze(
        level,
        seed = Math.floor(Math.random() * 0xffffffff),
        size = this.getStageGridSize(level),
        options = {},
    ) {
        const themes = [
            {
                name: "Hutan Tropis",
                biomeKey: "tropical",
                ground: "#315b3b",
                groundHigh: "#477b51",
                wall: "#17412d",
                trim: "#74a65c",
                accent: "#f1b85b",
                water: "#1d4ed8",
                waterDeep: "#1e3a8a",
                waterFoam: "#93c5fd",
                bridgeWood: "#78350f",
                bridgeRailing: "#a16207",
                cliffStone: "#44403c",
                cliffHighlight: "#a8a29e",
                rampColor: "#d6d3d1",
            },
            {
                name: "Hutan Lumut",
                biomeKey: "moss_basin",
                ground: "#526447",
                groundHigh: "#6c825d",
                wall: "#314b36",
                trim: "#9ab76b",
                accent: "#e8c879",
                water: "#0f766e",
                waterDeep: "#134e4a",
                waterFoam: "#99f6e4",
                bridgeWood: "#713f12",
                bridgeRailing: "#a16207",
                cliffStone: "#3f4f44",
                cliffHighlight: "#cbd5e1",
                rampColor: "#e2e8f0",
            },
            {
                name: "Hutan Rawa",
                biomeKey: "swamp",
                ground: "#465b4d",
                groundHigh: "#5d7665",
                wall: "#263f3b",
                trim: "#7fa38a",
                accent: "#d8b567",
                water: "#0369a1",
                waterDeep: "#0c4a6e",
                waterFoam: "#7dd3fc",
                bridgeWood: "#582f0e",
                bridgeRailing: "#b45309",
                cliffStone: "#334155",
                cliffHighlight: "#94a3b8",
                rampColor: "#cbd5e1",
            },
            {
                name: "Hutan Lereng",
                biomeKey: "highland",
                ground: "#665c47",
                groundHigh: "#877a5e",
                wall: "#4d483b",
                trim: "#b7a16d",
                accent: "#e8c879",
                water: "#2563eb",
                waterDeep: "#1e3a8a",
                waterFoam: "#bfdbfe",
                bridgeWood: "#7c2d12",
                bridgeRailing: "#9a3412",
                cliffStone: "#57534e",
                cliffHighlight: "#e7e5e4",
                rampColor: "#e7e5e4",
            },
            {
                name: "Hutan Bambu",
                biomeKey: "bamboo_grove",
                ground: "#3d5b3e",
                groundHigh: "#547c55",
                wall: "#24432f",
                trim: "#95b85d",
                accent: "#f0ce72",
                water: "#0284c7",
                waterDeep: "#075985",
                waterFoam: "#bae6fd",
                bridgeWood: "#854d0e",
                bridgeRailing: "#b45309",
                cliffStone: "#3f6212",
                cliffHighlight: "#bef264",
                rampColor: "#ecfccb",
            },
        ];

        if (typeof size === "object" && size !== null) {
            options = size;
            size = this.getStageGridSize(level);
        }
        const coopMode = Boolean(options.coopMode);
        const gameMode = options.gameMode || "normal";
        const difficultyStars = Math.max(1, Math.min(5, Number(options.difficultyStars) || 1));

        // Non-endless Coop Arena is made wider (+25% to +35% area, +4 grid cells)
        if (coopMode && gameMode !== "endless") {
            size += 4;
        }
        size = Math.min(52, Math.max(30, Math.floor(size)));
        const normalizedSeed = seed >>> 0;
        const rng = this.createRng((normalizedSeed + level * 7919) >>> 0);
        const geologyRng = this.createRng((normalizedSeed + level * 104729 + 0x6d2b79f5) >>> 0);
        const pickedRandomTheme = themes[Math.floor(rng() * themes.length)];
        const theme =
            options.biomeKey && themes.find(t => t.biomeKey === options.biomeKey)
                ? themes.find(t => t.biomeKey === options.biomeKey)
                : pickedRandomTheme;
        const biomeKey = theme.biomeKey || "tropical";

        const total = size * size;
        const geologyInterior = [];
        for (let y = 2; y < size - 2; y += 1) {
            for (let x = 2; x < size - 2; x += 1) {
                geologyInterior.push(y * size + x);
            }
        }
        const hasCustomWaterPercent =
            options.waterPercent !== undefined && options.waterPercent !== null && options.waterPercent !== "";
        const waterTargetPercent = hasCustomWaterPercent
            ? Math.max(0, Math.min(75, Math.round(Number(options.waterPercent) / 5) * 5))
            : Math.floor(geologyRng() * 16) * 5;
        const hillTargetPercent = [25, 50, 75][Math.floor(geologyRng() * 3)];
        const waterTargetCount =
            waterTargetPercent <= 0 ? 0 : Math.round((geologyInterior.length * waterTargetPercent) / 100);
        const sampleNoiseLayer = fieldSize => {
            const fieldPoints = Array.from({ length: fieldSize * fieldSize }, () => geologyRng());
            const layer = new Float32Array(total);
            for (let y = 0; y < size; y += 1) {
                const gy = (y / Math.max(1, size - 1)) * (fieldSize - 1);
                const y0 = Math.floor(gy);
                const y1 = Math.min(fieldSize - 1, y0 + 1);
                const fy = gy - y0;
                for (let x = 0; x < size; x += 1) {
                    const gx = (x / Math.max(1, size - 1)) * (fieldSize - 1);
                    const x0 = Math.floor(gx);
                    const x1 = Math.min(fieldSize - 1, x0 + 1);
                    const fx = gx - x0;
                    const top = fieldPoints[y0 * fieldSize + x0] * (1 - fx) + fieldPoints[y0 * fieldSize + x1] * fx;
                    const bottom = fieldPoints[y1 * fieldSize + x0] * (1 - fx) + fieldPoints[y1 * fieldSize + x1] * fx;
                    layer[y * size + x] = top * (1 - fy) + bottom * fy;
                }
            }
            return layer;
        };
        const createTerrainField = () => {
            const macro = sampleNoiseLayer(4);
            const detail = sampleNoiseLayer(9);
            const field = new Float32Array(total);
            for (let idx = 0; idx < total; idx += 1) {
                field[idx] = macro[idx] * 0.68 + detail[idx] * 0.32;
            }
            return field;
        };
        const waterField = createTerrainField();
        const hillField = createTerrainField();
        const selectLowestPriority = (indices, priority) => {
            let selected = -1;
            let lowest = Infinity;
            for (const idx of indices) {
                if (priority[idx] < lowest || (priority[idx] === lowest && idx < selected)) {
                    selected = idx;
                    lowest = priority[idx];
                }
            }
            return selected;
        };
        const walkable = new Uint8Array(total);
        const elevation = new Uint8Array(total);
        const rampCells = new Set();
        const rampDirections = new Map();
        const swampIslandMask = new Uint8Array(total);
        let outsideMask = new Uint8Array(total);
        const rooms = [];
        const carveRoom = (cx, cy, width, height, markIsland = false) => {
            const x = Math.max(2, Math.min(size - width - 2, cx - Math.floor(width / 2)));
            const y = Math.max(2, Math.min(size - height - 2, cy - Math.floor(height / 2)));
            const room = { x, y, width, height, cx: x + Math.floor(width / 2), cy: y + Math.floor(height / 2) };
            for (let row = y; row < y + height; row += 1) {
                walkable.fill(1, row * size + x, row * size + x + width);
                if (markIsland) {
                    swampIslandMask.fill(1, row * size + x, row * size + x + width);
                }
            }
            rooms.push(room);
            return room;
        };
        const carveCorridor = (from, to, width) => {
            const carve = (x, y) => {
                const radius = Math.floor(width / 2);
                for (let offset = -radius; offset <= radius; offset += 1) {
                    const cx = x + (rng() < 0.5 ? offset : 0);
                    const cy = y + (rng() < 0.5 ? offset : 0);
                    if (cx > 1 && cy > 1 && cx < size - 2 && cy < size - 2) walkable[cy * size + cx] = 1;
                }
            };
            let x = from.cx;
            let y = from.cy;
            const horizontalFirst = rng() < 0.5;
            const walkX = () => {
                while (x !== to.cx) {
                    x += Math.sign(to.cx - x);
                    carve(x, y);
                }
            };
            const walkY = () => {
                while (y !== to.cy) {
                    y += Math.sign(to.cy - y);
                    carve(x, y);
                }
            };
            if (horizontalFirst) {
                walkX();
                walkY();
            } else {
                walkY();
                walkX();
            }
        };
        const carveThinLine = (x1, y1, x2, y2, horizontalFirst = true) => {
            let x = Math.max(2, Math.min(size - 3, x1));
            let y = Math.max(2, Math.min(size - 3, y1));
            const tx = Math.max(2, Math.min(size - 3, x2));
            const ty = Math.max(2, Math.min(size - 3, y2));
            walkable[y * size + x] = 1;
            const moveX = () => {
                while (x !== tx) {
                    x += Math.sign(tx - x);
                    walkable[y * size + x] = 1;
                }
            };
            const moveY = () => {
                while (y !== ty) {
                    y += Math.sign(ty - y);
                    walkable[y * size + x] = 1;
                }
            };
            if (horizontalFirst) {
                moveX();
                moveY();
            } else {
                moveY();
                moveX();
            }
        };

        const first = carveRoom(Math.floor(size / 2), Math.floor(size / 2), 5, 5, true);
        if (biomeKey === "swamp") {
            const islandAnchors = [
                [Math.floor(size * 0.2), Math.floor(size * 0.2), 4, 4],
                [Math.floor(size * 0.78), Math.floor(size * 0.22), 4, 4],
                [Math.floor(size * 0.22), Math.floor(size * 0.78), 4, 4],
                [Math.floor(size * 0.78), Math.floor(size * 0.78), 4, 4],
                [Math.floor(size * 0.5), Math.floor(size * 0.18), 3, 3],
                [Math.floor(size * 0.5), Math.floor(size * 0.82), 3, 3],
                [Math.floor(size * 0.18), Math.floor(size * 0.5), 3, 3],
                [Math.floor(size * 0.82), Math.floor(size * 0.5), 3, 3],
            ];
            islandAnchors.forEach(([ax, ay, aw, ah]) => {
                const jx = Math.max(3, Math.min(size - 5, ax + Math.floor(rng() * 3) - 1));
                const jy = Math.max(3, Math.min(size - 5, ay + Math.floor(rng() * 3) - 1));
                carveRoom(jx, jy, aw, ah, true);
            });
            const crossX = Math.min(size - 5, first.cx + 5);
            const crossY = Math.min(size - 5, first.cy + 5);
            carveThinLine(crossX - 5, crossY, crossX + 5, crossY, true);
            carveThinLine(crossX, crossY - 5, crossX, crossY + 5, false);
            carveThinLine(first.cx, first.cy, crossX, crossY, rng() < 0.5);
            for (let i = 1; i < rooms.length; i += 1) {
                const rm = rooms[i];
                const anchor = i % 2 === 0 ? { cx: crossX, cy: crossY } : rooms[i - 1];
                carveThinLine(anchor.cx, anchor.cy, rm.cx, rm.cy, i % 3 !== 0);
            }
        } else {
            const roomCount = Math.ceil(size / 2.8);
            for (let index = 1; index < roomCount; index += 1) {
                const width = 3 + Math.floor(rng() * Math.min(7, Math.floor(size / 6)));
                const height = 3 + Math.floor(rng() * Math.min(7, Math.floor(size / 6)));
                const room = carveRoom(
                    2 + Math.floor(rng() * (size - 4)),
                    2 + Math.floor(rng() * (size - 4)),
                    width,
                    height,
                );
                const previousRoom = rooms[index - 1];
                carveCorridor(previousRoom, room, biomeKey === "highland" ? 2 + Math.floor(rng() * 2) : 1 + Math.floor(rng() * 3));
                if (index > 2 && rng() < 0.28) {
                    carveCorridor(rooms[Math.floor(rng() * (index - 1))], room, 1);
                }
            }
        }

        const startIndex = first.cy * size + first.cx;
        const distance = new Int32Array(total).fill(-1);
        const previous = new Array(total).fill(-1);
        const breadthFirst = [startIndex];
        distance[startIndex] = 0;
        for (let cursor = 0; cursor < breadthFirst.length; cursor += 1) {
            const current = breadthFirst[cursor];
            const x = current % size;
            const y = Math.floor(current / size);
            [
                y > 0 ? current - size : -1,
                x < size - 1 ? current + 1 : -1,
                y < size - 1 ? current + size : -1,
                x > 0 ? current - 1 : -1,
            ]
                .filter(next => next >= 0 && walkable[next])
                .forEach(next => {
                    if (distance[next] === -1) {
                        distance[next] = distance[current] + 1;
                        previous[next] = current;
                        breadthFirst.push(next);
                    }
                });
        }

        const candidates = Array.from({ length: total }, (_, index) => index)
            .filter(index => index !== startIndex && distance[index] >= 0 && (biomeKey !== "swamp" || swampIslandMask[index]))
            .sort((a, b) => distance[b] - distance[a]);
        let goalIndex = candidates[0] !== undefined ? candidates[0] : startIndex;
        const route = [];
        for (let index = goalIndex; index !== -1; index = previous[index]) route.push(index);
        route.reverse();
        let routeSet = new Set(route);

        // =========================================================================
        // RIVER, BRANCH, SWAMP BASIN & PERPENDICULAR BRIDGES (Categories f, g, h)
        // Keep river off the central spawn room & never bisect corridors without bridges.
        // Skipped completely when waterTargetPercent === 0 (100% land arena).
        // =========================================================================
        const riverCells = new Map();
        const bridgeCells = new Map();
        const riverWidth = Math.min(2, Math.max(1, (level % 2) + 1));
        const riverIsHorizontal = level % 2 === 0;

        const pickSafeRiverCoord = centerCoord => {
            const rawCoord = Math.floor(size * (0.28 + rng() * 0.44));
            if (Math.abs(rawCoord - centerCoord) <= 3 || Math.abs(rawCoord + riverWidth - 1 - centerCoord) <= 3) {
                return rng() < 0.5
                    ? Math.max(4, centerCoord - 4 - riverWidth)
                    : Math.min(size - 5 - riverWidth, centerCoord + 4);
            }
            return Math.max(4, Math.min(size - 5 - riverWidth, rawCoord));
        };
        const riverBaseY = pickSafeRiverCoord(first.cy);
        const riverBaseX = pickSafeRiverCoord(first.cx);

        const placeBridgeSegment = (crossingX, crossingY, isHorizontalRiver) => {
            if (isHorizontalRiver) {
                const cx = Math.max(1, Math.min(size - 2, crossingX));
                for (let rw = 0; rw < riverWidth; rw += 1) {
                    const by = crossingY + rw;
                    if (by <= 0 || by >= size - 1) continue;
                    const idx = by * size + cx;
                    let bKind = "bridge-single-v";
                    if (riverWidth === 2) {
                        bKind = rw === 0 ? "bridge-edge-n" : "bridge-edge-s";
                    }
                    bridgeCells.set(idx, bKind);
                    walkable[idx] = 1;
                }
                const northBank = (crossingY - 1) * size + cx;
                const southBank = (crossingY + riverWidth) * size + cx;
                if (crossingY - 1 > 0 && (!riverCells.has(northBank) || bridgeCells.has(northBank))) walkable[northBank] = 1;
                if (crossingY + riverWidth < size - 1 && (!riverCells.has(southBank) || bridgeCells.has(southBank))) walkable[southBank] = 1;
            } else {
                const cy = Math.max(1, Math.min(size - 2, crossingY));
                for (let rw = 0; rw < riverWidth; rw += 1) {
                    const bx = crossingX + rw;
                    if (bx <= 0 || bx >= size - 1) continue;
                    const idx = cy * size + bx;
                    let bKind = "bridge-single-h";
                    if (riverWidth === 2) {
                        bKind = rw === 0 ? "bridge-edge-w" : "bridge-edge-e";
                    }
                    bridgeCells.set(idx, bKind);
                    walkable[idx] = 1;
                }
                const westBank = cy * size + (crossingX - 1);
                const eastBank = cy * size + (crossingX + riverWidth);
                if (crossingX - 1 > 0 && (!riverCells.has(westBank) || bridgeCells.has(westBank))) walkable[westBank] = 1;
                if (crossingX + riverWidth < size - 1 && (!riverCells.has(eastBank) || bridgeCells.has(eastBank))) walkable[eastBank] = 1;
            }
        };

        const waterCoreDistance = new Int16Array(total).fill(total);
        const waterPriority = new Float32Array(total);
        const isSafeWaterExpandCell = idx => {
            if (idx === startIndex || idx === goalIndex || rampCells.has(idx) || bridgeCells.has(idx)) return false;
            const x = idx % size;
            const y = Math.floor(idx / size);
            if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) return false;
            if (Math.abs(x - first.cx) <= 2 && Math.abs(y - first.cy) <= 2) return false;
            if (Math.abs(x - (goalIndex % size)) <= 1 && Math.abs(y - Math.floor(goalIndex / size)) <= 1) return false;
            // Do not convert walkable 1-tile corridor bottlenecks or bridge neighbors into jagged zigzag bridges
            if (walkable[idx]) {
                const nW = y > 0 && walkable[idx - size] ? 1 : 0;
                const sW = y < size - 1 && walkable[idx + size] ? 1 : 0;
                const wW = x > 0 && walkable[idx - 1] ? 1 : 0;
                const eW = x < size - 1 && walkable[idx + 1] ? 1 : 0;
                if ((nW && sW && !wW && !eW) || (wW && eW && !nW && !sW) || nW + sW + wW + eW <= 1) {
                    return false;
                }
            }
            for (const n of [idx - size, idx + 1, idx + size, idx - 1]) {
                if (n >= 0 && n < total && (bridgeCells.has(n) || rampCells.has(n))) return false;
            }
            return true;
        };

        if (waterTargetPercent > 0) {
            if (biomeKey === "swamp") {
                // Flood interior non-island cells as swamp water; turn narrow connecting walkways over water into L/T/4-way bridges
                for (let y = 2; y < size - 2; y += 1) {
                    for (let x = 2; x < size - 2; x += 1) {
                        const idx = y * size + x;
                        if (swampIslandMask[idx]) continue;
                        const riverKind = (x * 7 + y * 13) % 5 === 0 ? "river-deep" : "river-h";
                        riverCells.set(idx, riverKind);
                        if (walkable[idx]) {
                            bridgeCells.set(idx, "bridge-single-h");
                        }
                    }
                }
            } else if (riverIsHorizontal) {
                const bendX1 = Math.max(4, Math.floor(size * 0.28));
                const bendX2 = Math.min(size - 5, Math.floor(size * 0.72));
                const branchX = Math.floor(size * 0.52);

                for (let x = 1; x < size - 1; x += 1) {
                    for (let rw = 0; rw < riverWidth; rw += 1) {
                        const y = riverBaseY + rw;
                        if (y <= 0 || y >= size - 1) continue;
                        const idx = y * size + x;
                        let riverKind = "river-h";

                        if (x === bendX1 && rw === 0) riverKind = "river-turn-ne";
                        else if (x === bendX1 + 1 && rw === 0) riverKind = "river-turn-nw";
                        else if (x === bendX2 && rw === riverWidth - 1) riverKind = "river-turn-se";
                        else if (x === bendX2 + 1 && rw === riverWidth - 1) riverKind = "river-turn-sw";
                        else if (x === branchX) {
                            riverKind = rw === 0 ? "river-branch-t-new" : "river-branch-t-sew";
                        } else if (rw === 0) {
                            riverKind = "river-bank-n";
                        } else if (rw === riverWidth - 1) {
                            riverKind = "river-bank-s";
                        }

                        riverCells.set(idx, riverKind);
                    }
                }

                // Tributary (never overwrite carved corridors/rooms)
                for (let y = Math.max(1, riverBaseY - 4); y < riverBaseY; y += 1) {
                    const idx = y * size + branchX;
                    if (!riverCells.has(idx) && !walkable[idx]) {
                        riverCells.set(idx, y === riverBaseY - 4 ? "river-branch-y-n" : "river-v");
                    }
                }
            } else {
                // Predominantly Vertical River
                const bendY1 = Math.max(4, Math.floor(size * 0.28));
                const bendY2 = Math.min(size - 5, Math.floor(size * 0.72));
                const branchY = Math.floor(size * 0.52);

                for (let y = 1; y < size - 1; y += 1) {
                    for (let rw = 0; rw < riverWidth; rw += 1) {
                        const x = riverBaseX + rw;
                        if (x <= 0 || x >= size - 1) continue;
                        const idx = y * size + x;
                        let riverKind = "river-v";

                        if (y === bendY1 && rw === 0) riverKind = "river-turn-ne";
                        else if (y === bendY1 + 1 && rw === 0) riverKind = "river-turn-se";
                        else if (y === bendY2 && rw === riverWidth - 1) riverKind = "river-turn-nw";
                        else if (y === bendY2 + 1 && rw === riverWidth - 1) riverKind = "river-turn-sw";
                        else if (y === branchY) {
                            riverKind = rw === 0 ? "river-branch-t-nse" : "river-branch-t-nsw";
                        } else if (rw === 0) {
                            riverKind = "river-bank-w";
                        } else if (rw === riverWidth - 1) {
                            riverKind = "river-bank-e";
                        }

                        riverCells.set(idx, riverKind);
                    }
                }

                // Tributary (never overwrite carved corridors/rooms)
                for (let x = Math.max(1, riverBaseX - 4); x < riverBaseX; x += 1) {
                    const idx = branchY * size + x;
                    if (!riverCells.has(idx) && !walkable[idx]) {
                        riverCells.set(idx, x === riverBaseX - 4 ? "river-branch-y-w" : "river-h");
                    }
                }
            }

            // Place bridge perpendicular to river, minimum spacing >= 6 tiles for optional crossings
            const bridgeCrossingCoords = [];
            const MIN_BRIDGE_SPACING = 6;

            if (riverIsHorizontal) {
                const routeXs = [];
                route.forEach(idx => {
                    const rx = idx % size;
                    const ry = Math.floor(idx / size);
                    if (ry >= riverBaseY && ry < riverBaseY + riverWidth && rx >= 2 && rx <= size - 3) {
                        if (!routeXs.includes(rx)) routeXs.push(rx);
                    }
                });
                routeXs.forEach(x => {
                    if (!bridgeCrossingCoords.includes(x)) {
                        bridgeCrossingCoords.push(x);
                        placeBridgeSegment(x, riverBaseY, true);
                    }
                });
                for (let x = 3; x < size - 3; x += 1) {
                    const northIdx = (riverBaseY - 1) * size + x;
                    const southIdx = (riverBaseY + riverWidth) * size + x;
                    if (walkable[northIdx] && walkable[southIdx]) {
                        const tooClose = bridgeCrossingCoords.some(bx => Math.abs(bx - x) < MIN_BRIDGE_SPACING);
                        if (!tooClose) {
                            bridgeCrossingCoords.push(x);
                            placeBridgeSegment(x, riverBaseY, true);
                        }
                    }
                }
            } else {
                const routeYs = [];
                route.forEach(idx => {
                    const rx = idx % size;
                    const ry = Math.floor(idx / size);
                    if (rx >= riverBaseX && rx < riverBaseX + riverWidth && ry >= 2 && ry <= size - 3) {
                        if (!routeYs.includes(ry)) routeYs.push(ry);
                    }
                });
                routeYs.forEach(y => {
                    if (!bridgeCrossingCoords.includes(y)) {
                        bridgeCrossingCoords.push(y);
                        placeBridgeSegment(riverBaseX, y, false);
                    }
                });
                for (let y = 3; y < size - 3; y += 1) {
                    const westIdx = y * size + (riverBaseX - 1);
                    const eastIdx = y * size + (riverBaseX + riverWidth);
                    if (walkable[westIdx] && walkable[eastIdx]) {
                        const tooClose = bridgeCrossingCoords.some(by => Math.abs(by - y) < MIN_BRIDGE_SPACING);
                        if (!tooClose) {
                            bridgeCrossingCoords.push(y);
                            placeBridgeSegment(riverBaseX, y, false);
                        }
                    }
                }
            }

            // Ensure start room has guaranteed clearance from unbridged rivers
            for (let dy = -2; dy <= 2; dy += 1) {
                for (let dx = -2; dx <= 2; dx += 1) {
                    const cx = first.cx + dx;
                    const cy = first.cy + dy;
                    if (cx > 0 && cy > 0 && cx < size - 1 && cy < size - 1) {
                        const sIdx = cy * size + cx;
                        if (riverCells.has(sIdx) && !bridgeCells.has(sIdx)) {
                            riverCells.delete(sIdx);
                            walkable[sIdx] = 1;
                        }
                    }
                }
            }

            const waterCoreQueue = [];
            riverCells.forEach((_, idx) => {
                if (waterCoreDistance[idx] !== 0) {
                    waterCoreDistance[idx] = 0;
                    waterCoreQueue.push(idx);
                }
            });
            for (let head = 0; head < waterCoreQueue.length; head += 1) {
                const idx = waterCoreQueue[head];
                const x = idx % size;
                const y = Math.floor(idx / size);
                for (const next of [y > 0 ? idx - size : -1, x < size - 1 ? idx + 1 : -1, y < size - 1 ? idx + size : -1, x > 0 ? idx - 1 : -1]) {
                    if (next >= 0 && waterCoreDistance[next] > waterCoreDistance[idx] + 1) {
                        waterCoreDistance[next] = waterCoreDistance[idx] + 1;
                        waterCoreQueue.push(next);
                    }
                }
            }
            for (let idx = 0; idx < total; idx += 1) {
                waterPriority[idx] =
                    waterCoreDistance[idx] + (0.5 - waterField[idx]) * 2 + (walkable[idx] ? 3.5 : 0);
            }

            let waterCellCount = geologyInterior.reduce((count, idx) => count + Number(riverCells.has(idx)), 0);
            if (waterCellCount > waterTargetCount) {
                const removable = geologyInterior
                    .filter(idx => riverCells.has(idx) && idx !== startIndex && idx !== goalIndex)
                    .map(idx => ({
                        idx,
                        bridge: bridgeCells.has(idx),
                        route: routeSet.has(idx),
                        priority: waterPriority[idx],
                    }))
                    .sort(
                        (a, b) =>
                            Number(a.bridge) - Number(b.bridge) ||
                            Number(a.route) - Number(b.route) ||
                            b.priority - a.priority ||
                            a.idx - b.idx,
                    );
                for (const cell of removable) {
                    if (waterCellCount <= waterTargetCount) break;
                    riverCells.delete(cell.idx);
                    bridgeCells.delete(cell.idx);
                    waterCellCount -= 1;
                }
            } else if (waterCellCount < waterTargetCount) {
                const frontier = new Set();
                const addWaterFrontier = idx => {
                    const x = idx % size;
                    const y = Math.floor(idx / size);
                    for (const next of [idx - size, idx + 1, idx + size, idx - 1]) {
                        if (next < 0 || next >= total || riverCells.has(next) || !isSafeWaterExpandCell(next)) continue;
                        const nx = next % size;
                        const ny = Math.floor(next / size);
                        if (Math.abs(nx - x) + Math.abs(ny - y) === 1) frontier.add(next);
                    }
                };
                riverCells.forEach((_, idx) => addWaterFrontier(idx));
                while (waterCellCount < waterTargetCount) {
                    if (!frontier.size) {
                        const remaining = new Set(
                            geologyInterior.filter(idx => !riverCells.has(idx) && isSafeWaterExpandCell(idx)),
                        );
                        if (!remaining.size) break;
                        const seedPick = selectLowestPriority(remaining, waterPriority);
                        if (seedPick < 0) break;
                        frontier.add(seedPick);
                    }
                    const idx = selectLowestPriority(frontier, waterPriority);
                    if (idx < 0) break;
                    frontier.delete(idx);
                    if (riverCells.has(idx)) continue;
                    riverCells.set(idx, "river-deep");
                    if (routeSet.has(idx)) {
                        bridgeCells.set(idx, riverIsHorizontal ? "bridge-single-v" : "bridge-single-h");
                    }
                    addWaterFrontier(idx);
                    waterCellCount += 1;
                }
            }

            riverCells.forEach((_, idx) => {
                if (!bridgeCells.has(idx)) {
                    walkable[idx] = 0;
                }
            });
        }

        const bridgeCellOverIfRiver = (cx, cy) => {
            if (cx <= 0 || cy <= 0 || cx >= size - 1 || cy >= size - 1) return;
            const idx = cy * size + cx;
            if (riverCells.has(idx) && !bridgeCells.has(idx)) {
                if (riverIsHorizontal && cy >= riverBaseY && cy < riverBaseY + riverWidth) {
                    placeBridgeSegment(cx, riverBaseY, true);
                } else if (!riverIsHorizontal && cx >= riverBaseX && cx < riverBaseX + riverWidth) {
                    placeBridgeSegment(riverBaseX, cy, false);
                } else {
                    // Tributary or non-main water tile: turn into perpendicular footbridge
                    bridgeCells.set(idx, riverIsHorizontal ? "bridge-single-v" : "bridge-single-h");
                    walkable[idx] = 1;
                }
            } else {
                walkable[idx] = 1;
            }
        };

        const canCrossElev = (idxA, idxB) =>
            elevation[idxA] === elevation[idxB] || rampCells.has(idxA) || rampCells.has(idxB);

        const getReachableInfo = () => {
            const reachableMask = new Uint8Array(total);
            const distMap = new Int32Array(total).fill(-1);
            const prevMap = new Int32Array(total).fill(-1);
            const queue = [startIndex];
            reachableMask[startIndex] = 1;
            distMap[startIndex] = 0;
            let reachableCount = 1;
            let goalReached = false;
            let minX = first.cx;
            let maxX = first.cx;
            let minY = first.cy;
            let maxY = first.cy;
            for (let i = 0; i < queue.length; i += 1) {
                const curr = queue[i];
                if (curr === goalIndex) goalReached = true;
                const cx = curr % size;
                const cy = Math.floor(curr / size);
                if (cx < minX) minX = cx;
                if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy;
                if (cy > maxY) maxY = cy;
                const neighbors = [
                    cy > 0 ? curr - size : -1,
                    cx < size - 1 ? curr + 1 : -1,
                    cy < size - 1 ? curr + size : -1,
                    cx > 0 ? curr - 1 : -1,
                ];
                for (let j = 0; j < 4; j += 1) {
                    const n = neighbors[j];
                    if (n >= 0 && walkable[n] && !reachableMask[n] && canCrossElev(curr, n)) {
                        reachableMask[n] = 1;
                        distMap[n] = distMap[curr] + 1;
                        prevMap[n] = curr;
                        reachableCount += 1;
                        queue.push(n);
                    }
                }
            }
            return {
                reachableMask,
                distMap,
                prevMap,
                reachableCount,
                goalReached,
                spanX: maxX - minX + 1,
                spanY: maxY - minY + 1,
            };
        };

        const connectPointsOverBridges = (fromX, fromY, toX, toY) => {
            let cx = Math.max(2, Math.min(size - 3, fromX));
            let cy = Math.max(2, Math.min(size - 3, fromY));
            const tx = Math.max(2, Math.min(size - 3, toX));
            const ty = Math.max(2, Math.min(size - 3, toY));
            const path = [];
            const openCell = (x, y) => {
                const idx = y * size + x;
                if (riverCells.has(idx)) bridgeCellOverIfRiver(x, y);
                else walkable[idx] = 1;
                outsideMask[idx] = 0;
                path.push(idx);
            };
            openCell(cx, cy);
            while (cx !== tx) {
                cx += Math.sign(tx - cx);
                openCell(cx, cy);
            }
            while (cy !== ty) {
                cy += Math.sign(ty - cy);
                openCell(cx, cy);
            }
            for (let i = 1; i < path.length; i += 1) {
                const previousIdx = path[i - 1];
                const currentIdx = path[i];
                if (elevation[previousIdx] === elevation[currentIdx]) continue;
                const rampIdx = bridgeCells.has(previousIdx) ? currentIdx : previousIdx;
                if (bridgeCells.has(rampIdx)) continue;
                rampCells.add(rampIdx);
                const dx = currentIdx % size - previousIdx % size;
                const dy = Math.floor(currentIdx / size) - Math.floor(previousIdx / size);
                const currentIsHigher = elevation[currentIdx] > elevation[previousIdx];
                rampDirections.set(
                    rampIdx,
                    dx > 0 ? (currentIsHigher ? "e" : "w") :
                        dx < 0 ? (currentIsHigher ? "w" : "e") :
                            dy > 0 ? (currentIsHigher ? "s" : "n") : (currentIsHigher ? "n" : "s"),
                );
            }
        };

        let reachInfo = getReachableInfo();
        // Ensure every generated room (and goal route) connects cleanly to spawn across rivers
        rooms.forEach(rm => {
            const rmIdx = rm.cy * size + rm.cx;
            if (!reachInfo.reachableMask[rmIdx]) {
                connectPointsOverBridges(rm.cx, rm.cy, first.cx, first.cy);
                reachInfo = getReachableInfo();
            }
        });
        if (!reachInfo.goalReached) {
            route.forEach(idx => {
                bridgeCellOverIfRiver(idx % size, Math.floor(idx / size));
            });
            reachInfo = getReachableInfo();
        }
        // Guarantee ample arena span (>= 14x14 and >= 140 tiles) even in worst-case river placements
        if (reachInfo.reachableCount < 140 || reachInfo.spanX < 14 || reachInfo.spanY < 14) {
            const anchors = [
                { x: 4, y: 4 },
                { x: size - 5, y: 4 },
                { x: 4, y: size - 5 },
                { x: size - 5, y: size - 5 },
            ];
            anchors.forEach(pt => {
                carveRoom(pt.x, pt.y, 4, 4);
                connectPointsOverBridges(pt.x, pt.y, first.cx, first.cy);
            });
            riverCells.forEach((_, idx) => {
                if (!bridgeCells.has(idx)) walkable[idx] = 0;
            });
            reachInfo = getReachableInfo();
        }

        // Clean up any truly isolated walkable pockets before choosing final goalIndex
        for (let idx = 0; idx < total; idx += 1) {
            if (walkable[idx] && !reachInfo.reachableMask[idx]) {
                walkable[idx] = 0;
            }
        }
        reachInfo = getReachableInfo();

        // Single-pass riverbank opening: smooth inner corners touching river grids so corridors open onto banks cleanly
        const hasRiverCardinally = (tx, ty) => {
            const cardinals = [
                ty > 0 ? (ty - 1) * size + tx : -1,
                ty < size - 1 ? (ty + 1) * size + tx : -1,
                tx > 0 ? ty * size + (tx - 1) : -1,
                tx < size - 1 ? ty * size + (tx + 1) : -1,
            ];
            return cardinals.some(n => n >= 0 && riverCells.has(n) && !bridgeCells.has(n));
        };
        const wasWalkableBeforeRiver = new Uint8Array(walkable);
        if (biomeKey !== "swamp") {
            for (let y = 2; y < size - 2; y += 1) {
                for (let x = 2; x < size - 2; x += 1) {
                    const idx = y * size + x;
                    if (wasWalkableBeforeRiver[idx] || riverCells.has(idx) || bridgeCells.has(idx)) continue;
                    if (!hasRiverCardinally(x, y)) continue;
                    const cardinalWalkable = [
                        y > 0 ? (y - 1) * size + x : -1,
                        y < size - 1 ? (y + 1) * size + x : -1,
                        x > 0 ? y * size + (x - 1) : -1,
                        x < size - 1 ? y * size + (x + 1) : -1,
                    ].some(n => n >= 0 && wasWalkableBeforeRiver[n] && reachInfo.reachableMask[n]);
                    if (cardinalWalkable) {
                        walkable[idx] = 1;
                    }
                }
            }
            reachInfo = getReachableInfo();
            for (let idx = 0; idx < total; idx += 1) {
                if (walkable[idx] && !reachInfo.reachableMask[idx]) {
                    walkable[idx] = 0;
                }
            }
            reachInfo = getReachableInfo();
        }

        // =========================================================================
        // EXPANDED ORGANIC PLATEAUS, VALLEY APRONS & DIRECTIONAL RAMPS (Non-Swamp Biomes)
        // Carve wall-free elevated plateaus (L-shapes, ridges, broad terraces) surrounded by a 1-tile valley corridor.
        // =========================================================================
        if (biomeKey !== "swamp") {
            const scaleBonus = size >= 40 ? 1 : 0;
            const plateauSeeds =
                biomeKey === "highland"
                    ? [
                          [Math.floor(size * 0.24), Math.floor(size * 0.25), 2 + scaleBonus, 2 + scaleBonus, "l_shape"],
                          [Math.floor(size * 0.75), Math.floor(size * 0.27), 3 + scaleBonus, 2, "ridge"],
                          [Math.floor(size * 0.28), Math.floor(size * 0.76), 2 + scaleBonus, 2, "terrace"],
                          [Math.floor(size * 0.74), Math.floor(size * 0.75), 2, 2 + scaleBonus, "l_shape"],
                      ]
                    : biomeKey === "bamboo_grove"
                      ? [
                            [Math.floor(size * 0.5), Math.floor(size * 0.23), 3 + scaleBonus, 1, "ridge"],
                            [Math.floor(size * 0.75), Math.floor(size * 0.72), 2 + scaleBonus, 2, "l_shape"],
                            [Math.floor(size * 0.24), Math.floor(size * 0.68), 1, 3 + scaleBonus, "ridge"],
                        ]
                      : [
                            [Math.floor(size * 0.25), Math.floor(size * 0.27), 2 + scaleBonus, 2, "l_shape"],
                            [Math.floor(size * 0.74), Math.floor(size * 0.72), 2 + scaleBonus, 2, "terrace"],
                        ];
            const touchesWaterOrBridge = (tx, ty) => {
                for (let dy = -1; dy <= 1; dy += 1) {
                    for (let dx = -1; dx <= 1; dx += 1) {
                        const nx = tx + dx;
                        const ny = ty + dy;
                        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                            const nIdx = ny * size + nx;
                            if (riverCells.has(nIdx) || bridgeCells.has(nIdx)) return true;
                        }
                    }
                }
                return false;
            };
            const canPlacePlateauCells = cellKeys => {
                for (const key of cellKeys) {
                    const tx = key % size;
                    const ty = Math.floor(key / size);
                    if (tx < 3 || ty < 3 || tx > size - 4 || ty > size - 4) return false;
                    if (touchesWaterOrBridge(tx, ty)) return false;
                    for (let dy = -1; dy <= 1; dy += 1) {
                        for (let dx = -1; dx <= 1; dx += 1) {
                            const nx = tx + dx;
                            const ny = ty + dy;
                            const nIdx = ny * size + nx;
                            if (elevation[nIdx] > 0) return false;
                            if (Math.abs(nx - first.cx) <= 1 && Math.abs(ny - first.cy) <= 1) return false;
                        }
                    }
                }
                return cellKeys.length > 0;
            };
            const buildBoxCells = (x0, x1, y0, y1) => {
                const out = [];
                for (let y = y0; y <= y1; y += 1) {
                    for (let x = x0; x <= x1; x += 1) {
                        out.push(y * size + x);
                    }
                }
                return out;
            };
            const candidateOffsets = [
                [0, 0],
                [0, -4],
                [0, 4],
                [-4, 0],
                [4, 0],
                [-3, -3],
                [3, 3],
            ];
            plateauSeeds.forEach(([px, py, rx, ry, shapeKind]) => {
                let placedShape = null;
                for (let o = 0; o < candidateOffsets.length; o += 1) {
                    const cx = Math.max(3 + rx, Math.min(size - 4 - rx, px + candidateOffsets[o][0]));
                    const cy = Math.max(3 + ry, Math.min(size - 4 - ry, py + candidateOffsets[o][1]));
                    const x0 = cx - rx;
                    const x1 = cx + rx;
                    const y0 = cy - ry;
                    const y1 = cy + ry;
                    const baseCells = buildBoxCells(x0, x1, y0, y1);
                    if (!canPlacePlateauCells(baseCells)) continue;

                    // Try expanding into a wider composite L-shape / terrace lobe when space allows
                    const cellSet = new Set(baseCells);
                    const wingShiftX = cx < size / 2 ? 2 : -2;
                    const wingShiftY = cy < size / 2 ? 2 : -2;
                    const wingCells =
                        shapeKind === "l_shape"
                            ? buildBoxCells(
                                  Math.max(3, cx + wingShiftX - 1),
                                  Math.min(size - 4, cx + wingShiftX + 2),
                                  Math.max(3, cy + wingShiftY - 1),
                                  Math.min(size - 4, cy + wingShiftY + 1),
                              )
                            : shapeKind === "terrace"
                              ? buildBoxCells(
                                    Math.max(3, x0 + 1),
                                    Math.min(size - 4, x1 - 1),
                                    Math.max(3, y0 - 1),
                                    Math.min(size - 4, y1 + 1),
                                )
                              : [];
                    if (wingCells.length) {
                        const combined = Array.from(new Set([...baseCells, ...wingCells]));
                        if (canPlacePlateauCells(combined)) {
                            wingCells.forEach(c => cellSet.add(c));
                        }
                    }
                    placedShape = { cellSet, cx, cy, x0, x1, y0, y1 };
                    break;
                }
                if (!placedShape) return;
                const { cellSet, cx, cy } = placedShape;
                // Carve wall-free hill plateau interior (zero labyrinth walls overlapping elevated ground)
                cellSet.forEach(idx => {
                    walkable[idx] = 1;
                    elevation[idx] = 1;
                });
                // Carve 1-tile open valley apron around composite plateau perimeter
                const apronSet = new Set();
                cellSet.forEach(idx => {
                    const px0 = idx % size;
                    const py0 = Math.floor(idx / size);
                    for (let dy = -1; dy <= 1; dy += 1) {
                        for (let dx = -1; dx <= 1; dx += 1) {
                            const nx = px0 + dx;
                            const ny = py0 + dy;
                            if (nx < 2 || nx > size - 3 || ny < 2 || ny > size - 3) continue;
                            const nIdx = ny * size + nx;
                            if (cellSet.has(nIdx) || riverCells.has(nIdx) || bridgeCells.has(nIdx)) continue;
                            walkable[nIdx] = 1;
                            elevation[nIdx] = 0;
                            apronSet.add(nIdx);
                        }
                    }
                });
                // Attach 2-3 straight-edge directional ramps (never on corners) + connect apron to spawn
                const rampCandidates = [];
                cellSet.forEach(idx => {
                    const tx = idx % size;
                    const ty = Math.floor(idx / size);
                    const dirs = [
                        { x: tx, y: ty + 1, exitX: tx, exitY: ty + 2, dir: "n", perpA: [tx - 1, ty], perpB: [tx + 1, ty] },
                        { x: tx + 1, y: ty, exitX: tx + 2, exitY: ty, dir: "w", perpA: [tx, ty - 1], perpB: [tx, ty + 1] },
                        { x: tx, y: ty - 1, exitX: tx, exitY: ty - 2, dir: "s", perpA: [tx - 1, ty], perpB: [tx + 1, ty] },
                        { x: tx - 1, y: ty, exitX: tx - 2, exitY: ty, dir: "e", perpA: [tx, ty - 1], perpB: [tx, ty + 1] },
                    ];
                    dirs.forEach(d => {
                        if (d.x < 2 || d.x > size - 3 || d.y < 2 || d.y > size - 3) return;
                        const rIdx = d.y * size + d.x;
                        if (cellSet.has(rIdx) || riverCells.has(rIdx) || bridgeCells.has(rIdx)) return;
                        if (d.x === first.cx && d.y === first.cy) return;
                        const pAIdx = d.perpA[1] * size + d.perpA[0];
                        const pBIdx = d.perpB[1] * size + d.perpB[0];
                        if (cellSet.has(pAIdx) && cellSet.has(pBIdx)) {
                            rampCandidates.push({ ...d, idx: rIdx });
                        }
                    });
                });
                let placedRamps = 0;
                const usedSides = new Set();
                let anchorPt = null;
                for (let r = 0; r < rampCandidates.length; r += 1) {
                    const slot = rampCandidates[r];
                    if (!anchorPt) anchorPt = { x: slot.x, y: slot.y, idx: slot.idx };
                    if (usedSides.has(slot.dir)) continue;
                    if (placedRamps < 3) {
                        usedSides.add(slot.dir);
                        rampCells.add(slot.idx);
                        rampDirections.set(slot.idx, slot.dir);
                        walkable[slot.idx] = 1;
                        if (
                            slot.exitX >= 2 &&
                            slot.exitX <= size - 3 &&
                            slot.exitY >= 2 &&
                            slot.exitY <= size - 3
                        ) {
                            const exitIdx = slot.exitY * size + slot.exitX;
                            if (!riverCells.has(exitIdx) && !bridgeCells.has(exitIdx)) {
                                walkable[exitIdx] = 1;
                            }
                        }
                        placedRamps += 1;
                    }
                }
                if (!anchorPt && apronSet.size > 0) {
                    const firstApron = apronSet.values().next().value;
                    anchorPt = { x: firstApron % size, y: Math.floor(firstApron / size), idx: firstApron };
                }
                if (anchorPt) {
                    reachInfo = getReachableInfo();
                    if (!reachInfo.reachableMask[anchorPt.idx]) {
                        connectPointsOverBridges(anchorPt.x, anchorPt.y, first.cx, first.cy);
                    }
                }
            });
            // Verify every single plateau & valley cell is 100% reachable across directional ramps
            reachInfo = getReachableInfo();
            for (let pass = 0; pass < 24; pass += 1) {
                let bridgedAny = false;
                for (let y = 2; y < size - 2; y += 1) {
                    for (let x = 2; x < size - 2; x += 1) {
                        const idx = y * size + x;
                        if (!walkable[idx] || reachInfo.reachableMask[idx]) continue;
                        const neighs = [
                            y > 0 ? (y - 1) * size + x : -1,
                            y < size - 1 ? (y + 1) * size + x : -1,
                            x > 0 ? y * size + (x - 1) : -1,
                            x < size - 1 ? y * size + (x + 1) : -1,
                        ];
                        const reachNeigh = neighs.find(n => n >= 0 && walkable[n] && reachInfo.reachableMask[n]);
                        if (reachNeigh !== undefined && elevation[reachNeigh] !== elevation[idx] && !bridgeCells.has(reachNeigh)) {
                            const chosenIdx = elevation[idx] === 0 && !bridgeCells.has(idx) ? idx : reachNeigh;
                            rampCells.add(chosenIdx);
                            if (!rampDirections.has(chosenIdx)) {
                                rampDirections.set(chosenIdx, "n");
                            }
                            bridgedAny = true;
                        }
                    }
                }
                if (!bridgedAny) break;
                reachInfo = getReachableInfo();
            }
            for (let idx = 0; idx < total; idx += 1) {
                if (walkable[idx] && !reachInfo.reachableMask[idx]) {
                    elevation[idx] = 0;
                    rampCells.delete(idx);
                    rampDirections.delete(idx);
                }
            }
            reachInfo = getReachableInfo();
        }

        // Guarantee goalIndex is strictly inside reachable ground (never outside void, river, or unbridged bridge edge)
        if (!reachInfo.reachableMask[goalIndex] || !walkable[goalIndex] || bridgeCells.has(goalIndex) || rampCells.has(goalIndex)) {
            let bestGoal = -1;
            let bestDist = -1;
            for (let idx = 0; idx < total; idx += 1) {
                if (idx === startIndex || !walkable[idx] || !reachInfo.reachableMask[idx] || bridgeCells.has(idx) || rampCells.has(idx)) continue;
                if (reachInfo.distMap[idx] > bestDist) {
                    bestDist = reachInfo.distMap[idx];
                    bestGoal = idx;
                }
            }
            if (bestGoal >= 0) {
                goalIndex = bestGoal;
            }
        }
        // Rebuild final verified routeSet from startIndex to final goalIndex
        const verifiedRoute = [];
        for (let cursor = goalIndex; cursor !== -1 && cursor !== undefined; cursor = reachInfo.prevMap[cursor]) {
            verifiedRoute.push(cursor);
            if (cursor === startIndex) break;
        }
        verifiedRoute.reverse();
        routeSet = new Set(verifiedRoute.length ? verifiedRoute : [startIndex, goalIndex]);
        reachInfo = getReachableInfo();

        // =========================================================================
        // NATURAL OBJECTS & COLLISION (pohon, batu, lubang = solid; akar, tanaman = 0.78x speed)
        // Non-blocking placement: solid obstacles must not disconnect any walkable cells!
        // =========================================================================
        const hasRampCardinally = (tx, ty) => {
            const cardinals = [
                ty > 0 ? (ty - 1) * size + tx : -1,
                ty < size - 1 ? (ty + 1) * size + tx : -1,
                tx > 0 ? ty * size + (tx - 1) : -1,
                tx < size - 1 ? ty * size + (tx + 1) : -1,
            ];
            return cardinals.some(n => n >= 0 && rampCells.has(n));
        };
        const hasCliffCardinally = (tx, ty) => {
            const centerElev = elevation[ty * size + tx] || 0;
            for (let dy = -1; dy <= 1; dy += 1) {
                for (let dx = -1; dx <= 1; dx += 1) {
                    if (dx === 0 && dy === 0) continue;
                    const nx = tx + dx;
                    const ny = ty + dy;
                    if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                        const nIdx = ny * size + nx;
                        if (rampCells.has(nIdx) || (elevation[nIdx] || 0) !== centerElev) return true;
                    }
                }
            }
            return false;
        };
        const naturalObjects = ["pohon", "batu", "lubang", "akar", "tanaman-merambat"];
        const solidObjects = new Set(["pohon", "batu", "lubang"]);
        const placedNaturalObjects = new Map();
        const occupied = new Set([startIndex, goalIndex]);
        if (coopMode) {
            const p2SpawnIdx = startIndex + 1 < total ? startIndex + 1 : startIndex;
            occupied.add(p2SpawnIdx);
        }

        let currentReachCount = reachInfo.reachableCount;
        for (let y = 2; y < size - 2; y += 1) {
            for (let x = 2; x < size - 2; x += 1) {
                const idx = y * size + x;
                if (!walkable[idx] || bridgeCells.has(idx) || rampCells.has(idx) || routeSet.has(idx) || occupied.has(idx)) continue;
                if (hasRiverCardinally(x, y) || hasRampCardinally(x, y) || hasCliffCardinally(x, y)) continue;
                const distStart = Math.abs(x - (startIndex % size)) + Math.abs(y - Math.floor(startIndex / size));
                const distGoal = Math.abs(x - (goalIndex % size)) + Math.abs(y - Math.floor(goalIndex / size));
                if (distStart < 3 || distGoal < 3) continue;

                const walkNeighbors = [
                    walkable[(y - 1) * size + x],
                    walkable[(y + 1) * size + x],
                    walkable[y * size + (x - 1)],
                    walkable[y * size + (x + 1)],
                ].filter(Boolean).length;

                if (walkNeighbors >= 3 && rng() < 0.18) {
                    const chosenObj = naturalObjects[Math.floor(rng() * naturalObjects.length)];
                    if (solidObjects.has(chosenObj)) {
                        walkable[idx] = 0;
                        const testReach = getReachableInfo();
                        // Solid obstacle is ONLY accepted if goal is reached AND no other cells were disconnected!
                        if (testReach.goalReached && testReach.reachableCount === currentReachCount - 1) {
                            currentReachCount = testReach.reachableCount;
                            placedNaturalObjects.set(idx, {
                                type: "obstacle-" + chosenObj,
                                kind: chosenObj,
                                object: chosenObj,
                                solid: true,
                            });
                            occupied.add(idx);
                        } else {
                            walkable[idx] = 1;
                        }
                    } else {
                        placedNaturalObjects.set(idx, {
                            type: "ground-foliage",
                            kind: chosenObj,
                            object: chosenObj,
                            solid: false,
                        });
                    }
                }
            }
        }

        // Final reachable verification
        let finalReach = getReachableInfo();

        // Flood-fill outsideMask from outer grid edges so grid cells outside the arena perimeter render transparent
        const isPlayableGroundOrWater = idx =>
            Boolean(walkable[idx] || bridgeCells.has(idx) || riverCells.has(idx) || placedNaturalObjects.has(idx));
        const buildOutsideMask = () => {
            const mask = new Uint8Array(total);
            const outQueue = [];
            for (let y = 0; y < size; y += 1) {
                for (let x = 0; x < size; x += 1) {
                    if (x !== 0 && x !== size - 1 && y !== 0 && y !== size - 1) continue;
                    const idx = y * size + x;
                    if (!isPlayableGroundOrWater(idx)) {
                        mask[idx] = 1;
                        outQueue.push(idx);
                    }
                }
            }
            for (let q = 0; q < outQueue.length; q += 1) {
                const curr = outQueue[q];
                const cx = curr % size;
                const cy = Math.floor(curr / size);
                const dirs = [
                    cy > 0 ? curr - size : -1,
                    cy < size - 1 ? curr + size : -1,
                    cx > 0 ? curr - 1 : -1,
                    cx < size - 1 ? curr + 1 : -1,
                ];
                for (let d = 0; d < 4; d += 1) {
                    const nIdx = dirs[d];
                    if (nIdx < 0 || mask[nIdx] || isPlayableGroundOrWater(nIdx)) continue;
                    mask[nIdx] = 1;
                    outQueue.push(nIdx);
                }
            }
            return mask;
        };
        outsideMask = buildOutsideMask();
        if (waterTargetPercent <= 0) {
            riverCells.clear();
            bridgeCells.clear();
        } else {
            for (let pass = 0; pass < 8; pass += 1) {
                const arenaCells = geologyInterior.filter(idx => !outsideMask[idx]);
                const target = Math.round((arenaCells.length * waterTargetPercent) / 100);
                let current = arenaCells.reduce((count, idx) => count + Number(riverCells.has(idx)), 0);
                if (current === target) break;
                if (current > target) {
                    const removable = arenaCells
                        .filter(idx => riverCells.has(idx) && idx !== startIndex && idx !== goalIndex)
                        .map(idx => ({
                            idx,
                            bridge: bridgeCells.has(idx),
                            route: routeSet.has(idx),
                            priority: waterPriority[idx],
                        }))
                        .sort(
                            (a, b) =>
                                Number(a.bridge) - Number(b.bridge) ||
                                Number(a.route) - Number(b.route) ||
                                b.priority - a.priority ||
                                a.idx - b.idx,
                        );
                    for (const cell of removable) {
                        if (current <= target) break;
                        riverCells.delete(cell.idx);
                        bridgeCells.delete(cell.idx);
                        walkable[cell.idx] = 1;
                        current -= 1;
                    }
                } else {
                    const safeRemaining = new Set(
                        arenaCells.filter(idx => !riverCells.has(idx) && isSafeWaterExpandCell(idx)),
                    );
                    const remaining = safeRemaining.size
                        ? safeRemaining
                        : new Set(
                              arenaCells.filter(
                                  idx => !riverCells.has(idx) && idx !== startIndex && idx !== goalIndex,
                              ),
                          );
                    const frontier = new Set();
                    const addWaterFrontier = idx => {
                        const x = idx % size;
                        const y = Math.floor(idx / size);
                        for (const next of [idx - size, idx + 1, idx + size, idx - 1]) {
                            if (
                                remaining.has(next) &&
                                Math.abs((next % size) - x) + Math.abs(Math.floor(next / size) - y) === 1
                            ) {
                                frontier.add(next);
                            }
                        }
                    };
                    riverCells.forEach((_, idx) => addWaterFrontier(idx));
                    while (current < target && remaining.size) {
                        if (!frontier.size) {
                            const seedPick = selectLowestPriority(remaining, waterPriority);
                            if (seedPick < 0) break;
                            frontier.add(seedPick);
                        }
                        const idx = selectLowestPriority(frontier, waterPriority);
                        if (idx < 0) break;
                        frontier.delete(idx);
                        if (!remaining.delete(idx)) continue;
                        riverCells.set(idx, "river-deep");
                        if (routeSet.has(idx)) {
                            bridgeCells.set(idx, riverIsHorizontal ? "bridge-single-v" : "bridge-single-h");
                        } else {
                            walkable[idx] = 0;
                        }
                        addWaterFrontier(idx);
                        current += 1;
                    }

                    riverCells.forEach((_, idx) => {
                        if (!bridgeCells.has(idx)) walkable[idx] = 0;
                    });
                    reachInfo = getReachableInfo();
                    rooms.forEach(room => {
                        if (!reachInfo.reachableMask[room.cy * size + room.cx]) {
                            connectPointsOverBridges(room.cx, room.cy, first.cx, first.cy);
                            reachInfo = getReachableInfo();
                        }
                    });
                    if (!reachInfo.goalReached) {
                        routeSet.forEach(idx => bridgeCellOverIfRiver(idx % size, Math.floor(idx / size)));
                        reachInfo = getReachableInfo();
                    }
                }
                reachInfo = getReachableInfo();
                for (let idx = 0; idx < total; idx += 1) {
                    if (walkable[idx] && !reachInfo.reachableMask[idx]) walkable[idx] = 0;
                }
                reachInfo = getReachableInfo();
                finalReach = reachInfo;
                outsideMask = buildOutsideMask();
            }
        }
        finalReach = getReachableInfo();

        rooms.forEach(room => {
            const roomIndex = room.cy * size + room.cx;
            if (finalReach.reachableMask[roomIndex]) return;
            connectPointsOverBridges(room.cx, room.cy, first.cx, first.cy);
            finalReach = getReachableInfo();
        });
        if (!finalReach.reachableMask[goalIndex]) {
            connectPointsOverBridges(goalIndex % size, Math.floor(goalIndex / size), first.cx, first.cy);
            finalReach = getReachableInfo();
        }
        for (let idx = 0; idx < total; idx += 1) {
            if (!walkable[idx] || finalReach.reachableMask[idx]) continue;
            connectPointsOverBridges(idx % size, Math.floor(idx / size), first.cx, first.cy);
            finalReach = getReachableInfo();
        }
        riverCells.forEach((_, rIdx) => {
            if (!bridgeCells.has(rIdx)) walkable[rIdx] = 0;
        });
        finalReach = getReachableInfo();
        const disconnectedWalkableIndex = Array.from({ length: total }, (_, idx) =>
            walkable[idx] && !finalReach.reachableMask[idx] ? idx : -1,
        ).find(idx => idx >= 0);
        if (disconnectedWalkableIndex !== undefined) {
            throw new Error(`Generated stage ${level} has unreachable walkable tile ${disconnectedWalkableIndex}`);
        }
        outsideMask = buildOutsideMask();

        // Convert all remaining interior unwalkable cells (enclosed between walkable paths)
        // into contextual barrier tiles: lubang, pohon, or air (river, only if waterTargetPercent > 0).
        const interiorSeen = new Uint8Array(total);
        const currentArenaCells = geologyInterior.filter(idx => !outsideMask[idx]);
        const maxWaterAllowance =
            waterTargetPercent <= 0
                ? 0
                : Math.floor((currentArenaCells.length * Math.min(75, waterTargetPercent + 3.5)) / 100);
        let currentWaterTotal = currentArenaCells.reduce((cnt, idx) => cnt + Number(riverCells.has(idx)), 0);

        for (let idx = 0; idx < total; idx += 1) {
            if (
                walkable[idx] ||
                outsideMask[idx] ||
                bridgeCells.has(idx) ||
                riverCells.has(idx) ||
                placedNaturalObjects.has(idx) ||
                interiorSeen[idx]
            ) {
                continue;
            }
            const pocket = [idx];
            interiorSeen[idx] = 1;
            let touchesWater = false;
            for (let pHead = 0; pHead < pocket.length; pHead += 1) {
                const pIdx = pocket[pHead];
                const px = pIdx % size;
                const py = Math.floor(pIdx / size);
                for (const nIdx of [
                    py > 0 ? pIdx - size : -1,
                    py < size - 1 ? pIdx + size : -1,
                    px > 0 ? pIdx - 1 : -1,
                    px < size - 1 ? pIdx + 1 : -1,
                ]) {
                    if (nIdx < 0) continue;
                    if (riverCells.has(nIdx)) touchesWater = true;
                    if (
                        !walkable[nIdx] &&
                        !outsideMask[nIdx] &&
                        !bridgeCells.has(nIdx) &&
                        !riverCells.has(nIdx) &&
                        !placedNaturalObjects.has(nIdx) &&
                        !interiorSeen[nIdx]
                    ) {
                        interiorSeen[nIdx] = 1;
                        pocket.push(nIdx);
                    }
                }
            }
            const canFillWater =
                waterTargetPercent > 0 &&
                (touchesWater || pocket.length >= 2) &&
                currentWaterTotal + pocket.length <= maxWaterAllowance;
            if (canFillWater) {
                for (const pIdx of pocket) {
                    riverCells.set(pIdx, "river-deep");
                    walkable[pIdx] = 0;
                    currentWaterTotal += 1;
                }
            } else {
                const pocketRoll = Math.floor(hillField[pocket[0]] * 100 + (pocket[0] % 7));
                for (let p = 0; p < pocket.length; p += 1) {
                    const pIdx = pocket[p];
                    const px = pIdx % size;
                    const py = Math.floor(pIdx / size);
                    const objKind = (pocketRoll + px * 3 + py * 5) % 7 === 0 ? "batu" : "pohon";
                    placedNaturalObjects.set(pIdx, {
                        type: "obstacle-" + objKind,
                        kind: objKind,
                        object: objKind,
                        solid: true,
                        interiorBarrier: true,
                        variant: (pocketRoll + px * 7 + py * 13) & 3,
                    });
                }
            }
        }

        // 0 = plains, 1 = hills, 2 = water; separate from gameplay elevation.
        const geology = new Uint8Array(total);
        const hillCandidates = geologyInterior.filter(idx => !outsideMask[idx] && !riverCells.has(idx));
        const hillCandidateMask = new Uint8Array(total);
        hillCandidates.forEach(idx => {
            hillCandidateMask[idx] = 1;
        });
        const hillTargetCount = Math.round((hillCandidates.length * hillTargetPercent) / 100);
        const plainsTargetCount = hillCandidates.length - hillTargetCount;
        const smallRegionTerrain = hillTargetCount <= plainsTargetCount ? 1 : 0;
        const smallRegionTargetCount = Math.min(hillTargetCount, plainsTargetCount);
        const smallRegion = new Set();
        const hillFrontier = new Set();
        const hillPriority = new Float32Array(total).fill(Infinity);
        const hillArchetypes = ["broad_ridge", "sprawling_basin", "crescent_arc", "twin_plateaus", "multi_knolls"];
        const hillArchetype = hillArchetypes[Math.floor(geologyRng() * hillArchetypes.length)];
        const hillSeeds = [];
        const addNearestCandidateSeed = (targetX, targetY) => {
            let seed = -1;
            let bestDistance = Infinity;
            for (const idx of hillCandidates) {
                if (hillSeeds.includes(idx)) continue;
                const dx = idx % size - targetX;
                const dy = Math.floor(idx / size) - targetY;
                const distance = dx * dx + dy * dy;
                if (distance < bestDistance || (distance === bestDistance && idx < seed)) {
                    seed = idx;
                    bestDistance = distance;
                }
            }
            if (seed >= 0) hillSeeds.push(seed);
        };
        const distToSegment = (px, py, ax, ay, bx, by) => {
            const vx = bx - ax;
            const vy = by - ay;
            const lenSq = vx * vx + vy * vy || 1;
            const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
            return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
        };
        if (hillArchetype === "broad_ridge") {
            const flip = geologyRng() < 0.5;
            const ax = (flip ? 0.16 : 0.84) * (size - 1);
            const ay = (0.18 + geologyRng() * 0.14) * (size - 1);
            const bx = (flip ? 0.84 : 0.16) * (size - 1);
            const by = (0.68 + geologyRng() * 0.16) * (size - 1);
            addNearestCandidateSeed(Math.round((ax + bx) * 0.5), Math.round((ay + by) * 0.5));
            addNearestCandidateSeed(Math.round(ax), Math.round(ay));
            addNearestCandidateSeed(Math.round(bx), Math.round(by));
            hillCandidates.forEach(idx => {
                const x = idx % size;
                const y = Math.floor(idx / size);
                hillPriority[idx] = distToSegment(x, y, ax, ay, bx, by) + (0.5 - hillField[idx]) * 5.2;
            });
        } else if (hillArchetype === "sprawling_basin") {
            const c1x = (0.28 + geologyRng() * 0.44) * (size - 1);
            const c1y = (0.28 + geologyRng() * 0.44) * (size - 1);
            const angle = geologyRng() * Math.PI;
            const cosA = Math.cos(angle);
            const sinA = Math.sin(angle);
            addNearestCandidateSeed(Math.round(c1x), Math.round(c1y));
            hillCandidates.forEach(idx => {
                const dx = (idx % size) - c1x;
                const dy = Math.floor(idx / size) - c1y;
                const rx = dx * cosA + dy * sinA;
                const ry = -dx * sinA + dy * cosA;
                hillPriority[idx] = Math.hypot(rx * 0.65, ry * 1.15) + (0.5 - hillField[idx]) * 5.8;
            });
        } else if (hillArchetype === "crescent_arc") {
            const cornerIdx = Math.floor(geologyRng() * 4);
            const corners = [
                [0.12, 0.12],
                [0.88, 0.12],
                [0.88, 0.88],
                [0.12, 0.88],
            ];
            const arcTargetRadius = size * (0.42 + geologyRng() * 0.16);
            const [cxNorm, cyNorm] = corners[cornerIdx];
            const acx = cxNorm * (size - 1);
            const acy = cyNorm * (size - 1);
            addNearestCandidateSeed(Math.round(size * 0.5), Math.round(size * (cyNorm < 0.5 ? 0.35 : 0.65)));
            hillCandidates.forEach(idx => {
                const d = Math.hypot((idx % size) - acx, Math.floor(idx / size) - acy);
                hillPriority[idx] = Math.abs(d - arcTargetRadius) + (0.5 - hillField[idx]) * 5.0;
            });
        } else if (hillArchetype === "twin_plateaus") {
            const horizontalSplit = geologyRng() < 0.5;
            const p1 = horizontalSplit ? [0.24, 0.28] : [0.74, 0.24];
            const p2 = horizontalSplit ? [0.76, 0.72] : [0.26, 0.76];
            addNearestCandidateSeed(Math.round(p1[0] * (size - 1)), Math.round(p1[1] * (size - 1)));
            addNearestCandidateSeed(Math.round(p2[0] * (size - 1)), Math.round(p2[1] * (size - 1)));
            hillCandidates.forEach(idx => {
                const x = idx % size;
                const y = Math.floor(idx / size);
                const d1 = Math.hypot(x - p1[0] * (size - 1), y - p1[1] * (size - 1));
                const d2 = Math.hypot(x - p2[0] * (size - 1), y - p2[1] * (size - 1));
                hillPriority[idx] = Math.min(d1, d2) + (0.5 - hillField[idx]) * 5.4;
            });
        } else {
            const knollCount = Math.min(5, Math.max(3, Math.floor(size / 8)));
            for (let k = 0; k < knollCount && hillSeeds.length < smallRegionTargetCount; k += 1) {
                addNearestCandidateSeed(
                    Math.round((0.18 + geologyRng() * 0.64) * (size - 1)),
                    Math.round((0.18 + geologyRng() * 0.64) * (size - 1)),
                );
            }
            hillCandidates.forEach(idx => {
                let distance = Infinity;
                const x = idx % size;
                const y = Math.floor(idx / size);
                for (const seed of hillSeeds) {
                    distance = Math.min(distance, Math.hypot(x - (seed % size), y - Math.floor(seed / size)));
                }
                hillPriority[idx] = distance + (0.5 - hillField[idx]) * 5.5;
            });
        }
        if (hillSeeds.length > smallRegionTargetCount) hillSeeds.length = smallRegionTargetCount;
        const addHillFrontier = idx => {
            const x = idx % size;
            const y = Math.floor(idx / size);
            for (const next of [idx - size, idx + 1, idx + size, idx - 1]) {
                if (next < 0 || next >= total || !hillCandidateMask[next] || smallRegion.has(next)) continue;
                const nx = next % size;
                const ny = Math.floor(next / size);
                if (Math.abs(nx - x) + Math.abs(ny - y) === 1) hillFrontier.add(next);
            }
        };
        for (const seed of hillSeeds) {
            smallRegion.add(seed);
            geology[seed] = smallRegionTerrain;
            addHillFrontier(seed);
        }
        while (smallRegion.size < smallRegionTargetCount) {
            if (!hillFrontier.size) {
                const remaining = hillCandidates.filter(idx => !smallRegion.has(idx));
                const seed = selectLowestPriority(remaining, hillPriority);
                if (seed < 0) break;
                smallRegion.add(seed);
                geology[seed] = smallRegionTerrain;
                addHillFrontier(seed);
                continue;
            }
            const idx = selectLowestPriority(hillFrontier, hillPriority);
            if (idx < 0) break;
            hillFrontier.delete(idx);
            if (smallRegion.has(idx)) continue;
            smallRegion.add(idx);
            geology[idx] = smallRegionTerrain;
            addHillFrontier(idx);
        }
        if (smallRegionTerrain === 0) {
            hillCandidates.forEach(idx => {
                geology[idx] = 1;
            });
            smallRegion.forEach(idx => {
                geology[idx] = 0;
            });
        }
        geologyInterior.forEach(idx => {
            if (riverCells.has(idx)) geology[idx] = 2;
        });

        // =========================================================================
        // BRIDGE BITMASK CLASSIFIER (turns, T-junctions, 4-way crossroad, edges)
        // =========================================================================
        const bridgeShapes = new Set();
        const classifyBridgeKind = (tx, ty) => {
            const isConn = (nx, ny) => {
                if (nx < 0 || nx >= size || ny < 0 || ny >= size) return false;
                const nIdx = ny * size + nx;
                return Boolean(bridgeCells.has(nIdx) || (walkable[nIdx] && !riverCells.has(nIdx)));
            };
            const isBr = (nx, ny) => {
                if (nx < 0 || nx >= size || ny < 0 || ny >= size) return false;
                return bridgeCells.has(ny * size + nx);
            };
            const n = isConn(tx, ty - 1);
            const s = isConn(tx, ty + 1);
            const e = isConn(tx + 1, ty);
            const w = isConn(tx - 1, ty);
            const count = (n ? 1 : 0) + (s ? 1 : 0) + (e ? 1 : 0) + (w ? 1 : 0);
            if (count === 4) return "bridge-cross";
            if (count === 3) {
                if (!s) return "bridge-t-new";
                if (!n) return "bridge-t-sew";
                if (!w) return "bridge-t-nse";
                return "bridge-t-nsw";
            }
            if (count === 2) {
                if (n && s) {
                    const nb = isBr(tx, ty - 1);
                    const sb = isBr(tx, ty + 1);
                    if (!nb && !sb) return "bridge-single-v";
                    if (!nb) return "bridge-edge-n";
                    if (!sb) return "bridge-edge-s";
                    return "bridge-mid-v";
                }
                if (e && w) {
                    const eb = isBr(tx + 1, ty);
                    const wb = isBr(tx - 1, ty);
                    if (!eb && !wb) return "bridge-single-h";
                    if (!wb) return "bridge-edge-w";
                    if (!eb) return "bridge-edge-e";
                    return "bridge-mid-h";
                }
                if (n && e) return "bridge-turn-ne";
                if (n && w) return "bridge-turn-nw";
                if (s && e) return "bridge-turn-se";
                if (s && w) return "bridge-turn-sw";
            }
            if (n || s) return n ? "bridge-edge-s" : "bridge-edge-n";
            if (e || w) return w ? "bridge-edge-e" : "bridge-edge-w";
            return "bridge-single-v";
        };
        Array.from(bridgeCells.keys()).forEach(bIdx => {
            const bx = bIdx % size;
            const by = Math.floor(bIdx / size);
            const shape = classifyBridgeKind(bx, by);
            bridgeCells.set(bIdx, shape);
            bridgeShapes.add(shape);
        });

        // =========================================================================
        // BUILD TILES (Ground, Walls 1/2/3, Ramps, Elevation, Rivers, Bridges, Objects, Outer Void)
        // =========================================================================
        const isWallBorder = (tx, ty) => {
            if (tx < 0 || tx >= size || ty < 0 || ty >= size) return true;
            const nIdx = ty * size + tx;
            if (walkable[nIdx] || riverCells.has(nIdx) || bridgeCells.has(nIdx)) return false;
            return true;
        };
        const tiles = new Array(total);
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const idx = y * size + x;
                const tileElev = elevation[idx] || 0;
                if (bridgeCells.has(idx)) {
                    tiles[idx] = { category: "h", type: "bridge", kind: bridgeCells.get(idx), elevation: 0, walkable: true };
                } else if (riverCells.has(idx)) {
                    const rKind = riverCells.get(idx);
                    const isBranch = rKind.includes("branch");
                    tiles[idx] = {
                        category: isBranch ? "g" : "f",
                        type: isBranch ? "river-branch" : "river",
                        kind: rKind,
                        elevation: 0,
                        walkable: false,
                    };
                } else if (rampCells.has(idx) && walkable[idx]) {
                    tiles[idx] = {
                        category: "r",
                        type: "ramp",
                        kind: "hill-ramp",
                        elevation: tileElev,
                        rampDir: rampDirections.get(idx) || "n",
                        isRamp: true,
                        walkable: true,
                    };
                } else if (placedNaturalObjects.has(idx)) {
                    const spec = placedNaturalObjects.get(idx);
                    if (spec.solid) {
                        tiles[idx] = {
                            category: "e",
                            type: spec.type,
                            kind: spec.kind,
                            object: spec.object,
                            interiorBarrier: Boolean(spec.interiorBarrier),
                            variant: spec.variant,
                            elevation: tileElev,
                            walkable: false,
                        };
                    } else {
                        tiles[idx] = {
                            category: "e",
                            type: spec.type,
                            kind: spec.kind,
                            object: spec.object,
                            elevation: tileElev,
                            walkable: true,
                            speedMult: 0.78,
                        };
                    }
                } else if (walkable[idx]) {
                    const n = isWallBorder(x, y - 1);
                    const s = isWallBorder(x, y + 1);
                    const w = isWallBorder(x - 1, y);
                    const e = isWallBorder(x + 1, y);
                    const wallCount = (n ? 1 : 0) + (s ? 1 : 0) + (w ? 1 : 0) + (e ? 1 : 0);

                    if (wallCount === 0) {
                        tiles[idx] = { category: "a", type: "ground", kind: "empty", elevation: tileElev, walkable: true };
                    } else if (wallCount === 1) {
                        const dir = n ? "n" : s ? "s" : w ? "w" : "e";
                        tiles[idx] = { category: "b", type: "wall-1", dir, kind: "wall-1-" + dir, elevation: tileElev, walkable: true };
                    } else if (wallCount === 2) {
                        let dir = "ne";
                        if (n && e) dir = "ne";
                        else if (n && w) dir = "nw";
                        else if (s && e) dir = "se";
                        else if (s && w) dir = "sw";
                        else if (n && s) dir = "ns";
                        else if (w && e) dir = "ew";
                        tiles[idx] = { category: "c", type: "wall-2", dir, kind: "wall-2-" + dir, elevation: tileElev, walkable: true };
                    } else if (wallCount === 3) {
                        let dir = "new";
                        if (n && e && w) dir = "new";
                        else if (s && e && w) dir = "sew";
                        else if (n && s && e) dir = "nse";
                        else if (n && s && w) dir = "nsw";
                        tiles[idx] = { category: "d", type: "wall-3", dir, kind: "wall-3-" + dir, elevation: tileElev, walkable: true };
                    } else {
                        tiles[idx] = { category: "a", type: "ground", kind: "empty", elevation: tileElev, walkable: true };
                    }
                } else if (outsideMask[idx]) {
                    tiles[idx] = { category: "void", type: "void", kind: "outside", elevation: 0, walkable: false, outside: true };
                } else {
                    const fallbackBarrier = (x * 3 + y * 5) % 7 === 0 ? "batu" : "pohon";
                    tiles[idx] = {
                        category: "e",
                        type: "obstacle-" + fallbackBarrier,
                        kind: fallbackBarrier,
                        object: fallbackBarrier,
                        interiorBarrier: true,
                        variant: (x * 7 + y * 13) & 3,
                        elevation: 0,
                        walkable: false,
                    };
                }
            }
        }
        tiles.forEach((tileSpec, idx) => {
            if (tileSpec && !tileSpec.outside) tileSpec.geology = geology[idx];
        });

        // =========================================================================
        // STRATIFIED SECTOR SAMPLING FOR COINS & APPLES (100% Reachable Cells)
        // =========================================================================
        const sectors = Array.from({ length: 9 }, () => []);
        const allReachableOpenCells = [];
        for (let y = 1; y < size - 1; y += 1) {
            for (let x = 1; x < size - 1; x += 1) {
                const idx = y * size + x;
                const tSpec = tiles[idx];
                if (
                    walkable[idx] &&
                    finalReach.reachableMask[idx] &&
                    !riverCells.has(idx) &&
                    !bridgeCells.has(idx) &&
                    !rampCells.has(idx) &&
                    !placedNaturalObjects.has(idx) &&
                    geology[idx] !== 2 &&
                    tSpec &&
                    tSpec.walkable &&
                    tSpec.type !== "river" &&
                    tSpec.type !== "river-branch" &&
                    !tSpec.outside &&
                    !occupied.has(idx) &&
                    idx !== startIndex &&
                    idx !== goalIndex
                ) {
                    const cellObj = { idx, x, y };
                    allReachableOpenCells.push(cellObj);
                    const sx = Math.min(2, Math.floor((x / size) * 3));
                    const sy = Math.min(2, Math.floor((y / size) * 3));
                    const sectorId = sy * 3 + sx;
                    sectors[sectorId].push(cellObj);
                }
            }
        }

        const distCheck = (x, y, list, minDist = 4) => {
            return list.every(item => Math.abs(item.x - x) + Math.abs(item.y - y) >= minDist);
        };

        // Endless Mode Merchant / Mercenary NPC spawn near player start
        let merchant = null;
        if (gameMode === "endless" && !options.isCpu) {
            const p2ReservedDirs = [
                { x: first.cx + 1, y: first.cy },
                { x: first.cx - 1, y: first.cy },
                { x: first.cx, y: first.cy + 1 },
                { x: first.cx, y: first.cy - 1 },
            ];
            let coopP2ReservedIdx = -1;
            if (coopMode) {
                for (const d of p2ReservedDirs) {
                    if (d.x > 0 && d.x < size - 1 && d.y > 0 && d.y < size - 1) {
                        const rIdx = d.y * size + d.x;
                        if (walkable[rIdx] && (!riverCells.has(rIdx) || bridgeCells.has(rIdx))) {
                            coopP2ReservedIdx = rIdx;
                            break;
                        }
                    }
                }
            }
            const seenMerch = new Uint8Array(total);
            const queueMerch = [{ x: first.cx, y: first.cy, dist: 0 }];
            seenMerch[startIndex] = 1;
            const buckets = { 1: [], 2: [], 3: [], 4: [] };
            for (let head = 0; head < queueMerch.length; head += 1) {
                const cur = queueMerch[head];
                if (cur.dist > 0) {
                    const cIdx = cur.y * size + cur.x;
                    if (
                        walkable[cIdx] &&
                        finalReach.reachableMask[cIdx] &&
                        !bridgeCells.has(cIdx) &&
                        !riverCells.has(cIdx) &&
                        !placedNaturalObjects.has(cIdx) &&
                        !occupied.has(cIdx) &&
                        cIdx !== startIndex &&
                        cIdx !== goalIndex &&
                        cIdx !== coopP2ReservedIdx
                    ) {
                        buckets[cur.dist].push({ idx: cIdx, x: cur.x, y: cur.y });
                    }
                }
                if (cur.dist < 4) {
                    const dirs = [
                        { x: cur.x - 1, y: cur.y },
                        { x: cur.x, y: cur.y - 1 },
                        { x: cur.x + 1, y: cur.y },
                        { x: cur.x, y: cur.y + 1 },
                    ];
                    for (const n of dirs) {
                        if (n.x > 0 && n.x < size - 1 && n.y > 0 && n.y < size - 1) {
                            const nIdx = n.y * size + n.x;
                            if (!seenMerch[nIdx] && walkable[nIdx]) {
                                seenMerch[nIdx] = 1;
                                queueMerch.push({ x: n.x, y: n.y, dist: cur.dist + 1 });
                            }
                        }
                    }
                }
            }
            let chosenMerchant = buckets[2][0] || buckets[1][0] || buckets[3][0] || buckets[4][0] || null;
            if (!chosenMerchant && allReachableOpenCells.length > 0) {
                let bestDist = Infinity;
                for (const cell of allReachableOpenCells) {
                    if (occupied.has(cell.idx) || cell.idx === coopP2ReservedIdx) continue;
                    const d = Math.abs(cell.x - first.cx) + Math.abs(cell.y - first.cy);
                    if (d < bestDist) {
                        bestDist = d;
                        chosenMerchant = cell;
                    }
                }
            }
            if (chosenMerchant) {
                occupied.add(chosenMerchant.idx);
                merchant = { x: chosenMerchant.x, y: chosenMerchant.y };
            }
        }

        // Fruits (Apples)
        const apples = [];
        const targetFruits = coopMode ? 8 : 5;
        let fruitSector = Math.floor(rng() * 9);
        let attempts = 0;
        while (apples.length < targetFruits && attempts < 120) {
            attempts += 1;
            const sectorList = sectors[fruitSector % 9];
            fruitSector += 1;
            if (!sectorList || !sectorList.length) continue;
            const pickIdx = Math.floor(rng() * sectorList.length);
            const cell = sectorList[pickIdx];
            if (!occupied.has(cell.idx) && distCheck(cell.x, cell.y, apples, 4)) {
                occupied.add(cell.idx);
                apples.push({ x: cell.x, y: cell.y });
                sectorList.splice(pickIdx, 1);
            }
        }
        // Fallback if needed: fill remaining fruits from any reachable open cell
        for (const cell of allReachableOpenCells) {
            if (apples.length >= targetFruits) break;
            if (!occupied.has(cell.idx) && distCheck(cell.x, cell.y, apples, 2)) {
                occupied.add(cell.idx);
                apples.push({ x: cell.x, y: cell.y });
            }
        }

        // =========================================================================
        // COINS & DISTRIBUTION MODES (Point 2)
        // Default: 5 coins. Progressive: +1 every 3 stages completed, max cap 10 coins.
        // Stage 1-3: 5, Stage 4-6: 6, Stage 7-9: 7, Stage 10-12: 8, Stage 13-15: 9, Stage 16+: 10.
        // Distribution: full_arena (100% in arena), full_drops (100% from enemies), or hybrid (split).
        // =========================================================================
        const baseCoinsRequired = Math.min(10, 5 + Math.floor((level - 1) / 3));
        const coopCoinMultiplier = 1.8;
        const coinsRequired = coopMode
            ? Math.max(
                  Math.ceil(baseCoinsRequired * 1.5),
                  Math.min(baseCoinsRequired * 2, Math.round(baseCoinsRequired * coopCoinMultiplier)),
              )
            : baseCoinsRequired;

        let distMode = "hybrid";
        let freeCoinsCount = 0;
        let enemyDropCoinsCount = 0;

        if (gameMode === "endless") {
            const baseFreeCoins = Math.min(baseCoinsRequired, Math.max(3, Math.round(baseCoinsRequired * 0.55)));
            freeCoinsCount = coopMode
                ? Math.min(coinsRequired, Math.max(5, Math.round(baseFreeCoins * coopCoinMultiplier)))
                : baseFreeCoins;
            enemyDropCoinsCount = Math.max(0, coinsRequired - freeCoinsCount);
            distMode = enemyDropCoinsCount === 0 ? "full_arena" : "hybrid";
        } else {
            const roll = rng();
            if (roll < 0.34) {
                distMode = "full_arena";
                freeCoinsCount = coinsRequired;
                enemyDropCoinsCount = 0;
            } else if (roll < 0.67) {
                distMode = "full_drops";
                freeCoinsCount = 0;
                enemyDropCoinsCount = coinsRequired;
            } else {
                distMode = "hybrid";
                freeCoinsCount = coopMode
                    ? Math.round(coinsRequired * (0.35 + rng() * 0.3))
                    : Math.floor(rng() * (coinsRequired - 2)) + 1;
                if (freeCoinsCount < 1) freeCoinsCount = 1;
                if (freeCoinsCount >= coinsRequired) freeCoinsCount = coinsRequired - 1;
                enemyDropCoinsCount = coinsRequired - freeCoinsCount;
            }
        }

        const coins = [];
        let coinSector = Math.floor(rng() * 9);
        attempts = 0;
        while (coins.length < freeCoinsCount && attempts < 220) {
            attempts += 1;
            const sectorList = sectors[coinSector % 9];
            coinSector += 1;
            if (!sectorList || !sectorList.length) continue;
            const pickIdx = Math.floor(rng() * sectorList.length);
            const cell = sectorList[pickIdx];
            if (!occupied.has(cell.idx) && distCheck(cell.x, cell.y, coins, 3)) {
                occupied.add(cell.idx);
                coins.push({ x: cell.x, y: cell.y });
                sectorList.splice(pickIdx, 1);
            }
        }
        // Fallback if needed: fill remaining free coins from any reachable open cell
        for (const cell of allReachableOpenCells) {
            if (coins.length >= freeCoinsCount) break;
            if (!occupied.has(cell.idx) && distCheck(cell.x, cell.y, coins, 2)) {
                occupied.add(cell.idx);
                coins.push({ x: cell.x, y: cell.y });
            }
        }
        for (const cell of allReachableOpenCells) {
            if (coins.length >= freeCoinsCount) break;
            if (!occupied.has(cell.idx) && distCheck(cell.x, cell.y, coins, 1)) {
                occupied.add(cell.idx);
                coins.push({ x: cell.x, y: cell.y });
            }
        }

        // Save Portal hanya muncul di Mode Endless Solo (bukan arena CPU maupun 2P Co-op/Versus auto-save)
        let savePortal = null;
        if (gameMode === "endless" && !options.isCpu) {
            if (!options.disableSavePortal) {
                for (const cell of allReachableOpenCells) {
                    if (
                        !occupied.has(cell.idx) &&
                        distCheck(cell.x, cell.y, apples, 2) &&
                        distCheck(cell.x, cell.y, coins, 2)
                    ) {
                        const startDist = Math.abs(cell.x - first.cx) + Math.abs(cell.y - first.cy);
                        const goalDist =
                            Math.abs(cell.x - (goalIndex % size)) + Math.abs(cell.y - Math.floor(goalIndex / size));
                        if (startDist >= 2 && goalDist >= 2) {
                            occupied.add(cell.idx);
                            savePortal = { x: cell.x, y: cell.y };
                            break;
                        }
                    }
                }
                if (!savePortal && allReachableOpenCells.length > 0) {
                    const portalCandidates = allReachableOpenCells.filter(
                        c => !merchant || c.x !== merchant.x || c.y !== merchant.y,
                    );
                    const pool = portalCandidates.length > 0 ? portalCandidates : allReachableOpenCells;
                    const fallbackCell = pool[Math.floor(pool.length / 2)];
                    savePortal = { x: fallbackCell.x, y: fallbackCell.y };
                }
            }
        }

        const openEdges = [];
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const current = y * size + x;
                if (!walkable[current]) continue;
                if (x + 1 < size && walkable[current + 1]) openEdges.push(`${current}:${current + 1}`);
                if (y + 1 < size && walkable[current + size]) openEdges.push(`${current}:${current + size}`);
            }
        }

        const mazeResult = {
            level,
            seed: normalizedSeed,
            geology,
            geologyTargets: { waterPercent: waterTargetPercent, hillPercentOfLand: hillTargetPercent },
            title: `Level ${level}: ${theme.name}`,
            theme,
            biomeKey,
            gridSize: size,
            walkable,
            elevation,
            rampCount: rampCells.size,
            bridgeShapes: Array.from(bridgeShapes),
            tiles,
            rooms,
            start: { x: first.cx, y: first.cy },
            goal: { x: goalIndex % size, y: Math.floor(goalIndex / size) },
            savePortal,
            merchant,
            openEdges,
            apples,
            fruits: apples.map(fruit => ({ ...fruit })),
            coins,
            coinsRequired: coinsRequired,
            freeCoinsCount,
            enemyDropCoinsCount,
            distMode,
            gameMode,
            coopMode,
            difficultyStars,
            reachableMask: finalReach.reachableMask,
            cachedCanvas: null,
        };
        if (typeof document !== "undefined") {
            mazeResult.cachedCanvas = this.createOffscreenMazeCanvas(mazeResult);
        }
        return mazeResult;
    },

    /**
     * Pre-render static themed maze onto an offscreen canvas for 60 FPS performance on low-end hardware
     * (RAM 1 GB, CPU dual-core < 1GHz). Reduces per-frame canvas draw calls by ~90%.
     * @param {Object} maze
     * @returns {HTMLCanvasElement|null}
     */
    createOffscreenMazeCanvas(maze) {
        if (typeof document === "undefined") return null;
        const size = maze.gridSize;
        const tile = 42;
        const canvas = document.createElement("canvas");
        canvas.width = size * tile;
        canvas.height = size * tile;
        const context = canvas.getContext("2d");
        if (!context) return null;

        const hash = (x, y) => (Math.imul(x + (maze.level || 1) * 17, 374761393) + Math.imul(y + 23, 668265263)) >>> 0;

        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const index = y * size + x;
                const worldX = x * tile;
                const worldY = y * tile;
                const random = hash(x, y);
                const tileSpec = (maze.tiles && maze.tiles[index]) || null;

                // Transparent outer void outside maze arena
                if (tileSpec && (tileSpec.outside || tileSpec.type === "void")) {
                    continue;
                }

                const geology = maze.geology ? maze.geology[index] : 0;
                this.drawGeologyTile(context, worldX, worldY, tile, geology, maze.theme, random);

                // Bridge Tile (Category h)
                if (tileSpec && tileSpec.type === "bridge") {
                    this.drawBridgeTile(context, worldX, worldY, tile, tileSpec, maze.theme);
                }
                // River & Branch Tiles (Categories f, g)
                else if (tileSpec && (tileSpec.type === "river" || tileSpec.type === "river-branch")) {
                    context.fillStyle = maze.theme.water || "#1d4ed8";
                    context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    const isDeep = (tileSpec.kind || "").includes("deep") || tileSpec.type === "river-branch";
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
                }
                // Walkable Ground & Barrier Object Tiles (Categories a, b, c, d, e, r)
                else if (maze.walkable[index] || (tileSpec && tileSpec.object)) {
                    if (geology !== 1) {
                        context.fillStyle = maze.theme.ground;
                        context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    }
                    this.drawElevationOverlay(context, worldX, worldY, tile, maze, x, y, tileSpec);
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
                        this.drawNaturalObjectTile(context, worldX, worldY, tile, tileSpec, maze.theme, random);
                    }
                }
            }
        }

        // Hedge trim borders only against explicit legacy forest walls (never outside void or interior barriers)
        const isLegacyWallAt = idx => {
            const spec = maze.tiles && maze.tiles[idx];
            return Boolean(spec && !spec.outside && !spec.object && spec.type === "forest");
        };
        context.lineCap = "round";
        context.lineWidth = 9;
        context.strokeStyle = maze.theme.trim;
        context.beginPath();
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const index = y * size + x;
                if (!maze.walkable[index]) continue;
                const px = x * tile;
                const py = y * tile;
                if (x > 0 && isLegacyWallAt(index - 1)) {
                    context.moveTo(px, py + 4);
                    context.lineTo(px, py + tile - 4);
                }
                if (x < size - 1 && isLegacyWallAt(index + 1)) {
                    context.moveTo(px + tile, py + 4);
                    context.lineTo(px + tile, py + tile - 4);
                }
                if (y > 0 && isLegacyWallAt(index - size)) {
                    context.moveTo(px + 4, py);
                    context.lineTo(px + tile - 4, py);
                }
                if (y < size - 1 && isLegacyWallAt(index + size)) {
                    context.moveTo(px + 4, py + tile);
                    context.lineTo(px + tile - 4, py + tile);
                }
            }
        }
        context.stroke();

        // Crisp subtle water shoreline highlights where river borders walkable grass
        context.lineWidth = 2;
        context.strokeStyle = maze.theme.waterFoam || "rgba(147, 197, 253, 0.55)";
        context.beginPath();
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const index = y * size + x;
                const spec = maze.tiles && maze.tiles[index];
                if (!spec || (spec.type !== "river" && spec.type !== "river-branch")) continue;
                const px = x * tile;
                const py = y * tile;
                if (x > 0 && maze.walkable[index - 1]) {
                    context.moveTo(px + 1, py + 1);
                    context.lineTo(px + 1, py + tile - 1);
                }
                if (x < size - 1 && maze.walkable[index + 1]) {
                    context.moveTo(px + tile - 1, py + 1);
                    context.lineTo(px + tile - 1, py + tile - 1);
                }
                if (y > 0 && maze.walkable[index - size]) {
                    context.moveTo(px + 1, py + 1);
                    context.lineTo(px + tile - 1, py + 1);
                }
                if (y < size - 1 && maze.walkable[index + size]) {
                    context.moveTo(px + 1, py + tile - 1);
                    context.lineTo(px + tile - 1, py + tile - 1);
                }
            }
        }
        context.stroke();

        // Outer double-contour border surrounding the playable arena perimeter
        this.drawArenaOuterBorder(context, maze, 0, 0, size, size, tile);

        return canvas;
    },

    /**
     * Generate a guaranteed-solvable map for Time Trial Mode
     * @param {number} stageNum
     * @param {number} [gridSize=8]
     * @returns {Object}
     */
    generateTimeTrialMap(stageNum, gridSize = 8) {
        const rng = this.createRng(9000 + stageNum * 137);
        const startY = Math.floor(rng() * (gridSize - 4)) + 2;
        const goalY = Math.floor(rng() * (gridSize - 4)) + 1;
        const turnX = Math.floor(rng() * 3) + 3; // column 3..5

        const start = { x: 1, y: startY };
        const goal = { x: gridSize - 2, y: goalY };

        // Carve safe L-corridor path so map is 100% solvable with simple loops
        const safePath = new Set();
        const apples = [];
        const coins = [];
        const rocks = [];

        for (let x = start.x; x <= turnX; x++) {
            safePath.add(`${x},${start.y}`);
        }
        const minY = Math.min(start.y, goal.y);
        const maxY = Math.max(start.y, goal.y);
        for (let y = minY; y <= maxY; y++) {
            safePath.add(`${turnX},${y}`);
        }
        for (let x = turnX; x <= goal.x; x++) {
            safePath.add(`${x},${goal.y}`);
        }

        // Place apples and coins along the safe path
        apples.push({ x: Math.max(2, turnX - 1), y: start.y });
        if (start.y !== goal.y) {
            apples.push({ x: turnX, y: goal.y });
        } else {
            apples.push({ x: Math.min(gridSize - 3, turnX + 1), y: goal.y });
        }

        coins.push({ x: turnX, y: start.y });
        if (turnX + 1 < goal.x) {
            coins.push({ x: turnX + 1, y: goal.y });
        }

        // Place decorative forest boulders outside the safe path
        for (let y = 1; y < gridSize - 1; y++) {
            for (let x = 1; x < gridSize - 1; x++) {
                const key = `${x},${y}`;
                if (!safePath.has(key) && rng() < 0.22) {
                    rocks.push({ x, y });
                }
            }
        }

        return {
            level: stageNum,
            title: `Time Trial Peta #${stageNum}`,
            concept: "Kecepatan & Ketepatan Kode (+15 Detik Bonus)",
            hint: "Capai Bibit Ajaib secepat mungkin untuk mendapat tambahan waktu +15 detik!",
            gridSize,
            start,
            goal,
            optimalCommands: 4,
            apples,
            coins,
            rocks,
            muds: [],
        };
    },

    /**
     * Generate a single column (x = colIndex) for Endless Mode (Scrolling Grid)
     * Guarantees at least 1 Apple tree and open passable rows so the player can survive indefinitely
     * if they plan their route through Apple trees.
     * @param {number} colIndex
     * @param {number} [gridSize=8]
     * @param {number} [baseSeed=777]
     * @returns {{ apples: Array, coins: Array, rocks: Array, muds: Array }}
     */
    generateEndlessColumn(colIndex, gridSize = 8, baseSeed = 777) {
        const rng = this.createRng(baseSeed + colIndex * 313);
        const apples = [];
        const coins = [];
        const rocks = [];
        const muds = [];

        if (colIndex <= 2) {
            // Starting columns are clear with a welcoming apple
            if (colIndex === 2) {
                apples.push({ x: colIndex, y: Math.floor(gridSize / 2) });
            }
            return { apples, coins, rocks, muds };
        }

        // Pick 1 or 2 rows for Apple trees (essential energy refill in Endless mode)
        const appleY1 = Math.floor(rng() * (gridSize - 2)) + 1;
        apples.push({ x: colIndex, y: appleY1 });

        if (colIndex % 2 === 0) {
            const coinY = ((appleY1 + 2) % (gridSize - 2)) + 1;
            coins.push({ x: colIndex, y: coinY });
        }

        // Add 1 or 2 rocks in remaining rows (never blocking more than 2 cells per column)
        for (let y = 1; y < gridSize - 1; y++) {
            if (y === appleY1 || Math.abs(y - appleY1) <= 1) continue;
            const roll = rng();
            if (roll < 0.18 && rocks.length < 2) {
                rocks.push({ x: colIndex, y });
            } else if (roll >= 0.18 && roll < 0.24 && muds.length < 1) {
                muds.push({ x: colIndex, y });
            }
        }

        return { apples, coins, rocks, muds };
    },
});
