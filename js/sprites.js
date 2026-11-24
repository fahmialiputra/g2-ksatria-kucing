/**
 * 100% Custom Vector SVG Sprite & Icon Library for Petualangan Ksatria Kucing (Grade 2 SD)
 * Built exclusively with Dom.svgEl (document.createElementNS) — zero innerHTML, zero system emojis,
 * and zero external CDN dependencies.
 */
/**
 * Base Anatomical Color Palettes for Player 1 (Red/Orange) & Player 2 (Blue/Azure)
 * Both players share the 100% exact same anatomical vector base and animation frames.
 */
const KNIGHT_PALETTES = {
    red: {
        mantleColor: "#dc2626",
        mantleAccent: "#fca5a5",
        furColor: "#f59e0b",
        furStroke: "#fef08a",
        rangerTunic: "#15803d",
        rangerDark: "#14532d",
        rangerAccent: "#4ade80",
        leather: "#78350f",
        leatherDark: "#451a03",
        buckle: "#fde047",
        label: "Merah",
    },
    blue: {
        mantleColor: "#2563eb",
        mantleAccent: "#93c5fd",
        furColor: "#38bdf8",
        furStroke: "#bae6fd",
        rangerTunic: "#1e3a8a",
        rangerDark: "#172554",
        rangerAccent: "#60a5fa",
        leather: "#475569",
        leatherDark: "#1e293b",
        buckle: "#facc15",
        label: "Biru",
    },
};

const Sprites = {
    ASSET_VERSION: "v14",

    /**
     * Helper to resolve latest standalone SVG animation asset URL with cache-busting versioning
     * @param {string} state
     * @param {string} direction
     * @param {number} frameIndex
     * @param {string|null} [weaponClass=null]
     * @param {number} [evoTier=1]
     * @returns {string}
     */
    getAnimationAssetUrl(state = "idle", direction = "down", frameIndex = 0, weaponClass = null, evoTier = 1) {
        let anim = "idle";
        if (state === "walk" || state === "bergerak") anim = "bergerak";
        else if (state === "attack" || state === "mengayunkan-pedang") anim = "mengayunkan-pedang";
        const dir = ["down", "up", "left", "right"].includes(direction) ? direction : "down";
        const frame = Math.max(1, Math.min(4, Math.floor(frameIndex || 0) + 1));
        if (weaponClass) {
            const classDirMap = {
                "dual-sword": "dual_sword",
                "shield-sword": "sword_shield",
                "great-sword": "great_sword",
                "spear-sword": "spear_sword",
                archer: "archer",
                "mage-staff": "mage_staff",
                "scythe-blade": "scythe_blade",
                "hammer-guardian": "hammer_guardian",
            };
            const subFolder = classDirMap[weaponClass] || weaponClass;
            const folderBase = Number(evoTier) >= 2 ? "evolutions_tier2" : "evolutions";
            return `./assets/animations/${folderBase}/${subFolder}/${anim}/${dir}/frame-${frame}.svg?v=${Sprites.ASSET_VERSION}`;
        }
        return `./assets/animations/${anim}/${dir}/frame-${frame}.svg?v=${Sprites.ASSET_VERSION}`;
    },

    /**
     * Helper to resolve standalone enemy SVG asset URL with evolution stages
     * @param {string} enemyType
     * @param {string} state
     * @param {string} direction
     * @param {number} [evoStage=0]
     * @returns {string}
     */
    getEnemyAssetUrl(enemyType, state = "idle", direction = "down", evoStage = 0) {
        const validDir = ["down", "up", "right", "left"].includes(direction) ? direction : "down";
        const validState = ["idle", "walk", "attack"].includes(state) ? state : "idle";
        let folder = enemyType;
        if (evoStage === 1) {
            folder = `${enemyType}-evo1`;
        } else if (evoStage >= 2) {
            folder = `${enemyType}-evo2`;
        }
        return `assets/enemies/${folder}/${validState}-${validDir}.svg?v=${Sprites.ASSET_VERSION}`;
    },

    /**
     * Primary Hero Brand Logo (Shield + Cat Knight with Full Anatomy + Leaf Sword + Magic Sprout)
     * @param {number} [size=128]
     * @returns {SVGElement}
     */
    brandLogo(size = 128) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 140 140",
                width: size,
                height: size,
                className: "custom-brand-logo",
                role: "img",
                "aria-label": "Logo Petualangan Ksatria Kucing",
            },
            [
                // Outer magical aura ring
                Dom.svgEl("circle", {
                    cx: 70,
                    cy: 70,
                    r: 64,
                    fill: "#0b2218",
                    stroke: "#10b981",
                    "stroke-width": 3,
                    "stroke-dasharray": "8 4",
                }),
                // Royal Shield Base
                Dom.svgEl("polygon", {
                    points: "70,10 124,32 114,96 70,130 26,96 16,32",
                    fill: "#163829",
                    stroke: "#f59e0b",
                    "stroke-width": 5,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("polygon", {
                    points: "70,18 114,37 106,91 70,120 34,91 26,37",
                    fill: "#1e4635",
                    stroke: "#34d399",
                    "stroke-width": 2,
                }),
                // Crossed Golden Swords behind Cat Knight
                Dom.svgEl("line", {
                    x1: 28,
                    y1: 108,
                    x2: 112,
                    y2: 26,
                    stroke: "#fde047",
                    "stroke-width": 6,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 112,
                    y1: 108,
                    x2: 28,
                    y2: 26,
                    stroke: "#fde047",
                    "stroke-width": 6,
                    "stroke-linecap": "round",
                }),
                // Cat Knight Tail (curling behind body)
                Dom.svgEl("path", {
                    d: "M46 96 C32 94 28 80 34 72 C38 80 44 88 52 92 Z",
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 1.5,
                }),
                // Cat Knight Feet / Armored Boots (resting firmly inside shield)
                Dom.svgEl("path", {
                    d: "M50 102 L64 102 L62 110 L48 110 Z",
                    fill: "#0f291e",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                }),
                Dom.svgEl("path", {
                    d: "M76 102 L90 102 L92 110 L78 110 Z",
                    fill: "#0f291e",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                }),
                // Armored Torso with royal star
                Dom.svgEl("rect", {
                    x: 48,
                    y: 78,
                    width: 44,
                    height: 26,
                    rx: 8,
                    fill: "#143828",
                    stroke: "#f59e0b",
                    "stroke-width": 2.5,
                }),
                Dom.svgEl("circle", { cx: 70, cy: 90, r: 4, fill: "#fde047" }),
                // Left Arm & Shield Paw
                Dom.svgEl("circle", { cx: 44, cy: 88, r: 6, fill: "#f59e0b", stroke: "#fef08a", "stroke-width": 1.5 }),
                // Right Arm holding Leaf Sword
                Dom.svgEl("circle", { cx: 96, cy: 88, r: 6, fill: "#f59e0b", stroke: "#fef08a", "stroke-width": 1.5 }),
                Dom.svgEl("line", {
                    x1: 96,
                    y1: 88,
                    x2: 118,
                    y2: 60,
                    stroke: "#34d399",
                    "stroke-width": 4.5,
                    "stroke-linecap": "round",
                }),
                // Cat Head (Orange Tabby Knight)
                Dom.svgEl("path", {
                    d: "M42 58 L48 32 L62 46 L78 46 L92 32 L98 58 C102 82 90 100 70 104 C50 100 38 82 42 58 Z",
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 3,
                    "stroke-linejoin": "round",
                }),
                // Inner Ears
                Dom.svgEl("polygon", { points: "48,38 51,48 58,46", fill: "#fb7185" }),
                Dom.svgEl("polygon", { points: "92,38 89,48 82,46", fill: "#fb7185" }),
                // Knight Crimson Helmet Visor Band
                Dom.svgEl("path", {
                    d: "M40 58 L100 58 L95 45 L45 45 Z",
                    fill: "#ef4444",
                    stroke: "#fecdd3",
                    "stroke-width": 2,
                }),
                // Helmet Emerald Gem
                Dom.svgEl("polygon", {
                    points: "70,40 76,49 70,58 64,49",
                    fill: "#10b981",
                    stroke: "#ffffff",
                    "stroke-width": 1.5,
                }),
                // Bright Eyes
                Dom.svgEl("circle", { cx: 56, cy: 70, r: 5.5, fill: "#0f172a" }),
                Dom.svgEl("circle", { cx: 54.5, cy: 68.5, r: 2, fill: "#ffffff" }),
                Dom.svgEl("circle", { cx: 84, cy: 70, r: 5.5, fill: "#0f172a" }),
                Dom.svgEl("circle", { cx: 82.5, cy: 68.5, r: 2, fill: "#ffffff" }),
                // Cute Pink Nose & Smile
                Dom.svgEl("polygon", { points: "70,75 66,81 74,81", fill: "#e11d48" }),
                Dom.svgEl("path", {
                    d: "M63 85 Q70 91 77 85",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 2.5,
                    "stroke-linecap": "round",
                }),
                // Whiskers
                Dom.svgEl("line", {
                    x1: 34,
                    y1: 73,
                    x2: 46,
                    y2: 75,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 34,
                    y1: 80,
                    x2: 46,
                    y2: 79,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 106,
                    y1: 73,
                    x2: 94,
                    y2: 75,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 106,
                    y1: 80,
                    x2: 94,
                    y2: 79,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
            ],
        );
    },

    /**
     * Parallax Magical Forest Background SVG for Title Screen
     * @returns {SVGElement}
     */
    parallaxForest() {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 1200 600",
                preserveAspectRatio: "xMidYMid slice",
                className: "parallax-forest-svg",
                "aria-hidden": "true",
            },
            [
                // Sky Gradient & Sunbeams
                Dom.svgEl("rect", { x: 0, y: 0, width: 1200, height: 600, fill: "#071710" }),
                Dom.svgEl("circle", { cx: 960, cy: 110, r: 65, fill: "#fde047", opacity: "0.22" }),
                Dom.svgEl("circle", { cx: 960, cy: 110, r: 40, fill: "#fef08a", opacity: "0.45" }),
                // Distant Layer Hills & Giant Trees
                Dom.svgEl("path", {
                    d: "M0 420 Q200 330 450 400 T900 370 T1200 410 L1200 600 L0 600 Z",
                    fill: "#0d291d",
                    className: "parallax-layer-back",
                }),
                // Midground Pine silhouettes
                Dom.svgEl("polygon", { points: "120,160 60,420 180,420", fill: "#123526", opacity: "0.85" }),
                Dom.svgEl("polygon", { points: "240,210 190,430 290,430", fill: "#153e2c", opacity: "0.9" }),
                Dom.svgEl("polygon", { points: "1040,150 970,430 1110,430", fill: "#123526", opacity: "0.85" }),
                Dom.svgEl("polygon", { points: "910,220 860,440 960,440", fill: "#153e2c", opacity: "0.9" }),
                // Foreground Magical Meadow
                Dom.svgEl("path", {
                    d: "M0 470 Q320 430 620 475 T1200 460 L1200 600 L0 600 Z",
                    fill: "#163829",
                    className: "parallax-layer-front",
                }),
                // Glowing Fireflies & Magical Spores
                Dom.svgEl("circle", { cx: 180, cy: 260, r: 5, fill: "#fde047", opacity: "0.8" }),
                Dom.svgEl("circle", { cx: 340, cy: 190, r: 4, fill: "#34d399", opacity: "0.75" }),
                Dom.svgEl("circle", { cx: 520, cy: 120, r: 5, fill: "#fde047", opacity: "0.7" }),
                Dom.svgEl("circle", { cx: 780, cy: 170, r: 6, fill: "#34d399", opacity: "0.8" }),
                Dom.svgEl("circle", { cx: 1050, cy: 280, r: 4.5, fill: "#fde047", opacity: "0.85" }),
            ],
        );
    },

    /**
     * Tenda Markas Utama (Headquarters Tent) Custom SVG Badge
     * @param {number} [size=56]
     * @returns {SVGElement}
     */
    tentBadge(size = 56) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 64 64",
                width: size,
                height: size,
                role: "img",
                "aria-label": "Tenda Markas Ksatria Kucing",
            },
            [
                Dom.svgEl("rect", {
                    x: 4,
                    y: 4,
                    width: 56,
                    height: 56,
                    rx: 14,
                    fill: "#163829",
                    stroke: "#f59e0b",
                    "stroke-width": 2.5,
                }),
                // Flagpole on top
                Dom.svgEl("line", { x1: 32, y1: 8, x2: 32, y2: 18, stroke: "#fde047", "stroke-width": 2.5 }),
                Dom.svgEl("polygon", { points: "32,8 46,12 32,16", fill: "#ef4444" }),
                // Tent Body
                Dom.svgEl("polygon", {
                    points: "32,16 54,50 10,50",
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linejoin": "round",
                }),
                // Tent Stripes
                Dom.svgEl("polygon", { points: "32,16 42,50 22,50", fill: "#d97706" }),
                // Warm Glowing Entrance
                Dom.svgEl("polygon", {
                    points: "32,30 40,50 24,50",
                    fill: "#0f172a",
                    stroke: "#fde047",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 32, cy: 38, r: 3, fill: "#fde047" }),
            ],
        );
    },

    /**
     * Multi-State 2.5D Forest Ranger Cat Knight Sprite with Dynamic Direction & Backpack Upgrades
     * @param {'red'|'blue'} [playerColor='red']
     * @param {'idle'|'walk'|'eat'|'tired'|'victory'} [state='idle']
     * @param {number} [size=44]
     * @param {'down'|'up'|'left'|'right'} [direction='down']
     * @param {'small'|'medium'|'large'} [backpackTier='small']
     * @returns {SVGElement}
     */
    /**
     * 2.5D Forest Ranger Cat Knight Sprite with 4-Directional 4-Frame Animation
     * @param {'red'|'blue'} [playerColor='red']
     * @param {'idle'|'walk'|'attack'|'eat'|'tired'|'victory'} [state='idle']
     * @param {number} [size=44]
     * @param {'down'|'up'|'left'|'right'} [direction='down']
     * @param {'small'|'medium'|'large'} [backpackTier='small']
     * @param {number} [frameIndex=0]
     * @param {string|null} [weaponClass=null]
     * @param {number} [evoTier=1]
     * @returns {SVGElement}
     */
    catKnight(
        playerColor = "red",
        state = "idle",
        size = 44,
        direction = "down",
        backpackTier = "small",
        frameIndex = 0,
        weaponClass = null,
        evoTier = 1,
    ) {
        if (state === "mengayunkan-pedang") state = "attack";
        if (state === "bergerak") state = "walk";
        const pal = KNIGHT_PALETTES[playerColor] || KNIGHT_PALETTES.red;
        const isBlue = playerColor === "blue";
        const {
            mantleColor,
            mantleAccent,
            furColor,
            furStroke,
            rangerTunic,
            rangerDark,
            rangerAccent,
            leather,
            leatherDark,
            buckle,
            label,
        } = pal;
        const frame = Math.max(0, Math.min(3, Math.floor(frameIndex || 0)));
        const resolvedTier = weaponClass ? Math.max(1, Math.floor(Number(evoTier) || 1)) : 0;
        const children = [];

        // Latest Standalone Animated SVG Asset Link with versioning (Tier 1 vs Tier 2+)
        const assetUrl = Sprites.getAnimationAssetUrl(state, direction, frame, weaponClass, resolvedTier || 1);
        const assetImageEl = Dom.svgEl("image", {
            href: assetUrl,
            "xlink:href": assetUrl,
            width: 64,
            height: 64,
            x: 0,
            y: 0,
            preserveAspectRatio: "xMidYMid meet",
        });
        if (isBlue) {
            // Azure hue filter for Player 2 while preserving SVG artwork sharpness
            assetImageEl.style.filter = "hue-rotate(185deg) saturate(1.2)";
        }

        // Helper: Build Backpack based on tier
        const buildBackpackBack = () => {
            const g = Dom.svgEl("g", { className: "ranger-backpack-group" });
            if (backpackTier === "large") {
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 18,
                        y: 25,
                        width: 28,
                        height: 7,
                        rx: 3.5,
                        fill: "#14532d",
                        stroke: "#10b981",
                        "stroke-width": 1.5,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("line", { x1: 24, y1: 25, x2: 24, y2: 32, stroke: buckle, "stroke-width": 1.5 }),
                );
                g.appendChild(
                    Dom.svgEl("line", { x1: 40, y1: 25, x2: 40, y2: 32, stroke: buckle, "stroke-width": 1.5 }),
                );
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 19,
                        y: 31,
                        width: 26,
                        height: 18,
                        rx: 4,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 2,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("path", {
                        d: "M19 31 L45 31 L43 39 L21 39 Z",
                        fill: "#92400e",
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                );
                g.appendChild(Dom.svgEl("rect", { x: 30, y: 38, width: 4, height: 3, rx: 1, fill: buckle }));
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 14,
                        y: 35,
                        width: 5,
                        height: 9,
                        rx: 2,
                        fill: "#38bdf8",
                        stroke: "#bae6fd",
                        "stroke-width": 1,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 45,
                        y: 35,
                        width: 5,
                        height: 9,
                        rx: 2,
                        fill: "#b45309",
                        stroke: buckle,
                        "stroke-width": 1,
                    }),
                );
            } else if (backpackTier === "medium") {
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 21,
                        y: 32,
                        width: 22,
                        height: 16,
                        rx: 4,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1.8,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("path", {
                        d: "M21 32 L43 32 L41 39 L23 39 Z",
                        fill: "#92400e",
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                );
                g.appendChild(Dom.svgEl("rect", { x: 30, y: 38, width: 4, height: 3, rx: 1, fill: buckle }));
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 16,
                        y: 36,
                        width: 5,
                        height: 8,
                        rx: 2,
                        fill: "#92400e",
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 43,
                        y: 36,
                        width: 5,
                        height: 8,
                        rx: 2,
                        fill: "#92400e",
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                );
            } else {
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 23,
                        y: 33,
                        width: 18,
                        height: 14,
                        rx: 3.5,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1.8,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("path", {
                        d: "M23 33 L41 33 L39 39 L25 39 Z",
                        fill: "#92400e",
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                );
                g.appendChild(Dom.svgEl("rect", { x: 30, y: 38, width: 4, height: 3, rx: 1, fill: buckle }));
            }
            return g;
        };

        // Helper: Build Side Profile Backpack
        const buildBackpackSide = () => {
            const g = Dom.svgEl("g", { className: "ranger-backpack-side" });
            if (backpackTier === "large") {
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 11,
                        y: 26,
                        width: 15,
                        height: 6,
                        rx: 3,
                        fill: "#14532d",
                        stroke: "#10b981",
                        "stroke-width": 1.2,
                    }),
                );
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 12,
                        y: 31,
                        width: 14,
                        height: 17,
                        rx: 4,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 2,
                    }),
                );
                g.appendChild(Dom.svgEl("path", { d: "M12 31 L26 31 L24 38 L12 38 Z", fill: "#92400e" }));
                g.appendChild(Dom.svgEl("rect", { x: 18, y: 37, width: 3, height: 3, rx: 1, fill: buckle }));
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 8,
                        y: 36,
                        width: 5,
                        height: 9,
                        rx: 2,
                        fill: "#38bdf8",
                        stroke: "#bae6fd",
                        "stroke-width": 1,
                    }),
                );
            } else if (backpackTier === "medium") {
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 13,
                        y: 32,
                        width: 13,
                        height: 15,
                        rx: 3.5,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1.8,
                    }),
                );
                g.appendChild(Dom.svgEl("path", { d: "M13 32 L26 32 L24 38 L13 38 Z", fill: "#92400e" }));
                g.appendChild(Dom.svgEl("rect", { x: 18, y: 37, width: 3, height: 3, rx: 1, fill: buckle }));
            } else {
                g.appendChild(
                    Dom.svgEl("rect", {
                        x: 15,
                        y: 33,
                        width: 11,
                        height: 13,
                        rx: 3,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1.5,
                    }),
                );
                g.appendChild(Dom.svgEl("path", { d: "M15 33 L26 33 L24 38 L15 38 Z", fill: "#92400e" }));
                g.appendChild(Dom.svgEl("rect", { x: 19, y: 37, width: 3, height: 3, rx: 1, fill: buckle }));
            }
            return g;
        };

        // 1. Ground Contact Shadow (Keeps character grounded without bouncing)
        children.push(Dom.svgEl("ellipse", { cx: 32, cy: 59, rx: 18, ry: 4.5, fill: "rgba(0,0,0,0.38)" }));

        // ==========================================
        // ORIENTATION: UP (Back View - Heading North)
        // ==========================================
        if (direction === "up") {
            let tailPath = "M20 44 C8 38 10 16 18 12 C22 20 20 36 26 46 Z";
            if (state === "walk") {
                if (frame === 1) tailPath = "M20 44 C6 36 8 14 16 10 C20 18 20 36 26 46 Z";
                else if (frame === 3) tailPath = "M20 44 C10 40 12 18 20 14 C24 22 20 36 26 46 Z";
            } else {
                if (frame === 1) tailPath = "M20 44 C7 37 9 15 17 11 C21 19 20 36 26 46 Z";
                else if (frame === 3) tailPath = "M20 44 C9 39 11 17 19 13 C23 21 20 36 26 46 Z";
            }
            children.push(
                Dom.svgEl("path", { d: tailPath, fill: furColor, stroke: furStroke, "stroke-width": 1.8 }),
                Dom.svgEl("path", { d: "M14 16 C12 13 14 11 18 12 C18 15 16 17 14 16 Z", fill: "#ffffff" }),
            );

            // Two Ranger Trail Boots (Organic stepping stride, no body translation)
            const leftLegY = state === "walk" ? (frame === 1 ? 48 : frame === 3 ? 53 : 51) : 51;
            const rightLegY = state === "walk" ? (frame === 1 ? 53 : frame === 3 ? 48 : 51) : 51;

            children.push(
                Dom.svgEl("rect", {
                    x: 20,
                    y: leftLegY,
                    width: 9,
                    height: 8,
                    rx: 2.5,
                    fill: "#1e293b",
                    stroke: rangerAccent,
                    "stroke-width": 1,
                }),
                Dom.svgEl("path", {
                    d: `M18 ${leftLegY + 5} L29 ${leftLegY + 5} L30 ${leftLegY + 10} L17 ${leftLegY + 10} Z`,
                    fill: mantleColor,
                    stroke: buckle,
                    "stroke-width": 1.2,
                }),
                Dom.svgEl("rect", {
                    x: 35,
                    y: rightLegY,
                    width: 9,
                    height: 8,
                    rx: 2.5,
                    fill: "#1e293b",
                    stroke: rangerAccent,
                    "stroke-width": 1,
                }),
                Dom.svgEl("path", {
                    d: `M34 ${rightLegY + 5} L45 ${rightLegY + 5} L46 ${rightLegY + 10} L33 ${rightLegY + 10} Z`,
                    fill: mantleColor,
                    stroke: buckle,
                    "stroke-width": 1.2,
                }),
            );

            // Forest Ranger Tunic (Back View)
            children.push(
                Dom.svgEl("rect", {
                    x: 19,
                    y: 31,
                    width: 26,
                    height: 16,
                    rx: 5,
                    fill: rangerTunic,
                    stroke: rangerDark,
                    "stroke-width": 1.8,
                }),
                Dom.svgEl("line", { x1: 19, y1: 44, x2: 45, y2: 44, stroke: leather, "stroke-width": 3 }),
            );

            // Centered Ranger Backpack
            children.push(buildBackpackBack());

            // Ranger Cowl / Mantle Back Collar
            children.push(
                Dom.svgEl("path", {
                    d: "M17 28 Q32 35 47 28 L44 32 Q32 38 20 32 Z",
                    fill: mantleColor,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
            );

            // Right Arm (screen left) holding Leaf Sword from behind
            const swordStrideY = state === "walk" ? (frame === 1 ? -1 : frame === 3 ? 1 : 0) : 0;
            const swordAttackY = state === "attack" ? (frame === 1 ? 16 : frame === 2 ? 14 : 20) : 24 + swordStrideY;
            children.push(
                Dom.svgEl("rect", {
                    x: 13,
                    y: 33,
                    width: 7,
                    height: 10,
                    rx: 3,
                    fill: rangerTunic,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 16, cy: 41, r: 3, fill: furColor }),
                Dom.svgEl("line", {
                    x1: 16,
                    y1: 41,
                    x2: 6,
                    y2: swordAttackY,
                    stroke: "#10b981",
                    "stroke-width": 4,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 16,
                    y1: 41,
                    x2: 7,
                    y2: swordAttackY + 1,
                    stroke: "#a7f3d0",
                    "stroke-width": 1.5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", { cx: 16, cy: 41, r: 3.5, fill: buckle }),
            );
            if (state === "attack") {
                children.push(
                    Dom.svgEl("path", {
                        d: frame === 1 ? "M16 41 Q0 20 6 8 Q20 18 16 41 Z" : "M16 41 Q2 24 8 12 Q20 20 16 41 Z",
                        fill: "rgba(16, 185, 129, 0.45)",
                        stroke: "#34d399",
                        "stroke-width": 1.5,
                    }),
                );
            }

            // Left Arm (screen right) holding Buckler Shield
            children.push(
                Dom.svgEl("rect", {
                    x: 44,
                    y: 33,
                    width: 7,
                    height: 10,
                    rx: 3,
                    fill: rangerTunic,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 48, cy: 41, r: 3, fill: furColor }),
                Dom.svgEl("circle", { cx: 51, cy: 40, r: 7.5, fill: "#14532d", stroke: buckle, "stroke-width": 1.8 }),
                Dom.svgEl("line", { x1: 46, y1: 40, x2: 56, y2: 40, stroke: leather, "stroke-width": 2.5 }),
                Dom.svgEl("circle", { cx: 51, cy: 40, r: 1.8, fill: buckle }),
            );

            // Back of Cat Ranger Head
            children.push(
                Dom.svgEl("path", {
                    d: "M18 24 L21 10 L28 17 L36 17 L43 10 L46 24 C48 34 42 40 32 40 C22 40 16 34 18 24 Z",
                    fill: furColor,
                    stroke: furStroke,
                    "stroke-width": 2,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("path", {
                    d: "M17 22 L47 22 L44 15 L20 15 Z",
                    fill: rangerDark,
                    stroke: rangerAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: frame === 1 ? "M26 18 Q16 6 12 5 Q16 13 22 19 Z" : "M26 18 Q18 8 14 6 Q17 14 22 19 Z",
                    fill: "#facc15",
                    stroke: "#fef08a",
                    "stroke-width": 1,
                }),
                Dom.svgEl("polygon", {
                    points: "32,14 35,18 32,22 29,18",
                    fill: "#10b981",
                    stroke: "#ffffff",
                    "stroke-width": 1,
                }),
            );
        }

        // ==========================================
        // ORIENTATION: RIGHT or LEFT (2.5D Profile)
        // ==========================================
        else if (direction === "right" || direction === "left") {
            const isLeft = direction === "left";
            const sideGroup = Dom.svgEl("g", {
                transform: isLeft ? "translate(64, 0) scale(-1, 1)" : "",
            });

            let sideTailPath = "M20 44 C10 44 8 28 15 22 C18 28 17 38 24 48 Z";
            if (state === "walk") {
                if (frame === 1) sideTailPath = "M20 44 C6 40 4 24 12 18 C16 24 15 36 24 48 Z";
                else if (frame === 3) sideTailPath = "M20 44 C12 46 10 30 17 24 C21 30 19 40 24 48 Z";
                else sideTailPath = "M20 44 C8 42 6 26 14 20 C18 26 17 38 24 48 Z";
            } else {
                if (frame === 1) sideTailPath = "M20 44 C9 43 7 27 14 21 C17 27 16 38 24 48 Z";
                else if (frame === 3) sideTailPath = "M20 44 C11 45 9 29 16 23 C19 29 18 39 24 48 Z";
            }
            sideGroup.appendChild(
                Dom.svgEl("path", { d: sideTailPath, fill: furColor, stroke: furStroke, "stroke-width": 1.8 }),
                Dom.svgEl("path", { d: "M10 26 C8 23 10 20 14 20 C14 24 12 26 10 26 Z", fill: "#ffffff" }),
            );

            sideGroup.appendChild(buildBackpackSide());

            const backLegX = state === "walk" ? (frame === 1 ? 21 : frame === 3 ? 25 : 23) : 23;
            const backLegY = state === "walk" ? (frame === 1 ? 47 : frame === 3 ? 52 : 49) : 49;
            const frontLegX = state === "walk" ? (frame === 1 ? 35 : frame === 3 ? 31 : 33) : 33;
            const frontLegY = state === "walk" ? (frame === 1 ? 52 : frame === 3 ? 47 : 49) : 49;

            sideGroup.appendChild(
                Dom.svgEl("rect", {
                    x: backLegX,
                    y: backLegY,
                    width: 8,
                    height: 9,
                    rx: 2.5,
                    fill: "#1e293b",
                    stroke: rangerDark,
                    "stroke-width": 1,
                }),
                Dom.svgEl("path", {
                    d: `M${backLegX - 2} ${backLegY + 6} L${backLegX + 8} ${backLegY + 6} L${backLegX + 9} ${backLegY + 11} L${backLegX - 3} ${backLegY + 11} Z`,
                    fill: mantleColor,
                    stroke: buckle,
                    "stroke-width": 1.2,
                }),
                Dom.svgEl("rect", {
                    x: frontLegX,
                    y: frontLegY,
                    width: 8,
                    height: 9,
                    rx: 2.5,
                    fill: "#1e293b",
                    stroke: rangerAccent,
                    "stroke-width": 1,
                }),
                Dom.svgEl("path", {
                    d: `M${frontLegX - 2} ${frontLegY + 6} L${frontLegX + 9} ${frontLegY + 6} L${frontLegX + 10} ${frontLegY + 11} L${frontLegX - 3} ${frontLegY + 11} Z`,
                    fill: mantleColor,
                    stroke: buckle,
                    "stroke-width": 1.2,
                }),
                Dom.svgEl("circle", { cx: frontLegX + 4, cy: frontLegY + 9, r: 1.5, fill: buckle }),
            );

            sideGroup.appendChild(
                Dom.svgEl("rect", {
                    x: 22,
                    y: 31,
                    width: 20,
                    height: 15,
                    rx: 4,
                    fill: rangerTunic,
                    stroke: rangerDark,
                    "stroke-width": 1.8,
                }),
                Dom.svgEl("line", { x1: 22, y1: 43.5, x2: 42, y2: 43.5, stroke: leather, "stroke-width": 3 }),
                Dom.svgEl("rect", { x: 30, y: 42, width: 4, height: 3, rx: 1, fill: buckle }),
            );

            sideGroup.appendChild(
                Dom.svgEl("path", {
                    d: "M22 31 L16 46 L34 42 Z",
                    fill: mantleColor,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
            );

            sideGroup.appendChild(
                Dom.svgEl("ellipse", {
                    cx: 27,
                    cy: 38,
                    rx: 4.5,
                    ry: 7.5,
                    fill: "#15803d",
                    stroke: buckle,
                    "stroke-width": 1.8,
                }),
                Dom.svgEl("ellipse", { cx: 27, cy: 38, rx: 2, ry: 3.5, fill: "#86efac" }),
            );

            const sideSwordBaseY =
                state === "victory" ? 18 : state === "attack" ? (frame === 1 ? 24 : frame === 2 ? 22 : 28) : 34;
            const sideSwordY = sideSwordBaseY + (state === "walk" ? (frame === 1 ? -1 : frame === 3 ? 1 : 0) : 0);
            const sideSwordX = state === "attack" ? (frame === 1 ? 62 : 56) : 56;

            sideGroup.appendChild(
                Dom.svgEl("rect", {
                    x: 34,
                    y: 33,
                    width: 8,
                    height: 10,
                    rx: 3,
                    fill: rangerTunic,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 38, cy: 42, r: 3, fill: furColor }),
                Dom.svgEl("line", {
                    x1: 38,
                    y1: 42,
                    x2: sideSwordX,
                    y2: sideSwordY,
                    stroke: "#10b981",
                    "stroke-width": 4.5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 38,
                    y1: 42,
                    x2: sideSwordX - 1,
                    y2: sideSwordY + 1,
                    stroke: "#a7f3d0",
                    "stroke-width": 1.8,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", { cx: 38, cy: 42, r: 2.5, fill: buckle }),
            );
            if (state === "attack") {
                sideGroup.appendChild(
                    Dom.svgEl("path", {
                        d: frame === 1 ? "M38 42 Q64 12 68 32 Q58 48 38 42 Z" : "M38 42 Q58 16 63 34 Q56 46 38 42 Z",
                        fill: "rgba(16, 185, 129, 0.45)",
                        stroke: "#34d399",
                        "stroke-width": 1.8,
                    }),
                );
            }

            sideGroup.appendChild(
                Dom.svgEl("path", {
                    d: "M24 23 L30 10 L38 18 L46 22 C52 26 50 36 42 39 C34 40 26 36 24 23 Z",
                    fill: furColor,
                    stroke: furStroke,
                    "stroke-width": 2,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("polygon", { points: "30,14 33,20 37,18", fill: "#fb7185" }),
                Dom.svgEl("path", {
                    d: "M23 21 L43 21 L41 15 L25 15 Z",
                    fill: rangerDark,
                    stroke: rangerAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: frame === 1 ? "M27 17 Q15 7 11 9 Q17 14 25 18 Z" : "M27 17 Q17 9 13 11 Q19 15 25 18 Z",
                    fill: "#facc15",
                    stroke: "#fef08a",
                    "stroke-width": 1.2,
                }),
                Dom.svgEl("polygon", {
                    points: "33,14 36,18 33,22 30,18",
                    fill: "#10b981",
                    stroke: "#ffffff",
                    "stroke-width": 1,
                }),
                Dom.svgEl("circle", { cx: 41, cy: 28, r: 3, fill: "#0f172a" }),
                Dom.svgEl("circle", { cx: 42, cy: 27, r: 1.2, fill: "#ffffff" }),
                Dom.svgEl("polygon", { points: "47,31 45,34 49,34", fill: "#e11d48" }),
                Dom.svgEl("line", { x1: 43, y1: 33, x2: 51, y2: 32, stroke: furStroke, "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 43, y1: 36, x2: 51, y2: 37, stroke: furStroke, "stroke-width": 1.5 }),
            );

            children.push(sideGroup);
        }

        // ==========================================
        // ORIENTATION: DOWN (Front 2.5D - Heading South)
        // ==========================================
        else {
            let frontTailPath = "M20 44 C10 44 8 28 15 22 C18 28 17 38 24 48 Z";
            if (state === "victory") {
                frontTailPath = "M20 44 C10 40 8 18 16 14 C19 22 17 38 24 48 Z";
            } else if (state === "walk") {
                if (frame === 1) frontTailPath = "M20 44 C6 40 4 24 12 18 C16 24 15 36 24 48 Z";
                else if (frame === 3) frontTailPath = "M20 44 C12 46 10 30 17 24 C21 30 19 40 24 48 Z";
                else frontTailPath = "M20 44 C8 42 6 26 14 20 C18 26 17 38 24 48 Z";
            } else {
                if (frame === 1) frontTailPath = "M20 44 C9 43 7 27 14 21 C17 27 16 38 24 48 Z";
                else if (frame === 3) frontTailPath = "M20 44 C11 45 9 29 16 23 C19 29 18 39 24 48 Z";
            }

            children.push(
                Dom.svgEl("path", { d: frontTailPath, fill: furColor, stroke: furStroke, "stroke-width": 1.8 }),
                Dom.svgEl("path", {
                    d:
                        state === "victory"
                            ? "M12 20 C10 17 12 14 16 14 C16 18 14 20 12 20 Z"
                            : "M10 26 C8 23 10 20 14 20 C14 24 12 26 10 26 Z",
                    fill: "#ffffff",
                }),
            );

            if (backpackTier === "large") {
                children.push(
                    Dom.svgEl("rect", {
                        x: 17,
                        y: 24,
                        width: 30,
                        height: 6,
                        rx: 3,
                        fill: "#14532d",
                        stroke: "#10b981",
                        "stroke-width": 1.2,
                    }),
                    Dom.svgEl("rect", {
                        x: 13,
                        y: 32,
                        width: 6,
                        height: 10,
                        rx: 2,
                        fill: "#38bdf8",
                        stroke: "#bae6fd",
                        "stroke-width": 1,
                    }),
                    Dom.svgEl("rect", {
                        x: 45,
                        y: 32,
                        width: 6,
                        height: 10,
                        rx: 2,
                        fill: "#b45309",
                        stroke: buckle,
                        "stroke-width": 1,
                    }),
                );
            } else if (backpackTier === "medium") {
                children.push(
                    Dom.svgEl("rect", {
                        x: 15,
                        y: 31,
                        width: 6,
                        height: 12,
                        rx: 2.5,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1.2,
                    }),
                    Dom.svgEl("rect", {
                        x: 43,
                        y: 31,
                        width: 6,
                        height: 12,
                        rx: 2.5,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1.2,
                    }),
                );
            } else {
                children.push(
                    Dom.svgEl("rect", {
                        x: 17,
                        y: 32,
                        width: 5,
                        height: 10,
                        rx: 2,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                    Dom.svgEl("rect", {
                        x: 42,
                        y: 32,
                        width: 5,
                        height: 10,
                        rx: 2,
                        fill: leather,
                        stroke: leatherDark,
                        "stroke-width": 1,
                    }),
                );
            }

            children.push(
                Dom.svgEl("path", {
                    d:
                        state === "walk"
                            ? frame === 1
                                ? "M18 34 L7 50 L26 48 Z"
                                : frame === 3
                                  ? "M18 34 L9 50 L26 48 Z"
                                  : "M18 34 L8 50 L26 48 Z"
                            : "M18 34 L12 50 L26 50 Z",
                    fill: mantleColor,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
            );

            const frontLeftLegY = state === "walk" ? (frame === 1 ? 42 : frame === 3 ? 46 : 44) : 44;
            const frontRightLegY = state === "walk" ? (frame === 1 ? 46 : frame === 3 ? 42 : 44) : 44;
            const frontLeftSoleY = frontLeftLegY + 8;
            const frontRightSoleY = frontRightLegY + 8;

            children.push(
                Dom.svgEl("rect", {
                    x: 20,
                    y: frontLeftLegY,
                    width: 8,
                    height: 9,
                    rx: 2.5,
                    fill: "#1e293b",
                    stroke: rangerDark,
                    "stroke-width": 1,
                }),
                Dom.svgEl("path", {
                    d: `M18 ${frontLeftSoleY - 1} L28 ${frontLeftSoleY - 1} L29 ${frontLeftSoleY + 5} L17 ${frontLeftSoleY + 5} Z`,
                    fill: mantleColor,
                    stroke: buckle,
                    "stroke-width": 1.5,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("circle", { cx: 20, cy: frontLeftSoleY + 3, r: 1.8, fill: buckle }),
                Dom.svgEl("rect", {
                    x: 36,
                    y: frontRightLegY,
                    width: 8,
                    height: 9,
                    rx: 2.5,
                    fill: "#1e293b",
                    stroke: rangerDark,
                    "stroke-width": 1,
                }),
                Dom.svgEl("path", {
                    d: `M35 ${frontRightSoleY - 1} L45 ${frontRightSoleY - 1} L46 ${frontRightSoleY + 5} L34 ${frontRightSoleY + 5} Z`,
                    fill: mantleColor,
                    stroke: buckle,
                    "stroke-width": 1.5,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("circle", { cx: 44, cy: frontRightSoleY + 3, r: 1.8, fill: buckle }),
            );

            children.push(
                Dom.svgEl("rect", {
                    x: 19,
                    y: 32,
                    width: 26,
                    height: 14,
                    rx: 5,
                    fill: rangerTunic,
                    stroke: rangerDark,
                    "stroke-width": 2,
                }),
                Dom.svgEl("line", { x1: 19, y1: 43.5, x2: 45, y2: 43.5, stroke: leather, "stroke-width": 3 }),
                Dom.svgEl("rect", { x: 30, y: 42, width: 4, height: 3, rx: 1, fill: buckle }),
                Dom.svgEl("circle", { cx: 32, cy: 37, r: 3.5, fill: buckle }),
                Dom.svgEl("path", { d: "M32 35 C30 36 30 38 32 39 C34 38 34 36 32 35 Z", fill: rangerDark }),
            );

            children.push(
                Dom.svgEl("rect", {
                    x: 13,
                    y: 33,
                    width: 7,
                    height: 10,
                    rx: 3,
                    fill: rangerTunic,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 16, cy: 41, r: 3, fill: furColor }),
                Dom.svgEl("circle", { cx: 13, cy: 40, r: 7.5, fill: "#15803d", stroke: buckle, "stroke-width": 1.8 }),
                Dom.svgEl("circle", { cx: 13, cy: 40, r: 3, fill: "#86efac" }),
            );

            const frontSwordBaseY =
                state === "victory" ? 14 : state === "attack" ? (frame === 1 ? 18 : frame === 2 ? 16 : 22) : 24;
            const frontSwordY = frontSwordBaseY + (state === "walk" ? (frame === 1 ? -1 : frame === 3 ? 1 : 0) : 0);
            const frontSwordX = state === "attack" ? (frame === 1 ? 62 : 58) : 58;

            children.push(
                Dom.svgEl("rect", {
                    x: 44,
                    y: 33,
                    width: 7,
                    height: 10,
                    rx: 3,
                    fill: rangerTunic,
                    stroke: mantleAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 48, cy: 41, r: 3, fill: furColor }),
                Dom.svgEl("line", {
                    x1: 48,
                    y1: 41,
                    x2: frontSwordX,
                    y2: frontSwordY,
                    stroke: "#10b981",
                    "stroke-width": 4,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 48,
                    y1: 41,
                    x2: frontSwordX - 1,
                    y2: frontSwordY + 1,
                    stroke: "#a7f3d0",
                    "stroke-width": 1.5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", { cx: 48, cy: 41, r: 3.5, fill: buckle }),
            );
            if (state === "attack") {
                children.push(
                    Dom.svgEl("path", {
                        d: frame === 1 ? "M48 41 Q68 12 66 36 Q56 48 48 41 Z" : "M48 41 Q64 16 63 36 Q55 46 48 41 Z",
                        fill: "rgba(16, 185, 129, 0.45)",
                        stroke: "#34d399",
                        "stroke-width": 1.8,
                    }),
                );
            }

            children.push(
                Dom.svgEl("path", {
                    d: "M16 23 L20 9 L28 17 L36 17 L44 9 L48 23 C50 34 43 40 32 41 C21 40 14 34 16 23 Z",
                    fill: furColor,
                    stroke: furStroke,
                    "stroke-width": 2,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("polygon", { points: "20,13 23,20 28,18", fill: "#fb7185" }),
                Dom.svgEl("polygon", { points: "44,13 41,20 36,18", fill: "#fb7185" }),
                Dom.svgEl("path", {
                    d: "M15 22 L49 22 L46 16 L18 16 Z",
                    fill: rangerDark,
                    stroke: rangerAccent,
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: frame === 1 ? "M38 18 Q48 6 52 5 Q48 13 42 19 Z" : "M38 18 Q46 8 50 6 Q47 14 42 19 Z",
                    fill: "#facc15",
                    stroke: "#fef08a",
                    "stroke-width": 1,
                }),
                Dom.svgEl("polygon", {
                    points: "32,14 35,18 32,22 29,18",
                    fill: "#10b981",
                    stroke: "#ffffff",
                    "stroke-width": 1,
                }),
            );

            if (state === "tired") {
                children.push(
                    Dom.svgEl("line", {
                        x1: 22,
                        y1: 27,
                        x2: 28,
                        y2: 31,
                        stroke: "#0f172a",
                        "stroke-width": 2.5,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("line", {
                        x1: 28,
                        y1: 27,
                        x2: 22,
                        y2: 31,
                        stroke: "#0f172a",
                        "stroke-width": 2.5,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("line", {
                        x1: 36,
                        y1: 27,
                        x2: 42,
                        y2: 31,
                        stroke: "#0f172a",
                        "stroke-width": 2.5,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("line", {
                        x1: 42,
                        y1: 27,
                        x2: 36,
                        y2: 31,
                        stroke: "#0f172a",
                        "stroke-width": 2.5,
                        "stroke-linecap": "round",
                    }),
                );
            } else if (state === "eat" || state === "victory") {
                children.push(
                    Dom.svgEl("path", {
                        d: "M22 30 Q25 25 28 30",
                        fill: "none",
                        stroke: "#0f172a",
                        "stroke-width": 2.5,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("path", {
                        d: "M36 30 Q39 25 42 30",
                        fill: "none",
                        stroke: "#0f172a",
                        "stroke-width": 2.5,
                        "stroke-linecap": "round",
                    }),
                );
            } else {
                children.push(
                    Dom.svgEl("circle", { cx: 25, cy: 29, r: 3.2, fill: "#0f172a" }),
                    Dom.svgEl("circle", { cx: 24, cy: 28, r: 1.2, fill: "#ffffff" }),
                    Dom.svgEl("circle", { cx: 39, cy: 29, r: 3.2, fill: "#0f172a" }),
                    Dom.svgEl("circle", { cx: 38, cy: 28, r: 1.2, fill: "#ffffff" }),
                );
            }

            children.push(
                Dom.svgEl("polygon", { points: "32,32 29,35 35,35", fill: "#e11d48" }),
                Dom.svgEl("path", {
                    d: "M29 36 Q32 39 35 36",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 1.8,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", { x1: 18, y1: 31, x2: 12, y2: 30, stroke: furStroke, "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 18, y1: 34, x2: 12, y2: 35, stroke: furStroke, "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 46, y1: 31, x2: 52, y2: 30, stroke: furStroke, "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 46, y1: 34, x2: 52, y2: 35, stroke: furStroke, "stroke-width": 1.5 }),
            );

            if (state === "victory") {
                children.push(
                    Dom.svgEl("polygon", {
                        points: "32,2 35,8 42,9 37,13 38,19 32,16 26,19 27,13 22,9 29,8",
                        fill: buckle,
                    }),
                );
            }
        }

        // Top Layer: Standalone Animated SVG Asset (100% visible on top of vector fallback)
        if (resolvedTier >= 3) {
            children.push(
                Dom.svgEl("ellipse", {
                    cx: 32,
                    cy: 57,
                    rx: 26,
                    ry: 6.5,
                    fill: "rgba(250, 204, 21, 0.2)",
                    stroke: "#fde047",
                    "stroke-width": 1.4,
                    "stroke-dasharray": "4 3",
                }),
            );
        }
        children.push(assetImageEl);
        if (resolvedTier >= 3) {
            children.push(
                Dom.svgEl("polygon", {
                    points: "10,12 12,15 15,16 12,17 10,20 8,17 5,16 8,15",
                    fill: "#fde047",
                    opacity: "0.9",
                }),
                Dom.svgEl("polygon", {
                    points: "54,12 56,15 59,16 56,17 54,20 52,17 49,16 52,15",
                    fill: "#fde047",
                    opacity: "0.9",
                }),
            );
        }

        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 64 64",
                width: size,
                height: size,
                className: `cat-knight-sprite knight-${playerColor} state-${state} dir-${direction} pack-${backpackTier} frame-${frame}${resolvedTier > 0 ? ` evo-tier-${resolvedTier}` : ""}`,
                dataset: {
                    direction,
                    state,
                    backpack: backpackTier,
                    frame: String(frame),
                    evoTier: String(resolvedTier),
                },
                role: "img",
                "aria-label": `Ksatria Kucing Ranger ${label} (${direction}, frame ${frame + 1})`,
            },
            children,
        );
    },

    /**
     * Forest Tile Vector Generator (Ground, Walls, Natural Objects, Rivers, Branches, Bridges)
     * @param {Object} tileSpec
     * @param {Object} [theme]
     * @param {number} [size=42]
     * @returns {SVGElement}
     */
    forestTile(tileSpec, theme = null, size = 42) {
        const ground = (theme && theme.ground) || "#315b3b";
        const wall = (theme && theme.wall) || "#17412d";
        const trim = (theme && theme.trim) || "#74a65c";
        const water = (theme && theme.water) || "#1e40af";
        const waterDeep = (theme && theme.waterDeep) || "#172554";
        const waterFoam = (theme && theme.waterFoam) || "#93c5fd";
        const bridgeWood = (theme && theme.bridgeWood) || "#854d0e";
        const bridgeRailing = (theme && theme.bridgeRailing) || "#a16207";

        const children = [];
        children.push(Dom.svgEl("rect", { x: 0, y: 0, width: 48, height: 48, fill: ground }));

        const type = (tileSpec && tileSpec.type) || "ground";
        const kind = (tileSpec && (tileSpec.kind || tileSpec.dir)) || "";

        if (type === "ground") {
            children.push(
                Dom.svgEl("ellipse", { cx: 16, cy: 18, rx: 4, ry: 2, fill: "rgba(255,255,255,0.06)" }),
                Dom.svgEl("ellipse", { cx: 34, cy: 32, rx: 5, ry: 2.5, fill: "rgba(0,0,0,0.12)" }),
            );
        } else if (type === "wall") {
            children.push(
                Dom.svgEl("rect", {
                    x: 4,
                    y: 4,
                    width: 40,
                    height: 40,
                    rx: 6,
                    fill: wall,
                    stroke: trim,
                    "stroke-width": 2,
                }),
            );
            const dir = String(kind).toLowerCase();
            if (dir.includes("n"))
                children.push(Dom.svgEl("line", { x1: 4, y1: 4, x2: 44, y2: 4, stroke: trim, "stroke-width": 4 }));
            if (dir.includes("s"))
                children.push(Dom.svgEl("line", { x1: 4, y1: 44, x2: 44, y2: 44, stroke: trim, "stroke-width": 4 }));
            if (dir.includes("w"))
                children.push(Dom.svgEl("line", { x1: 4, y1: 4, x2: 4, y2: 44, stroke: trim, "stroke-width": 4 }));
            if (dir.includes("e"))
                children.push(Dom.svgEl("line", { x1: 44, y1: 4, x2: 44, y2: 44, stroke: trim, "stroke-width": 4 }));
        } else if (type === "object") {
            if (kind === "pohon") {
                children.push(
                    Dom.svgEl("rect", { x: 21, y: 28, width: 6, height: 14, rx: 2, fill: "#78350f" }),
                    Dom.svgEl("circle", {
                        cx: 24,
                        cy: 20,
                        r: 14,
                        fill: "#14532d",
                        stroke: "#15803d",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl("circle", { cx: 24, cy: 18, r: 9, fill: "#16a34a" }),
                );
            } else if (kind === "batu") {
                children.push(
                    Dom.svgEl("ellipse", {
                        cx: 24,
                        cy: 28,
                        rx: 14,
                        ry: 10,
                        fill: "#475569",
                        stroke: "#334155",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl("ellipse", { cx: 20, cy: 24, rx: 7, ry: 4, fill: "#64748b" }),
                    Dom.svgEl("path", {
                        d: "M18 20 C22 18 26 19 28 22",
                        fill: "none",
                        stroke: "#86efac",
                        "stroke-width": 2,
                    }),
                );
            } else if (kind === "lubang") {
                children.push(
                    Dom.svgEl("ellipse", {
                        cx: 24,
                        cy: 24,
                        rx: 14,
                        ry: 10,
                        fill: "#0f172a",
                        stroke: "#334155",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl("ellipse", { cx: 24, cy: 24, rx: 10, ry: 7, fill: "#020617" }),
                );
            } else if (kind === "akar") {
                children.push(
                    Dom.svgEl("path", {
                        d: "M8 24 Q18 32 26 22 T42 26",
                        fill: "none",
                        stroke: "#78350f",
                        "stroke-width": 4,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("path", {
                        d: "M20 26 Q24 38 32 40",
                        fill: "none",
                        stroke: "#92400e",
                        "stroke-width": 3,
                        "stroke-linecap": "round",
                    }),
                );
            } else if (kind === "tanaman-merambat") {
                children.push(
                    Dom.svgEl("path", {
                        d: "M6 10 Q24 24 16 38 Q32 42 42 34",
                        fill: "none",
                        stroke: "#15803d",
                        "stroke-width": 3.5,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("circle", { cx: 16, cy: 18, r: 3, fill: "#4ade80" }),
                    Dom.svgEl("circle", { cx: 24, cy: 30, r: 3, fill: "#86efac" }),
                    Dom.svgEl("circle", { cx: 36, cy: 38, r: 3, fill: "#4ade80" }),
                );
            }
        } else if (type === "river") {
            children.push(Dom.svgEl("rect", { x: 0, y: 0, width: 48, height: 48, fill: water }));
            if (kind === "h") {
                children.push(
                    Dom.svgEl("rect", { x: 0, y: 12, width: 48, height: 24, fill: waterDeep }),
                    Dom.svgEl("path", {
                        d: "M0 20 Q12 16 24 20 T48 20",
                        fill: "none",
                        stroke: waterFoam,
                        "stroke-width": 1.5,
                    }),
                );
            } else if (kind === "v") {
                children.push(
                    Dom.svgEl("rect", { x: 12, y: 0, width: 24, height: 48, fill: waterDeep }),
                    Dom.svgEl("path", {
                        d: "M20 0 Q16 12 20 24 T20 48",
                        fill: "none",
                        stroke: waterFoam,
                        "stroke-width": 1.5,
                    }),
                );
            } else {
                children.push(
                    Dom.svgEl("circle", { cx: 24, cy: 24, r: 16, fill: waterDeep }),
                    Dom.svgEl("circle", { cx: 24, cy: 24, r: 8, fill: "none", stroke: waterFoam, "stroke-width": 1.5 }),
                );
            }
        } else if (type === "river-branch") {
            children.push(
                Dom.svgEl("rect", { x: 0, y: 0, width: 48, height: 48, fill: water }),
                Dom.svgEl("rect", { x: 12, y: 0, width: 24, height: 48, fill: waterDeep }),
                Dom.svgEl("rect", { x: 0, y: 12, width: 48, height: 24, fill: waterDeep }),
                Dom.svgEl("circle", { cx: 24, cy: 24, r: 14, fill: waterDeep }),
                Dom.svgEl("circle", { cx: 24, cy: 24, r: 6, fill: "none", stroke: waterFoam, "stroke-width": 1.5 }),
            );
        } else if (type === "bridge") {
            children.push(Dom.svgEl("rect", { x: 0, y: 0, width: 48, height: 48, fill: water }));
            const isVertical = kind.includes("v") || kind.includes("n") || kind.includes("s");
            if (isVertical) {
                children.push(
                    Dom.svgEl("rect", { x: 8, y: 0, width: 32, height: 48, fill: bridgeWood }),
                    Dom.svgEl("line", { x1: 8, y1: 12, x2: 40, y2: 12, stroke: "#451a03", "stroke-width": 1.5 }),
                    Dom.svgEl("line", { x1: 8, y1: 24, x2: 40, y2: 24, stroke: "#451a03", "stroke-width": 1.5 }),
                    Dom.svgEl("line", { x1: 8, y1: 36, x2: 40, y2: 36, stroke: "#451a03", "stroke-width": 1.5 }),
                    Dom.svgEl("rect", { x: 6, y: 0, width: 4, height: 48, fill: bridgeRailing }),
                    Dom.svgEl("rect", { x: 38, y: 0, width: 4, height: 48, fill: bridgeRailing }),
                );
            } else {
                children.push(
                    Dom.svgEl("rect", { x: 0, y: 8, width: 48, height: 32, fill: bridgeWood }),
                    Dom.svgEl("line", { x1: 12, y1: 8, x2: 12, y2: 40, stroke: "#451a03", "stroke-width": 1.5 }),
                    Dom.svgEl("line", { x1: 24, y1: 8, x2: 24, y2: 40, stroke: "#451a03", "stroke-width": 1.5 }),
                    Dom.svgEl("line", { x1: 36, y1: 8, x2: 36, y2: 40, stroke: "#451a03", "stroke-width": 1.5 }),
                    Dom.svgEl("rect", { x: 0, y: 6, width: 48, height: 4, fill: bridgeRailing }),
                    Dom.svgEl("rect", { x: 0, y: 38, width: 48, height: 4, fill: bridgeRailing }),
                );
            }
        }

        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 48 48",
                width: size,
                height: size,
                className: `forest-tile-svg tile-${type} tile-${kind}`,
                role: "img",
                "aria-label": `Petak Hutan: ${type} ${kind}`,
            },
            children,
        );
    },

    /**
     * Grid Tile Object Sprites (Apple Tree, Gold Coin, Magic Seed, Forest Rock, Thorny Mud)
     * @param {'apple'|'coin'|'seed'|'rock'|'mud'} type
     * @param {number} [size=36]
     * @returns {SVGElement}
     */
    gridTile(type, size = 36) {
        const svgAttrs = {
            viewBox: "0 0 48 48",
            width: size,
            height: size,
            className: `grid-tile-svg tile-${type}`,
            "aria-hidden": "true",
        };

        if (type === "apple") {
            return Dom.svgEl("svg", svgAttrs, [
                // Tree trunk & lush foliage crown + bright red apple
                Dom.svgEl("rect", { x: 21, y: 32, width: 6, height: 11, rx: 2, fill: "#92400e" }),
                Dom.svgEl("circle", { cx: 24, cy: 21, r: 15, fill: "#15803d", stroke: "#4ade80", "stroke-width": 2 }),
                // Big Ripe Red Apple in center
                Dom.svgEl("circle", {
                    cx: 24,
                    cy: 23,
                    r: 8.5,
                    fill: "#ef4444",
                    stroke: "#fecaca",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: "M24 14 Q28 10 31 14",
                    fill: "none",
                    stroke: "#86efac",
                    "stroke-width": 2.5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", { cx: 21, cy: 20, r: 2, fill: "#ffffff", opacity: "0.8" }),
            ]);
        }

        if (type === "coin") {
            return Dom.svgEl("svg", svgAttrs, [
                Dom.svgEl("circle", { cx: 24, cy: 24, r: 14, fill: "#f59e0b", stroke: "#fef08a", "stroke-width": 3 }),
                Dom.svgEl("circle", { cx: 24, cy: 24, r: 10, fill: "#fbbf24", stroke: "#d97706", "stroke-width": 1.5 }),
                Dom.svgEl("polygon", {
                    points: "24,16 26.5,21.5 32,22 28,26 29,31.5 24,28.5 19,31.5 20,26 16,22 21.5,21.5",
                    fill: "#fffbeb",
                }),
            ]);
        }

        if (type === "seed") {
            // Bibit Ajaib (Magical Glowing Sprout Goal)
            return Dom.svgEl("svg", svgAttrs, [
                Dom.svgEl("circle", {
                    cx: 24,
                    cy: 24,
                    r: 20,
                    fill: "rgba(16, 185, 129, 0.22)",
                    stroke: "#34d399",
                    "stroke-width": 2,
                    "stroke-dasharray": "4 3",
                }),
                // Golden Pot / Pedestal
                Dom.svgEl("polygon", {
                    points: "14,32 34,32 30,43 18,43",
                    fill: "#d97706",
                    stroke: "#fde047",
                    "stroke-width": 2,
                }),
                // Glowing Magical Stem & Leaves
                Dom.svgEl("path", {
                    d: "M24 32 L24 16",
                    stroke: "#34d399",
                    "stroke-width": 4,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("path", {
                    d: "M24 24 C14 22 12 13 22 15",
                    fill: "#10b981",
                    stroke: "#a7f3d0",
                    "stroke-width": 2,
                }),
                Dom.svgEl("path", {
                    d: "M24 21 C34 19 36 10 26 12",
                    fill: "#10b981",
                    stroke: "#a7f3d0",
                    "stroke-width": 2,
                }),
                Dom.svgEl("circle", { cx: 24, cy: 11, r: 4.5, fill: "#fde047" }),
            ]);
        }

        if (type === "rock") {
            // Impassable Mossy Boulder
            return Dom.svgEl("svg", svgAttrs, [
                Dom.svgEl("polygon", {
                    points: "8,38 12,18 24,12 37,17 41,38",
                    fill: "#475569",
                    stroke: "#94a3b8",
                    "stroke-width": 2.5,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("polygon", {
                    points: "14,22 24,14 33,19 28,26 16,26",
                    fill: "#64748b",
                }),
                // Moss cap
                Dom.svgEl("path", {
                    d: "M14 18 Q24 11 34 18",
                    fill: "none",
                    stroke: "#22c55e",
                    "stroke-width": 4,
                    "stroke-linecap": "round",
                }),
            ]);
        }

        if (type === "mud") {
            // Thorny Bush / Mud hazard (-2 Energy)
            return Dom.svgEl("svg", svgAttrs, [
                Dom.svgEl("ellipse", {
                    cx: 24,
                    cy: 28,
                    rx: 17,
                    ry: 10,
                    fill: "#78350f",
                    stroke: "#b45309",
                    "stroke-width": 2,
                }),
                Dom.svgEl("polygon", { points: "14,28 18,16 22,28", fill: "#dc2626" }),
                Dom.svgEl("polygon", { points: "22,30 26,15 30,30", fill: "#ef4444" }),
                Dom.svgEl("polygon", { points: "28,28 32,18 35,28", fill: "#dc2626" }),
            ]);
        }

        return Dom.svgEl("svg", svgAttrs, [Dom.svgEl("circle", { cx: 24, cy: 24, r: 6, fill: "#34d399" })]);
    },

    /**
     * Centralized Vector Icon Registry (100% bespoke SVG icons)
     * @param {string} name
     * @param {number} [size=20]
     * @param {string} [color='currentColor']
     * @returns {SVGElement}
     */
    icon(name, size = 20, color = "currentColor") {
        const svg = Dom.svgEl("svg", {
            viewBox: "0 0 24 24",
            width: size,
            height: size,
            fill: "none",
            stroke: color,
            "stroke-width": 2.2,
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            className: `custom-icon icon-${name}`,
            "aria-hidden": "true",
        });

        switch (name) {
            case "energy":
            case "heart":
                svg.appendChild(
                    Dom.svgEl("path", {
                        d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
                        fill: color === "currentColor" ? "#f43f5e" : color,
                        stroke: "#ffe4e6",
                        "stroke-width": 1.5,
                    }),
                );
                break;

            case "apple":
                svg.appendChild(
                    Dom.svgEl("circle", {
                        cx: 12,
                        cy: 14,
                        r: 7,
                        fill: color === "currentColor" ? "#ef4444" : color,
                        stroke: "#fecaca",
                        "stroke-width": 1.5,
                    }),
                );
                svg.appendChild(
                    Dom.svgEl("path", {
                        d: "M12 7 C12 4 15 3 17 4",
                        stroke: "#4ade80",
                        "stroke-width": 2.5,
                    }),
                );
                break;

            case "coin":
                svg.appendChild(
                    Dom.svgEl("circle", {
                        cx: 12,
                        cy: 12,
                        r: 9,
                        fill: color === "currentColor" ? "#f59e0b" : color,
                        stroke: "#fef08a",
                        "stroke-width": 2,
                    }),
                );
                svg.appendChild(
                    Dom.svgEl("polygon", {
                        points: "12,7 14,11 17,12 14,13 12,17 10,13 7,12 10,11",
                        fill: "#fffbeb",
                        stroke: "none",
                    }),
                );
                break;

            case "backpack":
                svg.appendChild(
                    Dom.svgEl("rect", { x: 5, y: 7, width: 14, height: 14, rx: 4, fill: "rgba(245, 158, 11, 0.25)" }),
                );
                svg.appendChild(Dom.svgEl("path", { d: "M9 7V5a3 3 0 0 1 6 0v2" }));
                svg.appendChild(Dom.svgEl("line", { x1: 8, y1: 13, x2: 16, y2: 13 }));
                break;

            case "seed":
                svg.appendChild(Dom.svgEl("path", { d: "M12 22V10" }));
                svg.appendChild(Dom.svgEl("path", { d: "M12 14C7 14 5 9 9 7C12 6 12 10 12 14Z", fill: "#10b981" }));
                svg.appendChild(Dom.svgEl("path", { d: "M12 12C17 12 19 7 15 5C12 4 12 8 12 12Z", fill: "#34d399" }));
                break;

            case "wand":
                svg.appendChild(Dom.svgEl("line", { x1: 5, y1: 19, x2: 15, y2: 9 }));
                svg.appendChild(Dom.svgEl("circle", { cx: 17.5, cy: 6.5, r: 3.5, fill: "#38bdf8", stroke: "#fde047" }));
                svg.appendChild(Dom.svgEl("polygon", { points: "17.5,2 18.5,5.5 22,6.5 18.5,7.5 17.5,11 16.5,7.5 13,6.5 16.5,5.5", fill: "#fef08a", stroke: "none" }));
                break;

            case "scythe":
                svg.appendChild(Dom.svgEl("line", { x1: 6, y1: 20, x2: 17, y2: 5 }));
                svg.appendChild(Dom.svgEl("path", { d: "M17 5 C11 2 5 6 7 12 C9 8 13 7 18 8 Z", fill: "#5eead4", stroke: color }));
                break;

            case "hammer":
                svg.appendChild(Dom.svgEl("line", { x1: 5, y1: 19, x2: 14, y2: 10 }));
                svg.appendChild(Dom.svgEl("rect", { x: 11, y: 4, width: 9, height: 6, rx: 1.5, fill: "#60a5fa", transform: "rotate(45 15.5 7)" }));
                break;

            case "up":
                svg.appendChild(Dom.svgEl("path", { d: "M12 19V5" }));
                svg.appendChild(Dom.svgEl("polyline", { points: "5 12 12 5 19 12" }));
                break;

            case "down":
                svg.appendChild(Dom.svgEl("path", { d: "M12 5v14" }));
                svg.appendChild(Dom.svgEl("polyline", { points: "19 12 12 19 5 12" }));
                break;

            case "left":
            case "arrow-left":
                svg.appendChild(Dom.svgEl("path", { d: "M19 12H5" }));
                svg.appendChild(Dom.svgEl("polyline", { points: "12 19 5 12 12 5" }));
                break;

            case "right":
            case "arrow-right":
                svg.appendChild(Dom.svgEl("path", { d: "M5 12h14" }));
                svg.appendChild(Dom.svgEl("polyline", { points: "12 5 19 12 12 19" }));
                break;

            case "loop":
                svg.appendChild(Dom.svgEl("polyline", { points: "17 2 21 6 17 10" }));
                svg.appendChild(Dom.svgEl("path", { d: "M3 11V9a4 4 0 0 1 4-4h14" }));
                svg.appendChild(Dom.svgEl("polyline", { points: "7 22 3 18 7 14" }));
                svg.appendChild(Dom.svgEl("path", { d: "M21 13v2a4 4 0 0 1-4 4H3" }));
                break;

            case "play":
                svg.appendChild(
                    Dom.svgEl("polygon", {
                        points: "6 4 20 12 6 20 6 4",
                        fill: color,
                    }),
                );
                break;

            case "trash":
                svg.appendChild(Dom.svgEl("polyline", { points: "3 6 5 6 21 6" }));
                svg.appendChild(Dom.svgEl("path", { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" }));
                svg.appendChild(Dom.svgEl("path", { d: "M10 11v6" }));
                svg.appendChild(Dom.svgEl("path", { d: "M14 11v6" }));
                break;

            case "undo":
                svg.appendChild(Dom.svgEl("polyline", { points: "9 14 4 9 9 4" }));
                svg.appendChild(Dom.svgEl("path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }));
                break;

            case "timer":
                svg.appendChild(Dom.svgEl("circle", { cx: 12, cy: 13, r: 8 }));
                svg.appendChild(Dom.svgEl("polyline", { points: "12 9 12 13 15 15" }));
                svg.appendChild(Dom.svgEl("line", { x1: 9, y1: 2, x2: 15, y2: 2 }));
                break;

            case "printer":
                svg.appendChild(Dom.svgEl("polyline", { points: "6 9 6 2 18 2 18 9" }));
                svg.appendChild(
                    Dom.svgEl("path", {
                        d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",
                    }),
                );
                svg.appendChild(Dom.svgEl("rect", { x: 6, y: 14, width: 12, height: 8 }));
                break;

            case "shop":
                svg.appendChild(Dom.svgEl("path", { d: "M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" }));
                svg.appendChild(Dom.svgEl("line", { x1: 3, y1: 6, x2: 21, y2: 6 }));
                svg.appendChild(Dom.svgEl("path", { d: "M16 10a4 4 0 0 1-8 0" }));
                break;

            case "book":
                svg.appendChild(Dom.svgEl("path", { d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" }));
                svg.appendChild(
                    Dom.svgEl("path", { d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" }),
                );
                break;

            case "quiz":
                svg.appendChild(Dom.svgEl("rect", { x: 4, y: 3, width: 16, height: 18, rx: 2 }));
                svg.appendChild(Dom.svgEl("polyline", { points: "9 12 11 14 15 10" }));
                svg.appendChild(Dom.svgEl("line", { x1: 8, y1: 7, x2: 16, y2: 7 }));
                break;

            case "star":
                const isStarLit = color === "#f59e0b" || color === "#fbbf24" || color === "#facc15" || color === "gold";
                svg.appendChild(
                    Dom.svgEl("polygon", {
                        points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",
                        fill: isStarLit ? "#f59e0b" : "rgba(203, 213, 225, 0.22)",
                        stroke: isStarLit ? "#b45309" : "#94a3b8",
                        "stroke-width": 1.6,
                    }),
                );
                if (isStarLit) {
                    svg.appendChild(
                        Dom.svgEl("polygon", {
                            points: "12 6 13.5 9.5 17 10 14.5 12.5 15 16 12 14.2 9 16 9.5 12.5 7 10 10.5 9.5 12 6",
                            fill: "#fffbeb",
                            opacity: "0.8",
                            stroke: "none",
                        }),
                    );
                }
                break;

            case "star-empty":
                svg.appendChild(
                    Dom.svgEl("polygon", {
                        points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",
                    }),
                );
                break;

            case "trophy":
            case "medal":
                svg.appendChild(Dom.svgEl("path", { d: "M6 9H4.5a2.5 2.5 0 0 1 0-5H6" }));
                svg.appendChild(Dom.svgEl("path", { d: "M18 9h1.5a2.5 2.5 0 0 0 0-5H18" }));
                svg.appendChild(Dom.svgEl("path", { d: "M4 22h16" }));
                svg.appendChild(Dom.svgEl("path", { d: "M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" }));
                svg.appendChild(
                    Dom.svgEl("path", { d: "M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" }),
                );
                svg.appendChild(Dom.svgEl("path", { d: "M18 2H6v7a6 6 0 0 0 12 0V2Z" }));
                break;

            case "user":
                svg.appendChild(Dom.svgEl("path", { d: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" }));
                svg.appendChild(Dom.svgEl("circle", { cx: 12, cy: 7, r: 4 }));
                break;

            case "users":
                svg.appendChild(Dom.svgEl("path", { d: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" }));
                svg.appendChild(Dom.svgEl("circle", { cx: 9, cy: 7, r: 4 }));
                svg.appendChild(Dom.svgEl("path", { d: "M23 21v-2a4 4 0 0 0-3-3.87" }));
                svg.appendChild(Dom.svgEl("path", { d: "M16 3.13a4 4 0 0 1 0 7.75" }));
                break;

            case "rotate":
                svg.appendChild(Dom.svgEl("path", { d: "M21 2v6h-6" }));
                svg.appendChild(Dom.svgEl("path", { d: "M3 12a9 9 0 0 1 15-6.7L21 8" }));
                svg.appendChild(Dom.svgEl("path", { d: "M3 22v-6h6" }));
                svg.appendChild(Dom.svgEl("path", { d: "M21 12a9 9 0 0 1-15 6.7L3 16" }));
                break;

            case "volume-on":
                svg.appendChild(Dom.svgEl("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }));
                svg.appendChild(Dom.svgEl("path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }));
                svg.appendChild(Dom.svgEl("path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" }));
                break;

            case "volume-off":
                svg.appendChild(Dom.svgEl("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }));
                svg.appendChild(Dom.svgEl("line", { x1: 23, y1: 9, x2: 17, y2: 15 }));
                svg.appendChild(Dom.svgEl("line", { x1: 17, y1: 9, x2: 23, y2: 15 }));
                break;

            case "fullscreen":
                svg.appendChild(
                    Dom.svgEl("path", {
                        d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3",
                    }),
                );
                break;

            case "exit-fullscreen":
                svg.appendChild(
                    Dom.svgEl("path", {
                        d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3",
                    }),
                );
                break;

            case "home":
            case "tent":
                svg.appendChild(Dom.svgEl("polygon", { points: "12 3 22 20 2 20" }));
                svg.appendChild(Dom.svgEl("polygon", { points: "12 11 16 20 8 20" }));
                break;

            case "shield":
                svg.appendChild(Dom.svgEl("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }));
                break;

            case "check":
                svg.appendChild(Dom.svgEl("polyline", { points: "20 6 9 17 4 12" }));
                break;

            case "close":
                svg.appendChild(Dom.svgEl("line", { x1: 18, y1: 6, x2: 6, y2: 18 }));
                svg.appendChild(Dom.svgEl("line", { x1: 6, y1: 6, x2: 18, y2: 18 }));
                break;

            case "bolt":
                svg.appendChild(Dom.svgEl("polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }));
                break;

            case "compass":
                svg.appendChild(Dom.svgEl("circle", { cx: 12, cy: 12, r: 10 }));
                svg.appendChild(
                    Dom.svgEl("polygon", { points: "16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" }),
                );
                break;

            case "sword":
                svg.appendChild(
                    Dom.svgEl("line", { x1: 5, y1: 19, x2: 19, y2: 5, stroke: color, "stroke-width": 2.5 }),
                );
                svg.appendChild(Dom.svgEl("line", { x1: 4, y1: 14, x2: 10, y2: 20, stroke: color, "stroke-width": 2 }));
                svg.appendChild(Dom.svgEl("circle", { cx: 4, cy: 20, r: 1.5, fill: color }));
                break;

            case "scroll":
            case "flag":
                svg.appendChild(Dom.svgEl("path", { d: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" }));
                svg.appendChild(Dom.svgEl("line", { x1: 4, y1: 22, x2: 4, y2: 15 }));
                break;

            case "quill":
                svg.appendChild(Dom.svgEl("path", { d: "M20 3c-6 0-11 4-12 11l-3 7 7-3c7-1 11-6 11-12" }));
                svg.appendChild(Dom.svgEl("path", { d: "M14 9l-5 5" }));
                break;

            case "pouch":
            case "leather-pouch":
                svg.appendChild(
                    Dom.svgEl("path", {
                        d: "M7 9a5 5 0 0 1 10 0v1h1a3 3 0 0 1 3 3v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-5a3 3 0 0 1 3-3h1V9z",
                    }),
                );
                svg.appendChild(
                    Dom.svgEl("line", { x1: 8, y1: 10, x2: 16, y2: 10, stroke: "#fde047", "stroke-width": 2 }),
                );
                break;

            case "sparkle":
                svg.appendChild(
                    Dom.svgEl("polygon", {
                        points: "12,3 14,9 20,11 14,13 12,19 10,13 4,11 10,9",
                        fill: color === "currentColor" ? "#fde047" : color,
                        stroke: "none",
                    }),
                );
                break;

            case "leaf":
                svg.appendChild(Dom.svgEl("path", { d: "M11 20A7 7 0 0 1 4 13C4 7 11 3 20 4c-1 9-5 16-9 16z" }));
                svg.appendChild(Dom.svgEl("path", { d: "M4 21c4-4 8-8 12-12" }));
                break;

            default:
                svg.appendChild(Dom.svgEl("circle", { cx: 12, cy: 12, r: 8 }));
                svg.appendChild(Dom.svgEl("line", { x1: 12, y1: 8, x2: 12, y2: 12 }));
                svg.appendChild(Dom.svgEl("line", { x1: 12, y1: 16, x2: 12.01, y2: 16 }));
                break;
        }

        return svg;
    },

    /**
     * Custom vector class crest/emblem for the 9 character themes in the Status Card.
     * @param {string|null} weaponClass
     * @param {string} [role="balance"]
     * @param {number} [size=28]
     * @returns {SVGElement}
     */
    classCrest(weaponClass, role = "balance", size = 28) {
        const cls = weaponClass || "base";
        const paletteMap = {
            base: { bg: "#fef3c7", stroke: "#b45309", accent: "#d97706" },
            "dual-sword": { bg: "#ccfbf1", stroke: "#0f766e", accent: "#14b8a6" },
            "shield-sword": { bg: "#dbeafe", stroke: "#1d4ed8", accent: "#3b82f6" },
            "great-sword": { bg: "#fee2e2", stroke: "#b91c1c", accent: "#ef4444" },
            "spear-sword": { bg: "#dcfce7", stroke: "#15803d", accent: "#22c55e" },
            archer: { bg: "#ecfccb", stroke: "#3f6212", accent: "#65a30d" },
            "mage-staff": { bg: "#f3e8ff", stroke: "#7e22ce", accent: "#a855f7" },
            "scythe-blade": { bg: "#ffe4e6", stroke: "#be123c", accent: "#f43f5e" },
            "hammer-guardian": { bg: "#e0f2fe", stroke: "#0369a1", accent: "#0284c7" },
        };
        const pal = paletteMap[cls] || paletteMap.base;
        const svg = Dom.svgEl("svg", {
            viewBox: "0 0 32 32",
            width: size,
            height: size,
            className: `status-class-crest crest-${cls}`,
            "aria-hidden": "true",
        });
        svg.appendChild(
            Dom.svgEl("circle", {
                cx: 16,
                cy: 16,
                r: 14,
                fill: pal.bg,
                stroke: pal.stroke,
                "stroke-width": 2,
            }),
        );
        if (cls === "dual-sword") {
            svg.appendChild(Dom.svgEl("path", { d: "M9 23 L22 10 M11 19 L13 21", stroke: pal.stroke, "stroke-width": 2.3, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("path", { d: "M23 23 L10 10 M21 19 L19 21", stroke: pal.accent, "stroke-width": 2.3, "stroke-linecap": "round" }));
        } else if (cls === "shield-sword") {
            svg.appendChild(Dom.svgEl("path", { d: "M16 7 L23 10 V17 C23 21.5 19.5 24 16 25.5 C12.5 24 9 21.5 9 17 V10 Z", fill: pal.accent, "fill-opacity": 0.25, stroke: pal.stroke, "stroke-width": 2 }));
            svg.appendChild(Dom.svgEl("line", { x1: 16, y1: 10, x2: 16, y2: 22, stroke: pal.stroke, "stroke-width": 2 }));
            svg.appendChild(Dom.svgEl("line", { x1: 13, y1: 14, x2: 19, y2: 14, stroke: pal.stroke, "stroke-width": 2 }));
        } else if (cls === "great-sword") {
            svg.appendChild(Dom.svgEl("path", { d: "M16 6 L19 10 L18 20 L14 20 L13 10 Z", fill: pal.accent, stroke: pal.stroke, "stroke-width": 1.6 }));
            svg.appendChild(Dom.svgEl("line", { x1: 10.5, y1: 20, x2: 21.5, y2: 20, stroke: pal.stroke, "stroke-width": 2.6, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("line", { x1: 16, y1: 20, x2: 16, y2: 26, stroke: pal.stroke, "stroke-width": 2.4, "stroke-linecap": "round" }));
        } else if (cls === "spear-sword") {
            svg.appendChild(Dom.svgEl("line", { x1: 8, y1: 24, x2: 22, y2: 10, stroke: pal.stroke, "stroke-width": 2.3, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("polygon", { points: "24,8 22,14 18,10", fill: pal.accent, stroke: pal.stroke, "stroke-width": 1.4 }));
        } else if (cls === "archer") {
            svg.appendChild(Dom.svgEl("path", { d: "M12 8 C19 11 19 21 12 24", fill: "none", stroke: pal.stroke, "stroke-width": 2.3, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("line", { x1: 12, y1: 8, x2: 12, y2: 24, stroke: pal.accent, "stroke-width": 1.5 }));
            svg.appendChild(Dom.svgEl("line", { x1: 9, y1: 16, x2: 23, y2: 16, stroke: pal.stroke, "stroke-width": 2, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("polygon", { points: "24,16 20,13.5 20,18.5", fill: pal.stroke }));
        } else if (cls === "mage-staff") {
            svg.appendChild(Dom.svgEl("line", { x1: 11, y1: 24, x2: 18, y2: 12, stroke: pal.stroke, "stroke-width": 2.2, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("circle", { cx: 20, cy: 10, r: 4, fill: pal.accent, stroke: pal.stroke, "stroke-width": 1.6 }));
            svg.appendChild(Dom.svgEl("circle", { cx: 20, cy: 10, r: 1.5, fill: "#ffffff" }));
        } else if (cls === "scythe-blade") {
            svg.appendChild(Dom.svgEl("line", { x1: 12, y1: 24, x2: 20, y2: 10, stroke: pal.stroke, "stroke-width": 2.2, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("path", { d: "M21 9 C15 7 9.5 10.5 8.5 16 C12 13 17 12.5 20.5 12 Z", fill: pal.accent, stroke: pal.stroke, "stroke-width": 1.5 }));
        } else if (cls === "hammer-guardian") {
            svg.appendChild(Dom.svgEl("line", { x1: 16, y1: 13, x2: 16, y2: 25, stroke: pal.stroke, "stroke-width": 2.5, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("rect", { x: 9, y: 8, width: 14, height: 6.5, rx: 1.8, fill: pal.accent, stroke: pal.stroke, "stroke-width": 1.8 }));
        } else {
            // base knight crown + sword
            svg.appendChild(Dom.svgEl("path", { d: "M10 15 L12.5 9 L16 12.5 L19.5 9 L22 15 Z", fill: pal.accent, stroke: pal.stroke, "stroke-width": 1.6, "stroke-linejoin": "round" }));
            svg.appendChild(Dom.svgEl("line", { x1: 10, y1: 20, x2: 22, y2: 20, stroke: pal.stroke, "stroke-width": 2.2, "stroke-linecap": "round" }));
            svg.appendChild(Dom.svgEl("line", { x1: 16, y1: 16, x2: 16, y2: 25, stroke: pal.stroke, "stroke-width": 2.2, "stroke-linecap": "round" }));
        }
        svg.dataset.role = role || "balance";
        return svg;
    },

    /**
     * Hero Cat Knight with Sword, Shield, and Forest Aura for Title Screen
     * @param {number} [size=180]
     * @returns {SVGElement}
     */
    titleHeroIllustration(size = 180) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 200 200",
                width: size,
                height: size,
                className: "title-hero-svg",
                role: "img",
                "aria-label": "Ilustrasi Ksatria Kucing Hutan Ajaib",
            },
            [
                // Magical enchanted forest glow
                Dom.svgEl("circle", {
                    cx: 100,
                    cy: 100,
                    r: 92,
                    fill: "rgba(52, 211, 153, 0.12)",
                    stroke: "#34d399",
                    "stroke-width": 1.5,
                    "stroke-dasharray": "6 4",
                }),
                Dom.svgEl("circle", { cx: 100, cy: 100, r: 82, fill: "rgba(16, 185, 129, 0.18)" }),
                // Mossy forest stone base
                Dom.svgEl("ellipse", {
                    cx: 100,
                    cy: 172,
                    rx: 65,
                    ry: 18,
                    fill: "#1b3b2b",
                    stroke: "#34d399",
                    "stroke-width": 2,
                }),
                Dom.svgEl("ellipse", { cx: 100, cy: 168, rx: 55, ry: 12, fill: "#22543d" }),
                Dom.svgEl("path", {
                    d: "M60 166 Q80 162 100 166 T140 166",
                    stroke: "#4ade80",
                    "stroke-width": 3,
                    fill: "none",
                    "stroke-linecap": "round",
                }),
                // Contact Ground Shadow (Grounding the boots firmly on the stone)
                Dom.svgEl("ellipse", { cx: 100, cy: 167, rx: 36, ry: 6.5, fill: "rgba(0,0,0,0.45)" }),
                // Cat Knight Tail (Ekor Kucing Lengkap Berbulu & Ujung Putih)
                Dom.svgEl("path", {
                    d: "M78 136 C52 136 42 108 54 96 C62 108 60 126 78 142 Z",
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 2.5,
                }),
                Dom.svgEl("path", {
                    d: "M48 104 C46 99 49 96 54 96 C55 101 52 105 48 104 Z",
                    fill: "#ffffff",
                }),
                // Ranger Backpack visible over shoulders
                Dom.svgEl("rect", {
                    x: 74,
                    y: 84,
                    width: 52,
                    height: 16,
                    rx: 6,
                    fill: "#78350f",
                    stroke: "#451a03",
                    "stroke-width": 2,
                }),
                Dom.svgEl("rect", {
                    x: 70,
                    y: 76,
                    width: 60,
                    height: 10,
                    rx: 5,
                    fill: "#14532d",
                    stroke: "#10b981",
                    "stroke-width": 1.8,
                }),
                Dom.svgEl("line", { x1: 86, y1: 76, x2: 86, y2: 86, stroke: "#fde047", "stroke-width": 2 }),
                Dom.svgEl("line", { x1: 114, y1: 76, x2: 114, y2: 86, stroke: "#fde047", "stroke-width": 2 }),
                // Crimson Knight Cape
                Dom.svgEl("path", {
                    d: "M70 95 C55 125 50 155 65 162 C78 165 85 145 88 120 Z",
                    fill: "#dc2626",
                    stroke: "#f87171",
                    "stroke-width": 2,
                }),
                // Two Armored Legs & Boots (Kedua Kaki & Sepatu Zirah Menapak Kokoh di Batu)
                // Kaki Kiri (Left Leg Greave & Armored Boot)
                Dom.svgEl("rect", {
                    x: 80,
                    y: 138,
                    width: 15,
                    height: 16,
                    rx: 4,
                    fill: "#163829",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                }),
                Dom.svgEl("path", {
                    d: "M75 152 L96 152 L97 166 L73 166 Z",
                    fill: "#dc2626",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("circle", { cx: 85, cy: 160, r: 2.5, fill: "#fde047" }),
                // Kaki Kanan (Right Leg Greave & Armored Boot)
                Dom.svgEl("rect", {
                    x: 105,
                    y: 138,
                    width: 15,
                    height: 16,
                    rx: 4,
                    fill: "#163829",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                }),
                Dom.svgEl("path", {
                    d: "M104 152 L125 152 L127 166 L103 166 Z",
                    fill: "#dc2626",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("circle", { cx: 115, cy: 160, r: 2.5, fill: "#fde047" }),
                // Knight Torso Armor & Adventurer Belt
                Dom.svgEl("rect", {
                    x: 78,
                    y: 92,
                    width: 44,
                    height: 46,
                    rx: 12,
                    fill: "#1e3a2f",
                    stroke: "#f59e0b",
                    "stroke-width": 3,
                }),
                Dom.svgEl("line", { x1: 78, y1: 134, x2: 122, y2: 134, stroke: "#78350f", "stroke-width": 4 }),
                Dom.svgEl("rect", {
                    x: 96,
                    y: 131,
                    width: 8,
                    height: 6,
                    rx: 1.5,
                    fill: "#fde047",
                    stroke: "#d97706",
                    "stroke-width": 1,
                }),
                // Golden Breastplate Emblem (Cat Paw inside Shield)
                Dom.svgEl("path", {
                    d: "M100 100 L112 106 L108 120 L100 128 L92 120 L88 106 Z",
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 100, cy: 114, r: 3.5, fill: "#78350f" }),
                Dom.svgEl("circle", { cx: 96, cy: 109, r: 1.8, fill: "#78350f" }),
                Dom.svgEl("circle", { cx: 100, cy: 107, r: 1.8, fill: "#78350f" }),
                Dom.svgEl("circle", { cx: 104, cy: 109, r: 1.8, fill: "#78350f" }),
                // Armor Shoulder Guards
                Dom.svgEl("circle", { cx: 74, cy: 98, r: 11, fill: "#f59e0b", stroke: "#fef08a", "stroke-width": 2 }),
                Dom.svgEl("circle", { cx: 126, cy: 98, r: 11, fill: "#f59e0b", stroke: "#fef08a", "stroke-width": 2 }),
                // Cat Knight Head
                Dom.svgEl("path", {
                    d: "M68 64 L76 34 L94 52 L106 52 L124 34 L132 64 C138 90 124 104 100 106 C76 104 62 90 68 64 Z",
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 3,
                    "stroke-linejoin": "round",
                }),
                // Pink Inner Ears
                Dom.svgEl("polygon", { points: "77,42 81,54 89,52", fill: "#fb7185" }),
                Dom.svgEl("polygon", { points: "123,42 119,54 111,52", fill: "#fb7185" }),
                // Knight Helmet Visor Plate
                Dom.svgEl("path", {
                    d: "M66 65 L134 65 L126 50 L74 50 Z",
                    fill: "#b91c1c",
                    stroke: "#fca5a5",
                    "stroke-width": 2,
                }),
                // Knight Helmet Emerald Crest
                Dom.svgEl("polygon", {
                    points: "100,40 108,51 100,60 92,51",
                    fill: "#10b981",
                    stroke: "#ecfdf5",
                    "stroke-width": 2,
                }),
                // Knight Helmet Feather Plume
                Dom.svgEl("path", {
                    d: "M100 40 Q106 18 120 16 Q112 28 106 38 Z",
                    fill: "#facc15",
                    stroke: "#fef08a",
                    "stroke-width": 1.5,
                }),
                // Big Expressive Knight Eyes
                Dom.svgEl("circle", { cx: 86, cy: 77, r: 6.5, fill: "#0f172a" }),
                Dom.svgEl("circle", { cx: 84, cy: 75, r: 2.5, fill: "#ffffff" }),
                Dom.svgEl("circle", { cx: 88, cy: 79, r: 1.2, fill: "#ffffff" }),
                Dom.svgEl("circle", { cx: 114, cy: 77, r: 6.5, fill: "#0f172a" }),
                Dom.svgEl("circle", { cx: 112, cy: 75, r: 2.5, fill: "#ffffff" }),
                Dom.svgEl("circle", { cx: 116, cy: 79, r: 1.2, fill: "#ffffff" }),
                // Pink Nose & Smile
                Dom.svgEl("polygon", { points: "100,83 96,89 104,89", fill: "#e11d48" }),
                Dom.svgEl("path", {
                    d: "M93 93 Q100 99 107 93",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 2.5,
                    "stroke-linecap": "round",
                }),
                // Golden Whiskers
                Dom.svgEl("line", {
                    x1: 62,
                    y1: 82,
                    x2: 76,
                    y2: 84,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 60,
                    y1: 89,
                    x2: 76,
                    y2: 88,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 138,
                    y1: 82,
                    x2: 124,
                    y2: 84,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 140,
                    y1: 89,
                    x2: 124,
                    y2: 88,
                    stroke: "#fef08a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                // Right Hand holding Sparkling Emerald Leaf Sword raised high
                Dom.svgEl("line", {
                    x1: 134,
                    y1: 104,
                    x2: 172,
                    y2: 44,
                    stroke: "#34d399",
                    "stroke-width": 7,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 134,
                    y1: 104,
                    x2: 170,
                    y2: 46,
                    stroke: "#a7f3d0",
                    "stroke-width": 3,
                    "stroke-linecap": "round",
                }),
                // Sword Guard & Pommel
                Dom.svgEl("line", {
                    x1: 138,
                    y1: 96,
                    x2: 148,
                    y2: 104,
                    stroke: "#f59e0b",
                    "stroke-width": 5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", { cx: 130, cy: 110, r: 4, fill: "#fde047" }),
                // Sparkle Star at Sword Tip
                Dom.svgEl("polygon", {
                    points: "172,36 175,42 181,44 175,46 172,52 169,46 163,44 169,42",
                    fill: "#fde047",
                }),
                // Left Hand holding Royal Forest Shield
                Dom.svgEl("polygon", {
                    points: "60,98 40,114 46,146 62,158 74,142 70,110",
                    fill: "#15803d",
                    stroke: "#fde047",
                    "stroke-width": 3.5,
                    "stroke-linejoin": "round",
                }),
                Dom.svgEl("polygon", {
                    points: "58,105 44,116 49,140 61,149 70,137 66,113",
                    fill: "#166534",
                    stroke: "#86efac",
                    "stroke-width": 1.5,
                }),
                // Shield Center Sprout Emblem
                Dom.svgEl("circle", { cx: 58, cy: 128, r: 5, fill: "#fde047" }),
                // Floating Forest Spores
                Dom.svgEl("circle", { cx: 42, cy: 62, r: 3, fill: "#fde047", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 160, cy: 118, r: 3.5, fill: "#34d399", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 80, cy: 22, r: 2.5, fill: "#fde047", opacity: "0.75" }),
                Dom.svgEl("circle", { cx: 152, cy: 168, r: 3, fill: "#34d399", opacity: "0.9" }),
            ],
        );
    },

    /**
     * Majestic Forest Entrance Gate Backdrop for Main Menu Screen
     * @returns {SVGElement}
     */
    forestGateBackdrop() {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 1200 600",
                preserveAspectRatio: "xMidYMid slice",
                className: "forest-gate-svg",
                "aria-hidden": "true",
            },
            [
                // Deep enchanted forest sky
                Dom.svgEl("rect", { x: 0, y: 0, width: 1200, height: 600, fill: "#05160e" }),
                // Magical sunbeams through canopy
                Dom.svgEl("polygon", { points: "360,0 520,0 440,600 200,600", fill: "#fef08a", opacity: "0.04" }),
                Dom.svgEl("polygon", { points: "640,0 780,0 710,600 500,600", fill: "#34d399", opacity: "0.04" }),
                // Distant enchanted mountains and giant oaks
                Dom.svgEl("path", {
                    d: "M0 340 Q300 280 600 320 T1200 290 L1200 600 L0 600 Z",
                    fill: "#0a2318",
                }),
                // Mysterious portal misty glow in center
                Dom.svgEl("ellipse", { cx: 600, cy: 370, rx: 220, ry: 160, fill: "rgba(16, 185, 129, 0.15)" }),
                Dom.svgEl("ellipse", { cx: 600, cy: 370, rx: 140, ry: 100, fill: "rgba(52, 211, 153, 0.22)" }),
                // Left Ancient Gate Pillar (Mossy Carved Stone & Entwined Oak)
                Dom.svgEl("path", {
                    d: "M180 130 L270 130 L290 560 L160 560 Z",
                    fill: "#122e20",
                    stroke: "#1f4e37",
                    "stroke-width": 4,
                }),
                // Left Pillar Carved Runes
                Dom.svgEl("line", {
                    x1: 225,
                    y1: 180,
                    x2: 225,
                    y2: 480,
                    stroke: "#34d399",
                    "stroke-width": 3,
                    "stroke-dasharray": "16 12",
                    opacity: "0.75",
                }),
                Dom.svgEl("circle", { cx: 225, cy: 220, r: 8, fill: "#10b981", stroke: "#6ee7b7", "stroke-width": 2 }),
                Dom.svgEl("circle", { cx: 225, cy: 330, r: 8, fill: "#10b981", stroke: "#6ee7b7", "stroke-width": 2 }),
                Dom.svgEl("circle", { cx: 225, cy: 440, r: 8, fill: "#10b981", stroke: "#6ee7b7", "stroke-width": 2 }),

                // Right Ancient Gate Pillar (Mossy Carved Stone & Entwined Oak)
                Dom.svgEl("path", {
                    d: "M930 130 L1020 130 L1040 560 L910 560 Z",
                    fill: "#122e20",
                    stroke: "#1f4e37",
                    "stroke-width": 4,
                }),
                // Right Pillar Carved Runes
                Dom.svgEl("line", {
                    x1: 975,
                    y1: 180,
                    x2: 975,
                    y2: 480,
                    stroke: "#34d399",
                    "stroke-width": 3,
                    "stroke-dasharray": "16 12",
                    opacity: "0.75",
                }),
                Dom.svgEl("circle", { cx: 975, cy: 220, r: 8, fill: "#10b981", stroke: "#6ee7b7", "stroke-width": 2 }),
                Dom.svgEl("circle", { cx: 975, cy: 330, r: 8, fill: "#10b981", stroke: "#6ee7b7", "stroke-width": 2 }),
                Dom.svgEl("circle", { cx: 975, cy: 440, r: 8, fill: "#10b981", stroke: "#6ee7b7", "stroke-width": 2 }),

                // Grand Forest Archway spanning between pillars
                Dom.svgEl("path", {
                    d: "M160 140 Q600 -20 1040 140 L970 180 Q600 50 230 180 Z",
                    fill: "#193f2c",
                    stroke: "#f59e0b",
                    "stroke-width": 4.5,
                    "stroke-linejoin": "round",
                }),
                // Arch Keystone Runic Medallion
                Dom.svgEl("polygon", {
                    points: "600,45 640,80 600,115 560,80",
                    fill: "#d97706",
                    stroke: "#fde047",
                    "stroke-width": 3,
                }),
                Dom.svgEl("circle", { cx: 600, cy: 80, r: 8, fill: "#34d399" }),

                // Hanging Lanterns on Forged Iron Brackets
                // Left Lantern
                Dom.svgEl("line", { x1: 275, y1: 170, x2: 320, y2: 240, stroke: "#78350f", "stroke-width": 3.5 }),
                Dom.svgEl("rect", {
                    x: 305,
                    y: 240,
                    width: 28,
                    height: 40,
                    rx: 6,
                    fill: "#78350f",
                    stroke: "#f59e0b",
                    "stroke-width": 2.5,
                }),
                Dom.svgEl("circle", { cx: 319, cy: 260, r: 10, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 319, cy: 260, r: 35, fill: "#fde047", opacity: "0.18" }),

                // Right Lantern
                Dom.svgEl("line", { x1: 925, y1: 170, x2: 880, y2: 240, stroke: "#78350f", "stroke-width": 3.5 }),
                Dom.svgEl("rect", {
                    x: 867,
                    y: 240,
                    width: 28,
                    height: 40,
                    rx: 6,
                    fill: "#78350f",
                    stroke: "#f59e0b",
                    "stroke-width": 2.5,
                }),
                Dom.svgEl("circle", { cx: 881, cy: 260, r: 10, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 881, cy: 260, r: 35, fill: "#fde047", opacity: "0.18" }),

                // Wisteria and Hanging Vines on Gate Arch
                Dom.svgEl("path", {
                    d: "M340 160 Q345 220 350 250",
                    stroke: "#22c55e",
                    "stroke-width": 3,
                    fill: "none",
                }),
                Dom.svgEl("circle", { cx: 350, cy: 250, r: 6, fill: "#a855f7" }),
                Dom.svgEl("path", {
                    d: "M860 160 Q855 220 850 250",
                    stroke: "#22c55e",
                    "stroke-width": 3,
                    fill: "none",
                }),
                Dom.svgEl("circle", { cx: 850, cy: 250, r: 6, fill: "#a855f7" }),

                // Ancient Cobblestone Threshold leading into the Woods
                Dom.svgEl("path", {
                    d: "M360 480 Q600 450 840 480 L940 600 L260 600 Z",
                    fill: "#153625",
                    stroke: "#22543d",
                    "stroke-width": 3,
                }),
                Dom.svgEl("ellipse", { cx: 520, cy: 520, rx: 28, ry: 10, fill: "#24593e" }),
                Dom.svgEl("ellipse", { cx: 680, cy: 520, rx: 28, ry: 10, fill: "#24593e" }),
                Dom.svgEl("ellipse", { cx: 600, cy: 560, rx: 34, ry: 12, fill: "#24593e" }),

                // Forest Floor Foreground Greenery
                Dom.svgEl("path", { d: "M0 480 Q200 440 380 490 L380 600 L0 600 Z", fill: "#0d281a" }),
                Dom.svgEl("path", { d: "M1200 480 Q1000 440 820 490 L820 600 L1200 600 Z", fill: "#0d281a" }),

                // Glowing Fireflies near Gate
                Dom.svgEl("circle", { cx: 280, cy: 360, r: 4, fill: "#fde047", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 480, cy: 260, r: 4.5, fill: "#34d399", opacity: "0.8" }),
                Dom.svgEl("circle", { cx: 720, cy: 250, r: 5, fill: "#fde047", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 920, cy: 370, r: 4, fill: "#34d399", opacity: "0.9" }),
            ],
        );
    },

    /**
     * Sculpted Heraldic Gate Crest Emblem for Forest Entrance Arch
     * @param {number} [size=64]
     * @returns {SVGElement}
     */
    forestGateEmblem(size = 64) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 80 80",
                width: size,
                height: size,
                className: "forest-gate-emblem-svg",
                role: "img",
                "aria-label": "Lambang Gerbang Rimba Ksatria Kucing",
            },
            [
                // Outer golden sun halo
                Dom.svgEl("circle", { cx: 40, cy: 40, r: 36, fill: "#0b2619", stroke: "#f59e0b", "stroke-width": 2.5 }),
                // Crossed swords
                Dom.svgEl("line", {
                    x1: 18,
                    y1: 62,
                    x2: 62,
                    y2: 18,
                    stroke: "#fde047",
                    "stroke-width": 4,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 62,
                    y1: 62,
                    x2: 18,
                    y2: 18,
                    stroke: "#fde047",
                    "stroke-width": 4,
                    "stroke-linecap": "round",
                }),
                // Shield
                Dom.svgEl("polygon", {
                    points: "40,12 64,24 58,56 40,68 22,56 16,24",
                    fill: "#15803d",
                    stroke: "#fde047",
                    "stroke-width": 2.5,
                    "stroke-linejoin": "round",
                }),
                // Cat Paw inside Shield
                Dom.svgEl("circle", { cx: 40, cy: 46, r: 6.5, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 33, cy: 36, r: 3.5, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 40, cy: 33, r: 3.5, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 47, cy: 36, r: 3.5, fill: "#fef08a" }),
                // Emerald gem at top
                Dom.svgEl("polygon", {
                    points: "40,16 45,22 40,28 35,22",
                    fill: "#10b981",
                    stroke: "#ecfdf5",
                    "stroke-width": 1,
                }),
            ],
        );
    },

    /**
     * Scenic Forest Trail Background for Shop (Winding dirt path, ancient trees, wild flora, lanterns)
     * @returns {SVGElement}
     */
    forestTrailBackdrop() {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 1200 500",
                preserveAspectRatio: "xMidYMid slice",
                className: "forest-trail-svg",
                "aria-hidden": "true",
            },
            [
                // Deep Forest Sky Gradient
                Dom.svgEl("rect", { x: 0, y: 0, width: 1200, height: 500, fill: "#091c13" }),
                // Ambient Sunlight Rays filtering through canopy
                Dom.svgEl("polygon", { points: "300,0 450,0 350,500 120,500", fill: "#fef08a", opacity: "0.04" }),
                Dom.svgEl("polygon", { points: "650,0 800,0 720,500 500,500", fill: "#fef08a", opacity: "0.05" }),
                Dom.svgEl("polygon", { points: "880,0 980,0 950,500 800,500", fill: "#34d399", opacity: "0.03" }),
                // Distant Forest Hills
                Dom.svgEl("path", {
                    d: "M0 260 Q300 200 600 240 T1200 210 L1200 500 L0 500 Z",
                    fill: "#0e2b1d",
                }),
                // Ancient Tree Trunks (Left & Right framing)
                Dom.svgEl("path", {
                    d: "M-40 0 C20 120 40 300 10 500 L110 500 C130 320 110 150 160 0 Z",
                    fill: "#08170f",
                }),
                Dom.svgEl("path", {
                    d: "M1240 0 C1180 120 1160 280 1190 500 L1090 500 C1070 300 1090 140 1040 0 Z",
                    fill: "#08170f",
                }),
                // Lush Overhead Canopy Silhouette
                Dom.svgEl("path", {
                    d: "M0 0 Q200 110 400 60 Q600 130 800 50 Q1000 120 1200 0 L1200 80 Q1000 170 780 100 Q550 180 320 110 Q120 150 0 70 Z",
                    fill: "#123826",
                    opacity: "0.9",
                }),
                // Winding Dirt / Cobblestone Forest Path
                Dom.svgEl("path", {
                    d: "M480 230 C530 280 620 330 600 400 C580 460 520 480 500 500 L850 500 C800 450 780 390 730 330 C690 280 660 250 630 230 Z",
                    fill: "#452b14",
                }),
                Dom.svgEl("path", {
                    d: "M510 240 C550 285 630 335 610 405 C595 455 540 480 525 500 L810 500 C770 455 755 400 710 340 C675 290 645 255 620 240 Z",
                    fill: "#633d1b",
                }),
                // Path Cobblestone Highlights
                Dom.svgEl("ellipse", { cx: 620, cy: 360, rx: 18, ry: 8, fill: "#784d28", opacity: "0.7" }),
                Dom.svgEl("ellipse", { cx: 670, cy: 410, rx: 22, ry: 9, fill: "#784d28", opacity: "0.7" }),
                Dom.svgEl("ellipse", { cx: 580, cy: 450, rx: 26, ry: 10, fill: "#784d28", opacity: "0.7" }),
                Dom.svgEl("ellipse", { cx: 720, cy: 460, rx: 24, ry: 10, fill: "#784d28", opacity: "0.7" }),
                // Mossy Forest Ground Edges
                Dom.svgEl("path", {
                    d: "M0 320 Q240 280 480 340 L500 500 L0 500 Z",
                    fill: "#143d2a",
                }),
                Dom.svgEl("path", {
                    d: "M1200 320 Q960 280 730 340 L850 500 L1200 500 Z",
                    fill: "#143d2a",
                }),
                // Hanging Lantern on Left Tree Branch
                Dom.svgEl("line", { x1: 90, y1: 110, x2: 90, y2: 170, stroke: "#78350f", "stroke-width": 3 }),
                Dom.svgEl("rect", {
                    x: 78,
                    y: 170,
                    width: 24,
                    height: 32,
                    rx: 6,
                    fill: "#d97706",
                    stroke: "#fef08a",
                    "stroke-width": 2,
                }),
                Dom.svgEl("circle", { cx: 90, cy: 186, r: 8, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 90, cy: 186, r: 24, fill: "#fde047", opacity: "0.15" }),
                // Wild Glowing Mushrooms along the road
                Dom.svgEl("path", { d: "M440 380 Q455 355 470 380 Z", fill: "#f43f5e" }),
                Dom.svgEl("circle", { cx: 450, cy: 372, r: 1.5, fill: "#ffffff" }),
                Dom.svgEl("circle", { cx: 460, cy: 370, r: 1.5, fill: "#ffffff" }),
                Dom.svgEl("rect", { x: 453, y: 380, width: 4, height: 8, fill: "#fef08a" }),
                Dom.svgEl("path", { d: "M790 400 Q805 375 820 400 Z", fill: "#3b82f6" }),
                Dom.svgEl("rect", { x: 803, y: 400, width: 4, height: 8, fill: "#e0f2fe" }),
                // Floating Fireflies in the Woods
                Dom.svgEl("circle", { cx: 320, cy: 220, r: 3.5, fill: "#fde047", opacity: "0.8" }),
                Dom.svgEl("circle", { cx: 490, cy: 190, r: 4, fill: "#34d399", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 740, cy: 210, r: 4.5, fill: "#fde047", opacity: "0.9" }),
                Dom.svgEl("circle", { cx: 890, cy: 260, r: 3, fill: "#34d399", opacity: "0.75" }),
            ],
        );
    },

    /**
     * First-Person POV Interaction: Player facing Merchant Paman Milo over the Wooden Stall Counter
     * @param {string|number} [size='100%']
     * @returns {SVGElement}
     */
    merchantPovScene(size = "100%") {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 800 460",
                width: size,
                preserveAspectRatio: "xMidYMid meet",
                className: "merchant-pov-scene-svg",
                role: "img",
                "aria-label": "POV Interaksi Pemain dan Paman Milo Sang Pedagang Kelana di Meja Konter Hutan",
            },
            [
                // 1. Forest Clearing Backdrop seen behind the wagon stall
                Dom.svgEl("rect", { x: 0, y: 0, width: 800, height: 460, fill: "#06170e" }),
                // Distant twilight canopy & starry foliage
                Dom.svgEl("circle", { cx: 400, cy: -50, r: 350, fill: "#0a2316" }),
                Dom.svgEl("circle", { cx: 160, cy: 90, r: 80, fill: "#0f3120", opacity: "0.7" }),
                Dom.svgEl("circle", { cx: 640, cy: 90, r: 80, fill: "#0f3120", opacity: "0.7" }),
                // Golden magical fireflies in background
                Dom.svgEl("circle", { cx: 220, cy: 110, r: 4, fill: "#fde047", opacity: "0.75" }),
                Dom.svgEl("circle", { cx: 580, cy: 120, r: 3.5, fill: "#34d399", opacity: "0.8" }),
                Dom.svgEl("circle", { cx: 290, cy: 70, r: 3, fill: "#fde047", opacity: "0.6" }),
                Dom.svgEl("circle", { cx: 520, cy: 60, r: 4.5, fill: "#34d399", opacity: "0.85" }),

                // 2. Wagon Stall Wooden Roof & Awning Frame
                Dom.svgEl("polygon", {
                    points: "40,0 760,0 720,70 80,70",
                    fill: "#7f1d1d",
                    stroke: "#b91c1c",
                    "stroke-width": 2,
                }),
                // Striped Awning Scallops
                Dom.svgEl("polygon", { points: "120,0 160,0 150,70 110,70", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "220,0 260,0 250,70 210,70", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "320,0 360,0 350,70 310,70", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "420,0 460,0 450,70 410,70", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "520,0 560,0 550,70 510,70", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "620,0 660,0 650,70 610,70", fill: "#fef08a" }),
                // Awning Crossbeam
                Dom.svgEl("rect", {
                    x: 50,
                    y: 68,
                    width: 700,
                    height: 12,
                    rx: 3,
                    fill: "#502307",
                    stroke: "#78350f",
                    "stroke-width": 2,
                }),
                // Side Support Pillars
                Dom.svgEl("rect", {
                    x: 55,
                    y: 78,
                    width: 22,
                    height: 260,
                    fill: "#502307",
                    stroke: "#361503",
                    "stroke-width": 2,
                }),
                Dom.svgEl("rect", {
                    x: 723,
                    y: 78,
                    width: 22,
                    height: 260,
                    fill: "#502307",
                    stroke: "#361503",
                    "stroke-width": 2,
                }),

                // Hanging Dried Herbs from the Awning
                Dom.svgEl("path", {
                    d: "M180 80 L180 120 L170 135 L190 135 Z",
                    fill: "#15803d",
                    stroke: "#86efac",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: "M250 80 L250 115 L242 128 L258 128 Z",
                    fill: "#854d0e",
                    stroke: "#fef08a",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: "M620 80 L620 125 L610 140 L630 140 Z",
                    fill: "#15803d",
                    stroke: "#86efac",
                    "stroke-width": 1.5,
                }),

                // Warm Brass Lantern Hanging on Right Pillar
                Dom.svgEl("line", { x1: 710, y1: 80, x2: 710, y2: 120, stroke: "#d97706", "stroke-width": 2.5 }),
                Dom.svgEl("rect", {
                    x: 698,
                    y: 120,
                    width: 24,
                    height: 34,
                    rx: 6,
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 2,
                }),
                Dom.svgEl("circle", { cx: 710, cy: 137, r: 8, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 710, cy: 137, r: 42, fill: "#fde047", opacity: "0.2" }),

                // 3. Paman Milo - The Traveling Merchant leaning over the counter facing the player
                // Merchant Torso & Green Traveler Cloak
                Dom.svgEl("path", {
                    d: "M290 320 C290 220 330 190 400 190 C470 190 510 220 510 320 Z",
                    fill: "#15803d",
                    stroke: "#14532d",
                    "stroke-width": 3,
                }),
                // Cloak Golden Trim & Embroidered Collar
                Dom.svgEl("path", {
                    d: "M350 200 Q400 230 450 200 L440 250 Q400 270 360 250 Z",
                    fill: "#166534",
                    stroke: "#fde047",
                    "stroke-width": 2,
                }),
                // Merchant Calico Fur Pattern on Neck
                Dom.svgEl("ellipse", { cx: 400, cy: 220, rx: 28, ry: 16, fill: "#f8fafc" }),

                // Merchant Head (Calico Cat Facing Player)
                Dom.svgEl("path", {
                    d: "M340 180 L350 120 L380 145 L420 145 L450 120 L460 180 C470 230 450 250 400 252 C350 250 330 230 340 180 Z",
                    fill: "#f8fafc",
                    stroke: "#cbd5e1",
                    "stroke-width": 3,
                    "stroke-linejoin": "round",
                }),
                // Calico Ginger & Dark Patches on Fur
                Dom.svgEl("path", {
                    d: "M420 145 L450 120 L460 180 C465 205 455 220 440 230 L425 195 Z",
                    fill: "#ea580c",
                }),
                Dom.svgEl("path", { d: "M345 150 C340 170 345 190 355 200 L365 170 Z", fill: "#1e293b" }),
                // Pink Inner Ears
                Dom.svgEl("polygon", { points: "353,130 362,150 375,145", fill: "#fb7185" }),
                Dom.svgEl("polygon", { points: "447,130 438,150 425,145", fill: "#fb7185" }),

                // Traveler Wide-Brimmed Feathered Hat
                Dom.svgEl("ellipse", {
                    cx: 400,
                    cy: 135,
                    rx: 76,
                    ry: 18,
                    fill: "#78350f",
                    stroke: "#92400e",
                    "stroke-width": 3,
                }),
                Dom.svgEl("path", {
                    d: "M355 133 Q400 95 445 133 Z",
                    fill: "#451a03",
                    stroke: "#b45309",
                    "stroke-width": 2,
                }),
                Dom.svgEl("rect", { x: 358, y: 126, width: 84, height: 8, rx: 2, fill: "#d97706" }),
                // Golden buckle on hat
                Dom.svgEl("rect", {
                    x: 394,
                    y: 124,
                    width: 12,
                    height: 12,
                    rx: 2,
                    fill: "#fde047",
                    stroke: "#b45309",
                    "stroke-width": 1.5,
                }),
                // Radiant Peacock & Golden Quill Feather
                Dom.svgEl("path", {
                    d: "M412 125 Q450 70 480 65 Q465 95 430 125 Z",
                    fill: "#38bdf8",
                    stroke: "#bae6fd",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: "M418 125 Q460 85 490 85 Q470 105 435 128 Z",
                    fill: "#facc15",
                    stroke: "#fef08a",
                    "stroke-width": 1.2,
                }),

                // Friendly Golden Round Spectacles
                Dom.svgEl("circle", {
                    cx: 376,
                    cy: 188,
                    r: 15,
                    fill: "rgba(255,255,255,0.2)",
                    stroke: "#f59e0b",
                    "stroke-width": 3,
                }),
                Dom.svgEl("circle", {
                    cx: 424,
                    cy: 188,
                    r: 15,
                    fill: "rgba(255,255,255,0.2)",
                    stroke: "#f59e0b",
                    "stroke-width": 3,
                }),
                Dom.svgEl("line", { x1: 391, y1: 188, x2: 409, y2: 188, stroke: "#f59e0b", "stroke-width": 3 }),
                // Warm Kind Crinkling Eyes behind spectacles
                Dom.svgEl("path", {
                    d: "M366 188 Q376 178 386 188",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 3.5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("path", {
                    d: "M414 188 Q424 178 434 188",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 3.5,
                    "stroke-linecap": "round",
                }),

                // Pink Heart Nose & Cheerful Smile
                Dom.svgEl("polygon", { points: "400,202 393,212 407,212", fill: "#e11d48" }),
                Dom.svgEl("path", {
                    d: "M388 218 Q400 230 412 218",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 3,
                    "stroke-linecap": "round",
                }),
                // Rosy Cheeks
                Dom.svgEl("circle", { cx: 358, cy: 206, r: 8, fill: "#fb7185", opacity: "0.4" }),
                Dom.svgEl("circle", { cx: 442, cy: 206, r: 8, fill: "#fb7185", opacity: "0.4" }),
                // Long Whiskers
                Dom.svgEl("line", {
                    x1: 335,
                    y1: 202,
                    x2: 375,
                    y2: 206,
                    stroke: "#94a3b8",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 330,
                    y1: 215,
                    x2: 375,
                    y2: 214,
                    stroke: "#94a3b8",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 465,
                    y1: 202,
                    x2: 425,
                    y2: 206,
                    stroke: "#94a3b8",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("line", {
                    x1: 470,
                    y1: 215,
                    x2: 425,
                    y2: 214,
                    stroke: "#94a3b8",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),

                // 4. THE WOODEN SHOP COUNTER (Meja Lapak Pedagang - POV Foreground Desk)
                // Main Counter Table Top Surface
                Dom.svgEl("polygon", {
                    points: "20,310 780,310 800,460 0,460",
                    fill: "#451a03",
                    stroke: "#78350f",
                    "stroke-width": 4,
                }),
                // Counter Front Edge Planks
                Dom.svgEl("line", { x1: 15, y1: 345, x2: 785, y2: 345, stroke: "#78350f", "stroke-width": 3 }),
                Dom.svgEl("line", { x1: 10, y1: 395, x2: 790, y2: 395, stroke: "#78350f", "stroke-width": 3 }),
                // Brass Corner Brackets on the table
                Dom.svgEl("polygon", {
                    points: "30,310 65,310 30,345",
                    fill: "#d97706",
                    stroke: "#fde047",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("polygon", {
                    points: "770,310 735,310 770,345",
                    fill: "#d97706",
                    stroke: "#fde047",
                    "stroke-width": 1.5,
                }),

                // Paman Milo Paws Resting Forward on the Counter Edge
                Dom.svgEl("ellipse", {
                    cx: 335,
                    cy: 316,
                    rx: 20,
                    ry: 12,
                    fill: "#f8fafc",
                    stroke: "#cbd5e1",
                    "stroke-width": 2,
                }),
                Dom.svgEl("ellipse", {
                    cx: 465,
                    cy: 316,
                    rx: 20,
                    ry: 12,
                    fill: "#f8fafc",
                    stroke: "#cbd5e1",
                    "stroke-width": 2,
                }),
                // Paw Pads
                Dom.svgEl("ellipse", { cx: 335, cy: 318, rx: 6, ry: 4, fill: "#fb7185" }),
                Dom.svgEl("ellipse", { cx: 465, cy: 318, rx: 6, ry: 4, fill: "#fb7185" }),

                // 5. COUNTER TOP ITEMS (Barang Dagangan di Atas Meja Konter)
                // Center Velvet Trading Mat (Tempat Transaksi Koin)
                Dom.svgEl("polygon", {
                    points: "260,340 540,340 570,440 230,440",
                    fill: "#0f3b25",
                    stroke: "#fde047",
                    "stroke-width": 2.5,
                }),
                Dom.svgEl("polygon", {
                    points: "275,348 525,348 550,432 250,432",
                    fill: "#154a30",
                    stroke: "#34d399",
                    "stroke-width": 1.2,
                }),
                // Golden Royal Clover Emboss on Velvet Mat
                Dom.svgEl("circle", { cx: 400, cy: 388, r: 16, fill: "none", stroke: "#fde047", "stroke-width": 1.8 }),
                Dom.svgEl("circle", { cx: 400, cy: 380, r: 6, fill: "#fde047", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 393, cy: 390, r: 6, fill: "#fde047", opacity: "0.85" }),
                Dom.svgEl("circle", { cx: 407, cy: 390, r: 6, fill: "#fde047", opacity: "0.85" }),

                // Left Item: Big Glass Apothecary Jar with Glowing Forest Apples
                Dom.svgEl("rect", {
                    x: 75,
                    y: 315,
                    width: 62,
                    height: 75,
                    rx: 12,
                    fill: "rgba(255,255,255,0.18)",
                    stroke: "#34d399",
                    "stroke-width": 2,
                }),
                Dom.svgEl("ellipse", {
                    cx: 106,
                    cy: 315,
                    rx: 24,
                    ry: 6,
                    fill: "#92400e",
                    stroke: "#fde047",
                    "stroke-width": 1.5,
                }),
                // 2 Crisp Red Apples inside jar
                Dom.svgEl("circle", {
                    cx: 96,
                    cy: 360,
                    r: 14,
                    fill: "#ef4444",
                    stroke: "#fecaca",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", {
                    cx: 118,
                    cy: 355,
                    r: 14,
                    fill: "#dc2626",
                    stroke: "#fecaca",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: "M96 346 Q100 340 104 346",
                    fill: "none",
                    stroke: "#86efac",
                    "stroke-width": 2,
                }),

                // Right Item 1: Magic Blue Mana Potion Bottle
                Dom.svgEl("path", {
                    d: "M665 330 L675 330 L675 345 L690 380 L650 380 L665 345 Z",
                    fill: "#0284c7",
                    stroke: "#7dd3fc",
                    "stroke-width": 2,
                }),
                Dom.svgEl("rect", { x: 665, y: 324, width: 10, height: 8, rx: 2, fill: "#b45309" }),
                Dom.svgEl("circle", { cx: 668, cy: 362, r: 3, fill: "#ffffff", opacity: "0.7" }),
                Dom.svgEl("circle", { cx: 674, cy: 370, r: 2, fill: "#ffffff", opacity: "0.8" }),

                // Right Item 2: Antique Brass Merchant Weighing Scales
                Dom.svgEl("line", { x1: 730, y1: 340, x2: 730, y2: 410, stroke: "#d97706", "stroke-width": 3 }),
                Dom.svgEl("line", { x1: 705, y1: 350, x2: 755, y2: 350, stroke: "#d97706", "stroke-width": 2.5 }),
                Dom.svgEl("polygon", { points: "725,410 735,410 740,418 720,418", fill: "#b45309" }),
                Dom.svgEl("path", {
                    d: "M705 350 L698 370 L712 370 Z",
                    fill: "none",
                    stroke: "#fde047",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("path", {
                    d: "M755 350 L748 370 L762 370 Z",
                    fill: "none",
                    stroke: "#fde047",
                    "stroke-width": 1.5,
                }),
            ],
        );
    },

    /**
     * Traveling Merchant Mascot & Cart (Pedagang Kelana Hutan)
     * @param {number} [size=160]
     * @returns {SVGElement}
     */
    travelingMerchant(size = 160) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 220 180",
                width: size,
                height: size,
                className: "traveling-merchant-svg",
                role: "img",
                "aria-label": "Pedagang Kelana Hutan",
            },
            [
                // Merchant Cart in Background
                Dom.svgEl("rect", {
                    x: 90,
                    y: 70,
                    width: 110,
                    height: 60,
                    rx: 8,
                    fill: "#78350f",
                    stroke: "#b45309",
                    "stroke-width": 3,
                }),
                // Cart Wood Planks
                Dom.svgEl("line", { x1: 90, y1: 90, x2: 200, y2: 90, stroke: "#502307", "stroke-width": 2 }),
                Dom.svgEl("line", { x1: 90, y1: 110, x2: 200, y2: 110, stroke: "#502307", "stroke-width": 2 }),
                // Cart Striped Roof / Awning
                Dom.svgEl("path", {
                    d: "M80 68 L210 68 L200 42 L90 42 Z",
                    fill: "#dc2626",
                    stroke: "#fef08a",
                    "stroke-width": 2,
                }),
                Dom.svgEl("polygon", { points: "105,42 120,42 110,68 95,68", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "140,42 155,42 145,68 130,68", fill: "#fef08a" }),
                Dom.svgEl("polygon", { points: "175,42 190,42 180,68 165,68", fill: "#fef08a" }),
                // Cart Spoked Wheels
                Dom.svgEl("circle", { cx: 145, cy: 140, r: 24, fill: "#271005", stroke: "#f59e0b", "stroke-width": 4 }),
                Dom.svgEl("circle", { cx: 145, cy: 140, r: 6, fill: "#fde047" }),
                Dom.svgEl("line", { x1: 145, y1: 116, x2: 145, y2: 164, stroke: "#d97706", "stroke-width": 2.5 }),
                Dom.svgEl("line", { x1: 121, y1: 140, x2: 169, y2: 140, stroke: "#d97706", "stroke-width": 2.5 }),
                // Potion & Apple Jars on Cart
                Dom.svgEl("circle", { cx: 112, cy: 58, r: 7, fill: "#ef4444", stroke: "#fecaca", "stroke-width": 1.5 }),
                Dom.svgEl("rect", {
                    x: 128,
                    y: 52,
                    width: 10,
                    height: 16,
                    rx: 3,
                    fill: "#10b981",
                    stroke: "#a7f3d0",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("rect", {
                    x: 146,
                    y: 50,
                    width: 12,
                    height: 18,
                    rx: 3,
                    fill: "#3b82f6",
                    stroke: "#bfdbfe",
                    "stroke-width": 1.5,
                }),
                // Hanging Lantern on Cart Pole
                Dom.svgEl("line", { x1: 200, y1: 42, x2: 200, y2: 24, stroke: "#92400e", "stroke-width": 3 }),
                Dom.svgEl("line", { x1: 200, y1: 24, x2: 215, y2: 24, stroke: "#92400e", "stroke-width": 3 }),
                Dom.svgEl("rect", {
                    x: 208,
                    y: 28,
                    width: 14,
                    height: 20,
                    rx: 4,
                    fill: "#f59e0b",
                    stroke: "#fef08a",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 215, cy: 38, r: 4, fill: "#fef08a" }),
                Dom.svgEl("circle", { cx: 215, cy: 38, r: 16, fill: "#fde047", opacity: "0.2" }),
                // Merchant Body (Friendly Traveling Cat)
                Dom.svgEl("ellipse", { cx: 60, cy: 160, rx: 22, ry: 6, fill: "rgba(0,0,0,0.35)" }),
                // Traveler's Warm Green Cloak
                Dom.svgEl("path", {
                    d: "M40 92 Q60 84 80 92 L86 150 Q60 156 34 150 Z",
                    fill: "#15803d",
                    stroke: "#4ade80",
                    "stroke-width": 2.5,
                }),
                // Leather Travel Satchel
                Dom.svgEl("line", { x1: 44, y1: 94, x2: 74, y2: 136, stroke: "#92400e", "stroke-width": 4 }),
                Dom.svgEl("rect", {
                    x: 64,
                    y: 124,
                    width: 20,
                    height: 16,
                    rx: 4,
                    fill: "#78350f",
                    stroke: "#d97706",
                    "stroke-width": 1.5,
                }),
                Dom.svgEl("circle", { cx: 74, cy: 132, r: 2, fill: "#fde047" }),
                // Merchant Cat Head (Calico pattern)
                Dom.svgEl("path", {
                    d: "M38 66 L44 42 L56 52 L64 52 L76 42 L82 66 C86 86 76 96 60 98 C44 96 34 86 38 66 Z",
                    fill: "#f1f5f9",
                    stroke: "#cbd5e1",
                    "stroke-width": 2.5,
                    "stroke-linejoin": "round",
                }),
                // Calico Patch on Eye/Ear
                Dom.svgEl("path", { d: "M64 52 L76 42 L82 66 C84 76 80 84 74 88 L66 74 Z", fill: "#ea580c" }),
                Dom.svgEl("polygon", { points: "45,48 49,56 54,53", fill: "#fb7185" }),
                Dom.svgEl("polygon", { points: "75,48 71,56 66,53", fill: "#fb7185" }),
                // Traveler's Feathered Cap
                Dom.svgEl("ellipse", {
                    cx: 60,
                    cy: 50,
                    rx: 26,
                    ry: 7,
                    fill: "#92400e",
                    stroke: "#b45309",
                    "stroke-width": 2,
                }),
                Dom.svgEl("path", { d: "M44 49 Q60 34 76 49 Z", fill: "#78350f" }),
                Dom.svgEl("path", {
                    d: "M66 46 Q80 26 90 28 Q84 40 74 46 Z",
                    fill: "#38bdf8",
                    stroke: "#bae6fd",
                    "stroke-width": 1.5,
                }),
                // Friendly Round Spectacles
                Dom.svgEl("circle", { cx: 50, cy: 74, r: 6.5, fill: "none", stroke: "#f59e0b", "stroke-width": 2 }),
                Dom.svgEl("circle", { cx: 70, cy: 74, r: 6.5, fill: "none", stroke: "#f59e0b", "stroke-width": 2 }),
                Dom.svgEl("line", { x1: 56.5, y1: 74, x2: 63.5, y2: 74, stroke: "#f59e0b", "stroke-width": 2 }),
                // Kind Happy Arc Eyes behind glasses
                Dom.svgEl("path", {
                    d: "M46 75 Q50 71 54 75",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("path", {
                    d: "M66 75 Q70 71 74 75",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                // Cute Pink Nose & Warm Smile
                Dom.svgEl("polygon", { points: "60,80 57,84 63,84", fill: "#e11d48" }),
                Dom.svgEl("path", {
                    d: "M54 87 Q60 92 66 87",
                    fill: "none",
                    stroke: "#0f172a",
                    "stroke-width": 2,
                    "stroke-linecap": "round",
                }),
                // Whiskers
                Dom.svgEl("line", { x1: 34, y1: 78, x2: 44, y2: 80, stroke: "#64748b", "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 34, y1: 85, x2: 44, y2: 84, stroke: "#64748b", "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 86, y1: 78, x2: 76, y2: 80, stroke: "#64748b", "stroke-width": 1.5 }),
                Dom.svgEl("line", { x1: 86, y1: 85, x2: 76, y2: 84, stroke: "#64748b", "stroke-width": 1.5 }),
                // Wooden Walking Staff in Left Paw
                Dom.svgEl("line", {
                    x1: 30,
                    y1: 70,
                    x2: 30,
                    y2: 160,
                    stroke: "#b45309",
                    "stroke-width": 4.5,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", { cx: 30, cy: 68, r: 5, fill: "#f59e0b" }),
                Dom.svgEl("circle", { cx: 33, cy: 110, r: 5, fill: "#f1f5f9", stroke: "#cbd5e1", "stroke-width": 1.5 }),
            ],
        );
    },

    /**
     * Leather Coin Pouch SVG for Shop Header Balance
     * @param {number} [size=32]
     * @returns {SVGElement}
     */
    coinPouch(size = 32) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 40 40",
                width: size,
                height: size,
                role: "img",
                "aria-label": "Kantong Koin Emas",
            },
            [
                // Leather Pouch Body
                Dom.svgEl("path", {
                    d: "M13 14 C13 7 27 7 27 14 C33 16 35 22 35 28 C35 34 29 38 20 38 C11 38 5 34 5 28 C5 22 7 16 13 14 Z",
                    fill: "#92400e",
                    stroke: "#f59e0b",
                    "stroke-width": 2.2,
                    "stroke-linejoin": "round",
                }),
                // Golden Tie Cord
                Dom.svgEl("path", { d: "M12 16 Q20 19 28 16", fill: "none", stroke: "#fde047", "stroke-width": 2.5 }),
                Dom.svgEl("circle", { cx: 20, cy: 18, r: 2.5, fill: "#f59e0b" }),
                // Embossed Star on Pouch
                Dom.svgEl("polygon", {
                    points: "20,23 21.5,26.5 25,27 22.5,29.5 23,33 20,31.2 17,33 17.5,29.5 15,27 18.5,26.5",
                    fill: "#fde047",
                }),
            ],
        );
    },

    /**
     * Merchant / Mercenary NPC badge icon for Endless Shop & HUD triggers
     * @param {number} [size=32]
     * @returns {HTMLImageElement}
     */
    merchantNpcBadge(size = 32) {
        return Dom.el("img", {
            src: "assets/npcs/pedagang-mercenary.svg",
            width: String(size),
            height: String(size),
            className: "merchant-npc-badge",
            alt: "Pedagang Mercenary",
            role: "img",
        });
    },

    /**
     * 75% Visual Diagram: Energy Battery Bar with Dynamic Segments
     * @param {number} value
     * @param {number} [max=100]
     * @param {number} [width=240]
     * @param {number} [height=36]
     * @returns {SVGElement}
     */
    visualEnergyBar(value, max = 100, width = 240, height = 36) {
        const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
        const fillWidth = Math.max(4, Math.round((pct / 100) * (width - 44)));
        const fillColor = pct > 40 ? "#10b981" : pct > 20 ? "#f59e0b" : "#ef4444";

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height: height,
                className: "visual-energy-bar-svg",
                role: "img",
                "aria-label": `Indikator Visual Energi: ${value} dari ${max}`,
            },
            [
                // Outer battery case
                Dom.svgEl("rect", {
                    x: 2,
                    y: 2,
                    width: width - 12,
                    height: height - 4,
                    rx: 8,
                    fill: "#0b2619",
                    stroke: "#34d399",
                    "stroke-width": 2.5,
                }),
                // Positive terminal tip
                Dom.svgEl("rect", {
                    x: width - 8,
                    y: height * 0.28,
                    width: 6,
                    height: height * 0.44,
                    rx: 2,
                    fill: "#34d399",
                }),
                // Fill level
                Dom.svgEl("rect", { x: 6, y: 6, width: fillWidth, height: height - 12, rx: 5, fill: fillColor }),
                // Lightning bolt icon
                Dom.svgEl("polygon", {
                    points: `${16},${height * 0.22} ${10},${height * 0.55} ${17},${height * 0.55} ${15},${height * 0.8} ${24},${height * 0.42} ${17},${height * 0.42}`,
                    fill: "#fde047",
                }),
                // Text label inside bar
                Dom.svgEl(
                    "text",
                    {
                        x: width * 0.5,
                        y: height * 0.65,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "13px",
                        "font-weight": "bold",
                    },
                    `${value} / ${max} Energi`,
                ),
            ],
        );
    },

    /**
     * 75% Visual Diagram: Backpack & Apple Slots
     * @param {number} applesCount
     * @param {number} [max=3]
     * @param {number} [width=220]
     * @param {number} [height=54]
     * @returns {SVGElement}
     */
    visualBackpackApples(applesCount, max = 3, width = 220, height = 54) {
        const children = [
            // Backpack pouch background
            Dom.svgEl("rect", {
                x: 4,
                y: 4,
                width: width - 8,
                height: height - 8,
                rx: 10,
                fill: "#143828",
                stroke: "#f59e0b",
                "stroke-width": 2.5,
            }),
            // Backpack strap
            Dom.svgEl("path", {
                d: `M14 4 L14 0 Q${width / 2} -4 ${width - 14} 0 L${width - 14} 4`,
                fill: "none",
                stroke: "#78350f",
                "stroke-width": 3,
            }),
        ];

        const slotSpacing = (width - 40) / max;
        for (let i = 0; i < max; i++) {
            const slotX = 26 + i * slotSpacing;
            const slotY = height / 2;
            const isFilled = i < applesCount;

            // Slot circle
            children.push(
                Dom.svgEl("circle", {
                    cx: slotX,
                    cy: slotY,
                    r: 16,
                    fill: isFilled ? "rgba(239, 68, 68, 0.25)" : "rgba(0,0,0,0.3)",
                    stroke: isFilled ? "#f87171" : "#334155",
                    "stroke-width": 2,
                    "stroke-dasharray": isFilled ? "none" : "4 3",
                }),
            );

            if (isFilled) {
                // Red ripe apple
                children.push(
                    Dom.svgEl("circle", {
                        cx: slotX,
                        cy: slotY + 2,
                        r: 10,
                        fill: "#ef4444",
                        stroke: "#fca5a5",
                        "stroke-width": 1.5,
                    }),
                    Dom.svgEl("path", {
                        d: `M${slotX} ${slotY - 8} Q${slotX + 4} ${slotY - 12} ${slotX + 6} ${slotY - 9}`,
                        fill: "none",
                        stroke: "#86efac",
                        "stroke-width": 2,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("circle", { cx: slotX - 3, cy: slotY, r: 2, fill: "#ffffff", opacity: "0.8" }),
                );
            } else {
                // Empty slot plus sign
                children.push(
                    Dom.svgEl("line", {
                        x1: slotX - 5,
                        y1: slotY,
                        x2: slotX + 5,
                        y2: slotY,
                        stroke: "#64748b",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl("line", {
                        x1: slotX,
                        y1: slotY - 5,
                        x2: slotX,
                        y2: slotY + 5,
                        stroke: "#64748b",
                        "stroke-width": 2,
                    }),
                );
            }
        }

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height: height,
                className: "visual-backpack-svg",
                role: "img",
                "aria-label": `Tas Buah: ${applesCount} dari ${max} apel terisi`,
            },
            children,
        );
    },

    /**
     * 75% Visual Diagram: Portal & Coin Sockets
     * @param {number} level
     * @param {number} requiredCoins
     * @param {number} currentCoins
     * @param {number} [width=240]
     * @param {number} [height=58]
     * @returns {SVGElement}
     */
    visualPortalCoins(level, requiredCoins, currentCoins, width = 240, height = 58) {
        const isOdd = level % 2 !== 0;
        const isUnlocked = currentCoins >= requiredCoins;
        const children = [
            // Portal arch background
            Dom.svgEl("rect", {
                x: 4,
                y: 4,
                width: width - 8,
                height: height - 8,
                rx: 12,
                fill: "#0f291e",
                stroke: isUnlocked ? "#34d399" : "#f59e0b",
                "stroke-width": 2.5,
            }),
            // Mini Level Banner
            Dom.svgEl("rect", {
                x: 12,
                y: 12,
                width: 68,
                height: height - 24,
                rx: 6,
                fill: isOdd ? "#9333ea" : "#2563eb",
            }),
            Dom.svgEl(
                "text",
                {
                    x: 46,
                    y: height * 0.62,
                    "text-anchor": "middle",
                    fill: "#ffffff",
                    "font-family": "sans-serif",
                    "font-size": "11px",
                    "font-weight": "bold",
                },
                `Lv.${level} (${isOdd ? "Ganjil" : "Genap"})`,
            ),
        ];

        // Coins row
        const availableWidth = width - 100;
        const spacing = Math.min(22, availableWidth / Math.max(requiredCoins, 1));
        for (let i = 0; i < requiredCoins; i++) {
            const cx = 95 + i * spacing;
            const cy = height / 2;
            const isCollected = i < currentCoins;

            children.push(
                Dom.svgEl("circle", {
                    cx,
                    cy,
                    r: 9,
                    fill: isCollected ? "#f59e0b" : "rgba(0,0,0,0.4)",
                    stroke: isCollected ? "#fef08a" : "#64748b",
                    "stroke-width": 1.8,
                    "stroke-dasharray": isCollected ? "none" : "3 2",
                }),
            );

            if (isCollected) {
                children.push(
                    Dom.svgEl("polygon", {
                        points: `${cx},${cy - 5} ${cx + 3},${cy} ${cx},${cy + 5} ${cx - 3},${cy}`,
                        fill: "#ffffff",
                    }),
                );
            }
        }

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height: height,
                className: "visual-portal-coins-svg",
                role: "img",
                "aria-label": `Pola Koin Portal: Level ${level}, butuh ${requiredCoins} koin, terkumpul ${currentCoins}`,
            },
            children,
        );
    },

    /**
     * Standalone Item Icon (Food, Buffs, Debuffs, Keys, Backpack)
     * @param {string} itemId
     * @param {number} [size=32]
     * @returns {HTMLElement}
     */
    itemIcon(itemId, size = 32) {
        return Dom.el("img", {
            src: `assets/items/${itemId}.svg`,
            width: String(size),
            height: String(size),
            className: "custom-item-icon-img",
            alt: itemId,
            role: "img",
        });
    },

    /**
     * Standalone Enemy Sprite (7 families) across 4 directions, states & evolution stages
     * @param {string} enemyType - 'slime-rimba' | 'goblin-pencuri' | 'golem-akar' | 'werewolf-rimba' | 'hyena-liar' | 'elang-rimba' | 'buaya-rawa'
     * @param {string} [direction='down'] - 'down' | 'up' | 'right' | 'left'
     * @param {string} [state='idle'] - 'idle' | 'walk' | 'attack'
     * @param {number} [size=42]
     * @param {number} [evoStage=0]
     * @returns {HTMLElement}
     */
    enemySprite(enemyType, direction = "down", state = "idle", size = 42, evoStage = 0) {
        const validDir = ["down", "up", "right", "left"].includes(direction) ? direction : "down";
        const validState = ["idle", "walk", "attack"].includes(state) ? state : "idle";
        let folder = enemyType;
        if (evoStage === 1) {
            folder = `${enemyType}-evo1`;
        } else if (evoStage >= 2) {
            folder = `${enemyType}-evo2`;
        }
        return Dom.el("img", {
            src: `assets/enemies/${folder}/${validState}-${validDir}.svg`,
            width: String(size),
            height: String(size),
            className: `enemy-sprite-img enemy-${enemyType} evo-${evoStage}`,
            alt: `${enemyType} ${validState} ${validDir}`,
            role: "img",
        });
    },

    /**
     * 80%/90% Visual Diagram: Magical Switch (Aktif / Tidak Aktif - Menyala / Padam)
     * @param {boolean} isActive
     * @param {number} [width=240]
     * @param {number} [height=56]
     * @param {string} [label='Saklar Perisai']
     * @returns {SVGElement}
     */
    visualSwitchIndicator(isActive = false, width = 240, height = 56, label = "Saklar Perisai") {
        const activeColor = "#10b981";
        const activeBg = "#064e3b";
        const inactiveColor = "#64748b";
        const inactiveBg = "#1e293b";

        const mainColor = isActive ? activeColor : inactiveColor;
        const bgColor = isActive ? activeBg : inactiveBg;
        const stateText = isActive ? "AKTIF (MENYALA)" : "TIDAK AKTIF (PADAM)";

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height: height,
                className: "visual-switch-svg",
                role: "img",
                "aria-label": `${label}: ${stateText}`,
            },
            [
                // Outer border frame
                Dom.svgEl("rect", {
                    x: 4,
                    y: 4,
                    width: width - 8,
                    height: height - 8,
                    rx: 10,
                    fill: "#0f172a",
                    stroke: mainColor,
                    "stroke-width": 2.5,
                }),
                // Toggle capsule container
                Dom.svgEl("rect", {
                    x: 14,
                    y: 12,
                    width: 62,
                    height: height - 24,
                    rx: (height - 24) / 2,
                    fill: bgColor,
                    stroke: mainColor,
                    "stroke-width": 2,
                }),
                // Toggle knob/circle
                Dom.svgEl("circle", {
                    cx: isActive ? 58 : 30,
                    cy: height / 2,
                    r: (height - 32) / 2,
                    fill: isActive ? "#fde047" : "#94a3b8",
                    stroke: "#ffffff",
                    "stroke-width": 1.5,
                }),
                // Glowing aura if active
                ...(isActive
                    ? [
                          Dom.svgEl("circle", {
                              cx: 58,
                              cy: height / 2,
                              r: (height - 24) / 2,
                              fill: "none",
                              stroke: "#34d399",
                              "stroke-width": 2,
                              opacity: 0.7,
                          }),
                      ]
                    : []),
                // Label text
                Dom.svgEl(
                    "text",
                    {
                        x: 90,
                        y: height * 0.44,
                        fill: "#94a3b8",
                        "font-family": "sans-serif",
                        "font-size": "10px",
                        "font-weight": "600",
                    },
                    label.toUpperCase(),
                ),
                // State text
                Dom.svgEl(
                    "text",
                    {
                        x: 90,
                        y: height * 0.75,
                        fill: isActive ? "#34d399" : "#e2e8f0",
                        "font-family": "sans-serif",
                        "font-size": "12px",
                        "font-weight": "bold",
                    },
                    stateText,
                ),
            ],
        );
    },

    /**
     * 80%/90% Visual Diagram: Composite Variable Status Card (Karakter / Musuh)
     * @param {boolean} isPlayer
     * @param {number} level
     * @param {number} hp
     * @param {number} maxHp
     * @param {number} energy
     * @param {number} atk
     * @param {number} def
     * @param {string} [weaponOrName='Ksatria Kucing']
     * @param {number} [width=260]
     * @param {number} [height=78]
     * @returns {SVGElement}
     */
    visualCompositeStatus(
        isPlayer = true,
        level = 1,
        hp = 100,
        maxHp = 100,
        energy = 100,
        atk = 14,
        def = 4,
        weaponOrName = "Ksatria Kucing",
        width = 260,
        height = 78,
    ) {
        const borderColor = isPlayer ? "#38bdf8" : "#f59e0b";
        const hpRatio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height: height,
                className: "visual-composite-status-svg",
                role: "img",
                "aria-label": `Status Gabungan ${weaponOrName}: Lv.${level}, HP ${hp}/${maxHp}, Atk ${atk}, Def ${def}`,
            },
            [
                // Card Frame
                Dom.svgEl("rect", {
                    x: 3,
                    y: 3,
                    width: width - 6,
                    height: height - 6,
                    rx: 10,
                    fill: "#0f172a",
                    stroke: borderColor,
                    "stroke-width": 2.2,
                }),
                // Avatar box
                Dom.svgEl("rect", {
                    x: 10,
                    y: 10,
                    width: 44,
                    height: height - 20,
                    rx: 6,
                    fill: isPlayer ? "#1e293b" : "#334155",
                    stroke: borderColor,
                    "stroke-width": 1.2,
                }),
                // Mini avatar icon
                Dom.svgEl(
                    "text",
                    {
                        x: 32,
                        y: height * 0.58,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "18px",
                        "font-weight": "bold",
                    },
                    isPlayer ? "K" : "M",
                ),
                // Header Name & Level Badge
                Dom.svgEl(
                    "text",
                    {
                        x: 62,
                        y: 22,
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "11px",
                        "font-weight": "bold",
                    },
                    `${weaponOrName}`,
                ),
                Dom.svgEl("rect", {
                    x: width - 56,
                    y: 8,
                    width: 46,
                    height: 16,
                    rx: 4,
                    fill: isPlayer ? "#0284c7" : "#d97706",
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: width - 33,
                        y: 20,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "9px",
                        "font-weight": "bold",
                    },
                    `Lv.${level}`,
                ),
                // Mini HP bar
                Dom.svgEl("rect", { x: 62, y: 28, width: width - 72, height: 7, rx: 3.5, fill: "#334155" }),
                Dom.svgEl("rect", {
                    x: 62,
                    y: 28,
                    width: Math.max(4, (width - 72) * hpRatio),
                    height: 7,
                    rx: 3.5,
                    fill: "#ef4444",
                }),
                // Attributes chips row
                Dom.svgEl(
                    "text",
                    {
                        x: 62,
                        y: 50,
                        fill: "#fca5a5",
                        "font-family": "sans-serif",
                        "font-size": "10px",
                        "font-weight": "bold",
                    },
                    `HP: ${hp}/${maxHp}`,
                ),
                Dom.svgEl(
                    "text",
                    {
                        x: 140,
                        y: 50,
                        fill: "#fdba74",
                        "font-family": "sans-serif",
                        "font-size": "10px",
                        "font-weight": "bold",
                    },
                    `ATK: ${atk}`,
                ),
                Dom.svgEl(
                    "text",
                    {
                        x: 205,
                        y: 50,
                        fill: "#86efac",
                        "font-family": "sans-serif",
                        "font-size": "10px",
                        "font-weight": "bold",
                    },
                    `DEF: ${def}`,
                ),
                // Composite concept tag
                Dom.svgEl(
                    "text",
                    {
                        x: 62,
                        y: 66,
                        fill: "#94a3b8",
                        "font-family": "sans-serif",
                        "font-size": "8.5px",
                        "font-style": "italic",
                    },
                    "Variabel Gabungan: 5 Atribut Tersimpan Bersama",
                ),
            ],
        );
    },

    /**
     * Resolves an object/character/item/tile keyword to a standalone precached SVG asset path.
     */
    resolveGameAssetHref(token) {
        const key = String(token || "")
            .toLowerCase()
            .trim();
        const map = {
            ksatria: "./assets/animations/idle/down/frame-1.svg",
            hero: "./assets/animations/idle/down/frame-1.svg",
            milo: "./assets/animations/idle/down/frame-1.svg",
            kiko: "./assets/animations/idle/down/frame-1.svg",
            niko: "./assets/animations/idle/down/frame-1.svg",
            luna: "./assets/animations/idle/down/frame-1.svg",
            raka: "./assets/animations/idle/down/frame-1.svg",
            pemanah: "./assets/animations/evolutions/archer/idle/down/frame-1.svg",
            archer: "./assets/animations/evolutions/archer/idle/down/frame-1.svg",
            "dua-pedang": "./assets/animations/evolutions/dual_sword/idle/down/frame-1.svg",
            "dual-sword": "./assets/animations/evolutions/dual_sword/idle/down/frame-1.svg",
            "pedang-besar": "./assets/animations/evolutions/great_sword/idle/down/frame-1.svg",
            "great-sword": "./assets/animations/evolutions/great_sword/idle/down/frame-1.svg",
            tombak: "./assets/animations/evolutions/spear_sword/idle/down/frame-1.svg",
            "spear-sword": "./assets/animations/evolutions/spear_sword/idle/down/frame-1.svg",
            berperisai: "./assets/animations/evolutions/sword_shield/idle/down/frame-1.svg",
            "shield-sword": "./assets/animations/evolutions/sword_shield/idle/down/frame-1.svg",
            penyihir: "./assets/animations/evolutions/mage_staff/idle/down/frame-1.svg",
            "mage-staff": "./assets/animations/evolutions/mage_staff/idle/down/frame-1.svg",
            sabit: "./assets/animations/evolutions/scythe_blade/idle/down/frame-1.svg",
            "scythe-blade": "./assets/animations/evolutions/scythe_blade/idle/down/frame-1.svg",
            palu: "./assets/animations/evolutions/hammer_guardian/idle/down/frame-1.svg",
            "hammer-guardian": "./assets/animations/evolutions/hammer_guardian/idle/down/frame-1.svg",
            serang: "./assets/animations/mengayunkan-pedang/right/frame-2.svg",
            slime: "./assets/enemies/slime-rimba/idle-down.svg",
            "slime-rimba": "./assets/enemies/slime-rimba/idle-down.svg",
            goblin: "./assets/enemies/goblin-pencuri/idle-down.svg",
            "goblin-pencuri": "./assets/enemies/goblin-pencuri/idle-down.svg",
            golem: "./assets/enemies/golem-akar/idle-down.svg",
            "golem-akar": "./assets/enemies/golem-akar/idle-down.svg",
            werewolf: "./assets/enemies/werewolf-rimba/idle-down.svg",
            "werewolf-rimba": "./assets/enemies/werewolf-rimba/idle-down.svg",
            hyena: "./assets/enemies/hyena-liar/idle-down.svg",
            "hyena-liar": "./assets/enemies/hyena-liar/idle-down.svg",
            elang: "./assets/enemies/elang-rimba/idle-down.svg",
            "elang-rimba": "./assets/enemies/elang-rimba/idle-down.svg",
            buaya: "./assets/enemies/buaya-rawa/idle-down.svg",
            "buaya-rawa": "./assets/enemies/buaya-rawa/idle-down.svg",
            "bulu-angin": "./assets/items/bulu-angin.svg",
            pedagang: "./assets/npcs/pedagang-mercenary.svg",
            toko: "./assets/npcs/pedagang-mercenary.svg",
            apel: "./assets/items/buah-apel.svg",
            apple: "./assets/items/buah-apel.svg",
            buah: "./assets/items/buah-apel.svg",
            koin: "./assets/items/koin-emas.svg",
            coin: "./assets/items/koin-emas.svg",
            perisai: "./assets/items/perisai-kayu.svg",
            shield: "./assets/items/perisai-kayu.svg",
            ramuan: "./assets/items/ramuan-kuat.svg",
            potion: "./assets/items/ramuan-kuat.svg",
            madu: "./assets/items/madu-emas.svg",
            energi: "./assets/items/madu-emas.svg",
            energy: "./assets/items/madu-emas.svg",
            panah: "./assets/items/panah-ksatria.svg",
            arrow: "./assets/items/panah-ksatria.svg",
            "batu-goblin": "./assets/items/batu-goblin.svg",
            tas: "./assets/items/tas-petualang.svg",
            tasapel: "./assets/items/tas-petualang.svg",
            "batas tas": "./assets/items/tas-petualang.svg",
            backpack: "./assets/items/tas-petualang.svg",
            petiemas: "./assets/items/koin-emas.svg",
            "target portal": "./assets/items/koin-emas.svg",
            "koin terkumpul": "./assets/items/koin-emas.svg",
            "koin saat ini": "./assets/items/koin-emas.svg",
            botolenergi: "./assets/items/ramuan-pulih-sedang.svg",
            hp: "./assets/items/ramuan-pulih-sedang.svg",
            "hp ksatria": "./assets/items/ramuan-pulih-sedang.svg",
            "hp slime": "./assets/enemies/slime-rimba/idle-down.svg",
            "sisa energi": "./assets/items/madu-emas.svg",
            kristal: "./assets/items/kristal-angin.svg",
            "batu-asah": "./assets/items/batu-asah.svg",
            "pelat-zirah": "./assets/items/pelat-zirah.svg",
            level: "./assets/items/elixir-ksatria-abadi.svg",
            nama: "./assets/animations/idle/down/frame-1.svg",
            "nama ksatria": "./assets/animations/idle/down/frame-1.svg",
            rumput: "./assets/tiles/ground/ground-empty.svg",
            ground: "./assets/tiles/ground/ground-empty.svg",
            petak: "./assets/tiles/ground/ground-empty.svg",
            langkah: "./assets/tiles/ground/ground-empty.svg",
            jembatan: "./assets/tiles/bridges/bridge-single-h.svg",
            bridge: "./assets/tiles/bridges/bridge-single-h.svg",
            sungai: "./assets/tiles/rivers/river-h.svg",
            river: "./assets/tiles/rivers/river-h.svg",
            batu: "./assets/tiles/objects/tile-obj-batu.svg",
            rock: "./assets/tiles/objects/tile-obj-batu.svg",
            pohon: "./assets/tiles/objects/tile-obj-pohon.svg",
            tree: "./assets/tiles/objects/tile-obj-pohon.svg",
            damage: "./assets/animations/mengayunkan-pedang/right/frame-2.svg",
            serangan: "./assets/animations/mengayunkan-pedang/right/frame-2.svg",
        };
        return map[key] || null;
    },

    resolveQuizOptionVisual(optText, question = null) {
        if (question?.optionAssets === false) return null;
        const text = String(optText || "").trim();
        const lower = text.toLowerCase();

        const dirArrows = {
            atas: "M12 19V5M5 12l7-7 7 7",
            bawah: "M12 5v14M5 12l7 7 7-7",
            kiri: "M19 12H5M12 19l-7-7 7-7",
            kanan: "M5 12h14M12 5l7 7-7 7",
        };
        if (dirArrows[lower]) {
            const colors = { atas: "#38bdf8", bawah: "#fbbf24", kiri: "#f472b6", kanan: "#34d399" };
            return Dom.svgEl(
                "svg",
                { viewBox: "0 0 24 24", width: "30", height: "30", class: "quiz-opt-thumb-svg", "aria-hidden": "true" },
                [
                    Dom.svgEl("rect", {
                        x: "2",
                        y: "2",
                        width: "20",
                        height: "20",
                        rx: "6",
                        fill: "#0f291e",
                        stroke: colors[lower],
                        "stroke-width": "2",
                    }),
                    Dom.svgEl("path", {
                        d: dirArrows[lower],
                        fill: "none",
                        stroke: colors[lower],
                        "stroke-width": "2.6",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round",
                    }),
                ],
            );
        }

        const explicitKey = question?.optionAssets?.[text] || question?.optionAssets?.[lower];
        const assetTokens = [explicitKey, lower];
        const strippedNum = lower.replace(/^-?\d+\s+/, "").trim();
        if (strippedNum && strippedNum !== lower) assetTokens.push(strippedNum);

        if (question?.visualData?.type === "pattern_numbers" && question.visualData.itemAsset) {
            assetTokens.push(question.visualData.itemAsset);
        } else if (question?.visualData?.type === "loop_steps") {
            if (question.visualData.itemAsset) assetTokens.push(question.visualData.itemAsset);
            else if (question.visualData.tileAsset) assetTokens.push(question.visualData.tileAsset);
        } else if (question?.visualData?.type === "loop_attack" && question.visualData.enemyAsset) {
            assetTokens.push(question.visualData.enemyAsset);
        }

        for (const candidate of assetTokens) {
            if (!candidate) continue;
            const href = this.resolveGameAssetHref(candidate);
            if (href) {
                return Dom.el("img", {
                    src: href,
                    alt: "",
                    className: "quiz-opt-thumb-img",
                    draggable: "false",
                    "aria-hidden": "true",
                });
            }
        }
        return null;
    },

    _appendGameAsset(children, href, x, y, w, h) {
        if (!href) return;
        children.push(
            Dom.svgEl("image", {
                href,
                x: Math.round(x),
                y: Math.round(y),
                width: Math.round(w),
                height: Math.round(h),
                preserveAspectRatio: "xMidYMid meet",
            }),
        );
    },

    /**
     * Internal vector token helper embedding genuine game SVG assets & directional glyphs (zero emojis).
     */
    _appendDiagramToken(children, cx, cy, token, r = 13) {
        const key = String(token || "")
            .toLowerCase()
            .trim();
        if (key === "?") {
            children.push(
                Dom.svgEl("rect", {
                    x: cx - r,
                    y: cy - r,
                    width: r * 2,
                    height: r * 2,
                    rx: 6,
                    fill: "rgba(250, 204, 21, 0.22)",
                    stroke: "#fde047",
                    "stroke-width": 2.2,
                    "stroke-dasharray": "4 3",
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: cx,
                        y: cy + 5,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": `${Math.max(12, Math.round(r * 1.15))}px`,
                        "font-weight": "bold",
                    },
                    "?",
                ),
            );
            return;
        }
        const assetHref = this.resolveGameAssetHref(key);
        if (assetHref) {
            children.push(
                Dom.svgEl("circle", {
                    cx,
                    cy,
                    r: r * 0.96,
                    fill: "rgba(15, 41, 30, 0.85)",
                    stroke: "#34d399",
                    "stroke-width": 1.4,
                }),
            );
            this._appendGameAsset(children, assetHref, cx - r * 0.82, cy - r * 0.82, r * 1.64, r * 1.64);
            return;
        }
        if (key === "kanan" || key === "atas" || key === "kiri" || key === "bawah") {
            const rot = key === "kanan" ? 0 : key === "atas" ? -90 : key === "kiri" ? 180 : 90;
            children.push(
                Dom.svgEl("circle", { cx, cy, r: r * 0.85, fill: "#065f46", stroke: "#34d399", "stroke-width": 1.8 }),
                Dom.svgEl("path", {
                    d: `M${cx - r * 0.45} ${cy} L${cx + r * 0.4} ${cy} M${cx + r * 0.1} ${cy - r * 0.35} L${cx + r * 0.45} ${cy} L${cx + r * 0.1} ${cy + r * 0.35}`,
                    fill: "none",
                    stroke: "#fde047",
                    "stroke-width": 2.4,
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    transform: `rotate(${rot} ${cx} ${cy})`,
                }),
            );
            return;
        }
        // Generic badge/number token
        children.push(
            Dom.svgEl("circle", { cx, cy, r: r * 0.88, fill: "#1e3a8a", stroke: "#93c5fd", "stroke-width": 1.8 }),
            Dom.svgEl(
                "text",
                {
                    x: cx,
                    y: cy + 4,
                    "text-anchor": "middle",
                    fill: "#ffffff",
                    "font-family": "sans-serif",
                    "font-size": `${Math.max(10, Math.round(r * 0.82))}px`,
                    "font-weight": "bold",
                },
                String(token),
            ),
        );
    },

    /**
     * 75% Visual Diagram: Topic 1 — Pengulangan (with Game Character, Tiles & Item/Enemy Assets)
     */
    visualLoopSteps(
        repeatCount = 3,
        actionLabel = "Maju",
        stepUnit = 1,
        totalResult = 3,
        width = 320,
        height = 72,
        opts = {},
    ) {
        const reps = Math.max(1, Math.min(6, Number(repeatCount) || 3));
        const heroHref = this.resolveGameAssetHref(opts.heroAsset || "ksatria");
        const tileHref = this.resolveGameAssetHref(opts.tileAsset || "rumput");
        const stepObjHref = this.resolveGameAssetHref(opts.itemAsset || opts.enemyAsset || "");
        const totalBadge = opts.unitShort ? `${totalResult ?? "?"}` : String(totalResult ?? "?");
        const children = [
            Dom.svgEl("rect", {
                x: 2,
                y: 2,
                width: width - 4,
                height: height - 4,
                rx: 10,
                fill: "#0b2419",
                stroke: "#10b981",
                "stroke-width": 2,
            }),
            // Loop command block with mini hero asset
            Dom.svgEl("rect", {
                x: 8,
                y: 8,
                width: Math.min(132, Math.round(width * 0.34)),
                height: height - 16,
                rx: 8,
                fill: "#14532d",
                stroke: "#fde047",
                "stroke-width": 1.8,
            }),
        ];
        const cmdW = Math.min(132, Math.round(width * 0.34));
        const iconSize = Math.min(28, height - 24);
        this._appendGameAsset(children, heroHref, 14, Math.round((height - iconSize) / 2), iconSize, iconSize);
        children.push(
            Dom.svgEl(
                "text",
                {
                    x: 16 + iconSize + Math.round((cmdW - iconSize - 10) / 2),
                    y: Math.round(height * 0.43),
                    "text-anchor": "middle",
                    fill: "#fde047",
                    "font-family": "sans-serif",
                    "font-size": "11.5px",
                    "font-weight": "bold",
                },
                opts.findRepeat ? "Ulangi ?x" : `Ulangi ${reps}x`,
            ),
            Dom.svgEl(
                "text",
                {
                    x: 16 + iconSize + Math.round((cmdW - iconSize - 10) / 2),
                    y: Math.round(height * 0.72),
                    "text-anchor": "middle",
                    fill: "#ecfdf5",
                    "font-family": "sans-serif",
                    "font-size": "9.5px",
                    "font-weight": "bold",
                },
                `${actionLabel} ${stepUnit}`,
            ),
        );

        // Repeated game tile slots on right
        const trackX0 = cmdW + 18;
        const trackW = width - trackX0 - 52;
        const boxH = Math.min(44, height - 18);
        const boxW = Math.min(46, Math.floor(trackW / reps) - 4);
        const stepGap = Math.floor(trackW / reps);
        for (let i = 0; i < reps; i += 1) {
            const bx = trackX0 + i * stepGap;
            const by = Math.round((height - boxH) / 2);
            children.push(
                Dom.svgEl("rect", {
                    x: bx,
                    y: by,
                    width: boxW,
                    height: boxH,
                    rx: 6,
                    fill: "#1e3a2b",
                    stroke: "#34d399",
                    "stroke-width": 1.4,
                }),
            );
            this._appendGameAsset(children, tileHref, bx + 2, by + 2, boxW - 4, boxH - 4);
            if (stepObjHref) {
                const subS = Math.min(20, boxH - 16);
                this._appendGameAsset(children, stepObjHref, bx + (boxW - subS) / 2, by + 3, subS, subS);
            }
            children.push(
                Dom.svgEl("rect", {
                    x: bx + 3,
                    y: by + boxH - 15,
                    width: boxW - 6,
                    height: 13,
                    rx: 3,
                    fill: "rgba(9, 25, 18, 0.84)",
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: bx + boxW / 2,
                        y: by + boxH - 5,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "9.5px",
                        "font-weight": "bold",
                    },
                    `+${stepUnit}`,
                ),
            );
        }

        // Total output badge on far right
        children.push(
            Dom.svgEl("circle", {
                cx: width - 25,
                cy: height / 2,
                r: 16,
                fill: "#f59e0b",
                stroke: "#fef08a",
                "stroke-width": 1.8,
            }),
            Dom.svgEl(
                "text",
                {
                    x: width - 25,
                    y: height / 2 + 4,
                    "text-anchor": "middle",
                    fill: "#0f172a",
                    "font-family": "sans-serif",
                    "font-size": "12px",
                    "font-weight": "bold",
                },
                totalBadge,
            ),
        );

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height,
                className: "visual-loop-svg",
                role: "img",
                "aria-label": `Diagram Pengulangan ${reps} kali`,
            },
            children,
        );
    },

    /**
     * 75% Visual Diagram: Topic 2 — Pola (Ordered Sequence of Genuine Game Assets or Numbers)
     */
    visualPatternSequence(
        tokens = ["Apel", "Koin", "Apel", "Koin", "?"],
        missingIdx = 4,
        ruleHint = "",
        width = 320,
        height = 72,
        opts = {},
    ) {
        const list = Array.isArray(tokens) && tokens.length ? tokens : ["Apel", "Koin", "Apel", "?"];
        const count = list.length;
        const decorHref = this.resolveGameAssetHref(opts.itemAsset || "");
        const children = [
            Dom.svgEl("rect", {
                x: 2,
                y: 2,
                width: width - 4,
                height: height - 4,
                rx: 10,
                fill: "#0b2419",
                stroke: "#f59e0b",
                "stroke-width": 2,
            }),
        ];

        const leftPad = decorHref ? 42 : 12;
        if (decorHref) {
            this._appendGameAsset(children, decorHref, 10, Math.round((height - 28) / 2), 28, 28);
        }

        const usableW = width - leftPad - 12;
        const spacing = usableW / count;
        const cy = ruleHint && height >= 82 ? Math.round(height * 0.42) : Math.round(height / 2);
        list.forEach((tok, idx) => {
            const cx = Math.round(leftPad + spacing * (idx + 0.5));
            if (idx > 0) {
                children.push(
                    Dom.svgEl("line", {
                        x1: Math.round(cx - spacing * 0.42),
                        y1: cy,
                        x2: Math.round(cx - spacing * 0.24),
                        y2: cy,
                        stroke: "#475569",
                        "stroke-width": 2,
                    }),
                );
            }
            const r = Math.min(20, Math.max(12, Math.floor(Math.min(spacing * 0.36, height * 0.28))));
            this._appendDiagramToken(children, cx, cy, idx === missingIdx || tok === "?" ? "?" : tok, r);
        });

        if (ruleHint && height >= 82) {
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: width / 2,
                        y: height - 7,
                        "text-anchor": "middle",
                        fill: "#bae6fd",
                        "font-family": "sans-serif",
                        "font-size": "9.5px",
                        "font-weight": "bold",
                    },
                    ruleHint,
                ),
            );
        }

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height,
                className: "visual-pattern-svg",
                role: "img",
                "aria-label": "Diagram Pola Berulang",
            },
            children,
        );
    },

    /**
     * 75% Visual Diagram: Topic 3 — Pengenalan Variabel (Labeled Game Containers with Real Assets)
     */
    visualVariableContainers(boxes = [], highlightLabel = "", width = 320, height = 78) {
        const list =
            boxes && boxes.length
                ? boxes
                : [
                      { label: "Koin", val: "5", icon: "coin", assetKey: "koin" },
                      { label: "Apel", val: "3", icon: "apple", assetKey: "apel" },
                      { label: "Nama", val: "Milo", icon: "user", assetKey: "ksatria" },
                  ];
        const children = [
            Dom.svgEl("rect", {
                x: 2,
                y: 2,
                width: width - 4,
                height: height - 4,
                rx: 10,
                fill: "#0b2419",
                stroke: "#38bdf8",
                "stroke-width": 2,
            }),
        ];

        const gap = 10;
        const innerW = width - 20;
        const cardW = Math.floor((innerW - gap * (list.length - 1)) / list.length);
        list.forEach((box, idx) => {
            const x = 10 + idx * (cardW + gap);
            const isHi = highlightLabel && box.label === highlightLabel;
            const assetHref = this.resolveGameAssetHref(box.assetKey || box.icon || box.label);
            children.push(
                Dom.svgEl("rect", {
                    x,
                    y: 7,
                    width: cardW,
                    height: height - 14,
                    rx: 8,
                    fill: isHi ? "#1e3a5f" : "#122b20",
                    stroke: isHi ? "#fde047" : "#34d399",
                    "stroke-width": isHi ? 2.2 : 1.5,
                }),
                Dom.svgEl("rect", {
                    x: x + 4,
                    y: 10,
                    width: cardW - 8,
                    height: 16,
                    rx: 4,
                    fill: isHi ? "#f59e0b" : "#0f4c36",
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: x + cardW / 2,
                        y: 21,
                        "text-anchor": "middle",
                        fill: isHi ? "#0f172a" : "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "9.5px",
                        "font-weight": "bold",
                    },
                    box.label,
                ),
            );
            const valOffset = assetHref ? 14 : 0;
            if (assetHref) {
                const iconS = Math.min(26, height - 36);
                this._appendGameAsset(
                    children,
                    assetHref,
                    x + Math.max(8, cardW * 0.22 - iconS / 2),
                    height - iconS - 11,
                    iconS,
                    iconS,
                );
            }
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: x + cardW / 2 + valOffset,
                        y: height - 18,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "15px",
                        "font-weight": "bold",
                    },
                    String(box.val),
                ),
            );
        });

        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height,
                className: "visual-variable-intro-svg",
                role: "img",
                "aria-label": "Diagram Wadah Variabel Berlabel",
            },
            children,
        );
    },

    /**
     * 75% Visual Diagram: Topic 4 — Variabel yang Berubah (with Real Game Actor & Item SVGs)
     */
    visualVariableMutation(
        label = "Apel",
        startVal = 2,
        deltaLabel = "+1",
        endVal = "?",
        actionText = "Pungut",
        width = 320,
        height = 72,
        opts = {},
    ) {
        const isPos = String(deltaLabel).startsWith("+");
        const itemHref = this.resolveGameAssetHref(opts.assetKey || label);
        const actorHref = this.resolveGameAssetHref(opts.actorAsset || "ksatria");
        const children = [
            Dom.svgEl("rect", {
                x: 2,
                y: 2,
                width: width - 4,
                height: height - 4,
                rx: 10,
                fill: "#0b2419",
                stroke: "#34d399",
                "stroke-width": 2,
            }),
            // Before Box
            Dom.svgEl("rect", {
                x: 8,
                y: 8,
                width: Math.round(width * 0.3),
                height: height - 16,
                rx: 8,
                fill: "#133224",
                stroke: "#34d399",
                "stroke-width": 1.6,
            }),
        ];
        const bW = Math.round(width * 0.3);
        if (itemHref) {
            this._appendGameAsset(children, itemHref, 14, height - 34, 24, 24);
        }
        children.push(
            Dom.svgEl(
                "text",
                {
                    x: 8 + Math.round(bW / 2),
                    y: 22,
                    "text-anchor": "middle",
                    fill: "#a7f3d0",
                    "font-family": "sans-serif",
                    "font-size": "9.5px",
                    "font-weight": "bold",
                },
                `${label} Awal`,
            ),
            Dom.svgEl(
                "text",
                {
                    x: 8 + Math.round(bW / 2) + (itemHref ? 10 : 0),
                    y: height - 16,
                    "text-anchor": "middle",
                    fill: "#ffffff",
                    "font-family": "sans-serif",
                    "font-size": "15px",
                    "font-weight": "bold",
                },
                String(startVal),
            ),
            // Center Action Pill with actor asset
            Dom.svgEl("rect", {
                x: Math.round(width * 0.36),
                y: 10,
                width: Math.round(width * 0.28),
                height: height - 20,
                rx: 12,
                fill: isPos ? "#064e3b" : "#7f1d1d",
                stroke: isPos ? "#4ade80" : "#f87171",
                "stroke-width": 1.8,
            }),
        );
        if (actorHref) {
            this._appendGameAsset(children, actorHref, Math.round(width * 0.37), Math.round((height - 26) / 2), 24, 24);
        }
        children.push(
            Dom.svgEl(
                "text",
                {
                    x: Math.round(width * 0.5) + (actorHref ? 9 : 0),
                    y: 26,
                    "text-anchor": "middle",
                    fill: "#ffffff",
                    "font-family": "sans-serif",
                    "font-size": "8.8px",
                    "font-weight": "bold",
                },
                actionText,
            ),
            Dom.svgEl(
                "text",
                {
                    x: Math.round(width * 0.5) + (actorHref ? 9 : 0),
                    y: height - 17,
                    "text-anchor": "middle",
                    fill: isPos ? "#86efac" : "#fca5a5",
                    "font-family": "sans-serif",
                    "font-size": "13px",
                    "font-weight": "bold",
                },
                String(deltaLabel),
            ),
            // After Box
            Dom.svgEl("rect", {
                x: Math.round(width * 0.67),
                y: 8,
                width: Math.round(width * 0.3),
                height: height - 16,
                rx: 8,
                fill: "#1e293b",
                stroke: "#fde047",
                "stroke-width": 1.8,
            }),
            Dom.svgEl(
                "text",
                {
                    x: Math.round(width * 0.82),
                    y: 22,
                    "text-anchor": "middle",
                    fill: "#fde047",
                    "font-family": "sans-serif",
                    "font-size": "9.5px",
                    "font-weight": "bold",
                },
                `${label} Kini`,
            ),
            Dom.svgEl(
                "text",
                {
                    x: Math.round(width * 0.82) + (itemHref ? 10 : 0),
                    y: height - 16,
                    "text-anchor": "middle",
                    fill: "#fde047",
                    "font-family": "sans-serif",
                    "font-size": "15px",
                    "font-weight": "bold",
                },
                String(endVal),
            ),
        );
        if (itemHref) {
            this._appendGameAsset(children, itemHref, Math.round(width * 0.68), height - 34, 24, 24);
        }
        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height,
                className: "visual-variable-mutation-svg",
                role: "img",
                "aria-label": `Perubahan variabel ${label}`,
            },
            children,
        );
    },

    /**
     * 75% Visual Diagram: Topic 5 — Variabel Statis (Locked) vs Variabel Dinamis (Changing) with Game Assets
     */
    visualStaticVsDynamic(
        staticItem = { label: "Batas Tas", before: "3", after: "3", assetKey: "tas" },
        dynamicItem = { label: "HP Ksatria", before: "24", after: "18", assetKey: "ramuan" },
        eventLabel = "Aksi Berlangsung",
        width = 320,
        height = 76,
    ) {
        const halfW = Math.floor((width - 28) / 2);
        const stHref = this.resolveGameAssetHref(staticItem.assetKey || staticItem.label);
        const dyHref = this.resolveGameAssetHref(dynamicItem.assetKey || dynamicItem.label);
        const children = [
            Dom.svgEl("rect", {
                x: 2,
                y: 2,
                width: width - 4,
                height: height - 4,
                rx: 10,
                fill: "#0b2419",
                stroke: "#a855f7",
                "stroke-width": 2,
            }),
            // Static side (left - locked gold)
            Dom.svgEl("rect", {
                x: 10,
                y: 8,
                width: halfW,
                height: height - 16,
                rx: 8,
                fill: "#1e293b",
                stroke: "#f59e0b",
                "stroke-width": 1.8,
            }),
            Dom.svgEl("rect", { x: 14, y: 11, width: halfW - 8, height: 15, rx: 4, fill: "#78350f" }),
            Dom.svgEl(
                "text",
                {
                    x: 10 + halfW / 2,
                    y: 22,
                    "text-anchor": "middle",
                    fill: "#fef08a",
                    "font-family": "sans-serif",
                    "font-size": "9px",
                    "font-weight": "bold",
                },
                "STATIS (TETAP)",
            ),
            Dom.svgEl(
                "text",
                {
                    x: 10 + halfW / 2 + (stHref ? 10 : 0),
                    y: 41,
                    "text-anchor": "middle",
                    fill: "#e2e8f0",
                    "font-family": "sans-serif",
                    "font-size": "10px",
                    "font-weight": "bold",
                },
                staticItem.label,
            ),
            Dom.svgEl(
                "text",
                {
                    x: 10 + halfW / 2 + (stHref ? 10 : 0),
                    y: height - 13,
                    "text-anchor": "middle",
                    fill: "#fde047",
                    "font-family": "sans-serif",
                    "font-size": "13px",
                    "font-weight": "bold",
                },
                `${staticItem.before} -> ${staticItem.after}`,
            ),
            // Dynamic side (right - changing emerald/cyan)
            Dom.svgEl("rect", {
                x: 18 + halfW,
                y: 8,
                width: halfW,
                height: height - 16,
                rx: 8,
                fill: "#0f2e24",
                stroke: "#38bdf8",
                "stroke-width": 1.8,
            }),
            Dom.svgEl("rect", { x: 22 + halfW, y: 11, width: halfW - 8, height: 15, rx: 4, fill: "#0c4a6e" }),
            Dom.svgEl(
                "text",
                {
                    x: 18 + halfW * 1.5,
                    y: 22,
                    "text-anchor": "middle",
                    fill: "#bae6fd",
                    "font-family": "sans-serif",
                    "font-size": "9px",
                    "font-weight": "bold",
                },
                "DINAMIS (BERUBAH)",
            ),
            Dom.svgEl(
                "text",
                {
                    x: 18 + halfW * 1.5 + (dyHref ? 10 : 0),
                    y: 41,
                    "text-anchor": "middle",
                    fill: "#e2e8f0",
                    "font-family": "sans-serif",
                    "font-size": "10px",
                    "font-weight": "bold",
                },
                dynamicItem.label,
            ),
            Dom.svgEl(
                "text",
                {
                    x: 18 + halfW * 1.5 + (dyHref ? 10 : 0),
                    y: height - 13,
                    "text-anchor": "middle",
                    fill: "#4ade80",
                    "font-family": "sans-serif",
                    "font-size": "13px",
                    "font-weight": "bold",
                },
                `${dynamicItem.before} -> ${dynamicItem.after}`,
            ),
        ];
        if (stHref) {
            this._appendGameAsset(children, stHref, 15, height - 38, 24, 24);
        }
        if (dyHref) {
            this._appendGameAsset(children, dyHref, 23 + halfW, height - 38, 24, 24);
        }
        return Dom.svgEl(
            "svg",
            {
                viewBox: `0 0 ${width} ${height}`,
                width: "100%",
                height,
                className: "visual-static-dynamic-svg",
                role: "img",
                "aria-label": `Perbandingan Variabel Statis vs Dinamis (${eventLabel})`,
            },
            children,
        );
    },

    /**
     * 9:1 Ratio Visual Quiz Context Diagram Renderer (with genuine game SVG assets)
     * Renders high-fidelity interactive infographics for quiz & worksheet questions
     * @param {Object} visualData
     * @param {number} [width=620]
     * @param {number} [height=210]
     * @returns {SVGElement}
     */
    visualQuizContextDiagram(visualData, width = 620, height = 210) {
        if (!visualData) {
            return Sprites.visualLoopSteps(3, "Maju", 1, 3, width, Math.min(height, 74));
        }
        const type = visualData.type;
        const compact = height <= 105;

        if (type === "loop_steps" || type === "loop_attack") {
            const reps = visualData.repeats || 3;
            const unit = type === "loop_attack" ? visualData.dmgPerSwing || 5 : visualData.step || 1;
            const label =
                visualData.actionVerb || (type === "loop_attack" ? "Tebas" : `Maju ${visualData.dir || "Kanan"}`);
            const shownTotal = visualData.mode === "find_repeat" ? visualData.total : "?";
            const heroHref = this.resolveGameAssetHref(
                visualData.heroAsset || (type === "loop_attack" ? "serang" : "ksatria"),
            );
            const tileHref = this.resolveGameAssetHref(visualData.tileAsset || "rumput");
            const objHref = this.resolveGameAssetHref(
                visualData.itemAsset || visualData.enemyAsset || (type === "loop_attack" ? "slime" : ""),
            );
            if (compact) {
                return Sprites.visualLoopSteps(reps, label, unit, shownTotal, width, height, {
                    heroAsset: visualData.heroAsset || (type === "loop_attack" ? "serang" : "ksatria"),
                    tileAsset: visualData.tileAsset || "rumput",
                    itemAsset: visualData.itemAsset || "",
                    enemyAsset: visualData.enemyAsset || (type === "loop_attack" ? "slime" : ""),
                    findRepeat: visualData.mode === "find_repeat",
                });
            }
            const children = [
                Dom.svgEl("rect", {
                    x: 2,
                    y: 2,
                    width: width - 4,
                    height: height - 4,
                    rx: 12,
                    fill: "#0a1d13",
                    stroke: "#10b981",
                    "stroke-width": 2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 20,
                        y: 30,
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "14px",
                        "font-weight": "bold",
                    },
                    type === "loop_attack" ? "BLOK PENGULANGAN AKSI KSATRIA" : "BLOK PENGULANGAN LANGKAH LABIRIN",
                ),
                Dom.svgEl("rect", {
                    x: 20,
                    y: 46,
                    width: 174,
                    height: 142,
                    rx: 12,
                    fill: "#14532d",
                    stroke: "#fde047",
                    "stroke-width": 2.2,
                }),
            ];
            this._appendGameAsset(children, heroHref, 82, 54, 48, 48);
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: 107,
                        y: 124,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "19px",
                        "font-weight": "bold",
                    },
                    visualData.mode === "find_repeat" ? "Ulangi ?×" : `Ulangi ${reps}×`,
                ),
                Dom.svgEl("rect", {
                    x: 32,
                    y: 136,
                    width: 150,
                    height: 40,
                    rx: 8,
                    fill: "#064e3b",
                    stroke: "#34d399",
                    "stroke-width": 1.6,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 107,
                        y: 161,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "13px",
                        "font-weight": "bold",
                    },
                    `${label} (+${unit})`,
                ),
            );
            const trackStart = 212;
            const slotGap = Math.floor((width - trackStart - 22) / Math.max(1, reps));
            for (let i = 0; i < reps; i += 1) {
                const bx = trackStart + i * slotGap;
                const bw = Math.max(46, slotGap - 8);
                children.push(
                    Dom.svgEl("rect", {
                        x: bx,
                        y: 58,
                        width: bw,
                        height: 98,
                        rx: 10,
                        fill: "#143828",
                        stroke: "#34d399",
                        "stroke-width": 1.8,
                    }),
                );
                this._appendGameAsset(children, tileHref, bx + 4, 62, bw - 8, 54);
                if (objHref) {
                    const iconSz = Math.min(34, bw - 14);
                    this._appendGameAsset(children, objHref, bx + (bw - iconSz) / 2, 72, iconSz, iconSz);
                }
                children.push(
                    Dom.svgEl(
                        "text",
                        {
                            x: bx + bw / 2,
                            y: 126,
                            "text-anchor": "middle",
                            fill: "#94a3b8",
                            "font-family": "sans-serif",
                            "font-size": "10.5px",
                            "font-weight": "bold",
                        },
                        `#${i + 1}`,
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: bx + bw / 2,
                            y: 146,
                            "text-anchor": "middle",
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "15px",
                            "font-weight": "bold",
                        },
                        `+${unit}`,
                    ),
                );
            }
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: width / 2 + 86,
                        y: 184,
                        "text-anchor": "middle",
                        fill: "#a7f3d0",
                        "font-family": "sans-serif",
                        "font-size": "13px",
                        "font-weight": "bold",
                    },
                    visualData.mode === "find_repeat" ? `Target Total: ${visualData.total}` : "Total Hasil: ???",
                ),
            );
            return Dom.svgEl(
                "svg",
                { viewBox: `0 0 ${width} ${height}`, width: "100%", height, className: "quiz-diagram-svg-loop" },
                children,
            );
        }

        if (type === "pattern_items" || type === "pattern_numbers") {
            const tokens = visualData.tokens || ["Apel", "Koin", "Apel", "Koin", "?"];
            if (compact) {
                return Sprites.visualPatternSequence(tokens, tokens.length - 1, visualData.rule || "", width, height, {
                    itemAsset: visualData.itemAsset || "",
                });
            }
            const decorHref = this.resolveGameAssetHref(visualData.itemAsset || "");
            const children = [
                Dom.svgEl("rect", {
                    x: 2,
                    y: 2,
                    width: width - 4,
                    height: height - 4,
                    rx: 12,
                    fill: "#0a1d13",
                    stroke: "#f59e0b",
                    "stroke-width": 2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 20,
                        y: 30,
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "14px",
                        "font-weight": "bold",
                    },
                    type === "pattern_numbers" ? "POLA DERET BILANGAN PETUALANGAN" : "POLA URUTAN OBJEK LABIRIN",
                ),
            ];
            if (decorHref) {
                this._appendGameAsset(children, decorHref, width - 58, 12, 36, 36);
            }
            const usableW = width - 44;
            const spacing = usableW / tokens.length;
            tokens.forEach((tok, idx) => {
                const cx = Math.round(22 + spacing * (idx + 0.5));
                const cy = 110;
                children.push(
                    Dom.svgEl("rect", {
                        x: cx - 36,
                        y: cy - 42,
                        width: 72,
                        height: 84,
                        rx: 10,
                        fill: tok === "?" ? "rgba(250, 204, 21, 0.16)" : "#143828",
                        stroke: tok === "?" ? "#fde047" : "#34d399",
                        "stroke-width": 2,
                    }),
                );
                Sprites._appendDiagramToken(children, cx, cy - 6, tok, 22);
                children.push(
                    Dom.svgEl(
                        "text",
                        {
                            x: cx,
                            y: cy + 32,
                            "text-anchor": "middle",
                            fill: "#e2e8f0",
                            "font-family": "sans-serif",
                            "font-size": "10.5px",
                            "font-weight": "bold",
                        },
                        tok,
                    ),
                );
            });
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: width / 2,
                        y: 186,
                        "text-anchor": "middle",
                        fill: "#bae6fd",
                        "font-family": "sans-serif",
                        "font-size": "12px",
                        "font-weight": "bold",
                    },
                    visualData.rule ||
                        (visualData.diff
                            ? `Aturan Loncatan: ${visualData.diff > 0 ? "+" : ""}${visualData.diff}`
                            : "Amati urutannya!"),
                ),
            );
            return Dom.svgEl(
                "svg",
                { viewBox: `0 0 ${width} ${height}`, width: "100%", height, className: "quiz-diagram-svg-pattern" },
                children,
            );
        }

        if (type === "var_intro_box") {
            const boxes = visualData.boxes || [{ label: "Koin", val: "5", icon: "coin", assetKey: "koin" }];
            if (compact) {
                return Sprites.visualVariableContainers(boxes, visualData.highlightLabel || "", width, height);
            }
            const children = [
                Dom.svgEl("rect", {
                    x: 2,
                    y: 2,
                    width: width - 4,
                    height: height - 4,
                    rx: 12,
                    fill: "#0a1d13",
                    stroke: "#38bdf8",
                    "stroke-width": 2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 20,
                        y: 30,
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "14px",
                        "font-weight": "bold",
                    },
                    "WADAH VARIABEL BERLABEL & ASET GAME",
                ),
            ];
            const gap = 16;
            const innerW = width - 48;
            const cardW = Math.floor((innerW - gap * (boxes.length - 1)) / boxes.length);
            boxes.forEach((b, idx) => {
                const x = 24 + idx * (cardW + gap);
                const isHi = visualData.highlightLabel === b.label;
                const assetHref = this.resolveGameAssetHref(b.assetKey || b.icon || b.label);
                children.push(
                    Dom.svgEl("rect", {
                        x,
                        y: 48,
                        width: cardW,
                        height: 140,
                        rx: 12,
                        fill: isHi ? "#172554" : "#133224",
                        stroke: isHi ? "#fde047" : "#34d399",
                        "stroke-width": isHi ? 2.6 : 1.8,
                    }),
                    Dom.svgEl("rect", {
                        x: x + 10,
                        y: 56,
                        width: cardW - 20,
                        height: 28,
                        rx: 7,
                        fill: isHi ? "#f59e0b" : "#065f46",
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: x + cardW / 2,
                            y: 75,
                            "text-anchor": "middle",
                            fill: isHi ? "#0f172a" : "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "13px",
                            "font-weight": "bold",
                        },
                        b.label,
                    ),
                );
                if (assetHref) {
                    this._appendGameAsset(children, assetHref, x + cardW / 2 - 58, 100, 42, 42);
                }
                children.push(
                    Dom.svgEl(
                        "text",
                        {
                            x: x + cardW / 2 + (assetHref ? 20 : 0),
                            y: 132,
                            "text-anchor": "middle",
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "28px",
                            "font-weight": "bold",
                        },
                        String(b.val),
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: x + cardW / 2,
                            y: 172,
                            "text-anchor": "middle",
                            fill: "#94a3b8",
                            "font-family": "sans-serif",
                            "font-size": "11px",
                        },
                        "Isi Nilai Wadah",
                    ),
                );
            });
            return Dom.svgEl(
                "svg",
                { viewBox: `0 0 ${width} ${height}`, width: "100%", height, className: "quiz-diagram-svg-var-intro" },
                children,
            );
        }

        if (type === "var_change_flow") {
            const label = visualData.label || "Apel";
            const before = visualData.before ?? 2;
            const delta = visualData.delta || "+1";
            const actionText = visualData.actionText || "Aksi";
            const itemHref = this.resolveGameAssetHref(visualData.assetKey || label);
            const actorHref = this.resolveGameAssetHref(visualData.actorAsset || "ksatria");
            if (compact) {
                return Sprites.visualVariableMutation(label, before, delta, "?", actionText, width, height, {
                    assetKey: visualData.assetKey || label,
                    actorAsset: visualData.actorAsset || "ksatria",
                });
            }
            const isPos = String(delta).startsWith("+");
            const children = [
                Dom.svgEl("rect", {
                    x: 2,
                    y: 2,
                    width: width - 4,
                    height: height - 4,
                    rx: 12,
                    fill: "#0a1d13",
                    stroke: "#34d399",
                    "stroke-width": 2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 20,
                        y: 30,
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "14px",
                        "font-weight": "bold",
                    },
                    `PERUBAHAN ISI VARIABEL "${label.toUpperCase()}"`,
                ),
                Dom.svgEl("rect", {
                    x: 24,
                    y: 50,
                    width: 170,
                    height: 136,
                    rx: 12,
                    fill: "#143828",
                    stroke: "#34d399",
                    "stroke-width": 2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 109,
                        y: 78,
                        "text-anchor": "middle",
                        fill: "#a7f3d0",
                        "font-family": "sans-serif",
                        "font-size": "13px",
                        "font-weight": "bold",
                    },
                    `${label} Awal`,
                ),
            ];
            if (itemHref) this._appendGameAsset(children, itemHref, 40, 102, 44, 44);
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: itemHref ? 132 : 109,
                        y: 136,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "34px",
                        "font-weight": "bold",
                    },
                    String(before),
                ),
                // Action Pill with game actor
                Dom.svgEl("rect", {
                    x: 218,
                    y: 66,
                    width: 184,
                    height: 104,
                    rx: 18,
                    fill: isPos ? "#064e3b" : "#7f1d1d",
                    stroke: isPos ? "#4ade80" : "#f87171",
                    "stroke-width": 2.2,
                }),
            );
            if (actorHref) this._appendGameAsset(children, actorHref, 232, 92, 46, 46);
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: actorHref ? 336 : 310,
                        y: 104,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "12.5px",
                        "font-weight": "bold",
                    },
                    actionText,
                ),
                Dom.svgEl(
                    "text",
                    {
                        x: actorHref ? 336 : 310,
                        y: 138,
                        "text-anchor": "middle",
                        fill: isPos ? "#86efac" : "#fca5a5",
                        "font-family": "sans-serif",
                        "font-size": "24px",
                        "font-weight": "bold",
                    },
                    delta,
                ),
                // Result Box
                Dom.svgEl("rect", {
                    x: 426,
                    y: 50,
                    width: 170,
                    height: 136,
                    rx: 12,
                    fill: "#1e293b",
                    stroke: "#fde047",
                    "stroke-width": 2.2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 511,
                        y: 78,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "13px",
                        "font-weight": "bold",
                    },
                    `${label} Sekarang`,
                ),
            );
            if (itemHref) this._appendGameAsset(children, itemHref, 442, 102, 44, 44);
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: itemHref ? 534 : 511,
                        y: 136,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "32px",
                        "font-weight": "bold",
                    },
                    "???",
                ),
            );
            return Dom.svgEl(
                "svg",
                { viewBox: `0 0 ${width} ${height}`, width: "100%", height, className: "quiz-diagram-svg-var-change" },
                children,
            );
        }

        if (type === "static_vs_dynamic") {
            const st = visualData.staticItem || { label: "Batas Tas", before: "3", after: "3", assetKey: "tas" };
            const dy = visualData.dynamicItem || { label: "HP Ksatria", before: "24", after: "18", assetKey: "ramuan" };
            const ev = visualData.eventLabel || "Setelah Aksi";
            const stHref = this.resolveGameAssetHref(st.assetKey || st.label);
            const dyHref = this.resolveGameAssetHref(dy.assetKey || dy.label);
            if (compact) {
                return Sprites.visualStaticVsDynamic(st, dy, ev, width, height);
            }
            const children = [
                Dom.svgEl("rect", {
                    x: 2,
                    y: 2,
                    width: width - 4,
                    height: height - 4,
                    rx: 12,
                    fill: "#0a1d13",
                    stroke: "#a855f7",
                    "stroke-width": 2,
                }),
                Dom.svgEl(
                    "text",
                    {
                        x: 20,
                        y: 30,
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "14px",
                        "font-weight": "bold",
                    },
                    `BANDINGKAN VARIABEL SAAT: ${ev.toUpperCase()}`,
                ),
                // Left card: Static
                Dom.svgEl("rect", {
                    x: 24,
                    y: 48,
                    width: 274,
                    height: 140,
                    rx: 12,
                    fill: "#1e293b",
                    stroke: "#f59e0b",
                    "stroke-width": 2.2,
                }),
                Dom.svgEl("rect", { x: 38, y: 58, width: 246, height: 26, rx: 6, fill: "#78350f" }),
                Dom.svgEl(
                    "text",
                    {
                        x: 161,
                        y: 76,
                        "text-anchor": "middle",
                        fill: "#fef08a",
                        "font-family": "sans-serif",
                        "font-size": "12px",
                        "font-weight": "bold",
                    },
                    "STATIS (TERKUNCI TETAP)",
                ),
            ];
            if (stHref) this._appendGameAsset(children, stHref, 42, 102, 46, 46);
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: stHref ? 186 : 161,
                        y: 114,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "15px",
                        "font-weight": "bold",
                    },
                    st.label,
                ),
                Dom.svgEl(
                    "text",
                    {
                        x: stHref ? 186 : 161,
                        y: 152,
                        "text-anchor": "middle",
                        fill: "#fde047",
                        "font-family": "sans-serif",
                        "font-size": "24px",
                        "font-weight": "bold",
                    },
                    `${st.before}  ->  ${st.after}`,
                ),
                // Right card: Dynamic
                Dom.svgEl("rect", {
                    x: 322,
                    y: 48,
                    width: 274,
                    height: 140,
                    rx: 12,
                    fill: "#0f2e24",
                    stroke: "#38bdf8",
                    "stroke-width": 2.2,
                }),
                Dom.svgEl("rect", { x: 336, y: 58, width: 246, height: 26, rx: 6, fill: "#0c4a6e" }),
                Dom.svgEl(
                    "text",
                    {
                        x: 459,
                        y: 76,
                        "text-anchor": "middle",
                        fill: "#bae6fd",
                        "font-family": "sans-serif",
                        "font-size": "12px",
                        "font-weight": "bold",
                    },
                    "DINAMIS (IKUT BERUBAH)",
                ),
            );
            if (dyHref) this._appendGameAsset(children, dyHref, 340, 102, 46, 46);
            children.push(
                Dom.svgEl(
                    "text",
                    {
                        x: dyHref ? 484 : 459,
                        y: 114,
                        "text-anchor": "middle",
                        fill: "#ffffff",
                        "font-family": "sans-serif",
                        "font-size": "15px",
                        "font-weight": "bold",
                    },
                    dy.label,
                ),
                Dom.svgEl(
                    "text",
                    {
                        x: dyHref ? 484 : 459,
                        y: 152,
                        "text-anchor": "middle",
                        fill: "#4ade80",
                        "font-family": "sans-serif",
                        "font-size": "24px",
                        "font-weight": "bold",
                    },
                    `${dy.before}  ->  ${dy.after}`,
                ),
            );
            return Dom.svgEl(
                "svg",
                { viewBox: `0 0 ${width} ${height}`, width: "100%", height, className: "quiz-diagram-svg-static-dyn" },
                children,
            );
        }
        if (type === "energy" || type === "idle" || type === "run_loss") {
            const val = visualData.result || visualData.start || 75;
            const max = visualData.max || 100;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: `0 0 ${width} ${height}`,
                    width: "100%",
                    height: height,
                    className: "quiz-diagram-svg-energy",
                },
                [
                    Dom.svgEl("rect", {
                        x: 2,
                        y: 2,
                        width: width - 4,
                        height: height - 4,
                        rx: 12,
                        fill: "#0a1d13",
                        stroke: "#10b981",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 20,
                            y: 32,
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "14px",
                            "font-weight": "bold",
                        },
                        "SIMULASI WAKTU & ENERGI KSATRIA",
                    ),
                    // Clock / timer display
                    Dom.svgEl("rect", {
                        x: 20,
                        y: 46,
                        width: 130,
                        height: 60,
                        rx: 8,
                        fill: "#143828",
                        stroke: "#34d399",
                        "stroke-width": 1.5,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 85,
                            y: 72,
                            "text-anchor": "middle",
                            fill: "#ffffff",
                            "font-family": "monospace",
                            "font-size": "12px",
                        },
                        "DURASI WAKTU",
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 85,
                            y: 95,
                            "text-anchor": "middle",
                            fill: "#34d399",
                            "font-family": "sans-serif",
                            "font-size": "18px",
                            "font-weight": "bold",
                        },
                        `${visualData.seconds || 4} Detik`,
                    ),
                    // Hero running/resting box
                    Dom.svgEl("rect", {
                        x: 165,
                        y: 46,
                        width: 140,
                        height: 60,
                        rx: 8,
                        fill: "#143828",
                        stroke: "#f59e0b",
                        "stroke-width": 1.5,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 235,
                            y: 72,
                            "text-anchor": "middle",
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "11px",
                        },
                        type === "idle" ? "AKSI: DIAM SANTAI" : "AKSI: LARI CEPAT",
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 235,
                            y: 95,
                            "text-anchor": "middle",
                            fill: "#f87171",
                            "font-family": "sans-serif",
                            "font-size": "15px",
                            "font-weight": "bold",
                        },
                        `-${visualData.loss || 8} Energi`,
                    ),
                    // Big energy bar before & after
                    Dom.svgEl(
                        "text",
                        {
                            x: 20,
                            y: 132,
                            fill: "#e2e8f0",
                            "font-family": "sans-serif",
                            "font-size": "12px",
                            "font-weight": "bold",
                        },
                        `Energi Awal: ${visualData.start || 80}  ->  Setelah ${visualData.seconds || 4}s: ???`,
                    ),
                    Dom.svgEl("rect", {
                        x: 20,
                        y: 144,
                        width: width - 40,
                        height: 34,
                        rx: 8,
                        fill: "#0f291e",
                        stroke: "#34d399",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl("rect", {
                        x: 24,
                        y: 148,
                        width: Math.max(8, (width - 48) * (val / max)),
                        height: 26,
                        rx: 6,
                        fill: "#10b981",
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: width / 2,
                            y: 166,
                            "text-anchor": "middle",
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "13px",
                            "font-weight": "bold",
                        },
                        `${val} / ${max} Energi (Berubah Seiring Waktu)`,
                    ),
                ],
            );
        }

        if (type === "coin_remaining" || type === "coin_pattern") {
            const req = visualData.req || 5;
            const gathered = visualData.gathered || 0;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: `0 0 ${width} ${height}`,
                    width: "100%",
                    height: height,
                    className: "quiz-diagram-svg-coin",
                },
                [
                    Dom.svgEl("rect", {
                        x: 2,
                        y: 2,
                        width: width - 4,
                        height: height - 4,
                        rx: 12,
                        fill: "#0a1d13",
                        stroke: "#f59e0b",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 20,
                            y: 32,
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "14px",
                            "font-weight": "bold",
                        },
                        "PROGRES KOIN PEMBUKA PORTAL",
                    ),
                    // Gate Arch
                    Dom.svgEl("rect", {
                        x: 20,
                        y: 50,
                        width: 140,
                        height: 130,
                        rx: 10,
                        fill: "#143828",
                        stroke: gathered >= req ? "#34d399" : "#f59e0b",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 90,
                            y: 85,
                            "text-anchor": "middle",
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "12px",
                            "font-weight": "bold",
                        },
                        "GERBANG PORTAL",
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 90,
                            y: 115,
                            "text-anchor": "middle",
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "14px",
                            "font-weight": "bold",
                        },
                        `Target: ${req} Koin`,
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 90,
                            y: 150,
                            "text-anchor": "middle",
                            fill: gathered >= req ? "#34d399" : "#f87171",
                            "font-family": "sans-serif",
                            "font-size": "11px",
                        },
                        gathered >= req ? "PORTAL TERBUKA" : "PORTAL TERKUNCI",
                    ),
                    // Sockets of coins
                    Dom.svgEl(
                        "text",
                        {
                            x: 180,
                            y: 70,
                            fill: "#e2e8f0",
                            "font-family": "sans-serif",
                            "font-size": "12px",
                            "font-weight": "bold",
                        },
                        `Koin Terkumpul: ${gathered} dari ${req}`,
                    ),
                    ...Array.from({ length: req }).map((_, i) => {
                        const cx = 205 + (i % 6) * 44;
                        const cy = 110 + Math.floor(i / 6) * 44;
                        const isGot = i < gathered;
                        return Dom.svgEl("g", {}, [
                            Dom.svgEl("circle", {
                                cx,
                                cy,
                                r: 18,
                                fill: isGot ? "#f59e0b" : "rgba(0,0,0,0.4)",
                                stroke: isGot ? "#fef08a" : "#64748b",
                                "stroke-width": 2,
                                "stroke-dasharray": isGot ? "none" : "4 3",
                            }),
                            Dom.svgEl(
                                "text",
                                {
                                    x: cx,
                                    y: cy + 4,
                                    "text-anchor": "middle",
                                    fill: isGot ? "#ffffff" : "#64748b",
                                    "font-family": "sans-serif",
                                    "font-size": "11px",
                                    "font-weight": "bold",
                                },
                                String(i + 1),
                            ),
                        ]);
                    }),
                ],
            );
        }

        if (type === "switch_state" || type === "switch_toggle") {
            const active = visualData.active || visualData.before || false;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: `0 0 ${width} ${height}`,
                    width: "100%",
                    height: height,
                    className: "quiz-diagram-svg-switch",
                },
                [
                    Dom.svgEl("rect", {
                        x: 2,
                        y: 2,
                        width: width - 4,
                        height: height - 4,
                        rx: 12,
                        fill: "#0a1d13",
                        stroke: active ? "#10b981" : "#64748b",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 20,
                            y: 32,
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "14px",
                            "font-weight": "bold",
                        },
                        "SAKLAR AJAIB (DUA KEADAAN: AKTIF / TIDAK AKTIF)",
                    ),
                    // Switch body
                    Dom.svgEl("rect", {
                        x: 30,
                        y: 55,
                        width: 170,
                        height: 120,
                        rx: 14,
                        fill: "#1e293b",
                        stroke: active ? "#10b981" : "#64748b",
                        "stroke-width": 3,
                    }),
                    Dom.svgEl("rect", {
                        x: 50,
                        y: 90,
                        width: 130,
                        height: 50,
                        rx: 25,
                        fill: active ? "#064e3b" : "#334155",
                    }),
                    Dom.svgEl("circle", {
                        cx: active ? 150 : 80,
                        cy: 115,
                        r: 20,
                        fill: active ? "#34d399" : "#94a3b8",
                        stroke: "#ffffff",
                        "stroke-width": 2,
                    }),
                    // Light bulb or shield illustration
                    Dom.svgEl("circle", {
                        cx: 270,
                        cy: 115,
                        r: 40,
                        fill: active ? "rgba(52, 211, 153, 0.25)" : "rgba(100, 116, 139, 0.15)",
                        stroke: active ? "#34d399" : "#64748b",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 270,
                            y: 120,
                            "text-anchor": "middle",
                            fill: active ? "#fde047" : "#94a3b8",
                            "font-family": "sans-serif",
                            "font-size": "24px",
                            "font-weight": "bold",
                        },
                        active ? "MENYALA" : "PADAM",
                    ),
                    // Status text
                    Dom.svgEl(
                        "text",
                        {
                            x: 340,
                            y: 95,
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "15px",
                            "font-weight": "bold",
                        },
                        `STATUS: ${active ? "AKTIF (MENYALA)" : "TIDAK AKTIF (PADAM)"}`,
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 340, y: 125, fill: "#94a3b8", "font-family": "sans-serif", "font-size": "11.5px" },
                        "Variabel saklar hanya memiliki dua nilai pasti.",
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 340, y: 145, fill: "#38bdf8", "font-family": "sans-serif", "font-size": "11.5px" },
                        type === "switch_toggle"
                            ? "Jika saklar ditekan, nilai akan berbalik!"
                            : "Lampu menyala menandakan status bernilai Aktif.",
                    ),
                ],
            );
        }

        if (type === "fruit_count" || type === "fruit_eat") {
            const before = visualData.before || 3;
            const after = visualData.after || 2;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: `0 0 ${width} ${height}`,
                    width: "100%",
                    height: height,
                    className: "quiz-diagram-svg-bag",
                },
                [
                    Dom.svgEl("rect", {
                        x: 2,
                        y: 2,
                        width: width - 4,
                        height: height - 4,
                        rx: 12,
                        fill: "#0a1d13",
                        stroke: "#f59e0b",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 20,
                            y: 32,
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "14px",
                            "font-weight": "bold",
                        },
                        "VARIABEL BERUBAH KARENA KEJADIAN (TAS PETUALANG)",
                    ),
                    // 2-panel comic
                    // Panel 1: Sebelum
                    Dom.svgEl("rect", {
                        x: 20,
                        y: 50,
                        width: 260,
                        height: 135,
                        rx: 10,
                        fill: "#143828",
                        stroke: "#10b981",
                        "stroke-width": 1.5,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 35,
                            y: 75,
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "12px",
                            "font-weight": "bold",
                        },
                        "KEADAAN AWAL TAS",
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 35, y: 100, fill: "#a7f3d0", "font-family": "sans-serif", "font-size": "11px" },
                        `Isi Tas: ${before} Apel Segar`,
                    ),
                    ...Array.from({ length: Math.min(before, 4) }).map((_, i) =>
                        Dom.svgEl("circle", {
                            cx: 50 + i * 40,
                            cy: 135,
                            r: 14,
                            fill: "#ef4444",
                            stroke: "#fca5a5",
                            "stroke-width": 1.5,
                        }),
                    ),
                    // Arrow transition
                    Dom.svgEl("polygon", { points: "300,110 320,117 300,124", fill: "#fde047" }),
                    // Panel 2: Setelah Kejadian
                    Dom.svgEl("rect", {
                        x: 340,
                        y: 50,
                        width: 260,
                        height: 135,
                        rx: 10,
                        fill: "#143828",
                        stroke: "#f59e0b",
                        "stroke-width": 1.5,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 355,
                            y: 75,
                            fill: "#ffffff",
                            "font-family": "sans-serif",
                            "font-size": "12px",
                            "font-weight": "bold",
                        },
                        "SETELAH KEJADIAN",
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 355, y: 100, fill: "#fde047", "font-family": "sans-serif", "font-size": "11px" },
                        visualData.event === "pick" ? "Kejadian: Memungut +1 Apel" : "Kejadian: Memakan -1 Apel",
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 355,
                            y: 145,
                            fill: "#34d399",
                            "font-family": "sans-serif",
                            "font-size": "13px",
                            "font-weight": "bold",
                        },
                        `Isi Baru Tas: ??? Buah`,
                    ),
                ],
            );
        }

        if (type === "composite_inspect" || type === "composite_compare") {
            const heroHp = visualData.hp || visualData.heroHp || 80;
            const slimeHp = visualData.slimeHp || 35;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: `0 0 ${width} ${height}`,
                    width: "100%",
                    height: height,
                    className: "quiz-diagram-svg-composite",
                },
                [
                    Dom.svgEl("rect", {
                        x: 2,
                        y: 2,
                        width: width - 4,
                        height: height - 4,
                        rx: 12,
                        fill: "#0a1d13",
                        stroke: "#38bdf8",
                        "stroke-width": 2,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 20,
                            y: 32,
                            fill: "#fde047",
                            "font-family": "sans-serif",
                            "font-size": "14px",
                            "font-weight": "bold",
                        },
                        "VARIABEL GABUNGAN (STATUS KARAKTER & MUSUH)",
                    ),
                    // Hero card
                    Dom.svgEl("rect", {
                        x: 20,
                        y: 50,
                        width: 275,
                        height: 135,
                        rx: 10,
                        fill: "#0f172a",
                        stroke: "#38bdf8",
                        "stroke-width": 1.8,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 35,
                            y: 76,
                            fill: "#38bdf8",
                            "font-family": "sans-serif",
                            "font-size": "13px",
                            "font-weight": "bold",
                        },
                        "KARTU STATUS KSATRIA KUCING",
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 35, y: 102, fill: "#fca5a5", "font-family": "sans-serif", "font-size": "12px" },
                        `• Nilai HP: ${heroHp}`,
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 35, y: 124, fill: "#fdba74", "font-family": "sans-serif", "font-size": "12px" },
                        `• Nilai Serangan (ATK): ${visualData.atk || 18}`,
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 35, y: 146, fill: "#86efac", "font-family": "sans-serif", "font-size": "12px" },
                        `• Nilai Ketahanan (DEF): ${visualData.def || 6}`,
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 35,
                            y: 168,
                            fill: "#94a3b8",
                            "font-family": "sans-serif",
                            "font-size": "9.5px",
                            "font-style": "italic",
                        },
                        "Gabungan variabel pemain",
                    ),
                    // Enemy card
                    Dom.svgEl("rect", {
                        x: 315,
                        y: 50,
                        width: 275,
                        height: 135,
                        rx: 10,
                        fill: "#0f172a",
                        stroke: "#f59e0b",
                        "stroke-width": 1.8,
                    }),
                    Dom.svgEl(
                        "text",
                        {
                            x: 330,
                            y: 76,
                            fill: "#f59e0b",
                            "font-family": "sans-serif",
                            "font-size": "13px",
                            "font-weight": "bold",
                        },
                        "KARTU STATUS MUSUH SLIME",
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 330, y: 102, fill: "#fca5a5", "font-family": "sans-serif", "font-size": "12px" },
                        `• Nilai HP: ${slimeHp}`,
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 330, y: 124, fill: "#fdba74", "font-family": "sans-serif", "font-size": "12px" },
                        "• Nilai Serangan (ATK): 12",
                    ),
                    Dom.svgEl(
                        "text",
                        { x: 330, y: 146, fill: "#86efac", "font-family": "sans-serif", "font-size": "12px" },
                        "• Nilai Ketahanan (DEF): 2",
                    ),
                    Dom.svgEl(
                        "text",
                        {
                            x: 330,
                            y: 168,
                            fill: "#94a3b8",
                            "font-family": "sans-serif",
                            "font-size": "9.5px",
                            "font-style": "italic",
                        },
                        "Gabungan variabel musuh rimba",
                    ),
                ],
            );
        }

        return Sprites.visualEnergyBar(75, 100, width, 40);
    },

    /**
     * Attack VFX matching weapon evolution classes
     * @param {string} weaponClass - 'dual-sword'|'shield-sword'|'great-sword'|'spear-sword'|'archer'
     * @param {string} direction - 'down'|'up'|'right'|'left'
     * @param {number} [size=42]
     * @param {number} [distance=42]
     * @returns {SVGElement}
     */
    weaponAttackVfx(weaponClass = "dual-sword", direction = "down", size = 42, distance = 42) {
        const rotationMap = { down: 90, up: -90, right: 0, left: 180 };
        const angle = rotationMap[direction] ?? 0;

        if (weaponClass === "dual-sword") {
            const dist = Math.max(16, Math.min(44, Number(distance) || 26));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 64 64",
                    width: Math.round(size * 1.45),
                    height: Math.round(size * 1.45),
                    className: `sword-slash-svg slash-dual-sword slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("path", {
                        d: "M 10 10 C 30 16 46 32 54 54 C 40 40 24 24 10 10 Z",
                        fill: "#2dd4bf",
                        opacity: 0.9,
                    }),
                    Dom.svgEl("path", {
                        d: "M 10 54 C 24 40 40 24 54 10 C 46 32 30 48 10 54 Z",
                        fill: "#fde047",
                        opacity: 0.88,
                    }),
                    Dom.svgEl("path", {
                        d: "M 14 14 L 50 50 M 14 50 L 50 14",
                        stroke: "#ffffff",
                        "stroke-width": 2.4,
                        "stroke-linecap": "round",
                        opacity: 0.92,
                    }),
                ],
            );
        }

        if (weaponClass === "shield-sword") {
            const dist = Math.max(14, Math.min(42, Number(distance) || 26));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 64 64",
                    width: Math.round(size * 1.45),
                    height: Math.round(size * 1.45),
                    className: `sword-slash-svg slash-shield-sword slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("path", {
                        d: "M 16 10 Q 44 32 16 54",
                        fill: "none",
                        stroke: "#facc15",
                        "stroke-width": 5,
                        "stroke-linecap": "round",
                        opacity: 0.9,
                    }),
                    Dom.svgEl("path", {
                        d: "M 22 14 C 46 18 56 30 52 48 C 46 36 34 26 22 14 Z",
                        fill: "#38bdf8",
                        opacity: 0.88,
                    }),
                    Dom.svgEl("path", {
                        d: "M 26 18 C 44 22 50 32 48 44 C 42 35 34 26 26 18 Z",
                        fill: "#ffffff",
                        opacity: 0.94,
                    }),
                ],
            );
        }

        if (weaponClass === "great-sword") {
            const dist = Math.max(18, Math.min(48, Number(distance) || 32));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            // Rotate canvas coordinate space so the lateral wide cleave always spans 3 grids perpendicular to facing
            const wideAngleMap = { down: 0, up: 180, right: -90, left: 90 };
            const wideAngle = wideAngleMap[direction] ?? 0;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 140 68",
                    width: 128,
                    height: 62,
                    className: `sword-slash-svg slash-great-sword slash-wide slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${wideAngle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("path", {
                        d: "M 6 18 Q 70 66 134 18 Q 70 46 6 18 Z",
                        fill: "#f97316",
                        opacity: 0.86,
                    }),
                    Dom.svgEl("path", {
                        d: "M 14 22 Q 70 58 126 22 Q 70 40 14 22 Z",
                        fill: "#fde047",
                        opacity: 0.94,
                    }),
                    Dom.svgEl("path", {
                        d: "M 24 25 Q 70 50 116 25",
                        fill: "none",
                        stroke: "#ffffff",
                        "stroke-width": 3,
                        "stroke-linecap": "round",
                    }),
                ],
            );
        }

        if (weaponClass === "spear-sword") {
            // Forward 3-grid piercing lance beam stretching up to 126px
            const dist = Math.max(42, Math.min(126, Number(distance) || 126));
            const halfReach = Math.round(dist * 0.56);
            const offsetMap = { down: [0, halfReach], up: [0, -halfReach], right: [halfReach, 0], left: [-halfReach, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 140 36",
                    width: Math.max(96, Math.round(dist * 1.05)),
                    height: 34,
                    className: `sword-slash-svg slash-spear slash-long slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("ellipse", { cx: 34, cy: 18, rx: 5, ry: 12, fill: "none", stroke: "#a7f3d0", "stroke-width": 2, opacity: 0.8 }),
                    Dom.svgEl("ellipse", { cx: 74, cy: 18, rx: 6, ry: 15, fill: "none", stroke: "#38bdf8", "stroke-width": 2.2, opacity: 0.85 }),
                    Dom.svgEl("line", {
                        x1: 6,
                        y1: 18,
                        x2: 120,
                        y2: 18,
                        stroke: "#34d399",
                        "stroke-width": 5.5,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("line", {
                        x1: 16,
                        y1: 18,
                        x2: 118,
                        y2: 18,
                        stroke: "#ffffff",
                        "stroke-width": 2.2,
                        "stroke-linecap": "round",
                    }),
                    Dom.svgEl("polygon", { points: "138,18 110,8 117,18 110,28", fill: "#38bdf8", stroke: "#fef08a", "stroke-width": 1.2 }),
                ],
            );
        }

        if (weaponClass === "archer") {
            const dist = Math.max(16, Math.min(26, Number(distance) || 22));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 64 64",
                    width: Math.round(size * 1.3),
                    height: Math.round(size * 1.3),
                    className: `sword-slash-svg slash-archer slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("path", {
                        d: "M 22 10 Q 46 32 22 54",
                        fill: "none",
                        stroke: "#fde047",
                        "stroke-width": 3.5,
                        "stroke-linecap": "round",
                        opacity: 0.92,
                    }),
                    Dom.svgEl("line", {
                        x1: 22,
                        y1: 10,
                        x2: 22,
                        y2: 54,
                        stroke: "#e2e8f0",
                        "stroke-width": 1.6,
                        "stroke-dasharray": "3 3",
                    }),
                    Dom.svgEl("path", {
                        d: "M 32 20 Q 50 32 32 44",
                        fill: "none",
                        stroke: "#4ade80",
                        "stroke-width": 3.2,
                        "stroke-linecap": "round",
                        opacity: 0.96,
                    }),
                    Dom.svgEl("line", {
                        x1: 24,
                        y1: 32,
                        x2: 56,
                        y2: 32,
                        stroke: "#a3e635",
                        "stroke-width": 2.4,
                        "stroke-linecap": "round",
                    }),
                ],
            );
        }

        if (weaponClass === "mage-staff") {
            const dist = Math.max(18, Math.min(34, Number(distance) || 24));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 64 64",
                    width: Math.round(size * 1.45),
                    height: Math.round(size * 1.45),
                    className: `sword-slash-svg slash-mage slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("circle", { cx: 36, cy: 32, r: 16, fill: "rgba(99, 102, 241, 0.25)", stroke: "#38bdf8", "stroke-width": 2.4, "stroke-dasharray": "6 3" }),
                    Dom.svgEl("polygon", { points: "36,12 40,28 56,32 40,36 36,52 32,36 16,32 32,28", fill: "#fef08a", opacity: 0.94 }),
                ],
            );
        }

        if (weaponClass === "scythe-blade") {
            const dist = Math.max(20, Math.min(54, Number(distance) || 34));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            const wideAngle = { down: 0, up: 180, right: -90, left: 90 }[direction] ?? 0;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 128 64",
                    width: 118,
                    height: 58,
                    className: `sword-slash-svg slash-scythe slash-wide slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${wideAngle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("path", { d: "M 8 18 C 36 62 92 62 120 18 C 90 46 38 46 8 18 Z", fill: "#14b8a6", opacity: 0.88 }),
                    Dom.svgEl("path", { d: "M 18 22 C 42 52 86 52 110 22 C 84 38 44 38 18 22 Z", fill: "#5eead4", opacity: 0.94 }),
                ],
            );
        }

        if (weaponClass === "hammer-guardian") {
            const dist = Math.max(18, Math.min(46, Number(distance) || 30));
            const offsetMap = { down: [0, dist], up: [0, -dist], right: [dist, 0], left: [-dist, 0] };
            const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
            return Dom.svgEl(
                "svg",
                {
                    viewBox: "0 0 72 72",
                    width: Math.round(size * 1.8),
                    height: Math.round(size * 1.8),
                    className: `sword-slash-svg slash-hammer slash-${direction}`,
                    style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                    role: "presentation",
                },
                [
                    Dom.svgEl("circle", { cx: 36, cy: 36, r: 28, fill: "rgba(37, 99, 235, 0.24)", stroke: "#fbbf24", "stroke-width": 4, "stroke-dasharray": "10 4" }),
                    Dom.svgEl("circle", { cx: 36, cy: 36, r: 16, fill: "rgba(56, 189, 248, 0.4)", stroke: "#fef08a", "stroke-width": 2.4 }),
                ],
            );
        }

        // Default un-evolved knight sword slash
        return Sprites.swordSlashVfx(direction, size, distance);
    },

    /**
     * Floating Guide Arrow pointing towards exit portal
     * @param {number} [size=36]
     * @param {number} [angleDeg=0]
     * @returns {HTMLElement}
     */
    hintExitArrow(size = 36, angleDeg = 0) {
        return Dom.el("img", {
            src: "assets/items/panah-petunjuk.svg",
            width: String(size),
            height: String(size),
            className: "hint-exit-arrow-img",
            style: `transform: rotate(${angleDeg}deg);`,
            alt: "Petunjuk Gerbang Keluar",
            role: "img",
        });
    },

    /**
     * Sword Slash VFX for attack animation with dynamic reach distance
     * @param {string} [direction='down']
     * @param {number} [size=42]
     * @param {number} [distance=42]
     * @returns {SVGElement}
     */
    swordSlashVfx(direction = "down", size = 42, distance = 42) {
        const rotationMap = { down: 90, up: -90, right: 0, left: 180 };
        const dist = Math.max(12, Math.min(42, Number(distance) || 42));
        const offsetMap = {
            down: [0, dist],
            up: [0, -dist],
            right: [dist, 0],
            left: [-dist, 0],
        };
        const angle = rotationMap[direction] ?? 0;
        const [offsetX, offsetY] = offsetMap[direction] || offsetMap.down;
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 50 50",
                width: size,
                height: size,
                className: `sword-slash-svg slash-${direction}`,
                style: `transform: translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) rotate(${angle}deg);`,
                role: "presentation",
            },
            [
                Dom.svgEl("path", {
                    d: "M 10 12 C 34 16 44 26 42 42 C 38 32 26 24 10 12 Z",
                    fill: "#fde047",
                    opacity: 0.85,
                }),
                Dom.svgEl("path", {
                    d: "M 14 16 C 32 20 40 28 38 40 C 34 32 26 24 14 16 Z",
                    fill: "#ffffff",
                    opacity: 0.95,
                }),
            ],
        );
    },

    lockedSkillSilhouette(size = 26) {
        return Dom.svgEl(
            "svg",
            {
                viewBox: "0 0 32 32",
                width: size,
                height: size,
                className: "locked-skill-silhouette-svg",
                "aria-hidden": "true",
            },
            [
                Dom.svgEl("circle", {
                    cx: 16,
                    cy: 16,
                    r: 14,
                    fill: "#090d16",
                    stroke: "#1e293b",
                    "stroke-width": 1.6,
                }),
                Dom.svgEl("path", {
                    d: "M16 5 L24 9.5 V17.5 C24 22.4 20.4 25.8 16 27.5 C11.6 25.8 8 22.4 8 17.5 V9.5 Z",
                    fill: "#020617",
                    stroke: "#0f172a",
                    "stroke-width": 1.2,
                }),
                Dom.svgEl("path", {
                    d: "M13.2 12.6 C13.2 10.7 14.5 9.6 16.2 9.6 C18 9.6 19.3 10.7 19.3 12.3 C19.3 13.7 18.4 14.5 17.2 15.2 C16.3 15.7 16 16.2 16 17.4",
                    fill: "none",
                    stroke: "#94a3b8",
                    "stroke-width": 2.3,
                    "stroke-linecap": "round",
                }),
                Dom.svgEl("circle", {
                    cx: 16,
                    cy: 21.3,
                    r: 1.45,
                    fill: "#94a3b8",
                }),
            ],
        );
    },

    /**
     * In-world Entity HP Progress Bar
     * @param {number} currentHp
     * @param {number} maxHp
     * @param {number} [width=42]
     * @param {number} [height=6]
     * @param {string} [badge='']
     * @returns {HTMLElement}
     */
    entityHpBar(currentHp, maxHp, width = 42, height = 6, badge = "") {
        const ratio = Math.max(0, Math.min(1, currentHp / Math.max(1, maxHp)));
        const fillPercent = Math.round(ratio * 100);
        const color = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#eab308" : "#ef4444";

        const fillEl = Dom.el("div", {
            className: "entity-hp-fill",
            style: `width: ${fillPercent}%; background-color: ${color}; height: 100%; border-radius: 2px; transition: width 0.15s ease;`,
        });

        const barEl = Dom.el(
            "div",
            {
                className: "entity-hp-bar",
                style: `width: ${width}px; height: ${height}px; background: rgba(0,0,0,0.65); border: 1px solid rgba(255,255,255,0.4); border-radius: 3px; position: relative; overflow: hidden;`,
            },
            [fillEl],
        );

        if (badge) {
            const badgeEl = Dom.el(
                "span",
                {
                    className: "entity-hp-badge",
                    style: "position: absolute; right: 2px; top: -8px; font-size: 8px; font-weight: bold; color: #fde047; text-shadow: 0 1px 2px #000;",
                },
                badge,
            );
            return Dom.el(
                "div",
                {
                    className: "entity-hp-wrapper",
                    style: "display: flex; flex-direction: column; align-items: center; position: absolute; top: -14px; left: 50%; transform: translateX(-50%);",
                },
                [badgeEl, barEl],
            );
        }

        return Dom.el(
            "div",
            {
                className: "entity-hp-wrapper",
                style: "display: flex; flex-direction: column; align-items: center; position: absolute; top: -12px; left: 50%; transform: translateX(-50%);",
            },
            [barEl],
        );
    },
};
