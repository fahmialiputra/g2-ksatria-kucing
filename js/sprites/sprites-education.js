/**
 * Grade 2 Curriculum Visual Diagrams, Loop/Pattern/Variable SVG Renderers.
 */
Object.assign(Sprites, {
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

});
