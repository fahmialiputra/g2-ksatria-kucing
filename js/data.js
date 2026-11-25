/**
 * Learning content, procedural forest maps, shop upgrades, and randomized quizzes.
 */
const GameData = {
    /**
     * Five lessons on energy (time-changing), portal coins (progress-based),
     * magic switch (active/inactive boolean), backpack (event-based),
     * and character & enemy stats (composite variables).
     */
    slides: [
        {
            id: 1,
            topicKey: "loop",
            category: "Pengulangan",
            badge: "TOPIK 1: PENGULANGAN",
            title: "Pengulangan (Gerakan Berulang)",
            narration: "Pengulangan menjalankan langkah atau tebasan yang sama berkali-kali secara ringkas!",
            summary: "Blok Ulangi N× meringkas perintah yang sama tanpa menulis berulang.",
            points: [
                { icon: "loop", label: "Blok Ulangi N×", desc: "Satu blok ulangi banyak gerakan." },
                { icon: "right", label: "Langkah Cepat", desc: "Menuju apel dan koin secara efisien." },
                { icon: "sword", label: "Tebasan Kombo", desc: "Mengayun pedang berturut-turut." },
            ],
            labType: "loop_sim",
        },
        {
            id: 2,
            topicKey: "pattern",
            category: "Pola",
            badge: "TOPIK 2: POLA",
            title: "Pola (Urutan Teratur)",
            narration: "Pola adalah susunan objek, gambar, atau angka yang berulang secara teratur!",
            summary: "Temukan aturan urutannya untuk menebak objek atau angka berikutnya.",
            points: [
                { icon: "star", label: "Pola Benda", desc: "Urutan gambar item terus berulang." },
                { icon: "coin", label: "Pola Bilangan", desc: "Loncatan koin portal selalu teratur." },
                { icon: "flag", label: "Pola Arah", desc: "Langkah tangga mengikuti urutan tetap." },
            ],
            labType: "pattern_sim",
        },
        {
            id: 3,
            topicKey: "variable_intro",
            category: "Pengenalan Variabel",
            badge: "TOPIK 3: PENGENALAN VARIABEL",
            title: "Pengenalan Variabel (Wadah Berlabel)",
            narration: "Variabel adalah wadah berlabel untuk menyimpan satu nilai di dalam petualangan!",
            summary: "Setiap variabel punya Nama Label di luar dan Isi Nilai di dalam wadah.",
            points: [
                { icon: "backpack", label: "Wadah Berlabel", desc: "Misal wadah Koin, Apel, dan Nama." },
                { icon: "coin", label: "Menyimpan Nilai", desc: "Di dalam wadah tersimpan angka atau kata." },
                { icon: "user", label: "Mudah Dipanggil", desc: "Panggil labelnya untuk melihat nilainya." },
            ],
            labType: "variable_intro_sim",
        },
        {
            id: 4,
            topicKey: "variable_change",
            category: "Variabel yang Berubah",
            badge: "TOPIK 4: VARIABEL YANG BERUBAH",
            title: "Variabel yang Berubah (Tambah & Kurang)",
            narration: "Isi wadah variabel bisa bertambah atau berkurang saat ksatria melakukan aksi!",
            summary: "Pungut item menambah nilai (+), makan item atau lari mengurangi nilai (−).",
            points: [
                { icon: "apple", label: "Bertambah (+)", desc: "Pungut apel atau koin menambah isi." },
                { icon: "energy", label: "Berkurang (−)", desc: "Lari cepat memakai sebagian energi." },
                { icon: "heart", label: "Nilai Terbaru", desc: "Wadah selalu mencatat angka terkini." },
            ],
            labType: "variable_change_sim",
        },
        {
            id: 5,
            topicKey: "static_dynamic",
            category: "Variabel Statis dan Variabel Dinamis",
            badge: "TOPIK 5: STATIS & DINAMIS",
            title: "Variabel Statis dan Variabel Dinamis",
            narration: "Variabel Statis nilainya selalu tetap, sedangkan Variabel Dinamis nilainya terus berubah!",
            summary: "Statis = Tetap (Nama, Batas Tas). Dinamis = Berubah (HP, Energi, Koin).",
            points: [
                { icon: "shield", label: "Statis (Tetap)", desc: "Nama Ksatria & Batas Tas terkunci sama." },
                { icon: "bolt", label: "Dinamis (Berubah)", desc: "HP, Energi, dan Koin terus berubah." },
                { icon: "users", label: "Saling Melengkapi", desc: "Menjaga permainan adil dan seru." },
            ],
            labType: "static_dynamic_sim",
        },
    ],

    /**
     * Builds a fresh randomized 10-question quiz (2 random templates per each of the 5 core topics).
     */
    generateQuizQuestions() {
        const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
        const pick = items => items[randomInt(0, items.length - 1)];
        const shuffleList = items => {
            const arr = [...items];
            for (let i = arr.length - 1; i > 0; i -= 1) {
                const j = randomInt(0, i);
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        };
        const make = (
            category,
            question,
            hint,
            correct,
            distractors,
            explanation,
            visualData = null,
            optionAssets = null,
        ) => {
            const answer = String(correct);
            const choices = [...new Set([answer, ...distractors.map(String)])].slice(0, 4);
            const numericAnswer = answer.match(/^(-?\d+)(.*)$/);
            for (let offset = 1; choices.length < 4; offset += 1) {
                let option = `Pilihan Lain (${offset})`;
                if (numericAnswer) {
                    const baseN = Number(numericAnswer[1]);
                    const candidate = baseN + offset <= 30 ? baseN + offset : Math.max(0, baseN - offset);
                    option = `${Math.min(30, Math.max(0, candidate))}${numericAnswer[2]}`;
                }
                if (!choices.includes(option)) choices.push(option);
            }
            const shuffledOptions = shuffleList(choices);
            return {
                category,
                question,
                visualHint: hint,
                options: shuffledOptions,
                correctIndex: shuffledOptions.indexOf(answer),
                explanation,
                visualData,
                optionAssets,
            };
        };

        // --- Bank Topik 1: Pengulangan (5 Skenario Game, Angka <= 30) ---
        const loopBank = [
            () => {
                const reps = randomInt(2, 5);
                const step = randomInt(1, 3);
                const total = reps * step;
                const dir = pick(["Kanan", "Atas", "Depan"]);
                const tileAsset = pick(["rumput", "jembatan"]);
                return make(
                    "Pengulangan",
                    `Ksatria mengulang lompatan ${reps} kali ke ${dir}. Sekali melompat ia maju ${step} petak. Berapa semua petak yang dilewati?`,
                    `Lihat blok Ulangi ${reps}× pada gambar, lalu hitung jumlah langkahnya (${reps} × ${step}).`,
                    `${total} langkah`,
                    [
                        `${Math.min(30, total + 2)} langkah`,
                        `${Math.max(1, total - 1)} langkah`,
                        `${Math.min(30, reps + step)} langkah`,
                    ],
                    `${reps} kali ulang Maju ${step} menghasilkan ${reps} × ${step} = ${total} langkah.`,
                    {
                        type: "loop_steps",
                        repeats: reps,
                        step,
                        total,
                        dir,
                        mode: "count",
                        heroAsset: "ksatria",
                        tileAsset,
                        actionVerb: `Maju ${dir}`,
                    },
                );
            },
            () => {
                const reps = randomInt(2, 5);
                const unit = randomInt(2, 5);
                const total = reps * unit;
                const obj = pick([
                    { name: "Apel", asset: "apel", verb: "Pungut" },
                    { name: "Koin", asset: "koin", verb: "Ambil" },
                ]);
                return make(
                    "Pengulangan",
                    `Ada ${reps} kali giliran. Setiap giliran Ksatria ${obj.verb.toLowerCase()} ${unit} ${obj.name}. Total ada berapa ${obj.name}?`,
                    `Hitung ${unit} ${obj.name} diulangi ${reps} kali (${reps} × ${unit}).`,
                    `${total} ${obj.name.toLowerCase()}`,
                    [
                        `${Math.min(30, total + unit)} ${obj.name.toLowerCase()}`,
                        `${Math.max(1, total - 2)} ${obj.name.toLowerCase()}`,
                        `${Math.min(30, reps + unit)} ${obj.name.toLowerCase()}`,
                    ],
                    `${reps}× mengambil ${unit} menghasilkan ${total} ${obj.name.toLowerCase()}.`,
                    {
                        type: "loop_steps",
                        repeats: reps,
                        step: unit,
                        total,
                        mode: "count",
                        heroAsset: "ksatria",
                        tileAsset: "rumput",
                        itemAsset: obj.asset,
                        actionVerb: `${obj.verb} ${obj.name}`,
                    },
                );
            },
            () => {
                const swings = randomInt(2, 5);
                const dmgPerSwing = pick([3, 4, 5, 6]);
                const totalDmg = swings * dmgPerSwing;
                const combo = pick([
                    { hero: "serang", weapon: "pedang", verb: "Tebas", enemy: "slime", enemyName: "Slime" },
                    { hero: "pemanah", weapon: "panah", verb: "Panah", enemy: "goblin", enemyName: "Goblin" },
                    {
                        hero: "pedang-besar",
                        weapon: "pedang besar",
                        verb: "Hantam",
                        enemy: "golem",
                        enemyName: "Golem",
                    },
                ]);
                return make(
                    "Pengulangan",
                    `Ksatria menyerang ${combo.enemyName} sebanyak ${swings} kali. Sekali serang memberi ${dmgPerSwing} damage. Berapa total damage ke ${combo.enemyName}?`,
                    `Hitung ${dmgPerSwing} damage sebanyak ${swings} kali serangan.`,
                    `${totalDmg} damage`,
                    [
                        `${Math.min(30, totalDmg + dmgPerSwing)} damage`,
                        `${Math.min(30, swings + dmgPerSwing)} damage`,
                        `${Math.max(2, totalDmg - dmgPerSwing)} damage`,
                    ],
                    `${swings}× ${combo.verb.toLowerCase()} berdaya ${dmgPerSwing} memberi total ${totalDmg} damage.`,
                    {
                        type: "loop_attack",
                        repeats: swings,
                        dmgPerSwing,
                        totalDmg,
                        heroAsset: combo.hero,
                        enemyAsset: combo.enemy,
                        tileAsset: "rumput",
                        actionVerb: combo.verb,
                    },
                );
            },
            () => {
                const reps = randomInt(2, 4);
                const gain = randomInt(3, 6);
                const total = reps * gain;
                return make(
                    "Pengulangan",
                    `Ksatria makan ${reps} buah Apel. Satu Apel menambah +${gain} energi. Berapa jumlah semua energi yang bertambah?`,
                    `Setiap 1 Apel memberi +${gain} energi. Hitung untuk ${reps} Apel!`,
                    `${total} energi`,
                    [
                        `${Math.min(30, total + gain)} energi`,
                        `${Math.max(1, total - 2)} energi`,
                        `${Math.min(30, reps + gain)} energi`,
                    ],
                    `Makan apel ${reps}× memulihkan ${reps} × ${gain} = ${total} energi.`,
                    {
                        type: "loop_steps",
                        repeats: reps,
                        step: gain,
                        total,
                        mode: "count",
                        heroAsset: "ksatria",
                        tileAsset: "rumput",
                        itemAsset: "apel",
                        actionVerb: "Makan Apel",
                    },
                );
            },
            () => {
                const step = pick([2, 3, 4]);
                const reps = randomInt(2, 5);
                const target = step * reps;
                const opts = [
                    `Ulangi ${reps}×`,
                    `Ulangi ${Math.min(30, reps + 1)}×`,
                    `Ulangi ${Math.max(1, reps - 1)}×`,
                    `Ulangi ${Math.min(30, target)}×`,
                ];
                return make(
                    "Pengulangan",
                    `Ksatria mau maju sejauh ${target} petak. Setiap langkah ia maju ${step} petak. Blok Ulangi harus diisi berapa kali?`,
                    `Cari angka agar ? × ${step} petak = ${target} petak.`,
                    opts[0],
                    opts.slice(1),
                    `${reps} kali ulang Maju ${step} menempuh tepat ${target} petak.`,
                    {
                        type: "loop_steps",
                        repeats: reps,
                        step,
                        total: target,
                        dir: "Kanan",
                        mode: "find_repeat",
                        heroAsset: "ksatria",
                        tileAsset: "jembatan",
                        actionVerb: "Maju",
                    },
                    Object.fromEntries(opts.map(o => [o, "ksatria"])),
                );
            },
        ];

        // --- Bank Topik 2: Pola (5 Skenario Game, Angka <= 30) ---
        const patternBank = [
            () => {
                const sets = [
                    {
                        seq: ["Apel", "Koin", "Apel", "Koin", "Apel"],
                        next: "Koin",
                        distractors: ["Apel", "Perisai", "Ramuan"],
                        rule: "Apel dan Koin selalu bergantian",
                    },
                    {
                        seq: ["Koin", "Koin", "Perisai", "Koin", "Koin"],
                        next: "Perisai",
                        distractors: ["Koin", "Apel", "Ramuan"],
                        rule: "2 Koin lalu 1 Perisai",
                    },
                    {
                        seq: ["Ramuan", "Apel", "Koin", "Ramuan", "Apel"],
                        next: "Koin",
                        distractors: ["Ramuan", "Apel", "Perisai"],
                        rule: "Urutan berulang: Ramuan - Apel - Koin",
                    },
                    {
                        seq: ["Panah", "Perisai", "Panah", "Perisai", "Panah"],
                        next: "Perisai",
                        distractors: ["Panah", "Koin", "Apel"],
                        rule: "Panah dan Perisai selalu bergantian",
                    },
                ];
                const chosen = pick(sets);
                return make(
                    "Pola",
                    "Lihat barisan gambar item di atas! Gambar item mana yang cocok untuk mengisi kotak tanda tanya (?)?",
                    `Ikuti urutan gambar dari kiri ke kanan (${chosen.rule}).`,
                    chosen.next,
                    chosen.distractors,
                    `Pola mengikuti aturan ${chosen.rule}, jadi berikutnya adalah ${chosen.next}.`,
                    { type: "pattern_items", tokens: [...chosen.seq, "?"], missingIdx: 5, rule: chosen.rule },
                );
            },
            () => {
                const sets = [
                    {
                        seq: ["Slime", "Goblin", "Slime", "Goblin", "Slime"],
                        next: "Goblin",
                        distractors: ["Slime", "Golem", "Ksatria"],
                        rule: "Slime dan Goblin bergantian",
                    },
                    {
                        seq: ["Slime", "Slime", "Golem", "Slime", "Slime"],
                        next: "Golem",
                        distractors: ["Slime", "Goblin", "Ksatria"],
                        rule: "2 Slime lalu 1 Golem",
                    },
                    {
                        seq: ["Slime", "Goblin", "Golem", "Slime", "Goblin"],
                        next: "Golem",
                        distractors: ["Slime", "Goblin", "Pedagang"],
                        rule: "Urutan berulang: Slime - Goblin - Golem",
                    },
                ];
                const chosen = pick(sets);
                return make(
                    "Pola",
                    "Lihat barisan musuh hutan di atas! Gambar musuh mana yang muncul di kotak tanda tanya (?)?",
                    `Perhatikan urutan musuh dari kiri (${chosen.rule}).`,
                    chosen.next,
                    chosen.distractors,
                    `Mengikuti pola ${chosen.rule}, berikutnya muncul ${chosen.next}.`,
                    { type: "pattern_items", tokens: [...chosen.seq, "?"], missingIdx: 5, rule: chosen.rule },
                );
            },
            () => {
                const sets = [
                    {
                        seq: ["Rumput", "Jembatan", "Rumput", "Jembatan", "Rumput"],
                        next: "Jembatan",
                        distractors: ["Rumput", "Batu", "Pohon"],
                        rule: "Rumput lalu Jembatan bergantian",
                    },
                    {
                        seq: ["Batu", "Pohon", "Batu", "Pohon", "Batu"],
                        next: "Pohon",
                        distractors: ["Batu", "Rumput", "Sungai"],
                        rule: "Batu dan Pohon bergantian",
                    },
                    {
                        seq: ["Kanan", "Atas", "Kanan", "Atas", "Kanan"],
                        next: "Atas",
                        distractors: ["Kanan", "Kiri", "Bawah"],
                        rule: "Arah Kanan lalu Atas berulang",
                    },
                ];
                const chosen = pick(sets);
                return make(
                    "Pola",
                    "Lihat jalur petak di atas! Gambar mana yang mengisi kotak tanda tanya (?) selanjutnya?",
                    `Cocokkan gambar sebelum tanda (?) dengan urutannya (${chosen.rule}).`,
                    chosen.next,
                    chosen.distractors,
                    `Sesuai aturan ${chosen.rule}, langkah selanjutnya adalah ${chosen.next}.`,
                    { type: "pattern_items", tokens: [...chosen.seq, "?"], missingIdx: 5, rule: chosen.rule },
                );
            },
            () => {
                const diff = pick([2, 3, 4, 5]);
                const maxStart = Math.max(1, Math.min(8, 30 - diff * 4));
                const start = randomInt(1, maxStart);
                const nums = [start, start + diff, start + diff * 2, start + diff * 3];
                const nextVal = start + diff * 4;
                const itemPick = pick([
                    { asset: "koin", label: "Koin" },
                    { asset: "apel", label: "Apel" },
                    { asset: "ramuan", label: "Ramuan" },
                ]);
                return make(
                    "Pola",
                    `Jumlah ${itemPick.label} di setiap kotak selalu bertambah +${diff}. Angka berapa untuk mengisi kotak tanda tanya (?)?`,
                    `Tambahkan +${diff} ke angka terakhir (${nums[3]} + ${diff}).`,
                    `${nextVal}`,
                    [`${Math.min(30, nextVal + 1)}`, `${Math.max(1, nextVal - 1)}`, `${Math.min(30, nextVal + diff)}`],
                    `Setiap langkah bertambah +${diff}, sehingga ${nums[3]} + ${diff} = ${nextVal}.`,
                    { type: "pattern_numbers", tokens: [...nums.map(String), "?"], diff, itemAsset: itemPick.asset },
                );
            },
            () => {
                const diff = pick([2, 3, 4]);
                const minStart = 1 + diff * 4;
                const start = randomInt(minStart, 30);
                const nums = [start, start - diff, start - diff * 2, start - diff * 3];
                const nextVal = start - diff * 4;
                return make(
                    "Pola",
                    `Energi Ksatria selalu berkurang ${diff} di setiap pos. Berapa angka sisa energi di kotak tanda tanya (?)?`,
                    `Kurangi ${diff} dari angka terakhir (${nums[3]} - ${diff}).`,
                    `${nextVal}`,
                    [`${Math.min(30, nextVal + diff)}`, `${Math.min(30, nextVal + 2)}`, `${Math.max(0, nextVal - 1)}`],
                    `Setiap pos berkurang -${diff}, maka ${nums[3]} - ${diff} = ${nextVal}.`,
                    { type: "pattern_numbers", tokens: [...nums.map(String), "?"], diff: -diff, itemAsset: "madu" },
                );
            },
        ];

        // --- Bank Topik 3: Pengenalan Variabel (Angka <= 30 + Aset Game) ---
        const introBank = [
            () => {
                const coinVal = randomInt(5, 18);
                const appleVal = randomInt(1, 9);
                const heroName = pick(["Milo", "Niko", "Luna"]);
                const targetBox = pick(["Koin", "Apel", "Nama"]);
                const ans = targetBox === "Koin" ? `${coinVal}` : targetBox === "Apel" ? `${appleVal}` : heroName;
                const d1 = targetBox === "Koin" ? `${appleVal}` : `${coinVal}`;
                const d2 = targetBox === "Nama" ? `${coinVal}` : heroName;
                const d3 = `${Math.min(30, appleVal + 4)}`;
                return make(
                    "Pengenalan Variabel",
                    `Lihat 3 kotak berlabel di atas! Apa isi yang tersimpan di dalam kotak berlabel "${targetBox}"?`,
                    `Cari kotak dengan nama "${targetBox}" di pita label atas, lalu baca isinya.`,
                    ans,
                    [d1, d2, d3],
                    `Label wadah "${targetBox}" menyimpan nilai "${ans}".`,
                    {
                        type: "var_intro_box",
                        boxes: [
                            { label: "Koin", val: String(coinVal), icon: "coin", assetKey: "koin" },
                            { label: "Apel", val: String(appleVal), icon: "apple", assetKey: "apel" },
                            { label: "Nama", val: heroName, icon: "user", assetKey: "ksatria" },
                        ],
                        highlightLabel: targetBox,
                    },
                    false,
                );
            },
            () => {
                const hpVal = randomInt(16, 28);
                const levelVal = randomInt(2, 9);
                const shieldVal = randomInt(10, 15);
                return make(
                    "Pengenalan Variabel",
                    `Angka ${hpVal} ada di dalam salah satu kotak di atas. Kotak berlabel apa yang menyimpan angka ${hpVal}?`,
                    `Temukan angka ${hpVal} di gambar, lalu baca nama label kotaknya!`,
                    "HP",
                    ["Level", "Perisai", "Koin"],
                    `Nilai ${hpVal} berada di dalam wadah berlabel "HP".`,
                    {
                        type: "var_intro_box",
                        boxes: [
                            { label: "HP", val: String(hpVal), icon: "heart", assetKey: "ramuan" },
                            { label: "Level", val: String(levelVal), icon: "star", assetKey: "level" },
                            { label: "Perisai", val: String(shieldVal), icon: "shield", assetKey: "perisai" },
                        ],
                        highlightLabel: "HP",
                    },
                );
            },
            () => {
                const boxPick = pick([
                    { name: "TasApel", assetKey: "tas", val: randomInt(4, 15) },
                    { name: "PetiEmas", assetKey: "koin", val: randomInt(10, 28) },
                    { name: "BotolMadu", assetKey: "madu", val: randomInt(6, 24) },
                ]);
                const opts = [
                    `${boxPick.name} = ${boxPick.val}`,
                    `${boxPick.val} = ${boxPick.name}`,
                    `${boxPick.name} + 0`,
                    `Kosong = ${boxPick.val}`,
                ];
                return make(
                    "Pengenalan Variabel",
                    `Kotak bernama "${boxPick.name}" berisi ${boxPick.val} item. Bagaimana cara menulis variabelnya dengan benar?`,
                    `Aturan tulis variabel: NamaKotak dulu, lalu tanda '=', lalu isinya.`,
                    opts[0],
                    opts.slice(1),
                    `Penulisan variabel yang benar meletakkan label di kiri '=': ${boxPick.name} = ${boxPick.val}.`,
                    {
                        type: "var_intro_box",
                        boxes: [
                            {
                                label: boxPick.name,
                                val: String(boxPick.val),
                                icon: "backpack",
                                assetKey: boxPick.assetKey,
                            },
                        ],
                        highlightLabel: boxPick.name,
                    },
                    Object.fromEntries(opts.map(o => [o, boxPick.assetKey])),
                );
            },
        ];

        // --- Bank Topik 4: Variabel yang Berubah (Angka <= 30 + Aset Game) ---
        const changeBank = [
            () => {
                const startApples = randomInt(2, 12);
                const picked = randomInt(2, 6);
                const res = startApples + picked;
                const opts = [
                    `${res} apel`,
                    `${Math.min(30, res + 1)} apel`,
                    `${Math.max(1, res - 1)} apel`,
                    `${startApples} apel`,
                ];
                return make(
                    "Variabel yang Berubah",
                    `Kotak "Apel" awalnya berisi ${startApples}, lalu Ksatria memungut +${picked} apel lagi. Ada berapa isi kotak "Apel" sekarang?`,
                    `Tambahkan isi lama dengan apel baru: ${startApples} + ${picked}.`,
                    opts[0],
                    opts.slice(1),
                    `Variabel Apel bertambah: ${startApples} + ${picked} = ${res}.`,
                    {
                        type: "var_change_flow",
                        label: "Apel",
                        before: startApples,
                        delta: `+${picked}`,
                        actionText: "Pungut Apel",
                        assetKey: "apel",
                        actorAsset: "ksatria",
                    },
                    Object.fromEntries(opts.map(o => [o, "apel"])),
                );
            },
            () => {
                const startEnergy = randomInt(16, 28);
                const secs = randomInt(2, 5);
                const loss = secs * 2;
                const endEnergy = startEnergy - loss;
                const opts = [
                    `${endEnergy} energi`,
                    `${Math.min(30, endEnergy + 3)} energi`,
                    `${Math.max(1, endEnergy - 2)} energi`,
                    `${startEnergy} energi`,
                ];
                return make(
                    "Variabel yang Berubah",
                    `Energi Ksatria awalnya ${startEnergy}. Setelah berlari ${secs} detik (−${loss} energi), tinggal berapa sisa Energi sekarang?`,
                    `Kurangi energi awal dengan energi yang terpakai: ${startEnergy} - ${loss}.`,
                    opts[0],
                    opts.slice(1),
                    `Variabel Energi berkurang saat berlari: ${startEnergy} - ${loss} = ${endEnergy}.`,
                    {
                        type: "var_change_flow",
                        label: "Energi",
                        before: startEnergy,
                        delta: `-${loss}`,
                        actionText: `Lari ${secs}s`,
                        assetKey: "madu",
                        actorAsset: "ksatria",
                    },
                    Object.fromEntries(opts.map(o => [o, "madu"])),
                );
            },
            () => {
                const coinsBefore = randomInt(12, 26);
                const spent = pick([4, 5, 6, 8]);
                const coinsAfter = coinsBefore - spent;
                const opts = [
                    `${coinsAfter} koin`,
                    `${Math.min(30, coinsBefore + 2)} koin`,
                    `${Math.min(30, coinsAfter + 2)} koin`,
                    `${spent} koin`,
                ];
                return make(
                    "Variabel yang Berubah",
                    `Ksatria punya ${coinsBefore} koin, lalu belanja bekal seharga ${spent} koin. Tinggal berapa sisa koinnya?`,
                    `Kurangi koin awal dengan harga belanja: ${coinsBefore} - ${spent}.`,
                    opts[0],
                    opts.slice(1),
                    `Belanja ke pedagang mengurangi Koin: ${coinsBefore} - ${spent} = ${coinsAfter}.`,
                    {
                        type: "var_change_flow",
                        label: "Koin",
                        before: coinsBefore,
                        delta: `-${spent}`,
                        actionText: "Beli Bekal",
                        assetKey: "koin",
                        actorAsset: "pedagang",
                    },
                    Object.fromEntries(opts.map(o => [o, "koin"])),
                );
            },
        ];

        // --- Bank Topik 5: Variabel Statis dan Variabel Dinamis (Angka <= 30 + Aset Game) ---
        const staticDynamicBank = [
            () => {
                const maxBag = pick([3, 4, 5]);
                const hpBefore = randomInt(18, 28);
                const hpAfter = hpBefore - 6;
                return make(
                    "Variabel Statis dan Variabel Dinamis",
                    "Setelah bertarung melawan Goblin, mana kotak yang nilainya TETAP SAMA (Variabel Statis)?",
                    "Variabel Statis angkanya tidak berubah sebelum dan sesudah duel!",
                    "Batas Tas",
                    ["HP Ksatria", "Koin Terkumpul", "Sisa Energi"],
                    `Batas Tas (${maxBag}) tetap terkunci sama, sehingga termasuk Variabel Statis.`,
                    {
                        type: "static_vs_dynamic",
                        staticItem: {
                            label: "Batas Tas",
                            before: String(maxBag),
                            after: String(maxBag),
                            assetKey: "tas",
                        },
                        dynamicItem: {
                            label: "HP Ksatria",
                            before: String(hpBefore),
                            after: String(hpAfter),
                            assetKey: "ramuan",
                        },
                        eventLabel: "Duel vs Goblin",
                    },
                );
            },
            () => {
                const targetCoins = pick([8, 10, 12]);
                const coinsBefore = 2;
                const coinsAfter = randomInt(5, targetCoins - 1);
                return make(
                    "Variabel Statis dan Variabel Dinamis",
                    "Saat Ksatria mengumpulkan koin di hutan, mana kotak yang nilainya IKUT BERUBAH (Variabel Dinamis)?",
                    "Variabel Dinamis nilainya berubah (naik atau turun) setelah kejadian!",
                    "Koin Terkumpul",
                    ["Target Portal", "Nama Ksatria", "Batas Tas"],
                    `Koin Terkumpul berubah (${coinsBefore} menjadi ${coinsAfter}), jadi termasuk Variabel Dinamis.`,
                    {
                        type: "static_vs_dynamic",
                        staticItem: {
                            label: "Target Portal",
                            before: String(targetCoins),
                            after: String(targetCoins),
                            assetKey: "perisai",
                        },
                        dynamicItem: {
                            label: "Koin Terkumpul",
                            before: String(coinsBefore),
                            after: String(coinsAfter),
                            assetKey: "koin",
                        },
                        eventLabel: "Ambil Koin Emas",
                    },
                );
            },
            () => {
                const heroName = pick(["Milo", "Kiko", "Raka"]);
                const enerBefore = randomInt(20, 28);
                const enerAfter = enerBefore - randomInt(4, 8);
                return make(
                    "Variabel Statis dan Variabel Dinamis",
                    `Nama "${heroName}" selalu tetap sama, sedangkan Energi turun dari ${enerBefore} ke ${enerAfter}. Nilai "${heroName}" disebut variabel apa?`,
                    "Nilai yang selalu TETAP = Variabel Statis. Nilai yang BERUBAH = Variabel Dinamis.",
                    "Variabel Statis",
                    ["Variabel Dinamis", "Variabel Pola", "Variabel Acak"],
                    `Karena "${heroName}" tidak berubah selama game, ia termasuk Variabel Statis.`,
                    {
                        type: "static_vs_dynamic",
                        staticItem: { label: "Nama Ksatria", before: heroName, after: heroName, assetKey: "ksatria" },
                        dynamicItem: {
                            label: "Energi",
                            before: String(enerBefore),
                            after: String(enerAfter),
                            assetKey: "madu",
                        },
                        eventLabel: "Lari 5 Detik",
                    },
                );
            },
        ];

        const selected = [
            ...shuffleList(loopBank)
                .slice(0, 2)
                .map(fn => fn()),
            ...shuffleList(patternBank)
                .slice(0, 2)
                .map(fn => fn()),
            ...shuffleList(introBank)
                .slice(0, 2)
                .map(fn => fn()),
            ...shuffleList(changeBank)
                .slice(0, 2)
                .map(fn => fn()),
            ...shuffleList(staticDynamicBank)
                .slice(0, 2)
                .map(fn => fn()),
        ];

        return shuffleList(selected);
    },

    /**
     * Generates 5 randomized printable A4 worksheet blocks (shuffled topic order, rich game variations, numbers <= 30).
     */
    generateWorksheetActivities() {
        const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
        const pick = items => items[randomInt(0, items.length - 1)];
        const shuffleList = items => {
            const arr = [...items];
            for (let i = arr.length - 1; i > 0; i -= 1) {
                const j = randomInt(0, i);
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        };

        const loopTemplates = [
            () => {
                const reps = randomInt(2, 5);
                const step = randomInt(1, 3);
                const total = reps * step;
                const tileAsset = pick(["rumput", "jembatan"]);
                return {
                    category: "Pengulangan",
                    icon: "loop",
                    title: "Pengulangan",
                    instruction: "Hitung total langkah Ulangi",
                    prompt: `Blok Ulangi ${reps}× (Maju ${step} petak). Total langkah ksatria?`,
                    answerType: "box",
                    answerLabel: "_____ langkah",
                    answerValue: `${total} langkah`,
                    visualData: {
                        type: "loop_steps",
                        repeats: reps,
                        step,
                        total,
                        dir: pick(["Kanan", "Atas"]),
                        mode: "count",
                        heroAsset: "ksatria",
                        tileAsset,
                        actionVerb: "Maju",
                    },
                };
            },
            () => {
                const reps = randomInt(2, 5);
                const unit = randomInt(2, 5);
                const total = reps * unit;
                const obj = pick([
                    { name: "Apel", asset: "apel", verb: "Pungut" },
                    { name: "Koin", asset: "koin", verb: "Ambil" },
                ]);
                return {
                    category: "Pengulangan",
                    icon: "coin",
                    title: "Pengulangan",
                    instruction: `Total ${obj.name.toLowerCase()} dari Ulangi`,
                    prompt: `Ulangi ${reps}× (${obj.verb} ${unit} ${obj.name}). Total ${obj.name}?`,
                    answerType: "box",
                    answerLabel: `_____ ${obj.name.toLowerCase()}`,
                    answerValue: `${total} ${obj.name.toLowerCase()}`,
                    visualData: {
                        type: "loop_steps",
                        repeats: reps,
                        step: unit,
                        total,
                        mode: "count",
                        heroAsset: "ksatria",
                        tileAsset: "rumput",
                        itemAsset: obj.asset,
                        actionVerb: obj.verb,
                    },
                };
            },
            () => {
                const swings = randomInt(2, 5);
                const dmg = pick([3, 4, 5, 6]);
                const enemy = pick([
                    { key: "slime", name: "Slime", hero: "serang" },
                    { key: "goblin", name: "Goblin", hero: "pemanah" },
                    { key: "golem", name: "Golem", hero: "pedang-besar" },
                ]);
                return {
                    category: "Pengulangan",
                    icon: "sword",
                    title: "Pengulangan",
                    instruction: "Hitung total damage kombo",
                    prompt: `Serang ${enemy.name} ${swings}× (${dmg} damage/serangan). Total damage?`,
                    answerType: "box",
                    answerLabel: "_____ damage",
                    answerValue: `${swings * dmg} damage`,
                    visualData: {
                        type: "loop_attack",
                        repeats: swings,
                        dmgPerSwing: dmg,
                        totalDmg: swings * dmg,
                        heroAsset: enemy.hero,
                        enemyAsset: enemy.key,
                        tileAsset: "rumput",
                        actionVerb: "Serang",
                    },
                };
            },
            () => {
                const step = pick([2, 3, 4]);
                const reps = randomInt(2, 5);
                const target = step * reps;
                return {
                    category: "Pengulangan",
                    icon: "loop",
                    title: "Pengulangan",
                    instruction: "Tentukan angka blok Ulangi",
                    prompt: `Target ${target} petak memakai Maju ${step}. Blok Ulangi berapa kali?`,
                    answerType: "box",
                    answerLabel: "Ulangi ___ ×",
                    answerValue: `Ulangi ${reps}×`,
                    visualData: {
                        type: "loop_steps",
                        repeats: reps,
                        step,
                        total: target,
                        mode: "find_repeat",
                        heroAsset: "ksatria",
                        tileAsset: "jembatan",
                        actionVerb: "Maju",
                    },
                };
            },
        ];

        const patternTemplates = [
            () => {
                const diff = pick([2, 3, 4, 5]);
                const maxStart = Math.max(1, Math.min(8, 30 - diff * 4));
                const start = randomInt(1, maxStart);
                const seq = [start, start + diff, start + diff * 2, start + diff * 3];
                const nextVal = start + diff * 4;
                return {
                    category: "Pola",
                    icon: "coin",
                    title: "Pola",
                    instruction: "Lengkapi pola bilangan (<=30)",
                    prompt: "Isi angka koin portal pada kotak tanda tanya (?):",
                    answerType: "box",
                    answerLabel: "(?) = _____",
                    answerValue: `${nextVal}`,
                    visualData: {
                        type: "pattern_numbers",
                        tokens: [...seq.map(String), "?"],
                        diff,
                        itemAsset: pick(["koin", "apel", "ramuan"]),
                    },
                };
            },
            () => {
                const diff = pick([2, 3, 4]);
                const start = randomInt(1 + diff * 4, 30);
                const seq = [start, start - diff, start - diff * 2, start - diff * 3];
                const nextVal = start - diff * 4;
                return {
                    category: "Pola",
                    icon: "energy",
                    title: "Pola",
                    instruction: "Lengkapi pola mundur",
                    prompt: "Energi turun teratur. Berapa nilai pengisi kotak (?)?",
                    answerType: "box",
                    answerLabel: "(?) = _____",
                    answerValue: `${nextVal}`,
                    visualData: {
                        type: "pattern_numbers",
                        tokens: [...seq.map(String), "?"],
                        diff: -diff,
                        itemAsset: "madu",
                    },
                };
            },
            () => {
                const set = pick([
                    {
                        seq: ["Apel", "Koin", "Apel", "Koin", "Apel"],
                        ans: "Koin",
                        opts: ["Apel", "Koin", "Perisai"],
                        rule: "Bergantian Apel & Koin",
                    },
                    {
                        seq: ["Koin", "Koin", "Perisai", "Koin", "Koin"],
                        ans: "Perisai",
                        opts: ["Koin", "Perisai", "Apel"],
                        rule: "2 Koin lalu 1 Perisai",
                    },
                    {
                        seq: ["Slime", "Goblin", "Slime", "Goblin", "Slime"],
                        ans: "Goblin",
                        opts: ["Slime", "Goblin", "Golem"],
                        rule: "Bergantian Slime & Goblin",
                    },
                    {
                        seq: ["Rumput", "Jembatan", "Rumput", "Jembatan", "Rumput"],
                        ans: "Jembatan",
                        opts: ["Rumput", "Jembatan", "Batu"],
                        rule: "Rumput lalu Jembatan",
                    },
                ]);
                return {
                    category: "Pola",
                    icon: "star",
                    title: "Pola",
                    instruction: "Lingkari aset pengisi (?)",
                    prompt: "Lingkari gambar objek pengisi tanda tanya (?) berikut:",
                    answerType: "choices",
                    choices: set.opts,
                    answerValue: set.ans,
                    visualData: { type: "pattern_items", tokens: [...set.seq, "?"], missingIdx: 5, rule: set.rule },
                };
            },
        ];

        const topicTemplates = [
            () => pick(loopTemplates)(),
            () => pick(patternTemplates)(),
            // 3. Pengenalan Variabel (<= 30)
            () => {
                const coinVal = randomInt(5, 22);
                const appleVal = randomInt(2, 12);
                const hero = pick(["Milo", "Kiko", "Niko"]);
                const target = pick(["Koin", "Apel"]);
                return {
                    category: "Pengenalan Variabel",
                    icon: "backpack",
                    title: "Pengenalan Variabel",
                    instruction: "Baca nilai di wadah",
                    prompt: `Berapa nilai isi wadah variabel berlabel "${target}"?`,
                    answerType: "box",
                    answerLabel: `${target} = _____`,
                    answerValue: target === "Koin" ? `${coinVal}` : `${appleVal}`,
                    visualData: {
                        type: "var_intro_box",
                        boxes: [
                            { label: "Koin", val: String(coinVal), icon: "coin", assetKey: "koin" },
                            { label: "Apel", val: String(appleVal), icon: "apple", assetKey: "apel" },
                            { label: "Nama", val: hero, icon: "user", assetKey: "ksatria" },
                        ],
                        highlightLabel: target,
                    },
                };
            },
            // 4. Variabel yang Berubah (<= 30)
            () => {
                const variant = randomInt(0, 1);
                if (variant === 0) {
                    const before = randomInt(2, 14);
                    const add = randomInt(2, 8);
                    return {
                        category: "Variabel yang Berubah",
                        icon: "apple",
                        title: "Variabel yang Berubah",
                        instruction: "Hitung isi terbaru",
                        prompt: `Wadah Apel awal ${before}, pungut +${add}. Isi Apel kini?`,
                        answerType: "box",
                        answerLabel: "_____ apel",
                        answerValue: `${before + add}`,
                        visualData: {
                            type: "var_change_flow",
                            label: "Apel",
                            before,
                            delta: `+${add}`,
                            actionText: "Pungut Apel",
                            assetKey: "apel",
                            actorAsset: "ksatria",
                        },
                    };
                }
                const startE = randomInt(16, 28);
                const loss = pick([4, 6, 8]);
                return {
                    category: "Variabel yang Berubah",
                    icon: "energy",
                    title: "Variabel yang Berubah",
                    instruction: "Hitung nilai sisa",
                    prompt: `Energi awal ${startE}, lari pakai −${loss}. Sisa Energi?`,
                    answerType: "box",
                    answerLabel: "_____ energi",
                    answerValue: `${startE - loss}`,
                    visualData: {
                        type: "var_change_flow",
                        label: "Energi",
                        before: startE,
                        delta: `-${loss}`,
                        actionText: "Lari Cepat",
                        assetKey: "madu",
                        actorAsset: "ksatria",
                    },
                };
            },
            // 5. Variabel Statis dan Variabel Dinamis (<= 30)
            () => {
                const isStaticAsk = randomInt(0, 1) === 0;
                const maxBag = pick([3, 4, 5]);
                const coinBefore = randomInt(2, 6);
                const coinAfter = coinBefore + randomInt(3, 8);
                const hpBefore = randomInt(18, 28);
                const hpAfter = hpBefore - randomInt(4, 8);
                if (isStaticAsk) {
                    return {
                        category: "Variabel Statis dan Variabel Dinamis",
                        icon: "shield",
                        title: "Variabel Statis & Dinamis",
                        instruction: "Lingkari variabel Statis",
                        prompt: "Manakah yang termasuk Variabel Statis (tetap sama)?",
                        answerType: "choices",
                        choices: ["Batas Tas", "Koin Saat Ini", "Energi"],
                        answerValue: "Batas Tas",
                        visualData: {
                            type: "static_vs_dynamic",
                            staticItem: {
                                label: "Batas Tas",
                                before: String(maxBag),
                                after: String(maxBag),
                                assetKey: "tas",
                            },
                            dynamicItem: {
                                label: "Koin Saat Ini",
                                before: String(coinBefore),
                                after: String(coinAfter),
                                assetKey: "koin",
                            },
                            eventLabel: "Memungut Koin",
                        },
                    };
                }
                return {
                    category: "Variabel Statis dan Variabel Dinamis",
                    icon: "bolt",
                    title: "Variabel Statis & Dinamis",
                    instruction: "Lingkari variabel Dinamis",
                    prompt: "Manakah yang termasuk Variabel Dinamis (berubah)?",
                    answerType: "choices",
                    choices: ["Nama Ksatria", "HP Ksatria", "Batas Tas"],
                    answerValue: "HP Ksatria",
                    visualData: {
                        type: "static_vs_dynamic",
                        staticItem: { label: "Nama Ksatria", before: "Milo", after: "Milo", assetKey: "ksatria" },
                        dynamicItem: {
                            label: "HP Ksatria",
                            before: String(hpBefore),
                            after: String(hpAfter),
                            assetKey: "ramuan",
                        },
                        eventLabel: "Duel vs Slime",
                    },
                };
            },
        ];

        return shuffleList(topicTemplates).map((fn, index) => ({
            orderNumber: index + 1,
            ...fn(),
        }));
    },

    /**
     * Tent Headquarters Shop Upgrades (Toko Upgrade Ransel)
     */
    shopUpgrades: [
        {
            id: "backpack_tier1",
            name: "Ransel Petualang Kecil",
            desc: "Menambah kapasitas Max Energi +2 (Total 12 Energi)",
            cost: 3,
            bonusMaxEnergy: 2,
            icon: "backpack",
        },
        {
            id: "backpack_tier2",
            name: "Ransel Ksatria Hutan",
            desc: "Menambah kapasitas Max Energi +3 lagi (Total 15 Energi)",
            cost: 6,
            bonusMaxEnergy: 3,
            icon: "backpack",
        },
        {
            id: "backpack_tier3",
            name: "Ransel Agung Zamrud",
            desc: "Menambah kapasitas Max Energi +5 lagi (Total 20 Energi)",
            cost: 10,
            bonusMaxEnergy: 5,
            icon: "backpack",
        },
        {
            id: "juicy_apple_charm",
            name: "Kantong Buah Tambahan",
            desc: "Menambah kapasitas tas buah sebanyak 1 buah.",
            cost: 5,
            bonusFruitCapacity: 1,
            icon: "apple",
        },
    ],

    /**
     * 6 Campaign Levels (Kampanye Utama: Misi Kebun & Hutan Ajaib)
     * Grid size: 8x8 (0..7, 0..7)
     */
    campaignLevels: [
        {
            level: 1,
            title: "Level 1: Jalan Lurus Kebun Apel",
            concept: "Pola Dasar & Variabel Energi",
            hint: "Susun langkah ke KANAN melewati Apel dan Koin menuju Bibit Ajaib! Coba gunakan tombol [Ulangi 2x] atau [Ulangi 3x] agar lebih cepat.",
            gridSize: 8,
            start: { x: 1, y: 4 },
            goal: { x: 6, y: 4 },
            optimalCommands: 2,
            apples: [{ x: 3, y: 4 }],
            coins: [
                { x: 4, y: 4 },
                { x: 5, y: 4 },
            ],
            rocks: [
                { x: 2, y: 2 },
                { x: 3, y: 2 },
                { x: 4, y: 2 },
                { x: 5, y: 2 },
                { x: 2, y: 6 },
                { x: 3, y: 6 },
                { x: 4, y: 6 },
                { x: 5, y: 6 },
            ],
            muds: [],
        },
        {
            level: 2,
            title: "Level 2: Tikungan L-Shape Pohon Rindang",
            concept: "Pengulangan (Looping) 2 Arah",
            hint: "Jalan ke KANAN 4 kali untuk mengambil Apel & Koin, lalu belok ke ATAS 3 kali menuju Bibit Ajaib!",
            gridSize: 8,
            start: { x: 1, y: 5 },
            goal: { x: 5, y: 2 },
            optimalCommands: 3,
            apples: [
                { x: 3, y: 5 },
                { x: 5, y: 4 },
            ],
            coins: [
                { x: 5, y: 5 },
                { x: 5, y: 3 },
            ],
            rocks: [
                { x: 2, y: 3 },
                { x: 3, y: 3 },
                { x: 4, y: 3 },
                { x: 3, y: 2 },
                { x: 4, y: 2 },
            ],
            muds: [{ x: 2, y: 4 }],
        },
        {
            level: 3,
            title: "Level 3: Tangga Zig-Zag Batu Hutan",
            concept: "Pola Berulang (Kanan -> Atas)",
            hint: "Perhatikan polanya! Melangkah KANAN lalu ATAS secara berulang untuk menaiki tangga kebun dan memetik semua Apel.",
            gridSize: 8,
            start: { x: 1, y: 6 },
            goal: { x: 5, y: 2 },
            optimalCommands: 4,
            apples: [
                { x: 2, y: 5 },
                { x: 4, y: 3 },
            ],
            coins: [
                { x: 2, y: 6 },
                { x: 3, y: 4 },
                { x: 5, y: 3 },
            ],
            rocks: [
                { x: 1, y: 4 },
                { x: 2, y: 3 },
                { x: 3, y: 2 },
                { x: 3, y: 6 },
                { x: 4, y: 5 },
                { x: 5, y: 4 },
            ],
            muds: [],
        },
        {
            level: 4,
            title: "Level 4: Jembatan Semak Berduri",
            concept: "Manajemen Variabel Energi & Apel",
            hint: "Hati-hati! Semak lumpur mengurangi -2 Energi. Ambil jalur atas yang memiliki Pohon Apel agar Energimu tetap penuh!",
            gridSize: 8,
            start: { x: 1, y: 4 },
            goal: { x: 6, y: 4 },
            optimalCommands: 5,
            apples: [
                { x: 2, y: 2 },
                { x: 5, y: 2 },
            ],
            coins: [
                { x: 3, y: 2 },
                { x: 4, y: 2 },
                { x: 6, y: 2 },
            ],
            rocks: [
                { x: 2, y: 4 },
                { x: 3, y: 3 },
                { x: 4, y: 3 },
            ],
            muds: [
                { x: 3, y: 5 },
                { x: 4, y: 5 },
                { x: 5, y: 5 },
            ],
        },
        {
            level: 5,
            title: "Level 5: Labirin Kembar Ksatria",
            concept: "Kombinasi Loop & Optimasi Rute",
            hint: "Gunakan [ATAS] + [Ulangi 3x], lalu [KANAN] + [Ulangi 4x], kemudian turun ke Bibit Ajaib!",
            gridSize: 8,
            start: { x: 1, y: 6 },
            goal: { x: 6, y: 5 },
            optimalCommands: 5,
            apples: [
                { x: 1, y: 3 },
                { x: 4, y: 3 },
                { x: 6, y: 3 },
            ],
            coins: [
                { x: 2, y: 3 },
                { x: 3, y: 3 },
                { x: 5, y: 3 },
                { x: 6, y: 4 },
            ],
            rocks: [
                { x: 2, y: 6 },
                { x: 2, y: 5 },
                { x: 2, y: 4 },
                { x: 4, y: 5 },
                { x: 4, y: 6 },
                { x: 5, y: 5 },
            ],
            muds: [{ x: 3, y: 6 }],
        },
        {
            level: 6,
            title: "Level 6: Puncak Pohon Bibit Ajaib",
            concept: "Misi Puncak Pola, Loop & Variabel",
            hint: "Misi terakhir Kampanye! Kumpulkan Apel di sudut kiri atas terlebih dahulu agar Energimu cukup menembus gerbang ke Bibit Ajaib!",
            gridSize: 8,
            start: { x: 1, y: 6 },
            goal: { x: 6, y: 1 },
            optimalCommands: 4,
            apples: [
                { x: 1, y: 3 },
                { x: 1, y: 1 },
                { x: 4, y: 1 },
            ],
            coins: [
                { x: 1, y: 4 },
                { x: 2, y: 1 },
                { x: 3, y: 1 },
                { x: 5, y: 1 },
            ],
            rocks: [
                { x: 2, y: 6 },
                { x: 2, y: 5 },
                { x: 2, y: 4 },
                { x: 2, y: 3 },
                { x: 4, y: 3 },
                { x: 5, y: 3 },
                { x: 6, y: 3 },
            ],
            muds: [
                { x: 3, y: 2 },
                { x: 5, y: 2 },
            ],
        },
    ],

    /**
     * 5 Deterministic Fixed-Seed Levels for Speed Run Mode
     * ("Peta/seed sudah ditentukan, tidak acak, dengan 5 level spesifik. Timer menghitung naik dari 00:00.")
     */
    speedRunLevels: [
        {
            level: 1,
            seedCode: "SR-SEED-101",
            title: "Speed Run #1: Sprint Lurus Zamrud",
            concept: "Optimasi Loop Tunggal",
            hint: "Gunakan [KANAN] + [Ulangi 3x] + [Ulangi 2x] untuk melesat lurus 5 petak dalam sekejap!",
            gridSize: 8,
            start: { x: 1, y: 3 },
            goal: { x: 6, y: 3 },
            optimalCommands: 2,
            apples: [
                { x: 3, y: 3 },
                { x: 5, y: 3 },
            ],
            coins: [
                { x: 2, y: 3 },
                { x: 4, y: 3 },
            ],
            rocks: [
                { x: 3, y: 2 },
                { x: 3, y: 4 },
                { x: 5, y: 2 },
                { x: 5, y: 4 },
            ],
            muds: [],
        },
        {
            level: 2,
            seedCode: "SR-SEED-202",
            title: "Speed Run #2: Sudut Siku Ksatria",
            concept: "2 Loop Beruntun",
            hint: "Susun [KANAN (x4)] lalu [BAWAH (x4)] untuk menaklukkan sudut siku tercepat!",
            gridSize: 8,
            start: { x: 1, y: 1 },
            goal: { x: 5, y: 5 },
            optimalCommands: 4,
            apples: [
                { x: 4, y: 1 },
                { x: 5, y: 3 },
            ],
            coins: [
                { x: 2, y: 1 },
                { x: 5, y: 1 },
                { x: 5, y: 4 },
            ],
            rocks: [
                { x: 2, y: 2 },
                { x: 3, y: 2 },
                { x: 4, y: 2 },
                { x: 3, y: 4 },
            ],
            muds: [],
        },
        {
            level: 3,
            seedCode: "SR-SEED-303",
            title: "Speed Run #3: Koridor Ganda Hutan",
            concept: "Pola U-Turn Efisien",
            hint: "Naik 3 petak, geser Kanan 4 petak, lalu turun 2 petak ke Bibit Ajaib!",
            gridSize: 8,
            start: { x: 1, y: 5 },
            goal: { x: 5, y: 4 },
            optimalCommands: 4,
            apples: [
                { x: 1, y: 2 },
                { x: 4, y: 2 },
            ],
            coins: [
                { x: 2, y: 2 },
                { x: 3, y: 2 },
                { x: 5, y: 2 },
            ],
            rocks: [
                { x: 2, y: 5 },
                { x: 2, y: 4 },
                { x: 2, y: 3 },
                { x: 3, y: 4 },
                { x: 4, y: 4 },
            ],
            muds: [],
        },
        {
            level: 4,
            seedCode: "SR-SEED-404",
            title: "Speed Run #4: Tangga Cepat Tiga Langkah",
            concept: "Pola Tangga Cepat",
            hint: "Naik ke baris atas lewat jalur kiri, lalu sapu bersih deretan Apel ke kanan!",
            gridSize: 8,
            start: { x: 1, y: 6 },
            goal: { x: 6, y: 2 },
            optimalCommands: 4,
            apples: [
                { x: 1, y: 3 },
                { x: 3, y: 2 },
                { x: 5, y: 2 },
            ],
            coins: [
                { x: 1, y: 2 },
                { x: 2, y: 2 },
                { x: 4, y: 2 },
            ],
            rocks: [
                { x: 2, y: 6 },
                { x: 2, y: 5 },
                { x: 2, y: 4 },
                { x: 4, y: 4 },
                { x: 5, y: 4 },
            ],
            muds: [{ x: 3, y: 5 }],
        },
        {
            level: 5,
            seedCode: "SR-SEED-505",
            title: "Speed Run #5: Grand Finale Mahkota Kode",
            concept: "Optimasi Master Kelas 2 SD",
            hint: "Rute juara: Kanan 5 petak di baris bawah (ambil 2 Apel), lalu Atas 5 petak lurus menuju Bibit Ajaib!",
            gridSize: 8,
            start: { x: 1, y: 6 },
            goal: { x: 6, y: 1 },
            optimalCommands: 4,
            apples: [
                { x: 3, y: 6 },
                { x: 6, y: 6 },
                { x: 6, y: 3 },
            ],
            coins: [
                { x: 2, y: 6 },
                { x: 5, y: 6 },
                { x: 6, y: 4 },
                { x: 6, y: 2 },
            ],
            rocks: [
                { x: 2, y: 5 },
                { x: 3, y: 5 },
                { x: 4, y: 5 },
                { x: 5, y: 5 },
                { x: 4, y: 3 },
                { x: 4, y: 2 },
            ],
            muds: [],
        },
    ],

    /**
     * Deterministic seeded pseudo-random generator (Mulberry32) for map generation.
     */
    createRng(seedNum) {
        let a = seedNum >>> 0;
        return function () {
            let t = (a += 0x6d2b79f5);
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    },

    APP_VERSION: "3.0.0",
    SAVE_SCHEMA_VERSION: 4,
    /**
     * Session Progress Save System (3 slots each for solo, versus, coop).
     * Storage key: 'ksatria_kucing_session_saves_v2'
     */
    SESSION_SAVES_KEY: "ksatria_kucing_session_saves_v2",
    LEGACY_STORAGE_KEY: "ksatria_kucing_endless_saves_v1",

    migrateSessionSlot(slotData) {
        if (!slotData || typeof slotData !== "object") return null;
        const stageNumber = Math.max(1, Number(slotData.stageNumber || slotData.stage) || 1);
        const tierInfo = this.getEnemyTierInfo(stageNumber);
        const sanitizePlayerState = pState => {
            if (!pState || typeof pState !== "object") return pState;
            const rawItemUpgrades =
                pState.itemUpgrades && typeof pState.itemUpgrades === "object" ? pState.itemUpgrades : {};
            const rawShopUpgrades =
                pState.shopUpgrades && typeof pState.shopUpgrades === "object" ? pState.shopUpgrades : {};
            const validPartnerStrat = ["strategic", "sapu_bersih", "fokus"].includes(pState.partnerManualStrategy)
                ? pState.partnerManualStrategy
                : "strategic";
            return {
                ...pState,
                stage: Math.max(1, Number(pState.stage || slotData.stageNumber || slotData.stage || 1) || 1),
                charLevel: Math.max(1, Number(pState.charLevel) || 1),
                exp: Math.max(0, Number(pState.exp) || 0),
                sessionCoins: Math.max(
                    0,
                    Number(pState.sessionCoins ?? slotData.coopSessionCoins ?? slotData.coins ?? 0) || 0,
                ),
                skillRemainingMs: Math.max(0, Number(pState.skillRemainingMs) || 0),
                strategicTactic: pState.strategicTactic || "hit_and_run",
                partnerManualStrategy: validPartnerStrat,
                partnerManualTactic: pState.partnerManualTactic || "guard_escort",
                strategicItemPriority: Array.isArray(pState.strategicItemPriority)
                    ? pState.strategicItemPriority
                    : ["heal", "permanent", "debuff", "buff"],
                strategicItemReserve:
                    pState.strategicItemReserve && typeof pState.strategicItemReserve === "object"
                        ? {
                              heal: pState.strategicItemReserve.heal !== false,
                              buff: pState.strategicItemReserve.buff !== false,
                              debuff: pState.strategicItemReserve.debuff !== false,
                              permanent: pState.strategicItemReserve.permanent !== false,
                          }
                        : { heal: true, buff: true, debuff: true, permanent: true },
                shopUpgrades: {
                    appleBasket: 0,
                    bagCapacity: 0,
                    statHp: 0,
                    statEnergy: 0,
                    statAtk: 0,
                    statDef: 0,
                    statAtkSpeed: 0,
                    statSkillHaste: 0,
                    statAccuracy: 0,
                    ...rawShopUpgrades,
                    statAtkSpeed: Math.max(0, Number(rawShopUpgrades.statAtkSpeed) || 0),
                    statSkillHaste: Math.max(0, Number(rawShopUpgrades.statSkillHaste) || 0),
                    statAccuracy: Math.max(0, Number(rawShopUpgrades.statAccuracy) || 0),
                },
                itemUpgrades: {
                    speed: Math.max(0, Number(rawItemUpgrades.speed) || 0),
                    bagCapacity: Math.max(0, Number(rawItemUpgrades.bagCapacity) || 0),
                    hp: Math.max(0, Number(rawItemUpgrades.hp) || 0),
                    energy: Math.max(0, Number(rawItemUpgrades.energy) || 0),
                    atk: Math.max(0, Number(rawItemUpgrades.atk) || 0),
                    def: Math.max(0, Number(rawItemUpgrades.def) || 0),
                    atkSpeed: Math.max(0, Number(rawItemUpgrades.atkSpeed) || 0),
                    skillHaste: Math.max(0, Number(rawItemUpgrades.skillHaste) || 0),
                },
                items: Array.isArray(pState.items) ? pState.items : [],
                upgrades: pState.upgrades && typeof pState.upgrades === "object" ? { ...pState.upgrades } : {},
            };
        };
        return {
            ...slotData,
            schemaVersion: this.SAVE_SCHEMA_VERSION,
            appVersion: this.APP_VERSION,
            stageNumber,
            difficultyStars: Math.min(5, Math.max(1, Number(slotData.difficultyStars) || 1)),
            enemyCycleTier: tierInfo.cycleTier,
            enemyEvoStage: tierInfo.evoStage,
            enemyEvolutionStage: tierInfo.evoStage,
            player1State: sanitizePlayerState(slotData.player1State),
            player2State: slotData.player2State ? sanitizePlayerState(slotData.player2State) : null,
        };
    },

    getSessionSaves() {
        const emptySaves = () => ({
            solo: [null, null, null],
            versus: [null, null, null],
            coop: [null, null, null],
        });
        try {
            const primaryRaw = localStorage.getItem(this.SESSION_SAVES_KEY);
            const raw = primaryRaw || localStorage.getItem(this.LEGACY_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === "object") {
                    let needsPersist = !primaryRaw;
                    const normalizeCategory = list => {
                        const arr = Array.isArray(list) ? list.slice(0, 3) : [null, null, null];
                        while (arr.length < 3) arr.push(null);
                        return arr.map(slot => {
                            if (!slot || typeof slot !== "object") return null;
                            if ((Number(slot.schemaVersion) || 0) < this.SAVE_SCHEMA_VERSION) {
                                needsPersist = true;
                            }
                            return this.migrateSessionSlot(slot);
                        });
                    };
                    const migrated = {
                        schemaVersion: this.SAVE_SCHEMA_VERSION,
                        solo: normalizeCategory(parsed.solo),
                        versus: normalizeCategory(parsed.versus),
                        coop: normalizeCategory(parsed.coop),
                    };
                    if (needsPersist) {
                        try {
                            localStorage.setItem(this.SESSION_SAVES_KEY, JSON.stringify(migrated));
                        } catch (persistErr) {
                            console.warn("Gagal menyimpan hasil migrasi save slots:", persistErr);
                        }
                    }
                    return migrated;
                }
            }
        } catch (e) {
            console.warn("Gagal membaca save slots sesi:", e);
        }
        return emptySaves();
    },

    saveSessionSlot(category, slotIndex, slotData) {
        const all = this.getSessionSaves();
        const catKey = category === "versus" ? "versus" : category === "coop" ? "coop" : "solo";
        const idx = Math.max(0, Math.min(2, Number(slotIndex) || 0));
        const migratedSlot = this.migrateSessionSlot({
            ...slotData,
            slotIndex: idx,
            category: catKey,
        });
        all[catKey][idx] = {
            ...migratedSlot,
            schemaVersion: this.SAVE_SCHEMA_VERSION,
            appVersion: this.APP_VERSION,
            savedAt: Date.now(),
            savedAtLabel: new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }),
        };
        all.schemaVersion = this.SAVE_SCHEMA_VERSION;
        try {
            localStorage.setItem(this.SESSION_SAVES_KEY, JSON.stringify(all));
            return true;
        } catch (err) {
            console.error("Gagal menyimpan session slot:", err);
            return false;
        }
    },

    loadSessionSlot(category, slotIndex) {
        const all = this.getSessionSaves();
        const catKey = category === "versus" ? "versus" : category === "coop" ? "coop" : "solo";
        const idx = Math.max(0, Math.min(2, Number(slotIndex) || 0));
        return all[catKey][idx];
    },

    deleteSessionSlot(category, slotIndex) {
        const all = this.getSessionSaves();
        const catKey = category === "versus" ? "versus" : category === "coop" ? "coop" : "solo";
        const idx = Math.max(0, Math.min(2, Number(slotIndex) || 0));
        all[catKey][idx] = null;
        try {
            localStorage.setItem(this.SESSION_SAVES_KEY, JSON.stringify(all));
            return true;
        } catch (err) {
            return false;
        }
    },

    // Legacy wrappers for backward compatibility
    ENDLESS_STORAGE_KEY: "ksatria_kucing_session_saves_v2",
    getEndlessSaves() {
        return this.getSessionSaves();
    },
    saveEndlessSlot(subMode, slotIndex, slotData) {
        return this.saveSessionSlot(subMode, slotIndex, slotData);
    },
    loadEndlessSlot(subMode, slotIndex) {
        return this.loadSessionSlot(subMode, slotIndex);
    },
    deleteEndlessSlot(subMode, slotIndex) {
        return this.deleteSessionSlot(subMode, slotIndex);
    },

    drawBridgeTile(context, worldX, worldY, tile, tileSpec, theme = {}) {
        const kind = (tileSpec && tileSpec.kind) || "bridge-single-h";
        context.fillStyle = theme.water || "#1d4ed8";
        context.fillRect(worldX, worldY, tile + 1, tile + 1);
        context.strokeStyle = theme.waterFoam || "#93c5fd";
        context.lineWidth = 1.4;
        context.beginPath();
        context.moveTo(worldX + 5, worldY + 10);
        context.quadraticCurveTo(worldX + 16, worldY + 6, worldX + 28, worldY + 11);
        context.stroke();

        const wood = theme.bridgeWood || "#78350f";
        const rail = theme.bridgeRailing || "#a16207";
        const isJunction = kind.includes("turn") || kind.includes("-t-") || kind === "bridge-cross";

        if (isJunction) {
            const hasN = kind === "bridge-cross" || kind === "bridge-t-new" || kind === "bridge-t-nse" || kind === "bridge-t-nsw" || kind === "bridge-turn-ne" || kind === "bridge-turn-nw";
            const hasS = kind === "bridge-cross" || kind === "bridge-t-sew" || kind === "bridge-t-nse" || kind === "bridge-t-nsw" || kind === "bridge-turn-se" || kind === "bridge-turn-sw";
            const hasE = kind === "bridge-cross" || kind === "bridge-t-new" || kind === "bridge-t-sew" || kind === "bridge-t-nse" || kind === "bridge-turn-ne" || kind === "bridge-turn-se";
            const hasW = kind === "bridge-cross" || kind === "bridge-t-new" || kind === "bridge-t-sew" || kind === "bridge-t-nsw" || kind === "bridge-turn-nw" || kind === "bridge-turn-sw";
            const arm = 7;
            const span = tile - arm * 2;
            context.fillStyle = wood;
            context.fillRect(worldX + arm, worldY + arm, span, span);
            if (hasN) context.fillRect(worldX + arm, worldY, span, arm + 2);
            if (hasS) context.fillRect(worldX + arm, worldY + tile - arm - 2, span, arm + 2);
            if (hasW) context.fillRect(worldX, worldY + arm, arm + 2, span);
            if (hasE) context.fillRect(worldX + tile - arm - 2, worldY + arm, arm + 2, span);

            context.fillStyle = "rgba(0,0,0,0.3)";
            if (hasN) context.fillRect(worldX + arm + 1, worldY + 5, span - 2, 1.5);
            if (hasS) context.fillRect(worldX + arm + 1, worldY + tile - 6, span - 2, 1.5);
            if (hasW) context.fillRect(worldX + 5, worldY + arm + 1, 1.5, span - 2);
            if (hasE) context.fillRect(worldX + tile - 6, worldY + arm + 1, 1.5, span - 2);

            context.fillStyle = rail;
            if (!hasN) context.fillRect(worldX + arm, worldY + arm - 2, span, 3);
            if (!hasS) context.fillRect(worldX + arm, worldY + tile - arm - 1, span, 3);
            if (!hasW) context.fillRect(worldX + arm - 2, worldY + arm, 3, span);
            if (!hasE) context.fillRect(worldX + tile - arm - 1, worldY + arm, 3, span);
            if (hasN) {
                context.fillRect(worldX + arm - 2, worldY, 3, arm);
                context.fillRect(worldX + tile - arm - 1, worldY, 3, arm);
            }
            if (hasS) {
                context.fillRect(worldX + arm - 2, worldY + tile - arm, 3, arm);
                context.fillRect(worldX + tile - arm - 1, worldY + tile - arm, 3, arm);
            }
            if (hasW) {
                context.fillRect(worldX, worldY + arm - 2, arm, 3);
                context.fillRect(worldX, worldY + tile - arm - 1, arm, 3);
            }
            if (hasE) {
                context.fillRect(worldX + tile - arm, worldY + arm - 2, arm, 3);
                context.fillRect(worldX + tile - arm, worldY + tile - arm - 1, arm, 3);
            }
            return;
        }

        context.fillStyle = wood;
        const isV = kind.includes("-v") || kind.endsWith("-n") || kind.endsWith("-s");
        if (isV) {
            context.fillRect(worldX + 7, worldY, tile - 14, tile);
            context.fillStyle = rail;
            context.fillRect(worldX + 5, worldY, 3, tile);
            context.fillRect(worldX + tile - 8, worldY, 3, tile);
            context.fillStyle = "rgba(0,0,0,0.35)";
            context.fillRect(worldX + 7, worldY + 10, tile - 14, 1.5);
            context.fillRect(worldX + 7, worldY + 22, tile - 14, 1.5);
            context.fillRect(worldX + 7, worldY + 34, tile - 14, 1.5);
        } else {
            context.fillRect(worldX, worldY + 7, tile, tile - 14);
            context.fillStyle = rail;
            context.fillRect(worldX, worldY + 5, tile, 3);
            context.fillRect(worldX, worldY + tile - 8, tile, 3);
            context.fillStyle = "rgba(0,0,0,0.35)";
            context.fillRect(worldX + 10, worldY + 7, 1.5, tile - 14);
            context.fillRect(worldX + 22, worldY + 7, 1.5, tile - 14);
            context.fillRect(worldX + 34, worldY + 7, 1.5, tile - 14);
        }
    },

    drawElevationOverlay(context, worldX, worldY, tile, maze, x, y, tileSpec) {
        if (!maze || !maze.elevation) return;
        const size = maze.gridSize;
        const idx = y * size + x;
        const elev = (tileSpec && tileSpec.elevation) || maze.elevation[idx] || 0;
        const isRamp = Boolean(tileSpec && (tileSpec.type === "ramp" || tileSpec.isRamp));
        const theme = maze.theme || {};

        if (isRamp) {
            const rampDir = (tileSpec && tileSpec.rampDir) || "n";
            const isHorizRamp = rampDir === "e" || rampDir === "w";
            context.fillStyle = "rgba(15, 23, 42, 0.26)";
            context.fillRect(worldX + 4, worldY + tile - 4, tile - 8, 5);
            context.fillStyle = theme.cliffStone || "#57534e";
            context.fillRect(worldX + 3, worldY + 3, tile - 6, tile - 6);
            context.fillStyle = "rgba(250, 204, 21, 0.8)";
            if (isHorizRamp) {
                context.fillRect(worldX + 3, worldY + 3, tile - 6, 3);
                context.fillRect(worldX + 3, worldY + tile - 6, tile - 6, 3);
                const stepColors = ["#e7e5e4", "#d6d3d1", "#a8a29e", "#78716c"];
                for (let stepIdx = 0; stepIdx < 4; stepIdx += 1) {
                    const colorIdx = rampDir === "w" ? stepIdx : 3 - stepIdx;
                    const sx = worldX + 5 + stepIdx * 8;
                    context.fillStyle = stepColors[colorIdx];
                    context.fillRect(sx, worldY + 6, 7, tile - 12);
                    context.fillStyle = "rgba(28, 25, 23, 0.45)";
                    context.fillRect(sx + (rampDir === "w" ? 6 : 0), worldY + 6, 1.5, tile - 12);
                }
            } else {
                context.fillRect(worldX + 3, worldY + 3, 3, tile - 6);
                context.fillRect(worldX + tile - 6, worldY + 3, 3, tile - 6);
                const stepColors = ["#e7e5e4", "#d6d3d1", "#a8a29e", "#78716c"];
                for (let stepIdx = 0; stepIdx < 4; stepIdx += 1) {
                    const colorIdx = rampDir === "n" ? stepIdx : 3 - stepIdx;
                    const sy = worldY + 5 + stepIdx * 8;
                    context.fillStyle = stepColors[colorIdx];
                    context.fillRect(worldX + 6, sy, tile - 12, 7);
                    context.fillStyle = "rgba(28, 25, 23, 0.45)";
                    context.fillRect(worldX + 6, sy + 6, tile - 12, 1.5);
                }
            }
            return;
        }

        const getElevAt = (nx, ny) => {
            if (nx < 0 || nx >= size || ny < 0 || ny >= size) return elev;
            return Number(maze.elevation[ny * size + nx]) || 0;
        };

        if (elev === 0) {
            const highN = getElevAt(x, y - 1) > 0;
            const highW = getElevAt(x - 1, y) > 0;
            const highNW = getElevAt(x - 1, y - 1) > 0;
            const highS = getElevAt(x, y + 1) > 0;
            const highE = getElevAt(x + 1, y) > 0;

            if (highN) {
                const dropGradS = context.createLinearGradient(worldX, worldY, worldX, worldY + 14);
                dropGradS.addColorStop(0, "rgba(15, 23, 42, 0.44)");
                dropGradS.addColorStop(0.55, "rgba(15, 23, 42, 0.18)");
                dropGradS.addColorStop(1, "rgba(15, 23, 42, 0)");
                context.fillStyle = dropGradS;
                context.fillRect(worldX, worldY, tile + 1, 14);
            }
            if (highW) {
                const dropGradE = context.createLinearGradient(worldX, worldY, worldX + 11, worldY);
                dropGradE.addColorStop(0, "rgba(15, 23, 42, 0.34)");
                dropGradE.addColorStop(0.6, "rgba(15, 23, 42, 0.14)");
                dropGradE.addColorStop(1, "rgba(15, 23, 42, 0)");
                context.fillStyle = dropGradE;
                context.fillRect(worldX, worldY, 11, tile + 1);
            }
            if (!highN && !highW && highNW) {
                const cornerGrad = context.createRadialGradient(worldX, worldY, 1, worldX, worldY, 12);
                cornerGrad.addColorStop(0, "rgba(15, 23, 42, 0.24)");
                cornerGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
                context.fillStyle = cornerGrad;
                context.fillRect(worldX, worldY, 12, 12);
            }
            if (highS) {
                context.fillStyle = "rgba(15, 23, 42, 0.22)";
                context.fillRect(worldX, worldY + tile - 4, tile + 1, 4);
            }
            if (highE) {
                context.fillStyle = "rgba(15, 23, 42, 0.2)";
                context.fillRect(worldX + tile - 4, worldY, 4, tile + 1);
            }
            return;
        }

        if (elev > 0) {
            context.fillStyle = theme.groundHigh || "rgba(255, 255, 255, 0.16)";
            context.fillRect(worldX, worldY, tile + 1, tile + 1);
            const lowN = getElevAt(x, y - 1) < elev;
            const lowS = getElevAt(x, y + 1) < elev;
            const lowW = getElevAt(x - 1, y) < elev;
            const lowE = getElevAt(x + 1, y) < elev;
            const cliff = theme.cliffStone || "#57534e";
            const crest = theme.cliffHighlight || "#d6d3d1";
            if (lowS) {
                context.fillStyle = crest;
                context.fillRect(worldX, worldY + tile - 12, tile + 1, 2.5);
                context.fillStyle = "rgba(255, 255, 255, 0.25)";
                context.fillRect(worldX, worldY + tile - 14, tile + 1, 2);
                context.fillStyle = cliff;
                context.fillRect(worldX, worldY + tile - 10, tile + 1, 8.5);
                context.fillStyle = "rgba(28, 25, 23, 0.55)";
                context.fillRect(worldX, worldY + tile - 2, tile + 1, 2);
                context.fillRect(worldX + 9, worldY + tile - 9, 1.5, 7);
                context.fillRect(worldX + 22, worldY + tile - 8.5, 1.5, 6.5);
                context.fillRect(worldX + 34, worldY + tile - 9, 1.5, 7);
            }
            if (lowN) {
                context.fillStyle = cliff;
                context.fillRect(worldX, worldY, tile + 1, 5);
                context.fillStyle = crest;
                context.fillRect(worldX, worldY + 4.5, tile + 1, 2);
            }
            if (lowW) {
                context.fillStyle = cliff;
                context.fillRect(worldX, worldY, 5, tile + 1);
                context.fillStyle = crest;
                context.fillRect(worldX + 4.5, worldY, 2, tile + 1);
            }
            if (lowE) {
                context.fillStyle = cliff;
                context.fillRect(worldX + tile - 6, worldY, 6, tile + 1);
                context.fillStyle = crest;
                context.fillRect(worldX + tile - 7, worldY, 2, tile + 1);
                context.fillStyle = "rgba(28, 25, 23, 0.42)";
                context.fillRect(worldX + tile - 1.5, worldY, 1.5, tile + 1);
            }
        }
    },

    getStageGridSize(level) {
        const stage = Math.max(1, Math.floor(Number(level) || 1));
        return Math.min(52, 30 + Math.floor(stage / 10) * 2);
    },

    drawGeologyTile(context, worldX, worldY, tile, geology, theme = {}, detailSeed = 0) {
        if (geology !== 1) return;
        context.fillStyle = theme.groundHigh || theme.ground;
        context.fillRect(worldX, worldY, tile + 1, tile + 1);
        context.strokeStyle = theme.cliffHighlight || theme.trim;
        context.globalAlpha = 0.3;
        context.lineWidth = 1.5;
        context.beginPath();
        const offset = detailSeed % 7;
        context.ellipse(worldX + 21, worldY + 22 + offset, 14, 7, -0.2, 0, Math.PI);
        context.stroke();
        context.beginPath();
        context.ellipse(worldX + 21, worldY + 23 + offset, 8, 3.5, -0.2, 0, Math.PI);
        context.stroke();
        context.globalAlpha = 1;
    },

    drawNaturalObjectTile(context, worldX, worldY, tile, tileSpec, theme = {}, random = 0) {
        if (!tileSpec || !tileSpec.object) return;
        const obj = tileSpec.object;
        const isInterior = Boolean(tileSpec.interiorBarrier);
        const variant = tileSpec.variant !== undefined ? tileSpec.variant : random % 4;
        const biomeKey = theme.biomeKey || "tropical";

        if (isInterior) {
            context.fillStyle = theme.wall || "#17412d";
            context.globalAlpha = 0.45;
            context.fillRect(worldX, worldY, tile + 1, tile + 1);
            context.globalAlpha = 1;
        }

        if (obj === "pohon") {
            const canopyDark = theme.wall || "#14532d";
            const canopyMid = biomeKey === "highland" ? "#3f6212" : biomeKey === "swamp" ? "#1e4d3b" : "#15803d";
            const canopyLight = theme.trim || "#22c55e";
            const ox = (variant % 2 === 0 ? -1 : 1) * (variant > 1 ? 2 : 1);
            const oy = variant >= 2 ? -1 : 1;
            const radius = isInterior ? 16.5 + (variant % 2) * 1.5 : 14;
            if (isInterior) {
                context.fillStyle = "rgba(2, 6, 23, 0.28)";
                context.beginPath();
                context.ellipse(worldX + 21 + ox, worldY + 25 + oy, radius + 1.5, radius * 0.72, 0, 0, Math.PI * 2);
                context.fill();
            }
            context.fillStyle = biomeKey === "bamboo_grove" ? "#65a30d" : "#78350f";
            context.fillRect(worldX + 18 + ox * 0.5, worldY + 25, 6, 13);
            context.fillStyle = canopyDark;
            context.beginPath();
            context.arc(worldX + 21 + ox, worldY + 18 + oy, radius, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = canopyMid;
            context.beginPath();
            context.arc(worldX + 21 + ox, worldY + 16 + oy, radius * 0.78, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = canopyLight;
            context.beginPath();
            context.arc(worldX + 19 + ox, worldY + 14 + oy, radius * 0.48, 0, Math.PI * 2);
            context.fill();
        } else if (obj === "batu") {
            if (isInterior) {
                context.fillStyle = "rgba(2, 6, 23, 0.24)";
                context.beginPath();
                context.ellipse(worldX + 21, worldY + 26, 15, 10, 0, 0, Math.PI * 2);
                context.fill();
            }
            context.fillStyle = theme.cliffStone || "#475569";
            context.beginPath();
            context.ellipse(worldX + 21, worldY + 24, isInterior ? 14 : 12, isInterior ? 10 : 9, 0, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = theme.trim || "#86efac";
            context.beginPath();
            context.ellipse(worldX + 18, worldY + 20, 7, 3.5, 0.25, 0, Math.PI * 2);
            context.fill();
        } else if (obj === "lubang") {
            context.fillStyle = "rgba(15, 23, 42, 0.35)";
            context.beginPath();
            context.ellipse(worldX + 21, worldY + 22, 15, 10.5, 0, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#0f172a";
            context.beginPath();
            context.ellipse(worldX + 21, worldY + 21, 13, 9, 0, 0, Math.PI * 2);
            context.fill();
            context.fillStyle = "#020617";
            context.beginPath();
            context.ellipse(worldX + 21, worldY + 21, 9, 6, 0, 0, Math.PI * 2);
            context.fill();
        } else if (obj === "akar") {
            context.strokeStyle = "#78350f";
            context.lineWidth = 3.5;
            context.beginPath();
            context.moveTo(worldX + 6, worldY + 22);
            context.quadraticCurveTo(worldX + 18, worldY + 32, worldX + 36, worldY + 20);
            context.stroke();
        } else if (obj === "tanaman-merambat") {
            context.strokeStyle = "#15803d";
            context.lineWidth = 3;
            context.beginPath();
            context.moveTo(worldX + 6, worldY + 10);
            context.bezierCurveTo(
                worldX + 24,
                worldY + 22,
                worldX + 14,
                worldY + 34,
                worldX + 36,
                worldY + 36,
            );
            context.stroke();
            context.fillStyle = "#4ade80";
            context.beginPath();
            context.arc(worldX + 16, worldY + 18, 3, 0, Math.PI * 2);
            context.arc(worldX + 26, worldY + 28, 3, 0, Math.PI * 2);
            context.fill();
        }
    },

    drawArenaOuterBorder(context, maze, startX = 0, startY = 0, endX = null, endY = null, tile = 42) {
        if (!context || !maze || !maze.tiles || !maze.gridSize) return;
        const size = maze.gridSize;
        const minX = Math.max(0, startX | 0);
        const minY = Math.max(0, startY | 0);
        const maxX = Math.min(size, endX === null ? size : endX | 0);
        const maxY = Math.min(size, endY === null ? size : endY | 0);
        const isOutsideAt = (tx, ty) => {
            if (tx < 0 || tx >= size || ty < 0 || ty >= size) return true;
            const spec = maze.tiles[ty * size + tx];
            return Boolean(!spec || spec.outside || spec.type === "void");
        };

        const outerSegments = [];
        const innerSegments = [];
        const inset = 2.2;
        for (let y = minY; y < maxY; y += 1) {
            for (let x = minX; x < maxX; x += 1) {
                if (isOutsideAt(x, y)) continue;
                const px = x * tile;
                const py = y * tile;
                if (isOutsideAt(x, y - 1)) {
                    outerSegments.push([px, py, px + tile, py]);
                    innerSegments.push([px + inset, py + inset, px + tile - inset, py + inset]);
                }
                if (isOutsideAt(x, y + 1)) {
                    outerSegments.push([px, py + tile, px + tile, py + tile]);
                    innerSegments.push([px + inset, py + tile - inset, px + tile - inset, py + tile - inset]);
                }
                if (isOutsideAt(x - 1, y)) {
                    outerSegments.push([px, py, px, py + tile]);
                    innerSegments.push([px + inset, py + inset, px + inset, py + tile - inset]);
                }
                if (isOutsideAt(x + 1, y)) {
                    outerSegments.push([px + tile, py, px + tile, py + tile]);
                    innerSegments.push([px + tile - inset, py + inset, px + tile - inset, py + tile - inset]);
                }
            }
        }
        if (!outerSegments.length) return;

        const theme = maze.theme || {};
        context.save();
        context.lineCap = "round";
        context.lineJoin = "round";
        context.strokeStyle = theme.wall || "#081911";
        context.lineWidth = 6;
        context.beginPath();
        for (let i = 0; i < outerSegments.length; i += 1) {
            const s = outerSegments[i];
            context.moveTo(s[0], s[1]);
            context.lineTo(s[2], s[3]);
        }
        context.stroke();

        context.strokeStyle = theme.trim || theme.accent || "#86efac";
        context.lineWidth = 2.2;
        context.beginPath();
        for (let i = 0; i < innerSegments.length; i += 1) {
            const s = innerSegments[i];
            context.moveTo(s[0], s[1]);
            context.lineTo(s[2], s[3]);
        }
        context.stroke();
        context.restore();
    },

};

if (typeof window !== "undefined") {
    window.GameData = GameData;
}
