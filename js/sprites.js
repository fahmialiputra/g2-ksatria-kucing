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

};

if (typeof window !== "undefined") {
    window.Sprites = Sprites;
}
