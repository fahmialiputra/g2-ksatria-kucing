/**
 * RPG Items, Evolutions, Enemy Catalog, Scaling & Glossary.
 */
Object.assign(GameData, {
    ITEM_CATALOG: {
        "buah-apel": {
            id: "buah-apel",
            name: "Apel Hutan",
            type: "heal",
            desc: "+35 Energi & +15 HP",
            healEnergy: 35,
            healHp: 15,
            dropWeight: 0,
        },
        "madu-emas": {
            id: "madu-emas",
            name: "Madu Hutan Emas",
            type: "heal",
            desc: "+60 Energi & +35 HP",
            healEnergy: 60,
            healHp: 35,
            dropWeight: 6,
        },
        "ramuan-kuat": {
            id: "ramuan-kuat",
            name: "Ramuan Keberanian",
            type: "buff",
            desc: "+45% Serangan (25d)",
            buffType: "atk",
            buffMult: 1.45,
            duration: 25,
            dropWeight: 4,
        },
        "perisai-kayu": {
            id: "perisai-kayu",
            name: "Jimat Perisai Ek",
            type: "buff",
            desc: "+45% Pertahanan (25d)",
            buffType: "def",
            buffMult: 1.45,
            duration: 25,
            dropWeight: 4,
        },
        "embun-angin": {
            id: "embun-angin",
            name: "Embun Angin Rimba",
            type: "buff",
            desc: "+20% Kecepatan & Efisiensi Energi (25d)",
            buffType: "speed",
            buffMult: 1.2,
            duration: 25,
            dropWeight: 4,
        },
        "bubuk-tidur": {
            id: "bubuk-tidur",
            name: "Bubuk Spora Kantuk",
            type: "debuff",
            desc: "Musuh -55% Kecepatan & -30% ATK (12d)",
            debuffType: "sleep",
            radius: 3.5,
            duration: 12,
            dropWeight: 3,
        },
        "jaring-akar": {
            id: "jaring-akar",
            name: "Jaring Akar Pengikat",
            type: "debuff",
            desc: "Ikat Musuh (5d) & -40% DEF",
            debuffType: "root",
            radius: 3.5,
            duration: 5,
            dropWeight: 2,
        },
        "bunga-kebangkitan": {
            id: "bunga-kebangkitan",
            name: "Bunga Kebangkitan Hutan",
            type: "revive",
            desc: "Bangkitkan rekan sekarat (Khusus Co-op Endless)",
            dropWeight: 1,
        },
        "kristal-angin": {
            id: "kristal-angin",
            name: "Kristal Angin Abadi",
            type: "permanent",
            desc: "+15% kecepatan gerak selama sesi ini",
            permanentType: "speed",
            dropWeight: 1,
        },
        "kantong-rimba": {
            id: "kantong-rimba",
            name: "Kantong Rimba Lapang",
            type: "permanent",
            desc: "+4 kapasitas item tas selama sesi ini",
            permanentType: "capacity",
            dropWeight: 1,
        },
        "jantung-rimba": {
            id: "jantung-rimba",
            name: "Jantung Rimba",
            type: "permanent",
            desc: "+15 HP Maks permanen & pulihkan +25 HP (Khusus Endless)",
            permanentType: "hp",
            bonusAmount: 15,
            healAmount: 25,
            endlessOnly: true,
            dropWeight: 2,
        },
        "inti-aether": {
            id: "inti-aether",
            name: "Inti Aether Hutan",
            type: "permanent",
            desc: "+12 Energi Maks permanen & pulihkan +25 Energi (Khusus Endless)",
            permanentType: "energy",
            bonusAmount: 12,
            healAmount: 25,
            endlessOnly: true,
            dropWeight: 2,
        },
        "batu-asah": {
            id: "batu-asah",
            name: "Batu Asah Pusaka",
            type: "permanent",
            desc: "+3 ATK dasar permanen selama sesi ini (Khusus Endless)",
            permanentType: "atk",
            bonusAmount: 3,
            endlessOnly: true,
            dropWeight: 2,
        },
        "pelat-zirah": {
            id: "pelat-zirah",
            name: "Pelat Zirah Ek",
            type: "permanent",
            desc: "+2 DEF dasar permanen selama sesi ini (Khusus Endless)",
            permanentType: "def",
            bonusAmount: 2,
            endlessOnly: true,
            dropWeight: 2,
        },
        "elixir-vitalitas": {
            id: "elixir-vitalitas",
            name: "Elixir Vitalitas",
            type: "permanent",
            desc: "+25 HP Maks permanen & pulihkan +35 HP (Khusus Endless)",
            permanentType: "hp",
            bonusAmount: 25,
            healAmount: 35,
            endlessOnly: true,
            dropWeight: 1,
        },
        "elixir-energi": {
            id: "elixir-energi",
            name: "Elixir Energi",
            type: "permanent",
            desc: "+20 Energi Maks permanen & pulihkan +35 Energi (Khusus Endless)",
            permanentType: "energy",
            bonusAmount: 20,
            healAmount: 35,
            endlessOnly: true,
            dropWeight: 1,
        },
        "elixir-amarah": {
            id: "elixir-amarah",
            name: "Elixir Kekuatan",
            type: "permanent",
            desc: "+5 ATK dasar permanen selama sesi ini (Khusus Endless)",
            permanentType: "atk",
            bonusAmount: 5,
            endlessOnly: true,
            dropWeight: 1,
        },
        "elixir-benteng": {
            id: "elixir-benteng",
            name: "Elixir Ketahanan",
            type: "permanent",
            desc: "+4 DEF dasar permanen selama sesi ini (Khusus Endless)",
            permanentType: "def",
            bonusAmount: 4,
            endlessOnly: true,
            dropWeight: 1,
        },
        "elixir-ksatria-abadi": {
            id: "elixir-ksatria-abadi",
            name: "Elixir Ksatria Abadi",
            type: "permanent",
            desc: "+15 HP, +12 Energi, +3 ATK, +2 DEF & +5% Speed permanen (Khusus Endless)",
            permanentType: "all_stats",
            bonuses: { hp: 15, energy: 12, atk: 3, def: 2, speed: 0.05 },
            endlessOnly: true,
            dropWeight: 1,
        },
        "jimat-kecepatan-abadi": {
            id: "jimat-kecepatan-abadi",
            name: "Jimat Kecepatan Abadi",
            type: "permanent",
            desc: "+8% Kecepatan Serang & +6% Pemulihan Skill permanen (Khusus Endless)",
            permanentType: "combat_haste",
            atkSpeedBonus: 0.08,
            skillHasteBonus: 0.06,
            endlessOnly: true,
            dropWeight: 1,
        },
        "ramuan-pulih-kecil": {
            id: "ramuan-pulih-kecil",
            name: "Ramuan Pulih Kecil",
            type: "heal",
            desc: "Pulihkan +30 HP seketika (Khusus Endless)",
            healHp: 30,
            endlessOnly: true,
            dropWeight: 5,
        },
        "ramuan-pulih-sedang": {
            id: "ramuan-pulih-sedang",
            name: "Ramuan Pulih Sedang",
            type: "heal",
            desc: "Pulihkan +65 HP seketika (Khusus Endless)",
            healHp: 65,
            endlessOnly: true,
            dropWeight: 4,
        },
        "ramuan-pulih-besar": {
            id: "ramuan-pulih-besar",
            name: "Ramuan Pulih Besar",
            type: "heal",
            desc: "Pulihkan +120 HP seketika (Khusus Endless)",
            healHp: 120,
            endlessOnly: true,
            dropWeight: 2,
        },
        "ramuan-pulih-penuh": {
            id: "ramuan-pulih-penuh",
            name: "Ramuan Pulih Penuh",
            type: "heal",
            desc: "Pulihkan 100% HP Penuh seketika (Khusus Endless)",
            fullHeal: true,
            endlessOnly: true,
            dropWeight: 1,
        },
        "embun-regenerasi": {
            id: "embun-regenerasi",
            name: "Embun Regenerasi",
            type: "heal",
            healMode: "regen",
            desc: "Pulihkan +10 HP/detik selama 10 detik (Khusus Endless)",
            buffType: "regen",
            regenPerSec: 10,
            duration: 10,
            endlessOnly: true,
            dropWeight: 3,
        },
        "tonik-kilat": {
            id: "tonik-kilat",
            name: "Tonik Kilat",
            type: "buff",
            desc: "+40% Kecepatan Serangan selama 20 detik (Khusus Endless)",
            buffType: "atkSpeed",
            buffMult: 1.4,
            duration: 20,
            endlessOnly: true,
            dropWeight: 3,
        },
        "kristal-fokus": {
            id: "kristal-fokus",
            name: "Kristal Fokus",
            type: "buff",
            desc: "-35% Cooldown Skill selama 25 detik (Khusus Endless)",
            buffType: "skillCooldown",
            buffMult: 0.65,
            duration: 25,
            endlessOnly: true,
            dropWeight: 3,
        },
        "jimat-penyeimbang": {
            id: "jimat-penyeimbang",
            name: "Jimat Penyeimbang",
            type: "buff",
            desc: "Hapus penalti kelemahan counter-type 30d; keunggulan tetap aktif (Khusus Endless)",
            buffType: "neutralizeCounter",
            buffMult: 1,
            duration: 30,
            endlessOnly: true,
            dropWeight: 2,
        },
        "bom-kabut-keliru": {
            id: "bom-kabut-keliru",
            name: "Kabut Pemecah Fokus",
            type: "debuff",
            desc: "Musuh mengejar namun arah serangannya acak/buta 10d (Khusus Endless)",
            debuffType: "deoriented",
            radius: 4.0,
            duration: 10,
            endlessOnly: true,
            dropWeight: 2,
        },
        "botol-racun-rimba": {
            id: "botol-racun-rimba",
            name: "Botol Racun Rimba",
            type: "debuff",
            desc: "Racuni musuh sekitar dengan damage bertahap selama 10d (Khusus Endless)",
            debuffType: "poison",
            radius: 3.8,
            duration: 10,
            endlessOnly: true,
            dropWeight: 3,
        },
        "seruling-hipnotis": {
            id: "seruling-hipnotis",
            name: "Seruling Hipnotis",
            type: "debuff",
            desc: "Musuh non-boss menjadi teman selama 15d; Boss pusing 2.5d (Khusus Endless)",
            debuffType: "hypnotize",
            radius: 4.0,
            duration: 15,
            endlessOnly: true,
            dropWeight: 1,
        },
    },

    ITEM_DROP_TIERS: {
        // Tier 1: Stage awal (1-10) — pemulihan rendah-sedang, buff dasar, & upgrade kecil
        "madu-emas": 1,
        "ramuan-pulih-kecil": 1,
        "ramuan-pulih-sedang": 1,
        "ramuan-kuat": 1,
        "perisai-kayu": 1,
        "embun-angin": 1,
        "bubuk-tidur": 1,
        "jaring-akar": 1,
        "bunga-kebangkitan": 1,
        "jantung-rimba": 1,
        "inti-aether": 1,
        "batu-asah": 1,
        "pelat-zirah": 1,
        // Tier 2: Stage menengah (11-20) — pemulihan besar/HoT, buff/debuff taktis, & elixir dasar
        "ramuan-pulih-besar": 2,
        "embun-regenerasi": 2,
        "tonik-kilat": 2,
        "kristal-fokus": 2,
        "jimat-penyeimbang": 2,
        "bom-kabut-keliru": 2,
        "botol-racun-rimba": 2,
        "kristal-angin": 2,
        "kantong-rimba": 2,
        "elixir-vitalitas": 2,
        "elixir-energi": 2,
        "elixir-amarah": 2,
        "elixir-benteng": 2,
        // Tier 3: Stage lanjut (21+) — pemulihan penuh & relik langka
        "ramuan-pulih-penuh": 3,
        "elixir-ksatria-abadi": 3,
        "jimat-kecepatan-abadi": 3,
        "seruling-hipnotis": 3,
    },

    getItemDropTier(itemOrId) {
        const id = typeof itemOrId === "string" ? itemOrId : itemOrId && itemOrId.id;
        if (!id) return 1;
        return this.ITEM_DROP_TIERS[id] || 1;
    },

    /**
     * Builds the weighted enemy drop pool scaled by current stage progression & difficulty stars (1-5).
     */
    getDynamicDropPool(options = {}) {
        const stage = Math.max(1, Number(options.stage) || 1);
        const diff = Math.max(1, Math.min(5, Number(options.difficultyStars) || 1));
        const gameMode = options.gameMode || "endless";
        const isEndless = gameMode === "endless";
        const coopMode = Boolean(options.coopMode);
        const isBoss = Boolean(options.isBoss);

        // Higher difficulty unlocks upper tiers earlier as reward for tougher enemies,
        // while keeping Stage 1-10 at 1*-2* strictly within Tier 1 (low-to-medium heal & starter items).
        const effectiveStage = stage + (diff - 1) * 2 + (isBoss ? 5 : 0);
        const maxUnlockedTier = effectiveStage >= 21 ? 3 : effectiveStage >= 11 ? 2 : 1;

        const rareBossIds = isEndless
            ? new Set([
                  "madu-emas",
                  "kristal-angin",
                  "perisai-kayu",
                  "ramuan-kuat",
                  "kantong-rimba",
                  "jantung-rimba",
                  "inti-aether",
                  "batu-asah",
                  "pelat-zirah",
                  "elixir-vitalitas",
                  "elixir-energi",
                  "elixir-amarah",
                  "elixir-benteng",
                  "elixir-ksatria-abadi",
                  "jimat-kecepatan-abadi",
                  "ramuan-pulih-besar",
                  "ramuan-pulih-penuh",
                  "seruling-hipnotis",
              ])
            : new Set(["madu-emas", "kristal-angin", "perisai-kayu", "ramuan-kuat"]);

        const eligible = Object.values(this.ITEM_CATALOG || {})
            .filter(item => {
                if (!item || !(item.dropWeight > 0)) return false;
                if (item.id === "buah-apel") return false;
                if (item.id === "bunga-kebangkitan" && !(coopMode && isEndless)) return false;
                if (item.endlessOnly && !isEndless) return false;
                if (item.id === "kantong-rimba" && !isEndless) return false;
                return this.getItemDropTier(item.id) <= maxUnlockedTier;
            })
            .map(item => {
                const tier = this.getItemDropTier(item.id);
                let tierMult = 1;
                if (tier === 1) {
                    tierMult = effectiveStage >= 21 ? 0.72 : effectiveStage >= 11 ? 0.9 : 1.18;
                } else if (tier === 2) {
                    tierMult = (0.95 + (diff - 1) * 0.18) * (effectiveStage >= 16 ? 1.2 : 1.0);
                } else {
                    tierMult = (1.0 + (diff - 1) * 0.25) * (effectiveStage >= 26 ? 1.28 : 1.0);
                }
                const weight = Math.max(0.15, Number((item.dropWeight * tierMult).toFixed(3)));
                return {
                    ...item,
                    dropTier: tier,
                    effectiveDropWeight: weight,
                };
            });

        if (isBoss) {
            const bossRare = eligible.filter(item => rareBossIds.has(item.id));
            if (bossRare.length > 0) return bossRare;
        }
        return eligible;
    },

    /**
     * Five Team Tactical Patterns selectable when Auto-Strategic mode is active.
     */
    STRATEGIC_TACTICS: [
        {
            id: "hit_and_run",
            name: "Hit & Run",
            shortName: "Hit & Run",
            icon: "bolt",
            desc: "Serang cepat lalu mundur menjaga jarak aman saat menunggu cooldown.",
        },
        {
            id: "brute_force",
            name: "Brute Force",
            shortName: "Brute Force",
            icon: "sword",
            desc: "Terjang serempak jarak dekat tanpa ragu hingga seluruh musuh tumbang.",
        },
        {
            id: "guard_escort",
            name: "Kawal Tim",
            shortName: "Kawal Tim",
            icon: "shield",
            desc: "Partner AI mengawal dekat di sisimu dan mengutamakan pertahanan tim.",
        },
        {
            id: "flank_ambush",
            name: "Kepung Apit",
            shortName: "Kepung",
            icon: "compass",
            desc: "P1 dan Partner AI memencar mengapit musuh dari dua sisi berlawanan.",
        },
        {
            id: "boss_hunter",
            name: "Buruan Utama",
            shortName: "Buruan",
            icon: "flag",
            desc: "Tim memfokuskan serangan ke Stage Boss atau musuh terkuat terlebih dulu.",
        },
    ],

    /**
     * Child-friendly item category badge & concise effect summary for the minimalist bag pop-up.
     */
    getItemTagInfo(spec) {
        if (!spec) return { categoryKey: "heal", categoryLabel: "Bekal", shortEffect: "" };
        const typeMap = {
            food: { categoryKey: "heal", categoryLabel: "Pulih" },
            heal: { categoryKey: "heal", categoryLabel: "Pulih" },
            buff: { categoryKey: "buff", categoryLabel: "Buff" },
            debuff: { categoryKey: "debuff", categoryLabel: "Debuff" },
            permanent: { categoryKey: "permanent", categoryLabel: "Permanen" },
            revive: { categoryKey: "revive", categoryLabel: "Tim" },
        };
        const base = typeMap[spec.type] || { categoryKey: "heal", categoryLabel: "Bekal" };
        const cleanDesc = String(spec.desc || "")
            .replace(/\s*\(Khusus(?:\s+Co-op)?\s*Endless\)/gi, "")
            .replace(/\s*selama sesi ini/gi, "")
            .trim();
        const shortOverrides = {
            "madu-emas": "+60 Energi & +35 HP",
            "ramuan-kuat": "Serangan +45% (25d)",
            "perisai-kayu": "Pertahanan +45% (25d)",
            "embun-angin": "Gerak +20% & Hemat Energi (25d)",
            "bubuk-tidur": "Musuh melambat & lemah (12d)",
            "jaring-akar": "Ikat musuh & -40% DEF (5d)",
            "bunga-kebangkitan": "Bangkitkan teman Co-op",
            "ramuan-pulih-kecil": "+30 HP langsung",
            "ramuan-pulih-sedang": "+65 HP langsung",
            "ramuan-pulih-besar": "+120 HP langsung",
            "ramuan-pulih-penuh": "HP penuh 100%",
            "embun-regenerasi": "Pulih +10 HP/detik (10d)",
            "tonik-kilat": "Serangan lebih cepat +40% (20d)",
            "kristal-fokus": "Cooldown skill -35% (25d)",
            "jimat-penyeimbang": "Hapus lemah counter-type (30d)",
            "bom-kabut-keliru": "Serangan musuh melenceng acak (10d)",
            "botol-racun-rimba": "Racuni musuh sekitar (10d)",
            "seruling-hipnotis": "Musuh jadi teman (15d)",
        };
        return {
            categoryKey: base.categoryKey,
            categoryLabel: base.categoryLabel,
            shortEffect: shortOverrides[spec.id] || cleanDesc,
        };
    },

    /**
     * Endless Mode Counter-Type Matchup Matrix (PvE & 2P Versus).
     * Advantages: +35% outgoing damage / -20% incoming damage.
     * Disadvantage: -20% outgoing damage / +25% incoming damage.
     */
    ENTITY_COMBAT_ROLES: {
        attacker: ["dual-sword", "great-sword", "archer", "mage-staff", "goblin-pencuri", "werewolf-rimba", "elang-rimba"],
        balance: ["spear-sword", "scythe-blade", "slime-rimba", "hyena-liar"],
        defender: ["shield-sword", "hammer-guardian", "golem-akar", "buaya-rawa"],
    },

    getEntityCombatRole(entityTypeOrClass) {
        if (!entityTypeOrClass) return null;
        if (this.PLAYER_EVOLUTIONS && this.PLAYER_EVOLUTIONS[entityTypeOrClass]?.role) {
            return this.PLAYER_EVOLUTIONS[entityTypeOrClass].role;
        }
        for (const [role, list] of Object.entries(this.ENTITY_COMBAT_ROLES)) {
            if (list.includes(entityTypeOrClass)) return role;
        }
        return null;
    },

    COUNTER_TYPE_MATRIX: {
        roleStrong: {
            attacker: "balance",
            balance: "defender",
            defender: "attacker",
        },
        pveStrong: {
            "dual-sword": ["slime-rimba", "hyena-liar"],
            "great-sword": ["slime-rimba", "hyena-liar"],
            archer: ["slime-rimba", "hyena-liar"],
            "mage-staff": ["slime-rimba", "hyena-liar"],
            "spear-sword": ["golem-akar", "buaya-rawa"],
            "scythe-blade": ["golem-akar", "buaya-rawa"],
            "shield-sword": ["goblin-pencuri", "werewolf-rimba", "elang-rimba"],
            "hammer-guardian": ["goblin-pencuri", "werewolf-rimba", "elang-rimba"],
        },
        pveWeak: {
            "dual-sword": ["golem-akar", "buaya-rawa"],
            "great-sword": ["golem-akar", "buaya-rawa"],
            archer: ["golem-akar", "buaya-rawa"],
            "mage-staff": ["golem-akar", "buaya-rawa"],
            "spear-sword": ["goblin-pencuri", "werewolf-rimba", "elang-rimba"],
            "scythe-blade": ["goblin-pencuri", "werewolf-rimba", "elang-rimba"],
            "shield-sword": ["slime-rimba", "hyena-liar"],
            "hammer-guardian": ["slime-rimba", "hyena-liar"],
        },
        pvpStrong: {
            "dual-sword": ["spear-sword", "scythe-blade"],
            "great-sword": ["spear-sword", "scythe-blade"],
            archer: ["spear-sword", "scythe-blade"],
            "mage-staff": ["spear-sword", "scythe-blade"],
            "spear-sword": ["shield-sword", "hammer-guardian"],
            "scythe-blade": ["shield-sword", "hammer-guardian"],
            "shield-sword": ["dual-sword", "great-sword", "archer", "mage-staff"],
            "hammer-guardian": ["dual-sword", "great-sword", "archer", "mage-staff"],
        },
    },

    getCounterTypeMatchup(attackerType, defenderType, options = {}) {
        const isEnemyAttack = Boolean(options.isEnemyAttack);
        const isPvp = Boolean(options.isPvp);
        const atkRole = this.getEntityCombatRole(attackerType);
        const defRole = this.getEntityCombatRole(defenderType);
        if (!attackerType || !defenderType || !atkRole || !defRole) {
            return { multiplier: 1, relation: "neutral", label: "Netral" };
        }
        const roleStrong = this.COUNTER_TYPE_MATRIX.roleStrong;

        if (isPvp) {
            if (roleStrong[atkRole] === defRole) {
                return { multiplier: 1.35, relation: "strong", label: "Unggul Tipe (+35%)" };
            }
            if (roleStrong[defRole] === atkRole) {
                return { multiplier: 0.8, relation: "weak", label: "Tertahan Tipe (-20%)" };
            }
            return { multiplier: 1, relation: "neutral", label: "Seimbang" };
        }

        if (!isEnemyAttack) {
            // Player attacking Enemy / Boss (Boss uses its base enemy role)
            if (roleStrong[atkRole] === defRole) {
                return { multiplier: 1.35, relation: "strong", label: "Efektif (+35%)" };
            }
            if (roleStrong[defRole] === atkRole) {
                return { multiplier: 0.8, relation: "weak", label: "Tertahan (-20%)" };
            }
            return { multiplier: 1, relation: "neutral", label: "Normal" };
        }

        // Enemy / Boss attacking Player (attackerType = enemyType, defenderType = player weaponClass)
        if (roleStrong[defRole] === atkRole) {
            return { multiplier: 0.8, relation: "weak", label: "Tertahan (-20%)" };
        }
        if (roleStrong[atkRole] === defRole) {
            return { multiplier: 1.25, relation: "strong", label: "Kelemahan (+25%)" };
        }
        return { multiplier: 1, relation: "neutral", label: "Normal" };
    },

    isProjectileClass(weaponClass) {
        return weaponClass === "archer" || weaponClass === "mage-staff";
    },

    isProjectileEnemy(enemyType) {
        return enemyType === "goblin-pencuri" || enemyType === "elang-rimba";
    },

    getItemSellPrice(itemId) {
        if (!itemId) return 1;
        if (itemId === "buah-apel") return 1;
        const shopEntry = (this.ENDLESS_ITEM_SHOP_CATALOG || []).find(entry => entry.itemId === itemId);
        if (shopEntry && shopEntry.cost > 0) {
            return Math.max(1, Math.round(shopEntry.cost * 0.6));
        }
        const permanentSellValues = {
            "elixir-ksatria-abadi": 6,
            "jimat-kecepatan-abadi": 6,
            "elixir-vitalitas": 5,
            "elixir-energi": 5,
            "elixir-amarah": 5,
            "elixir-benteng": 5,
            "jantung-rimba": 4,
            "inti-aether": 4,
            "kantong-rimba": 4,
            "kristal-angin": 4,
            "batu-asah": 4,
            "pelat-zirah": 4,
        };
        if (permanentSellValues[itemId]) return permanentSellValues[itemId];
        const spec = this.ITEM_CATALOG && this.ITEM_CATALOG[itemId];
        if (spec && spec.type === "permanent") return 4;
        return 2;
    },

    ENEMY_CATALOG: {
        "slime-rimba": {
            type: "slime-rimba",
            name: "Slime Rimba",
            role: "balance",
            habitat: "ground",
            baseHp: 58,
            baseAtk: 9,
            baseDef: 4,
            baseDodge: 0.08,
            baseExp: 36,
            speed: 0.78,
            color: "#52c41a",
        },
        "goblin-pencuri": {
            type: "goblin-pencuri",
            name: "Goblin Pencuri",
            role: "attacker",
            habitat: "ground",
            baseHp: 52,
            baseAtk: 12,
            baseDef: 2,
            baseDodge: 0.18,
            baseAccuracy: 0.78,
            baseExp: 44,
            speed: 0.95,
            color: "#faad14",
        },
        "golem-akar": {
            type: "golem-akar",
            name: "Golem Akar Purba",
            role: "defender",
            habitat: "ground",
            baseHp: 84,
            baseAtk: 10,
            baseDef: 7,
            baseDodge: 0.05,
            baseExp: 62,
            speed: 0.50,
            color: "#8c8c8c",
        },
        "werewolf-rimba": {
            type: "werewolf-rimba",
            name: "Werewolf Rimba",
            role: "attacker",
            habitat: "ground",
            baseHp: 54,
            baseAtk: 13,
            baseDef: 2,
            baseDodge: 0.20,
            baseExp: 50,
            speed: 1.04,
            color: "#64748b",
        },
        "hyena-liar": {
            type: "hyena-liar",
            name: "Hyena Liar",
            role: "balance",
            habitat: "ground",
            baseHp: 56,
            baseAtk: 10,
            baseDef: 3,
            baseDodge: 0.22,
            baseExp: 44,
            speed: 0.96,
            color: "#d97706",
        },
        "elang-rimba": {
            type: "elang-rimba",
            name: "Elang Angin",
            role: "attacker",
            habitat: "flying",
            flying: true,
            baseHp: 46,
            baseAtk: 12,
            baseDef: 2,
            baseDodge: 0.24,
            baseAccuracy: 0.82,
            baseExp: 48,
            speed: 1.04,
            color: "#0284c7",
        },
        "buaya-rawa": {
            type: "buaya-rawa",
            name: "Buaya Rawa",
            role: "defender",
            habitat: "amphibious",
            aquatic: true,
            amphibious: true,
            noHills: true,
            baseHp: 78,
            baseAtk: 10,
            baseDef: 6,
            baseDodge: 0.07,
            baseExp: 58,
            speed: 0.74,
            color: "#15803d",
        },
    },

    /**
     * 8 Player Evolutions (Attacker, Balance, Defender/Shielder).
     * Unlocked upon reaching Character Level 15 in Endless Mode with unique per-class growth.
     */
    PLAYER_EVOLUTIONS: {
        "dual-sword": {
            id: "dual-sword",
            name: "Ksatria Dua Pedang",
            role: "attacker",
            roleLabel: "Attacker",
            icon: "sword",
            desc: "Dua bilah pedang tajam! Ayunan cepat bertempo lincah dan serangan beruntun jarak dekat.",
            attackCooldown: 270,
            attackRange: 1,
            attackArea: "single_front",
            baseDodge: 0.22,
            bonusAtk: 14,
            bonusDef: 2,
            bonusHp: 22,
            bonusEnergy: 14,
            bonusSpeed: 0.08,
            bonusAtkSpeed: 0.16,
            bonusSkillHaste: 0.06,
            levelGrowth: { hp: 19, atk: 7, def: 2, energy: 2 },
            special: "Ayunan pedang ganda (+16% AtkSpd, +8% SPD)",
            counterHint: "Attacker • Unggul vs Balance (+35%) • Rentan vs Defender (-20%)",
            tierUpgradePerStep: {
                hp: 34,
                atk: 13,
                def: 2,
                energy: 10,
                atkSpeedBonus: 0.05,
                skillHasteBonus: 0.03,
                forwardBonusPx: 10,
                lateralBonusPx: 8,
                pierceCount: 1,
                attackDesc: "Jangkauan tebasan lebih lebar & menembus target berdempet",
            },
            skill: {
                id: "skill-tebasan-kilat",
                name: "Tebasan Kilat",
                cooldown: 6.5,
                energyCost: 7,
                desc: "3x tebasan cepat beruntun + dorongan kecepatan sesaat.",
            },
            secondarySkill: {
                id: "skill-belati-bayangan",
                name: "Belati Bayangan",
                archetype: "ranged-debuff",
                unlockTier: 2,
                cooldown: 9.5,
                energyCost: 10,
                desc: "Lempar 2 belati bayangan penembus (6 grid, 110% ATK) yang meretakkan DEF -35% & meracuni musuh.",
            },
        },
        "shield-sword": {
            id: "shield-sword",
            name: "Ksatria Pedang Berperisai",
            role: "defender",
            roleLabel: "Defender",
            icon: "shield",
            desc: "Pedang kokoh dan perisai baja! Ketahanan tinggi, kebal efek serangan musuh, dan tangkis serangan.",
            attackCooldown: 355,
            attackRange: 1,
            attackArea: "single_front",
            baseDodge: 0.08,
            bonusAtk: 7,
            bonusDef: 12,
            bonusHp: 72,
            bonusEnergy: 10,
            bonusSpeed: 0,
            bonusAtkSpeed: 0.04,
            bonusSkillHaste: 0.06,
            levelGrowth: { hp: 32, atk: 4, def: 6, energy: 2 },
            parryChance: 0.24,
            statusImmune: true,
            special: "Kebal racun/slow/lumpuh & 24% tangkis serangan",
            counterHint: "Defender • Unggul vs Attacker (+35%) • Rentan vs Balance (-20%)",
            tierUpgradePerStep: {
                hp: 68,
                atk: 8,
                def: 8,
                energy: 8,
                atkSpeedBonus: 0.03,
                skillHasteBonus: 0.03,
                parryBonus: 0.03,
                forwardBonusPx: 8,
                lateralBonusPx: 10,
                pierceCount: 1,
                attackDesc: "Hantaman perisai meluas & peluang tangkis meningkat",
            },
            skill: {
                id: "skill-benteng-cahaya",
                name: "Benteng Cahaya",
                cooldown: 8.0,
                energyCost: 8,
                desc: "Kebal & pantul 50% ATK penyerang selama 3.2d + dorong musuh sekitar.",
            },
            secondarySkill: {
                id: "skill-sumpah-pelindung",
                name: "Sumpah Pelindung",
                archetype: "team-heal-buff",
                unlockTier: 2,
                cooldown: 12.0,
                energyCost: 11,
                desc: "Aura penyembuh murni tim: pulih +28% HP Maks, +20 Energi, hapus semua debuff & +35% DEF selama 5 detik.",
            },
        },
        "great-sword": {
            id: "great-sword",
            name: "Ksatria Pedang Besar",
            role: "attacker",
            roleLabel: "Attacker",
            icon: "sword",
            desc: "Pedang raksasa pemotong rimba! Ayunan luas mencakup 3 grid menyamping dengan daya serang tinggi.",
            attackCooldown: 390,
            attackRange: 1,
            attackArea: "sweep_3_lateral",
            baseDodge: 0.10,
            bonusAtk: 26,
            bonusDef: 4,
            bonusHp: 32,
            bonusEnergy: 10,
            bonusSpeed: 0.02,
            bonusAtkSpeed: 0.02,
            bonusSkillHaste: 0.08,
            levelGrowth: { hp: 21, atk: 8, def: 3, energy: 1 },
            special: "Ayunan luas 3 grid menyamping & burst ATK terkuat",
            counterHint: "Attacker • Unggul vs Balance (+35%) • Rentan vs Defender (-20%)",
            tierUpgradePerStep: {
                hp: 40,
                atk: 16,
                def: 3,
                energy: 8,
                atkSpeedBonus: 0.03,
                skillHasteBonus: 0.04,
                forwardBonusPx: 12,
                lateralBonusPx: 16,
                pierceCount: 2,
                attackDesc: "Radius ayunan pedang raksasa makin luas & dorongan kuat",
            },
            skill: {
                id: "skill-gelombang-gempa",
                name: "Gelombang Gempa",
                cooldown: 7.5,
                energyCost: 9,
                desc: "Hantaman gelombang tanah luas (165% ATK) & hentikan musuh 2 detik.",
            },
            secondarySkill: {
                id: "skill-amarah-baja",
                name: "Amarah Baja Rimba",
                archetype: "self-buff",
                unlockTier: 2,
                cooldown: 11.5,
                energyCost: 11,
                desc: "Mode Amukan 5.5 detik: +40% ATK, +35% AtkSpd, kebal CC & +10% Lifesteal tebasan.",
            },
        },
        "spear-sword": {
            id: "spear-sword",
            name: "Ksatria Pedang Tongkat",
            role: "balance",
            roleLabel: "Balance",
            icon: "sword",
            desc: "Pedang bertongkat panjang serba guna! Tusukan lurus 3 grid dengan pertumbuhan HP, ATK, DEF seimbang.",
            attackCooldown: 350,
            attackRange: 3,
            attackArea: "line_3_forward",
            baseDodge: 0.15,
            bonusAtk: 15,
            bonusDef: 7,
            bonusHp: 48,
            bonusEnergy: 18,
            bonusSpeed: 0.05,
            bonusAtkSpeed: 0.1,
            bonusSkillHaste: 0.08,
            levelGrowth: { hp: 27, atk: 6, def: 5, energy: 2 },
            special: "Tusukan lurus 3 grid & stat seimbang (+10% AtkSpd)",
            counterHint: "Balance • Unggul vs Defender (+35%) • Rentan vs Attacker (-20%)",
            tierUpgradePerStep: {
                hp: 52,
                atk: 12,
                def: 5,
                energy: 10,
                atkSpeedBonus: 0.04,
                skillHasteBonus: 0.04,
                forwardBonusPx: 22,
                lateralBonusPx: 6,
                pierceCount: 2,
                attackDesc: "Tusukan memanjang & menembus barisan musuh di depan",
            },
            skill: {
                id: "skill-tombak-badai",
                name: "Tombak Badai",
                cooldown: 7.0,
                energyCost: 7,
                desc: "Tembakan tombak energi menembus seluruh musuh hingga 4.5 grid.",
            },
            secondarySkill: {
                id: "skill-terjangan-kilat",
                name: "Terjangan Kilat Tombak",
                archetype: "mobility-dash",
                unlockTier: 2,
                cooldown: 10.0,
                energyCost: 10,
                desc: "Melesat menembus jalur 4.5 grid (165% ATK) melumpuhkan musuh 1.8d + Perisai Angin 18% HP.",
            },
        },
        archer: {
            id: "archer",
            name: "Ksatria Pemanah",
            role: "attacker",
            roleLabel: "Attacker",
            icon: "bolt",
            desc: "Busur panah rimbun! Tembakan panah 3 sampai 10 grid dengan kelincahan dan kapasitas energi tinggi.",
            attackCooldown: 340,
            attackRange: 10,
            minRange: 3,
            attackArea: "projectile_arrow",
            baseDodge: 0.20,
            baseAccuracy: 0.88,
            accuracyPerTier: 0.03,
            bonusAtk: 16,
            bonusDef: 2,
            bonusHp: 18,
            bonusEnergy: 22,
            bonusSpeed: 0.08,
            bonusAtkSpeed: 0.14,
            bonusSkillHaste: 0.08,
            levelGrowth: { hp: 18, atk: 7, def: 2, energy: 3 },
            aggroOnHit: true,
            special: "Panah 3-10 grid (+14% AtkSpd, +8% SPD)",
            counterHint: "Attacker • Unggul vs Balance (+35%) • Rentan vs Defender (-20%)",
            tierUpgradePerStep: {
                hp: 30,
                atk: 14,
                def: 2,
                energy: 12,
                atkSpeedBonus: 0.04,
                skillHasteBonus: 0.04,
                forwardBonusPx: 28,
                lateralBonusPx: 6,
                pierceCount: 1,
                attackDesc: "Panah menembus target berbaris & jangkauan tembak lebih jauh",
            },
            skill: {
                id: "skill-hujan-panah",
                name: "Hujan Panah",
                cooldown: 6.5,
                energyCost: 7,
                desc: "Lepaskan 3 panah kipas menyebar jangkauan 10 grid sekaligus.",
            },
            secondarySkill: {
                id: "skill-lompatan-jerat",
                name: "Lompatan Jerat Akar",
                archetype: "escape-trap",
                unlockTier: 2,
                cooldown: 10.0,
                energyCost: 10,
                desc: "Menaruh jebakan jerat akar (125% ATK + Root 2.5d), melompat mundur 3 grid & +30% Speed 3d.",
            },
        },
        "mage-staff": {
            id: "mage-staff",
            name: "Ksatria Penyihir Tongkat",
            role: "attacker",
            roleLabel: "Attacker",
            icon: "wand",
            desc: "Pengendali sihir aether! Menembakkan bola sihir jarak menengah (2-6 grid) yang meledak melukai musuh sekitar.",
            attackCooldown: 365,
            attackRange: 6,
            minRange: 2,
            attackArea: "projectile_magic_aoe",
            baseDodge: 0.14,
            baseAccuracy: 0.90,
            accuracyPerTier: 0.03,
            bonusAtk: 20,
            bonusDef: 2,
            bonusHp: 20,
            bonusEnergy: 32,
            bonusSpeed: 0.04,
            bonusAtkSpeed: 0.08,
            bonusSkillHaste: 0.14,
            levelGrowth: { hp: 18, atk: 8, def: 2, energy: 4 },
            aggroOnHit: true,
            special: "Bola sihir 2-6 grid AoE & +14% Haste Skill",
            counterHint: "Attacker • Unggul vs Balance (+35%) • Rentan vs Defender (-20%)",
            tierUpgradePerStep: {
                hp: 32,
                atk: 15,
                def: 2,
                energy: 14,
                atkSpeedBonus: 0.04,
                skillHasteBonus: 0.04,
                forwardBonusPx: 24,
                lateralBonusPx: 10,
                pierceCount: 1,
                attackDesc: "Radius ledakan bola sihir & jangkauan mantra meluas",
            },
            skill: {
                id: "skill-ledakan-bintang",
                name: "Ledakan Bintang",
                cooldown: 7.0,
                energyCost: 8,
                desc: "Tembak bola sihir peledak AoE (175% ATK) yang membingungkan musuh 1.5 detik.",
            },
            secondarySkill: {
                id: "skill-medan-gravitasi",
                name: "Medan Gravitasi Aether",
                archetype: "zone-control",
                unlockTier: 2,
                cooldown: 11.5,
                energyCost: 12,
                desc: "Zona gravitasi 4.5 detik: menarik & memperlambat musuh -45%, DoT Aether + pulih +3 Energi/d di dekatnya.",
            },
        },
        "scythe-blade": {
            id: "scythe-blade",
            name: "Ksatria Sabit Bulan",
            role: "balance",
            roleLabel: "Balance",
            icon: "scythe",
            desc: "Petarung sabit lengkung tangkas! Setiap tebasan menyerap sebagian kerusakan menjadi pemulihan HP.",
            attackCooldown: 365,
            attackRange: 2,
            attackArea: "arc_wide_lifesteal",
            baseDodge: 0.16,
            lifestealRatio: 0.09,
            bonusAtk: 13,
            bonusDef: 6,
            bonusHp: 44,
            bonusEnergy: 16,
            bonusSpeed: 0.05,
            bonusAtkSpeed: 0.08,
            bonusSkillHaste: 0.09,
            levelGrowth: { hp: 26, atk: 6, def: 5, energy: 2 },
            special: "Tebasan sabit lebar + serap 9% DMG jadi HP",
            counterHint: "Balance • Unggul vs Defender (+35%) • Rentan vs Attacker (-20%)",
            tierUpgradePerStep: {
                hp: 50,
                atk: 11,
                def: 5,
                energy: 10,
                atkSpeedBonus: 0.04,
                skillHasteBonus: 0.04,
                forwardBonusPx: 12,
                lateralBonusPx: 14,
                pierceCount: 2,
                attackDesc: "Sabit rembulan makin lebar & serapan HP meningkat",
            },
            skill: {
                id: "skill-sabit-rembulan",
                name: "Sabit Rembulan",
                cooldown: 7.0,
                energyCost: 8,
                desc: "Tebasan sabit melingkar 360° (145% ATK) & serap +14% DMG memulihkan HP.",
            },
            secondarySkill: {
                id: "skill-kutukan-gerhana",
                name: "Kutukan Gerhana",
                archetype: "mid-debuff",
                unlockTier: 2,
                cooldown: 10.5,
                energyCost: 10,
                desc: "Gelombang kutukan 5 grid (95% ATK): -35% ATK musuh, +30% DMG diterima 5d & serap +15–24 Energi.",
            },
        },
        "hammer-guardian": {
            id: "hammer-guardian",
            name: "Ksatria Palu Bastion",
            role: "defender",
            roleLabel: "Defender",
            icon: "hammer",
            desc: "Pelindung berbaju zirah terkuat! Palu berat berpeluang melumpuhkan musuh serta memberi perisai tim.",
            attackCooldown: 410,
            attackRange: 1,
            attackArea: "smash_stun",
            baseDodge: 0.07,
            parryChance: 0.16,
            stunChance: 0.2,
            bonusAtk: 9,
            bonusDef: 14,
            bonusHp: 82,
            bonusEnergy: 12,
            bonusSpeed: 0,
            bonusAtkSpeed: 0,
            bonusSkillHaste: 0.07,
            levelGrowth: { hp: 34, atk: 4, def: 7, energy: 2 },
            special: "Palu 20% stun + 16% tangkis + Perisai Bastion tim",
            counterHint: "Defender • Unggul vs Attacker (+35%) • Rentan vs Balance (-20%)",
            tierUpgradePerStep: {
                hp: 74,
                atk: 8,
                def: 9,
                energy: 10,
                atkSpeedBonus: 0.03,
                skillHasteBonus: 0.03,
                parryBonus: 0.03,
                forwardBonusPx: 10,
                lateralBonusPx: 12,
                pierceCount: 1,
                attackDesc: "Gelombang palu meluas & perisai bastion tim makin tebal",
            },
            skill: {
                id: "skill-perisai-bastion",
                name: "Perisai Bastion",
                cooldown: 8.5,
                energyCost: 8,
                desc: "Beri perisai serap 22% HP maks untuk tim (6d) + hentakan palu root 1.8 detik.",
            },
            secondarySkill: {
                id: "skill-palu-bumerang",
                name: "Palu Bumerang Guntur",
                archetype: "boomerang-taunt",
                unlockTier: 2,
                cooldown: 10.5,
                energyCost: 11,
                desc: "Lempar palu bumerang 6.5 grid (115% ATK pergi & pulang), memancing aggro (Taunt) & Paralyze 1.5d.",
            },
        },
    },

    getClassLevelBaseStats(weaponClass, charLevel = 1, evolved = false) {
        const lvl = Math.max(1, Math.floor(Number(charLevel) || 1));
        const evo = weaponClass && this.PLAYER_EVOLUTIONS ? this.PLAYER_EVOLUTIONS[weaponClass] : null;
        if (!evolved || !evo) {
            const baseUps = Math.max(0, lvl - 1);
            return {
                hp: 100 + baseUps * 18,
                atk: 14 + baseUps * 4,
                def: 4 + baseUps * 3,
                energy: 100,
            };
        }
        const g = evo.levelGrowth || { hp: 24, atk: 5, def: 4, energy: 2 };
        const preUps = 14;
        const postUps = Math.max(0, lvl - 15);
        return {
            hp: 100 + preUps * 18 + postUps * (g.hp || 24),
            atk: 14 + preUps * 4 + postUps * (g.atk || 5),
            def: 4 + preUps * 3 + postUps * (g.def || 4),
            energy: 100 + postUps * (g.energy || 0),
        };
    },

    getEvolutionTierBonus(weaponClass, evoTier = 1) {
        const evo = weaponClass ? this.PLAYER_EVOLUTIONS[weaponClass] : null;
        const tier = Math.max(1, Math.floor(Number(evoTier) || 1));
        if (!evo) {
            return {
                tier: 0,
                hp: 0,
                atk: 0,
                def: 0,
                energy: 0,
                speedBonus: 0,
                atkSpeedBonus: 0,
                skillHasteBonus: 0,
                parryBonus: 0,
                forwardBonusPx: 0,
                lateralBonusPx: 0,
                pierceCount: 0,
            };
        }
        const extraSteps = Math.max(0, tier - 1);
        const step = evo.tierUpgradePerStep || {};
        return {
            tier,
            hp: (evo.bonusHp || 0) + extraSteps * (step.hp || 40),
            atk: (evo.bonusAtk || 0) + extraSteps * (step.atk || 12),
            def: (evo.bonusDef || 0) + extraSteps * (step.def || 3),
            energy: (evo.bonusEnergy || 0) + extraSteps * (step.energy || 8),
            speedBonus: Number((evo.bonusSpeed || 0).toFixed(4)),
            atkSpeedBonus: Number(((evo.bonusAtkSpeed || 0) + extraSteps * (step.atkSpeedBonus || 0)).toFixed(4)),
            skillHasteBonus: Number(((evo.bonusSkillHaste || 0) + extraSteps * (step.skillHasteBonus || 0)).toFixed(4)),
            parryBonus: Number((extraSteps * (step.parryBonus || 0)).toFixed(4)),
            forwardBonusPx: extraSteps * (step.forwardBonusPx || 0),
            lateralBonusPx: extraSteps * (step.lateralBonusPx || 0),
            pierceCount: extraSteps > 0 ? Math.min(4, extraSteps * (step.pierceCount || 1)) : 0,
        };
    },

    getEvolutionSkillSpec(weaponClass, evoTier = 1, slot = 1) {
        const evo = weaponClass ? this.PLAYER_EVOLUTIONS[weaponClass] : null;
        if (!evo) return null;
        const tier = Math.max(1, Math.floor(Number(evoTier) || 1));
        const extraSteps = Math.max(0, tier - 1);
        if (slot === 2) {
            const baseSkill2 = evo.secondarySkill;
            if (!baseSkill2 || tier < (baseSkill2.unlockTier || 2)) return null;
            const tierAboveUnlock = Math.max(0, tier - (baseSkill2.unlockTier || 2));
            return {
                ...baseSkill2,
                slot: 2,
                tier,
                powerMult: Number((1 + tierAboveUnlock * 0.25).toFixed(2)),
                cooldown: Math.max(5.5, Number((baseSkill2.cooldown - tierAboveUnlock * 0.6).toFixed(2))),
                rangeBonusPx: tierAboveUnlock * 24,
                extraCount: tierAboveUnlock >= 1 ? 2 : 0,
            };
        }
        const baseSkill1 = evo.skill;
        if (!baseSkill1) return null;
        return {
            ...baseSkill1,
            slot: 1,
            tier,
            powerMult: Number((1 + extraSteps * 0.22).toFixed(2)),
            cooldown: Math.max(3.8, Number((baseSkill1.cooldown - extraSteps * 0.45).toFixed(2))),
            rangeBonusPx: extraSteps * 20,
            extraCount: tier >= 3 ? 2 : 0,
        };
    },

    /**
     * Enemy visuals progress through three evolution milestones (5 tiers of 3 stages each).
     */
    ENEMY_EVOLUTION_STAGES: [
        {
            stage: 0,
            name: "Desain Awal",
            renderScale: 1.0,
            spriteFolderSuffix: "",
        },
        {
            stage: 1,
            name: "Evolusi 1",
            renderScale: 1.08,
            spriteFolderSuffix: "-evo1",
        },
        {
            stage: 2,
            name: "Evolusi 2",
            renderScale: 1.16,
            spriteFolderSuffix: "-evo2",
        },
    ],

    PLAYER_EXP_BASE: 90,
    PLAYER_EXP_GROWTH: 1.29,
    ENEMY_TIER_STAGE_SPAN: 3,
    _scaledEnemyCache: new Map(),

    getEnemyTierInfo(stageNumber = 1) {
        const stage = Math.max(1, Number(stageNumber) || 1);
        const span = Math.max(1, this.ENEMY_TIER_STAGE_SPAN || 3);
        const rawTier = Math.floor((stage - 1) / span);
        const cycleTier = (rawTier % 5) + 1;
        const evoStage = Math.min(2, Math.floor(rawTier / 5));
        const cycleLength = span * 5;
        const isBossStage = stage >= cycleLength && stage % cycleLength === 0;
        return {
            rawTier,
            cycleTier,
            evoStage,
            isBossStage,
        };
    },

    buildEnemySpecialAbility(enemyType, evoStage, isBoss = false) {
        const effectiveEvo = isBoss ? Math.max(1, evoStage) : evoStage;
        if (effectiveEvo <= 0) return null;

        if (effectiveEvo === 1) {
            if (enemyType === "slime-rimba") {
                return {
                    type: "wide_slam_root",
                    name: "Hentakan Lendir",
                    desc: "Serangan lendir melebar & memperlambat serangan ksatria",
                    area: "wide_3x2",
                    effect: "slow_attack",
                    duration: 2.6,
                    cooldown: isBoss ? 5.6 : 6.8,
                };
            }
            if (enemyType === "goblin-pencuri") {
                return {
                    type: "throw_rock_dizzy",
                    name: "Lemparan Batu",
                    desc: "Proyektil batu jarak 2-8 grid",
                    minRange: 2.2,
                    maxRange: 8,
                    effect: isBoss ? "dizzy" : "none",
                    duration: isBoss ? 1.8 : 0,
                    cooldown: isBoss ? 5.8 : 7.0,
                };
            }
            if (enemyType === "golem-akar") {
                return {
                    type: "root_thrust_paralyze",
                    name: "Serangan Sulur Akar",
                    desc: "Menyerang lewat sulur akar hingga 3 grid lurus",
                    range: 3,
                    effect: "root",
                    duration: isBoss ? 1.4 : 1.0,
                    cooldown: isBoss ? 5.8 : 7.2,
                };
            }
            if (enemyType === "werewolf-rimba") {
                return {
                    type: "wolf_lunge",
                    name: "Terjangan Cakar",
                    desc: "Menerjang cepat ke arah ksatria & melukai tajam",
                    range: 3,
                    effect: "poison",
                    duration: isBoss ? 2.8 : 2.2,
                    cooldown: isBoss ? 5.4 : 6.6,
                };
            }
            if (enemyType === "hyena-liar") {
                return {
                    type: "hyena_cripple_bite",
                    name: "Gigitan Pincang",
                    desc: "Gigitan cepat yang memperlambat ayunan pedang",
                    effect: "slow_attack",
                    duration: isBoss ? 2.8 : 2.2,
                    cooldown: isBoss ? 5.2 : 6.5,
                };
            }
            if (enemyType === "elang-rimba") {
                return {
                    type: "eagle_dive",
                    name: "Tukikan Bulu Angin",
                    desc: "Menembakkan bulu angin tajam melintasi sungai & tebing",
                    minRange: 1.8,
                    maxRange: 7.5,
                    effect: isBoss ? "dizzy" : "none",
                    duration: isBoss ? 1.8 : 0,
                    cooldown: isBoss ? 5.4 : 6.8,
                };
            }
            if (enemyType === "buaya-rawa") {
                return {
                    type: "croc_jaw_clamp",
                    name: "Rahang Pengunci Rawa",
                    desc: "Menyergap dari tepi air & menahan langkah ksatria",
                    effect: "root",
                    duration: isBoss ? 1.4 : 1.0,
                    cooldown: isBoss ? 5.6 : 6.8,
                };
            }
        }

        if (enemyType === "slime-rimba") {
            return {
                type: "wide_slam_root",
                name: "Lendir Pengikat",
                desc: "Serangan melebar & hentikan langkah sementara",
                area: "wide_3x2",
                effect: "root",
                duration: isBoss ? 1.8 : 1.4,
                cooldown: isBoss ? 5.2 : 6.2,
            };
        }
        if (enemyType === "goblin-pencuri") {
            return {
                type: "throw_rock_dizzy",
                name: "Lemparan Batu Pusing",
                desc: "Proyektil batu 2-10 grid & serangan pemain meleset",
                minRange: 2.2,
                maxRange: 10,
                effect: "dizzy",
                duration: isBoss ? 2.5 : 2.0,
                cooldown: isBoss ? 5.4 : 6.4,
            };
        }
        if (enemyType === "golem-akar") {
            return {
                type: "root_thrust_paralyze",
                name: "Sulur Kelumpuhan",
                desc: "Sulur akar 3 grid lurus & hentikan ksatria sejenak",
                range: 3,
                effect: "paralyze",
                duration: isBoss ? 1.5 : 1.2,
                cooldown: isBoss ? 5.8 : 6.8,
            };
        }
        if (enemyType === "werewolf-rimba") {
            return {
                type: "wolf_lunge",
                name: "Terjangan Bulan Merah",
                desc: "Menerjang cepat dengan cakar tajam berdarah",
                range: 3.5,
                effect: "poison",
                duration: isBoss ? 3.5 : 2.8,
                cooldown: isBoss ? 5.0 : 6.0,
            };
        }
        if (enemyType === "hyena-liar") {
            return {
                type: "hyena_cripple_bite",
                name: "Taring Kawanan Liar",
                desc: "Gigitan ganas memperlambat gerakan serangan",
                effect: "slow_attack",
                duration: isBoss ? 3.2 : 2.6,
                cooldown: isBoss ? 4.8 : 6.0,
            };
        }
        if (enemyType === "elang-rimba") {
            return {
                type: "eagle_dive",
                name: "Tombak Bulu Badai",
                desc: "Bulu angin cepat jarak 2-8.5 grid menembus sungai & bukit",
                minRange: 1.8,
                maxRange: 8.5,
                effect: "dizzy",
                duration: isBoss ? 2.2 : 1.6,
                cooldown: isBoss ? 5.0 : 6.2,
            };
        }
        if (enemyType === "buaya-rawa") {
            return {
                type: "croc_jaw_clamp",
                name: "Cengkeraman Air Dalam",
                desc: "Menahan langkah dari air & membanting keras",
                effect: "root",
                duration: isBoss ? 1.6 : 1.2,
                cooldown: isBoss ? 5.4 : 6.4,
            };
        }
        return null;
    },

    buildEnemyUltimateSkill(enemyType, evoStage = 0, isBoss = false) {
        if (!isBoss && evoStage < 2) return null;
        if (enemyType === "slime-rimba") {
            return {
                id: "enemy-skill-belah-lendir",
                type: "slime_nova_area",
                name: isBoss ? "Ledakan Lendir Raja" : "Belah Lendir Area",
                radius: isBoss ? 106 : 90,
                telegraphMs: 800,
                damageMult: isBoss ? 1.2 : 1.05,
                effect: "slow_attack",
                duration: isBoss ? 3.2 : 2.6,
                cooldown: isBoss ? 9.5 : 11.8,
            };
        }
        if (enemyType === "goblin-pencuri") {
            return {
                id: "enemy-skill-hujan-batu",
                type: "goblin_rock_barrage",
                name: isBoss ? "Rentetan Batu Kapten" : "Hujan Batu Kipas",
                projectileCount: isBoss ? 5 : 3,
                spreadDeg: 22,
                telegraphMs: 800,
                damageMult: isBoss ? 1.1 : 0.95,
                effect: "dizzy",
                duration: isBoss ? 2.4 : 1.8,
                cooldown: isBoss ? 9.6 : 12.0,
            };
        }
        if (enemyType === "golem-akar") {
            return {
                id: "enemy-skill-gempa-sulur",
                type: "golem_quake_roots",
                name: isBoss ? "Gempa Akar Penjaga" : "Gempa Sulur 4 Arah",
                range: isBoss ? 148 : 122,
                telegraphMs: 800,
                damageMult: isBoss ? 1.2 : 1.05,
                shieldDuration: isBoss ? 3.2 : 2.4,
                effect: "root",
                duration: isBoss ? 1.6 : 1.2,
                cooldown: isBoss ? 10.2 : 12.6,
            };
        }
        if (enemyType === "werewolf-rimba") {
            return {
                id: "enemy-skill-lolongan-bulan",
                type: "wolf_howl_frenzy",
                name: isBoss ? "Amukan Raja Serigala" : "Lolongan Cakar Bulan",
                radius: isBoss ? 102 : 86,
                telegraphMs: 750,
                damageMult: isBoss ? 1.22 : 1.08,
                effect: "poison",
                duration: isBoss ? 3.4 : 2.6,
                cooldown: isBoss ? 9.2 : 11.4,
            };
        }
        if (enemyType === "hyena-liar") {
            return {
                id: "enemy-skill-serbuan-kawanan",
                type: "hyena_pack_rush",
                name: isBoss ? "Serbuan Alfa Hyena" : "Terkaman Kawanan",
                radius: isBoss ? 96 : 82,
                telegraphMs: 750,
                damageMult: isBoss ? 1.16 : 1.04,
                effect: "slow_attack",
                duration: isBoss ? 3.2 : 2.5,
                cooldown: isBoss ? 9.4 : 11.6,
            };
        }
        if (enemyType === "elang-rimba") {
            return {
                id: "enemy-skill-badai-bulu",
                type: "eagle_gale_feathers",
                name: isBoss ? "Badai Langit Raja Elang" : "Hujan Bulu Angin",
                projectileCount: isBoss ? 5 : 3,
                telegraphMs: 750,
                damageMult: isBoss ? 1.12 : 0.98,
                effect: "dizzy",
                duration: isBoss ? 2.2 : 1.6,
                cooldown: isBoss ? 9.4 : 11.8,
            };
        }
        if (enemyType === "buaya-rawa") {
            return {
                id: "enemy-skill-gelombang-rawa",
                type: "croc_tidal_surge",
                name: isBoss ? "Tsunami Raja Rawa" : "Hempasan Gelombang Rawa",
                radius: isBoss ? 108 : 92,
                telegraphMs: 780,
                damageMult: isBoss ? 1.2 : 1.06,
                shieldDuration: isBoss ? 3.0 : 2.2,
                effect: "root",
                duration: isBoss ? 1.6 : 1.2,
                cooldown: isBoss ? 9.8 : 12.2,
            };
        }
        return null;
    },

    getEstimatedPlayerBaseline(stageNumber = 1) {
        const stage = Math.max(1, Number(stageNumber) || 1);
        const estHp = stage <= 18 ? 115 + stage * 22 : 510 + (stage - 18) * 16.5;
        const estDef = stage <= 18 ? 5 + stage * 2.7 : 54 + (stage - 18) * 1.4;
        return { hp: estHp, def: estDef };
    },

    /**
     * Get scaled enemy stats and EXP yields progressive every 3 stages.
     * Balances Stage 10+ progression so enemies stay challenging against upgraded heroes without upper-stage stat spikes.
     */
    getScaledEnemy(enemyType, stageNumber = 1, difficultyStars = 1) {
        const stage = Math.max(1, Number(stageNumber) || 1);
        const span = Math.max(1, this.ENEMY_TIER_STAGE_SPAN || 3);
        const tierInfo = this.getEnemyTierInfo(stage);
        const rawTier = tierInfo.rawTier;
        const cycleTier = tierInfo.cycleTier;
        const evoStage = tierInfo.evoStage;
        const clampedDiff = Math.max(1, Math.min(5, Number(difficultyStars) || 1));
        const cacheKey = `${enemyType || "slime-rimba"}_${stage}_${clampedDiff}`;
        if (this._scaledEnemyCache && this._scaledEnemyCache.has(cacheKey)) {
            return { ...this._scaledEnemyCache.get(cacheKey) };
        }

        const base = this.ENEMY_CATALOG[enemyType] || this.ENEMY_CATALOG["slime-rimba"];
        const diffMult = 1 + (clampedDiff - 1) * 0.11;
        const evoVisual = this.ENEMY_EVOLUTION_STAGES[evoStage] || this.ENEMY_EVOLUTION_STAGES[0];
        const evolutionBase =
            evoStage === 0
                ? { hp: base.baseHp, atk: base.baseAtk, def: base.baseDef }
                : (() => {
                      const checkpointRawTier = evoStage * 5 - 1;
                      const checkpoint = this.getScaledEnemy(enemyType, checkpointRawTier * span + 1, clampedDiff);
                      return { hp: checkpoint.maxHp, atk: checkpoint.atk, def: checkpoint.def };
                  })();

        const isGolem = enemyType === "golem-akar";
        const isGoblin = enemyType === "goblin-pencuri";
        const isSlime = enemyType === "slime-rimba";
        const isWerewolf = enemyType === "werewolf-rimba";
        const isHyena = enemyType === "hyena-liar";
        const isElang = enemyType === "elang-rimba";
        const isBuaya = enemyType === "buaya-rawa";

        const hpSignature = isGolem || isBuaya || isSlime || isHyena;
        const atkSignature = isGoblin || isWerewolf || isElang;
        const defSignature = isGolem || isBuaya || isSlime;

        const extraCycle = Math.max(0, Math.floor(rawTier / 5) - 2);
        const cycleDampen = 1 + Math.sqrt(extraCycle) * 0.12;
        const evoGenMult = (evoStage === 0 ? 1.0 : evoStage === 1 ? 1.24 : 1.4) * cycleDampen;
        const evoSpecMult = (evoStage === 0 ? 1.0 : evoStage === 1 ? 1.46 : 1.66) * (1 + Math.sqrt(extraCycle) * 0.14);

        const dampedTier = rawTier <= 5 ? rawTier : 5 + Math.pow(rawTier - 5, 0.72) * 1.02;
        const defDampedTier = rawTier / (1 + rawTier * 0.068);

        // Smooth Stage > 10 ramp keeps Stage 1-10 crisp while closing the gap vs upgraded heroes in Stage 11+
        const st10Ramp = Math.min(1, Math.max(0, (stage - 10) / 8));
        const hpStageBoost = 1 + st10Ramp * 0.45;
        const atkStageBoost = 1 + st10Ramp * 0.42;
        const defStageBoost = 1 + st10Ramp * 0.14;

        const rawHp =
            (base.baseHp + dampedTier * (hpSignature ? 6.1 : 3.4)) *
            (1 + dampedTier * (hpSignature ? 0.29 : 0.22)) *
            (hpSignature ? evoSpecMult : evoGenMult) *
            hpStageBoost *
            diffMult;
        const atkBase = base.baseAtk + (isSlime ? 0.6 * st10Ramp : isGoblin ? 2.0 * st10Ramp : 0);
        const rawAtk =
            (atkBase + dampedTier * (atkSignature ? 0.85 : 0.72)) *
            (1 + dampedTier * (atkSignature ? 0.145 : 0.12)) *
            (atkSignature ? evoSpecMult : evoGenMult) *
            atkStageBoost *
            diffMult;
        const rawDef =
            (base.baseDef + defDampedTier * (defSignature ? 0.68 : 0.34)) *
            (1 + defDampedTier * (defSignature ? 0.19 : 0.12)) *
            (defSignature ? Math.min(1.48, evoSpecMult) : Math.min(1.3, evoGenMult)) *
            defStageBoost *
            Math.min(1.28, diffMult);

        const maxHp = Math.max(evolutionBase.hp, Math.round(rawHp));
        const atk = Math.max(evolutionBase.atk, Math.round(rawAtk));
        const def = Math.max(evolutionBase.def, Math.round(rawDef));

        const expMult = (1 + rawTier * 0.42) * (evoStage === 0 ? 1.0 : evoStage === 1 ? 1.55 : 2.25);
        let speedMult = 1.0;
        let attackCooldownMult = 1.0;
        let attackEffect = null;

        if (evoStage === 1) {
            if (isSlime || isHyena) {
                attackEffect = { type: "slow_attack", duration: 2.6, desc: "Memperlambat jeda serangan" };
            } else if (isGoblin || isWerewolf) {
                speedMult = 1.12;
                attackCooldownMult = 0.9;
                attackEffect = { type: "poison", dps: 2, duration: 3.0, desc: isWerewolf ? "Luka cakar bertahap" : "Racun bertahap" };
            } else if (isElang) {
                speedMult = 1.14;
                attackCooldownMult = 0.88;
                attackEffect = { type: "slow_attack", duration: 2.2, desc: "Terpaan angin kencang" };
            } else if (isGolem || isBuaya) {
                attackEffect = { type: "knockback", distance: 1, desc: isBuaya ? "Bantingan ekor rawa" : "Terlempar ke belakang" };
            }
        } else if (evoStage >= 2) {
            if (isSlime || isHyena) {
                attackEffect = { type: "slow_attack", duration: 3.4, desc: "Memperlambat jeda serangan" };
            } else if (isGoblin || isWerewolf) {
                speedMult = 1.2;
                attackCooldownMult = 0.82;
                attackEffect = { type: "poison", dps: 3, duration: 3.5, desc: isWerewolf ? "Luka cakar bertahap" : "Racun bertahap" };
            } else if (isElang) {
                speedMult = 1.22;
                attackCooldownMult = 0.8;
                attackEffect = { type: "slow_attack", duration: 3.0, desc: "Badai bulu memperlambat gerak" };
            } else if (isGolem || isBuaya) {
                attackEffect = { type: "knockback", distance: 1, desc: isBuaya ? "Bantingan ekor rawa" : "Terlempar ke belakang" };
            }
        }

        const specialAbility = this.buildEnemySpecialAbility(enemyType, evoStage, false);
        const ultimateSkill = this.buildEnemyUltimateSkill(enemyType, evoStage, false);
        const renderScale = cycleTier === 5 ? Math.max(evoVisual.renderScale, 1.18) : evoVisual.renderScale;
        const enemyDodge = Math.min(0.38, Number(((base.baseDodge || 0.1) + evoStage * 0.025).toFixed(4)));
        const enemyAccuracy = this.isProjectileEnemy(enemyType)
            ? Math.min(0.98, Number(((base.baseAccuracy || 0.8) + evoStage * 0.04).toFixed(4)))
            : null;
        const result = {
            type: enemyType,
            name: base.name,
            role: base.role || this.getEntityCombatRole(enemyType),
            habitat: base.habitat || "ground",
            flying: Boolean(base.flying),
            aquatic: Boolean(base.aquatic),
            amphibious: Boolean(base.amphibious),
            noHills: Boolean(base.noHills),
            stageTier: rawTier,
            cycleTier,
            evoStage,
            baseHp: evolutionBase.hp,
            baseAtk: evolutionBase.atk,
            baseDef: evolutionBase.def,
            bonusHp: maxHp - evolutionBase.hp,
            bonusAtk: atk - evolutionBase.atk,
            bonusDef: def - evolutionBase.def,
            dodge: enemyDodge,
            accuracy: enemyAccuracy,
            renderScale,
            tintVariant: cycleTier === 5,
            maxHp,
            hp: maxHp,
            atk,
            def,
            exp: Math.round(base.baseExp * expMult * diffMult),
            speed: base.speed * speedMult,
            attackCooldownMult,
            attackEffect,
            specialAbility,
            ultimateSkill,
            color: base.color,
        };
        if (this._scaledEnemyCache) {
            this._scaledEnemyCache.set(cacheKey, result);
        }
        return { ...result };
    },

    getScaledBossEnemy(enemyType, stageNumber = 15, difficultyStars = 1, playerMaxHp = null) {
        const clampedDiff = Math.max(1, Math.min(5, Number(difficultyStars) || 1));
        const diffMult = 1 + (clampedDiff - 1) * 0.11;
        const scaled = this.getScaledEnemy(enemyType, stageNumber, clampedDiff);
        const estPlayer = this.getEstimatedPlayerBaseline(stageNumber);
        const bossTitles = {
            "slime-rimba": "Raja Slime Rimba",
            "goblin-pencuri": "Kapten Goblin Batu",
            "golem-akar": "Golem Akar Penjaga",
            "werewolf-rimba": "Raja Werewolf Bulan",
            "hyena-liar": "Alfa Hyena Rimba",
            "elang-rimba": "Elang Badai Purba",
            "buaya-rawa": "Raja Buaya Rawa",
        };
        // Boss HP is 8x–16x regular enemy HP so Star 5 feels challenging without excessive HP sponge
        const effectivePlayerHp = Math.max(estPlayer.hp, Number(playerMaxHp) || 0);
        const bossMult = 8 + (clampedDiff - 1) * 1.6 + Math.min(2.0, (scaled.evoStage || 0) * 1.0);
        const minBossHp = Math.round(scaled.maxHp * 8);
        const maxBossHp = Math.round(scaled.maxHp * 16);
        const playerAdjustedHp = Math.round(effectivePlayerHp * (7 + (clampedDiff - 1) * 1.25));
        const bossHp = Math.max(
            minBossHp,
            Math.min(maxBossHp, Math.max(Math.round(scaled.maxHp * bossMult), playerAdjustedHp)),
        );
        const bossAtk = Math.max(
            Math.round(scaled.atk * 1.25),
            Math.round(estPlayer.def * 1.15 + estPlayer.hp * 0.11 * diffMult),
        );
        const bossDef = Math.max(Math.round(scaled.def * 1.35), Math.round(estPlayer.def * 1.05));
        return {
            ...scaled,
            isBoss: true,
            name: bossTitles[enemyType] || `Boss ${scaled.name}`,
            maxHp: bossHp,
            hp: bossHp,
            atk: bossAtk,
            def: bossDef,
            dodge: Math.min(0.32, Number(((scaled.dodge || 0.1) * 0.9).toFixed(4))),
            accuracy: scaled.accuracy != null ? Math.min(0.99, Number((scaled.accuracy + 0.04).toFixed(4))) : null,
            exp: Math.round(scaled.exp * 3.8),
            speed: scaled.speed * 1.06,
            attackCooldownMult: Math.min(0.9, scaled.attackCooldownMult || 1),
            renderScale: 1.55,
            specialAbility: this.buildEnemySpecialAbility(enemyType, scaled.evoStage, true),
            ultimateSkill: this.buildEnemyUltimateSkill(enemyType, scaled.evoStage, true),
        };
    },

    getPermanentUpgradeItemIds() {
        return Object.values(this.ITEM_CATALOG || {})
            .filter(item => item && item.type === "permanent" && item.id)
            .map(item => item.id);
    },

    getScaledMiniBossEnemy(enemyType, stageNumber = 10, difficultyStars = 1) {
        const clampedDiff = Math.max(1, Math.min(5, Number(difficultyStars) || 1));
        const scaled = this.getScaledEnemy(enemyType, stageNumber, clampedDiff);
        // Mini Boss HP is 3.5x-5.5x regular enemy HP at this stage
        const hpMult = 3.5 + (clampedDiff - 1) * 0.5;
        const miniHp = Math.max(Math.round(scaled.maxHp * 3.5), Math.round(scaled.maxHp * hpMult));
        return {
            ...scaled,
            isBoss: false,
            isMiniBoss: true,
            name: `Mini Boss ${scaled.name}`,
            maxHp: miniHp,
            hp: miniHp,
            atk: Math.round(scaled.atk * 1.15),
            def: Math.round(scaled.def * 1.2),
            exp: Math.round(scaled.exp * 2.4),
            speed: scaled.speed * 1.04,
            attackCooldownMult: Math.min(0.92, scaled.attackCooldownMult || 1),
            renderScale: 1.32,
            specialAbility: this.buildEnemySpecialAbility(enemyType, Math.max(1, scaled.evoStage || 0), false),
        };
    },

    /**
     * Endless Mode In-Session Shop Upgrades (Levels 1 to 10).
     * Upgrades are permanent for the active game session.
     */
    ENDLESS_SHOP_CATALOG: [
        {
            id: "appleBasket",
            name: "Kapasitas Keranjang Apel",
            category: "basket",
            icon: "apple",
            maxLevel: 10,
            baseCost: 3,
            calcCost: currentLevel => Math.round(3 + currentLevel * 3 + Math.pow(currentLevel, 1.35) * 2),
            bonusPerLevel: 2,
            getDesc: lvl => `Kapasitas keranjang: ${5 + (lvl + 1) * 2} buah apel (+2 apel).`,
        },
        {
            id: "bagCapacity",
            name: "Kapasitas Tas Petualang",
            category: "bag",
            icon: "backpack",
            maxLevel: 10,
            baseCost: 3,
            calcCost: currentLevel => Math.round(3 + currentLevel * 3 + Math.pow(currentLevel, 1.35) * 2),
            bonusPerLevel: 2,
            getDesc: lvl => `Kapasitas ransel: ${8 + (lvl + 1) * 2} slot item (+2 slot).`,
        },
        {
            id: "statHp",
            name: "Upgrade HP Maksimal",
            category: "status",
            icon: "heart",
            maxLevel: 10,
            baseCost: 4,
            calcCost: currentLevel => Math.round(4 + currentLevel * 3 + Math.pow(currentLevel, 1.4) * 2.5),
            bonusPerLevel: 30,
            getDesc: lvl => `Tambahan HP Maks: +${(lvl + 1) * 30} HP (Langsung pulihkan HP).`,
        },
        {
            id: "statEnergy",
            name: "Upgrade Energi Maksimal",
            category: "status",
            icon: "energy",
            maxLevel: 10,
            baseCost: 4,
            calcCost: currentLevel => Math.round(4 + currentLevel * 3 + Math.pow(currentLevel, 1.4) * 2.5),
            bonusPerLevel: 15,
            getDesc: lvl => `Tambahan Energi Maks: +${(lvl + 1) * 15} Energi (Pulihkan energi).`,
        },
        {
            id: "statAtk",
            name: "Upgrade Daya Serang (ATK)",
            category: "status",
            icon: "sword",
            maxLevel: 10,
            baseCost: 5,
            calcCost: currentLevel => Math.round(5 + currentLevel * 4 + Math.pow(currentLevel, 1.45) * 3),
            bonusPerLevel: 6,
            getDesc: lvl => `Daya serang tebasan pedang: +${(lvl + 1) * 6} ATK.`,
        },
        {
            id: "statDef",
            name: "Upgrade Pertahanan (DEF)",
            category: "status",
            icon: "shield",
            maxLevel: 10,
            baseCost: 5,
            calcCost: currentLevel => Math.round(5 + currentLevel * 4 + Math.pow(currentLevel, 1.45) * 3),
            bonusPerLevel: 2,
            getDesc: lvl => `Ketahanan zirah & tameng: +${(lvl + 1) * 2} DEF.`,
        },
        {
            id: "statAtkSpeed",
            name: "Upgrade Kecepatan Serang",
            category: "status",
            icon: "bolt",
            maxLevel: 5,
            baseCost: 5,
            calcCost: currentLevel => Math.round(5 + currentLevel * 4 + Math.pow(currentLevel, 1.45) * 3),
            bonusPerLevel: 0.06,
            getDesc: lvl => `Kecepatan ayun/tembak dasar: +${(lvl + 1) * 6}% AtkSpd.`,
        },
        {
            id: "statSkillHaste",
            name: "Upgrade Haste Skill",
            category: "status",
            icon: "sparkle",
            maxLevel: 5,
            baseCost: 5,
            calcCost: currentLevel => Math.round(5 + currentLevel * 4 + Math.pow(currentLevel, 1.45) * 3),
            bonusPerLevel: 0.05,
            getDesc: lvl => `Pengurangan jeda skill dasar: +${(lvl + 1) * 5}% Haste.`,
        },
        {
            id: "statAccuracy",
            name: "Upgrade Akurasi Bidikan",
            category: "status",
            icon: "compass",
            projectileOnly: true,
            maxLevel: 5,
            baseCost: 5,
            calcCost: currentLevel => Math.round(5 + currentLevel * 4 + Math.pow(currentLevel, 1.45) * 3),
            bonusPerLevel: 0.03,
            getDesc: lvl => `Akurasi proyektil (Panah/Sihir): +${(lvl + 1) * 3}% Akurasi.`,
        },
    ],

    /**
     * Endless Mode Consumable, Buff & Debuff Shop Catalog (Tab "Bekal & Jimat").
     * Strictly excludes permanent status-boosting items (which remain drop-only).
     */
    ENDLESS_ITEM_SHOP_CATALOG: [
        { itemId: "ramuan-pulih-kecil", cost: 2, category: "heal" },
        { itemId: "ramuan-pulih-sedang", cost: 4, category: "heal" },
        { itemId: "ramuan-pulih-besar", cost: 7, category: "heal" },
        { itemId: "ramuan-pulih-penuh", cost: 11, category: "heal" },
        { itemId: "embun-regenerasi", cost: 6, category: "heal" },
        { itemId: "madu-emas", cost: 4, category: "heal" },
        { itemId: "ramuan-kuat", cost: 5, category: "buff" },
        { itemId: "perisai-kayu", cost: 5, category: "buff" },
        { itemId: "embun-angin", cost: 5, category: "buff" },
        { itemId: "tonik-kilat", cost: 6, category: "buff" },
        { itemId: "kristal-fokus", cost: 6, category: "buff" },
        { itemId: "jimat-penyeimbang", cost: 7, category: "buff" },
        { itemId: "bubuk-tidur", cost: 5, category: "debuff" },
        { itemId: "jaring-akar", cost: 6, category: "debuff" },
        { itemId: "bom-kabut-keliru", cost: 6, category: "debuff" },
        { itemId: "botol-racun-rimba", cost: 7, category: "debuff" },
        { itemId: "seruling-hipnotis", cost: 9, category: "debuff" },
        { itemId: "bunga-kebangkitan", cost: 8, category: "coop", coopOnly: true },
    ],

    /**
     * Glossarium Chars entries: 6 Player forms (Base + 5 Evolutions) + 12 Enemy forms (3 types x 3 stages + 3 Bosses).
     */
    getGlossaryEntries() {
        const players = [
            {
                id: "base",
                category: "player",
                name: "Ksatria Kucing (Dasar)",
                subtitle: "Kelas Awal Petualang",
                weaponClass: null,
                desc: "Ksatria muda penjaga Rimba Rahasia dengan pedang latihan ringan dan tas bekal petualang.",
                attackDesc: "Tebasan pedang standar jarak 1 petak ke depan (cooldown 320ms).",
                stats: { hp: 100, energy: 100, atk: 14, def: 4, speed: "100%" },
                skillName: "Siap Evolusi (Lv. 15)",
                skillDesc:
                    "Mencapai Level 15 di Mode Endless membuka pilihan 1 dari 8 Evolusi Ksatria permanen beserta skill khusus.",
                counterHint: "Netral terhadap semua tipe musuh (1.0x)",
                unlockHint: "Otomatis terbuka saat memulai petualangan.",
            },
            ...Object.values(this.PLAYER_EVOLUTIONS || {}).map(evo => ({
                id: evo.id,
                category: "player",
                name: evo.name,
                subtitle: `Evolusi Ksatria • ${evo.roleLabel || "Seimbang"} (Lv. 15)`,
                weaponClass: evo.id,
                desc: evo.desc,
                attackDesc: `${evo.special} • Jangkauan ${evo.minRange ? `${evo.minRange}–` : ""}${evo.attackRange || 1} grid (jeda ${evo.attackCooldown || 320}ms).`,
                stats: {
                    hp: `+${evo.bonusHp || 0} Bonus`,
                    energy: `+${evo.bonusEnergy || 0} Energi Maks`,
                    atk: `+${evo.bonusAtk || 0} Bonus`,
                    def: `+${evo.bonusDef || 0} Bonus`,
                    speed: evo.attackCooldown <= 200 || (evo.bonusSpeed || 0) >= 0.08 ? "Sangat Cepat" : "Normal",
                },
                skillName: evo.skill
                    ? `${evo.skill.name} (${evo.skill.energyCost}E • CD ${evo.skill.cooldown}d)` +
                      (evo.secondarySkill ? ` • Skill 2: ${evo.secondarySkill.name}` : "")
                    : "-",
                skillDesc:
                    (evo.skill ? evo.skill.desc : "-") +
                    (evo.secondarySkill ? ` | Skill 2 (Lv.30): ${evo.secondarySkill.desc}` : ""),
                counterHint: evo.counterHint || "Seimbang",
                unlockHint: `Capai Level 15 di Mode Endless dan pilih evolusi ${evo.name}.`,
            })),
        ];

        const enemyCounterNotes = {
            "slime-rimba": "Tipe Balance • Rentan vs Attacker (+35%) • Unggul vs Defender (-20% DMG)",
            "goblin-pencuri": "Tipe Attacker • Rentan vs Defender (+35%) • Unggul vs Balance (-20% DMG)",
            "golem-akar": "Tipe Defender • Rentan vs Balance (+35%) • Unggul vs Attacker (-20% DMG)",
            "werewolf-rimba": "Tipe Attacker • Rentan vs Defender (+35%) • Unggul vs Balance (-20% DMG)",
            "hyena-liar": "Tipe Balance • Rentan vs Attacker (+35%) • Unggul vs Defender (-20% DMG)",
            "elang-rimba": "Tipe Attacker (Terbang) • Rentan vs Defender (+35%) • Unggul vs Balance (-20% DMG)",
            "buaya-rawa": "Tipe Defender (Amfibi: Air & Darat Datar) • Rentan vs Balance (+35%) • Unggul vs Attacker (-20% DMG)",
        };
        const enemyDescriptions = {
            "slime-rimba": "Makhluk jel rimba yang kenyal dengan pertahanan alami dan serangan pelambat.",
            "goblin-pencuri": "Pengintai lincah penghuni semak hutan dengan kelincahan & daya serang tinggi.",
            "golem-akar": "Raksasa batu berbalut sulur akar purba dengan HP dan zirah terkuat.",
            "werewolf-rimba": "Serigala rimba buas yang cepat dengan cakaran tajam penembus pertahanan.",
            "hyena-liar": "Pemburu liar berbintik yang menyerang sigap dan melemahkan tempo lawan.",
            "elang-rimba": "Burung pemangsa langit yang terbang melintasi sungai & tebing tinggi.",
            "buaya-rawa": "Reptil amfibi berlapis sisik tebal yang berenang cepat di sungai & merangkak ke daratan datar (tidak bisa mendaki bukit).",
        };
        const enemyBaseAttackDesc = {
            "slime-rimba": "Tubrukan lendir jarak dekat.",
            "goblin-pencuri": "Serangan cepat belati rimba jarak dekat.",
            "golem-akar": "Hantaman lengan batu jarak dekat berdaya tinggi.",
            "werewolf-rimba": "Sabetan cakar ganda bertempo cepat.",
            "hyena-liar": "Gigitan taring berturut-turut jarak dekat.",
            "elang-rimba": "Tukikan cakar & tembakan bulu angin jarak menengah.",
            "buaya-rawa": "Sergapan rahang kuat dari tepi air atau bawah jembatan.",
        };

        const enemies = [];
        Object.values(this.ENEMY_CATALOG || {}).forEach(base => {
            (this.ENEMY_EVOLUTION_STAGES || []).forEach(stageSpec => {
                const sampleStage = stageSpec.stage === 0 ? 1 : stageSpec.stage === 1 ? 16 : 31;
                const scaled = this.getScaledEnemy(base.type, sampleStage, 1);
                const special = scaled.specialAbility;
                const ult = scaled.ultimateSkill;
                const effectText = scaled.attackEffect ? ` • Efek Serangan: ${scaled.attackEffect.desc}` : "";
                const skillParts = [];
                if (special) skillParts.push(`${special.name}: ${special.desc}`);
                if (ult) skillParts.push(`Ultimate: ${ult.name}`);
                enemies.push({
                    id: `${base.type}_evo${stageSpec.stage}`,
                    enemyType: base.type,
                    evoStage: stageSpec.stage,
                    isBoss: false,
                    category: "enemy",
                    name: `${base.name} (${stageSpec.name})`,
                    subtitle:
                        stageSpec.stage === 0 ? "Stage 1–15" : stageSpec.stage === 1 ? "Stage 16–30" : "Stage 31+",
                    desc: enemyDescriptions[base.type] || base.name,
                    attackDesc: `${enemyBaseAttackDesc[base.type] || "Serangan jarak dekat."}${effectText}`,
                    stats: {
                        hp: scaled.maxHp,
                        atk: scaled.atk,
                        def: scaled.def,
                        speed: `${Math.round((scaled.speed || 0.6) * 100)}%`,
                    },
                    skillName: special ? special.name : "Serangan Dasar",
                    skillDesc: skillParts.length
                        ? skillParts.join(" | ")
                        : "Belum memiliki skill khusus pada tahap ini.",
                    counterHint: enemyCounterNotes[base.type] || "Normal",
                    unlockHint:
                        stageSpec.stage === 0
                            ? `Temui ${base.name} di dalam arena game.`
                            : `Capai Stage ${sampleStage}+ untuk menemukan ${base.name} ${stageSpec.name}.`,
                });
            });

            const bossSampleStage = base.type === "golem-akar" ? 15 : base.type === "goblin-pencuri" ? 30 : 45;
            const bossScaled = this.getScaledBossEnemy(base.type, bossSampleStage, 1);
            const bossSpecial = bossScaled.specialAbility;
            const bossUlt = bossScaled.ultimateSkill;
            enemies.push({
                id: `boss_${base.type}`,
                enemyType: base.type,
                evoStage: bossScaled.evoStage,
                isBoss: true,
                category: "enemy",
                name: bossScaled.name,
                subtitle: `Stage Boss (Kelipatan 15 • Contoh Stage ${bossSampleStage})`,
                desc: `Penguasa puncak keluarga ${base.name} yang menjaga portal akhir setiap 15 stage.`,
                attackDesc: `${enemyBaseAttackDesc[base.type]} Diperkuat aura Boss & serangan area bertanda bahaya.`,
                stats: {
                    hp: bossScaled.maxHp,
                    atk: bossScaled.atk,
                    def: bossScaled.def,
                    speed: `${Math.round((bossScaled.speed || 0.6) * 100)}%`,
                },
                skillName: bossUlt
                    ? `${bossSpecial?.name || "Khusus"} + ${bossUlt.name}`
                    : bossSpecial?.name || "Aura Boss",
                skillDesc: [bossSpecial?.desc, bossUlt ? `Ultimate ${bossUlt.name} dengan peringatan arena.` : null]
                    .filter(Boolean)
                    .join(" "),
                counterHint: enemyCounterNotes[base.type] || "Normal",
                unlockHint: `Hadapi ${bossScaled.name} pada Stage kelipatan 15 (Mode Endless / Time Trial).`,
            });
        });

        return {
            players,
            enemies,
            all: [...players, ...enemies],
        };
    },

});
