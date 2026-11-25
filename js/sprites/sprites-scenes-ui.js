/**
 * Scenic Backdrops, NPCs, Item Icons, Combat VFX & Floating Indicators.
 */
Object.assign(Sprites, {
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
});
