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
                id: "skill-badai-bilah",
                name: "Badai Bilah Kembar",
                unlockTier: 2,
                cooldown: 10.5,
                energyCost: 11,
                desc: "6x tebasan silang AoE penuh di sekitar ksatria + dorongan cepat 3.5 detik.",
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
                id: "skill-aegis-rimba",
                name: "Aegis Pelindung Rimba",
                unlockTier: 2,
                cooldown: 12.0,
                energyCost: 12,
                desc: "Perisai kebal & pulih +20% HP + gelombang kejut pelumpuh musuh sekitar.",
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
                id: "skill-belahan-meteor",
                name: "Belahan Meteor",
                unlockTier: 2,
                cooldown: 11.5,
                energyCost: 12,
                desc: "Sabetan garis energi raksasa menembus barisan musuh (235% ATK) & hempas kuat.",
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
                id: "skill-hujan-tombak",
                name: "Hujan Tombak Penembus",
                unlockTier: 2,
                cooldown: 10.5,
                energyCost: 11,
                desc: "Tembak 3 tombak energi kipas penembus musuh hingga 5.5 grid + efek lambat.",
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
                id: "skill-panah-bintang",
                name: "Panah Bintang Penembus",
                unlockTier: 2,
                cooldown: 11.0,
                energyCost: 11,
                desc: "Lepaskan panah cahaya penembus barisan musuh jarak 11 grid dengan ledakan AoE.",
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
                id: "skill-badai-aether",
                name: "Badai Aether Rimba",
                unlockTier: 2,
                cooldown: 11.0,
                energyCost: 12,
                desc: "Lepaskan 3 bola aether kipas berdaya ledak AoE (140% ATK per bola).",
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
                id: "skill-gerhana-rimba",
                name: "Gerhana Rimba",
                unlockTier: 2,
                cooldown: 11.0,
                energyCost: 12,
                desc: "Gelombang sabit ganda (200% ATK) + lifesteal 18% + perlambat musuh 2.5 detik.",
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
                id: "skill-hantaman-pelindung",
                name: "Hantaman Pelindung Agung",
                unlockTier: 2,
                cooldown: 12.0,
                energyCost: 12,
                desc: "Gelombang kejut stun 2.4d (165% ATK) + Perisai Tim 30% HP + pulih +15% HP tim.",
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
            atkSpeedBonus: Math.min(0.65, Number(((evo.bonusAtkSpeed || 0) + extraSteps * (step.atkSpeedBonus || 0)).toFixed(4))),
            skillHasteBonus: Math.min(0.35, Number(((evo.bonusSkillHaste || 0) + extraSteps * (step.skillHasteBonus || 0)).toFixed(4))),
            parryBonus: Math.min(0.2, Number((extraSteps * (step.parryBonus || 0)).toFixed(4))),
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

    APP_VERSION: "2.38.0",
    SAVE_SCHEMA_VERSION: 4,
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
                attackDesc: `${evo.special} • Jangkauan ${evo.attackRange || 1} grid (jeda ${evo.attackCooldown || 320}ms).`,
                stats: {
                    hp: `+${evo.bonusHp || 0} Bonus`,
                    energy: `+${evo.bonusEnergy || 0} Energi Maks`,
                    atk: `+${evo.bonusAtk || 0} Bonus`,
                    def: `+${evo.bonusDef || 0} Bonus`,
                    speed: evo.attackCooldown <= 200 || (evo.bonusSpeed || 0) >= 0.08 ? "Sangat Cepat" : "Normal",
                },
                skillName: evo.skill ? `${evo.skill.name} (${evo.skill.energyCost}E • CD ${evo.skill.cooldown}d)` : "-",
                skillDesc: evo.skill ? evo.skill.desc : "-",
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
};
