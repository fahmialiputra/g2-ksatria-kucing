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
            badge: "KONSEP 1: VARIABEL ENERGI (WAKTU)",
            title: "Variabel Energi (Berubah Seiring Waktu)",
            narration:
                "Variabel energi berubah seiring waktu! Berlari mengurangi 2 energi setiap detik, sedangkan beristirahat santai menghemat dan mengisi kembali tenaga ksatria.",
            summary: "Lari kurangi 2 energi/detik. Diam santai hemat dan pulihkan tenaga.",
            points: [
                { icon: "energy", label: "Waktu Berjalan", desc: "Detik jam terus mengubah nilai variabel energi." },
                { icon: "right", label: "Kucing Lari", desc: "Kurang 2 energi setiap detik melangkah." },
                { icon: "timer", label: "Kucing Diam", desc: "Kurang 1 energi setiap 5 detik saat santai." },
            ],
            labType: "energy_sim",
        },
        {
            id: 2,
            badge: "KONSEP 2: POLA KOIN (PROGRES)",
            title: "Pola Koin (Berubah Berdasarkan Progres)",
            narration:
                "Variabel koin bertambah setiap langkah progres mencari koin emas. Portal rimbun akan terbuka saat target koin tercapai!",
            summary: "Koin bertambah dari 0 menuju target (3, 5, atau 7) untuk membuka portal.",
            points: [
                { icon: "coin", label: "Langkah Progres", desc: "Menemukan koin emas menambah nilai variabel +1." },
                { icon: "flag", label: "Target Portal", desc: "Pintu portal mencocokkan koin terkumpul dengan target." },
                { icon: "seed", label: "Gerbang Terbuka", desc: "Saat progres koin penuh, gerbang terbuka lebar." },
            ],
            labType: "coin_sim",
        },
        {
            id: 3,
            badge: "KONSEP 3: SAKLAR AJAIB (AKTIF / TIDAK AKTIF)",
            title: "Saklar Ajaib (Bernilai Aktif / Tidak Aktif)",
            narration:
                "Variabel saklar hanya memiliki dua kemungkinan nilai: Aktif (Menyala) atau Tidak Aktif (Padam). Seperti saklar obor atau perisai pelindung ksatria!",
            summary: "Hanya bernilai 2 keadaan: Saklar Aktif (Menyala) atau Tidak Aktif (Padam).",
            points: [
                { icon: "bolt", label: "Saklar Menyala", desc: "Nilai variabel = Aktif (Perisai atau lampu bersinar)." },
                { icon: "shield", label: "Saklar Padam", desc: "Nilai variabel = Tidak Aktif (Perisai redup/padam)." },
                { icon: "user", label: "Sentuhan Saklar", desc: "Satu kali tekan langsung membalik keadaan saklar." },
            ],
            labType: "switch_sim",
        },
        {
            id: 4,
            badge: "KONSEP 4: TAS DAN BUAH (KEJADIAN)",
            title: "Tas Petualang (Berubah Berdasarkan Kejadian)",
            narration:
                "Isi tas ksatria berubah saat terjadi kejadian! Kejadian memungut buah menambah isi tas, sedangkan kejadian memakan buah mengurangi isi tas dan mengisi energi.",
            summary: "Isi tas berubah saat ada kejadian: memungut buah (+1) atau memakan buah (-1).",
            points: [
                { icon: "backpack", label: "Wadah Tas", desc: "Menampung bekal apel dan perlengkapan ksatria." },
                { icon: "apple", label: "Kejadian Memungut", desc: "Menemukan buah di semak menambah isi tas +1." },
                { icon: "heart", label: "Kejadian Memakan", desc: "Makan buah mengurangi tas -1 dan tambah +25 energi." },
            ],
            labType: "fruit_sim",
        },
        {
            id: 5,
            badge: "KONSEP 5: STATUS KARAKTER (VARIABEL GABUNGAN)",
            title: "Status Karakter (Variabel Gabungan)",
            narration:
                "Status ksatria dan musuh adalah variabel gabungan besar! Di dalamnya tersimpan gabungan variabel HP (darah), Energi, Level, Daya Serang, dan Ketahanan.",
            summary: "Satu kartu profil menyimpan gabungan variabel: HP, Energi, Level, Serangan, dan Bertahan.",
            points: [
                { icon: "users", label: "Profil Gabungan", desc: "Satu wadah menampung banyak variabel sekaligus." },
                { icon: "sword", label: "Status Serangan & HP", desc: "HP, Energi, Level, dan Senjata tersimpan bersama." },
                { icon: "star", label: "Status Musuh", desc: "Musuh rimba juga memiliki variabel gabungan sendiri." },
            ],
            labType: "composite_status_sim",
        },
    ],

    /**
     * Builds a fresh ten-question quiz from the 5 variable learning rules.
     */
    generateQuizQuestions() {
        const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
        const pick = items => items[randomInt(0, items.length - 1)];
        const make = (category, question, hint, correct, distractors, explanation, visualData = null) => {
            const answer = String(correct);
            const choices = [...new Set([answer, ...distractors.map(String)])].slice(0, 4);
            const numericAnswer = answer.match(/^(-?\d+)(.*)$/);
            for (let offset = 1; choices.length < 4; offset += 1) {
                const option = numericAnswer
                    ? `${Number(numericAnswer[1]) + offset}${numericAnswer[2]}`
                    : `Pilihan Lain (${offset})`;
                if (!choices.includes(option)) choices.push(option);
            }
            for (let index = choices.length - 1; index > 0; index -= 1) {
                const swap = randomInt(0, index);
                [choices[index], choices[swap]] = [choices[swap], choices[index]];
            }
            return {
                category,
                question,
                visualHint: hint,
                options: choices,
                correctIndex: choices.indexOf(answer),
                explanation,
                visualData,
            };
        };

        const moveSeconds = randomInt(2, 6);
        const startingEnergy = randomInt(60, 95);
        const movingEnergy = startingEnergy - moveSeconds * 2;
        const idleIntervals = randomInt(2, 6);
        const idleSeconds = idleIntervals * 5;
        const idleLoss = idleIntervals;

        const portalRequirement = pick([3, 4, 5, 6, 7, 8]);
        const collectedCoins = randomInt(0, portalRequirement - 1);
        const coinsRemaining = portalRequirement - collectedCoins;
        const oddRequirement = pick([3, 5, 7]);

        const fruitStart = randomInt(40, 75);
        const fruitGain = 25;
        const fruitResult = Math.min(100, fruitStart + fruitGain);
        const bagApples = randomInt(2, 3);

        const heroHp = randomInt(70, 90);
        const heroAtk = 18;
        const heroDef = 6;
        const slimeHp = 35;
        const slimeAtk = 12;

        const questions = [
            // 1. Variabel Energi (Waktu - Lari)
            make(
                "Variabel Energi",
                `Energi awal ${startingEnergy}. Ksatria lari ${moveSeconds} detik (-${moveSeconds * 2}). Sisa berapa energi?`,
                `Lari kurangi 2 energi/detik: ${moveSeconds} x 2 = ${moveSeconds * 2}`,
                `${movingEnergy} energi`,
                [`${movingEnergy + 4} energi`, `${movingEnergy - 2} energi`, `${startingEnergy - moveSeconds} energi`],
                `Lari kurangi 2 energi setiap detik: ${startingEnergy} - ${moveSeconds * 2} = ${movingEnergy} energi.`,
                { type: "energy", start: startingEnergy, loss: moveSeconds * 2, result: movingEnergy, seconds: moveSeconds },
            ),
            // 2. Variabel Energi (Waktu - Diam/Santai)
            make(
                "Variabel Energi",
                `Ksatria diam santai selama ${idleSeconds} detik. Berapa energi yang berkurang?`,
                "Diam santai hanya kurangi 1 energi setiap 5 detik",
                `${idleLoss} energi`,
                [`${idleLoss + 2} energi`, `${idleSeconds} energi`, `${idleLoss * 2} energi`],
                `${idleSeconds} detik santai = ${idleIntervals} kali 5 detik, jadi berkurang ${idleLoss} energi.`,
                { type: "idle", seconds: idleSeconds, intervals: idleIntervals, loss: idleLoss },
            ),
            // 3. Pola Koin (Progres - Koin Kurang)
            make(
                "Pola Koin",
                `Portal butuh ${portalRequirement} koin emas. Sudah ada ${collectedCoins}. Kurang berapa koin lagi?`,
                `Hitung kekurangan: ${portalRequirement} - ${collectedCoins}`,
                `${coinsRemaining} koin`,
                [`${coinsRemaining + 1} koin`, `${portalRequirement} koin`, `${collectedCoins} koin`],
                `Koin pembuka portal yang masih dicari: ${portalRequirement} - ${collectedCoins} = ${coinsRemaining} koin.`,
                { type: "coin_remaining", req: portalRequirement, gathered: collectedCoins, remaining: coinsRemaining },
            ),
            // 4. Pola Koin (Progres - Pola Ganjil/Genap)
            make(
                "Pola Koin",
                `Level ganjil meminta ${oddRequirement} koin. Apakah sesuai pola portal level ganjil (3, 5, 7)?`,
                "Pola portal level ganjil: 3, 5, atau 7 koin emas",
                "Ya, Cocok",
                ["Tidak Cocok", "Hanya Saat Lari", "Hanya Saat Malam"],
                `${oddRequirement} koin sangat cocok dengan pola portal level ganjil (3, 5, 7).`,
                { type: "coin_pattern", level: 1, req: oddRequirement, isMatch: true },
            ),
            // 5. Saklar Ajaib (Aktif / Tidak Aktif - Nilai Saklar)
            make(
                "Saklar Ajaib",
                "Variabel saklar perisai saat ini Menyala. Nilai variabel saklar tersebut adalah?",
                "Saklar hanya punya 2 nilai: Aktif (Menyala) atau Tidak Aktif (Padam)",
                "Aktif",
                ["Tidak Aktif", "Separo", "Kosong"],
                "Ketika lampu saklar perisai menyala terang, nilai variabelnya adalah Aktif.",
                { type: "switch_state", active: true, title: "Saklar Perisai Menyala" },
            ),
            // 6. Saklar Ajaib (Aktif / Tidak Aktif - Balik Nilai)
            make(
                "Saklar Ajaib",
                "Jika saklar obor sedang Aktif (Menyala) lalu ditekan 1 kali, bagaimana nilainya sekarang?",
                "Satu kali tekan membalik nilai: Aktif menjadi Tidak Aktif",
                "Tidak Aktif",
                ["Tetap Aktif", "Rusak", "Dobel Aktif"],
                "Menekan saklar akan membalik keadaannya dari Aktif (Menyala) menjadi Tidak Aktif (Padam).",
                { type: "switch_toggle", before: true, after: false },
            ),
            // 7. Tas dan Buah (Kejadian - Memungut Buah)
            make(
                "Tas dan Buah",
                `Di tas ada ${bagApples} apel. Terjadi kejadian memungut 1 apel di semak. Berapa apel di tas sekarang?`,
                "Kejadian memungut menambah isi tas +1",
                `${bagApples + 1} buah`,
                [`${bagApples} buah`, `${bagApples - 1} buah`, "0 buah"],
                `Kejadian memungut apel menambah isi tas: ${bagApples} + 1 = ${bagApples + 1} buah.`,
                { type: "fruit_count", before: bagApples, after: bagApples + 1, event: "pick" },
            ),
            // 8. Tas dan Buah (Kejadian - Memakan Buah)
            make(
                "Tas dan Buah",
                `Energi ${fruitStart}. Terjadi kejadian makan 1 apel (+25). Berapa energi ksatria sekarang?`,
                "1 apel pulihkan +25 energi sampai batas tas penuh 100",
                `${fruitResult} energi`,
                [`${Math.max(10, fruitResult - 10)} energi`, `${fruitStart} energi`, `${fruitStart - 25} energi`],
                `Makan 1 apel pulihkan +25 energi: ${fruitStart} + 25 = ${fruitResult} energi.`,
                { type: "fruit_eat", start: fruitStart, gain: fruitGain, result: fruitResult },
            ),
            // 9. Status Karakter (Variabel Gabungan - Inspeksi)
            make(
                "Status Karakter",
                `Status ksatria: HP ${heroHp}, Serangan ${heroAtk}, Bertahan ${heroDef}. Manakah nilai Serangan ksatria?`,
                "Kartu status gabungan menyimpan HP, Serangan, dan Bertahan secara bersama",
                `${heroAtk} Serangan`,
                [`${heroHp} Serangan`, `${heroDef} Serangan`, "10 Serangan"],
                `Pada kartu status gabungan ksatria, nilai variabel Serangan adalah ${heroAtk}.`,
                { type: "composite_inspect", hp: heroHp, atk: heroAtk, def: heroDef, isPlayer: true },
            ),
            // 10. Status Karakter (Variabel Gabungan - Perbandingan Musuh)
            make(
                "Status Karakter",
                `Ksatria (HP ${heroHp}) vs Slime (HP ${slimeHp}). Berapa selisih HP pada kedua status karakter?`,
                `Selisih HP: ${heroHp} - ${slimeHp}`,
                `${heroHp - slimeHp} HP`,
                [`${heroHp - slimeHp + 5} HP`, `${heroHp} HP`, `${slimeHp} HP`],
                `Selisih nilai variabel HP ksatria dan musuh adalah ${heroHp} - ${slimeHp} = ${heroHp - slimeHp} HP.`,
                { type: "composite_compare", heroHp, slimeHp, diff: heroHp - slimeHp },
            ),
        ];

        for (let index = questions.length - 1; index > 0; index -= 1) {
            const swap = randomInt(0, index);
            [questions[index], questions[swap]] = [questions[swap], questions[index]];
        }
        return questions;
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
            type: "food",
            desc: "+35 Energi & +15 HP",
            healEnergy: 35,
            healHp: 15,
            dropWeight: 0,
        },
        "madu-emas": {
            id: "madu-emas",
            name: "Madu Hutan Emas",
            type: "food",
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
            type: "buff",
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
     * Advantages: +35% outgoing damage / -20% incoming damage (Shield vs Boss: +15% / -20%).
     * Disadvantage: -20% outgoing damage / +25% incoming damage.
     */
    COUNTER_TYPE_MATRIX: {
        pveStrong: {
            "dual-sword": ["slime-rimba"],
            "great-sword": ["golem-akar"],
            "spear-sword": ["goblin-pencuri"],
            archer: ["goblin-pencuri"],
            "shield-sword": [],
        },
        pveWeak: {
            "dual-sword": ["golem-akar"],
            "great-sword": ["goblin-pencuri"],
            "spear-sword": ["slime-rimba"],
            archer: ["slime-rimba"],
            "shield-sword": [],
        },
        pvpStrong: {
            "great-sword": ["shield-sword"],
            "shield-sword": ["archer", "spear-sword"],
            "spear-sword": ["dual-sword"],
            archer: ["dual-sword"],
            "dual-sword": ["great-sword"],
        },
    },

    getCounterTypeMatchup(attackerType, defenderType, options = {}) {
        const isBoss = Boolean(options.isBoss);
        const isEnemyAttack = Boolean(options.isEnemyAttack);
        const isPvp = Boolean(options.isPvp);
        if (!attackerType || !defenderType) {
            return { multiplier: 1, relation: "neutral", label: "Netral" };
        }

        if (isPvp) {
            const strongList = this.COUNTER_TYPE_MATRIX.pvpStrong[attackerType] || [];
            if (strongList.includes(defenderType)) {
                return { multiplier: 1.35, relation: "strong", label: "Unggul Tipe (+35%)" };
            }
            const reverseList = this.COUNTER_TYPE_MATRIX.pvpStrong[defenderType] || [];
            if (reverseList.includes(attackerType)) {
                return { multiplier: 0.8, relation: "weak", label: "Tertahan Tipe (-20%)" };
            }
            return { multiplier: 1, relation: "neutral", label: "Seimbang" };
        }

        if (!isEnemyAttack) {
            // Player attacking Enemy
            if (attackerType === "shield-sword" && isBoss) {
                return { multiplier: 1.15, relation: "strong", label: "Unggul vs Boss (+15%)" };
            }
            const strongEnemies = this.COUNTER_TYPE_MATRIX.pveStrong[attackerType] || [];
            if (strongEnemies.includes(defenderType)) {
                return { multiplier: 1.35, relation: "strong", label: "Efektif (+35%)" };
            }
            const weakEnemies = this.COUNTER_TYPE_MATRIX.pveWeak[attackerType] || [];
            if (weakEnemies.includes(defenderType)) {
                return { multiplier: 0.8, relation: "weak", label: "Tertahan (-20%)" };
            }
            return { multiplier: 1, relation: "neutral", label: "Normal" };
        }

        // Enemy attacking Player (attackerType = enemyType, defenderType = player weaponClass)
        if (defenderType === "shield-sword") {
            return {
                multiplier: isBoss ? 0.8 : 0.9,
                relation: "weak",
                label: "Tertahan Perisai",
            };
        }
        const playerStrongAgainst = this.COUNTER_TYPE_MATRIX.pveStrong[defenderType] || [];
        if (playerStrongAgainst.includes(attackerType)) {
            return { multiplier: 0.8, relation: "weak", label: "Tertahan (-20%)" };
        }
        const playerWeakAgainst = this.COUNTER_TYPE_MATRIX.pveWeak[defenderType] || [];
        if (playerWeakAgainst.includes(attackerType)) {
            return { multiplier: 1.25, relation: "strong", label: "Kelemahan (+25%)" };
        }
        return { multiplier: 1, relation: "neutral", label: "Normal" };
    },

    ENEMY_CATALOG: {
        "slime-rimba": {
            type: "slime-rimba",
            name: "Slime Rimba",
            baseHp: 35,
            baseAtk: 6,
            baseDef: 1,
            baseExp: 28,
            speed: 0.65,
            color: "#52c41a",
        },
        "goblin-pencuri": {
            type: "goblin-pencuri",
            name: "Goblin Pencuri",
            baseHp: 55,
            baseAtk: 10,
            baseDef: 3,
            baseExp: 42,
            speed: 0.95,
            color: "#faad14",
        },
        "golem-akar": {
            type: "golem-akar",
            name: "Golem Akar Purba",
            baseHp: 90,
            baseAtk: 16,
            baseDef: 7,
            baseExp: 65,
            speed: 0.45,
            color: "#8c8c8c",
        },
    },

    /**
     * 5 Player Evolutions (unlocked once upon reaching Character Level 15 in Endless Mode).
     * Resets character level back to 1 with upgraded base stats and distinct attack properties.
     */
    PLAYER_EVOLUTIONS: {
        "dual-sword": {
            id: "dual-sword",
            name: "Ksatria Dua Pedang",
            icon: "sword",
            desc: "Dua bilah pedang tajam! Serangan ayunan lebih cepat, sedikit peningkatan daya serang, jangkauan 1 grid.",
            attackCooldown: 190,
            attackRange: 1,
            attackArea: "single_front",
            bonusAtk: 6,
            bonusDef: 0,
            bonusHp: 15,
            special: "Ayunan pedang kilat lebih cepat",
            counterHint: "Unggul vs Slime (+35%) • Rentan vs Golem",
            skill: {
                id: "skill-tebasan-kilat",
                name: "Tebasan Kilat",
                cooldown: 6.5,
                energyCost: 7,
                desc: "3x tebasan cepat beruntun + dorongan kecepatan sesaat.",
            },
        },
        "shield-sword": {
            id: "shield-sword",
            name: "Ksatria Pedang Berperisai",
            icon: "shield",
            desc: "Pedang kokoh dan perisai baja! Ketahanan tinggi, kebal efek serangan musuh, dan probabilitas menangkis serangan.",
            attackCooldown: 320,
            attackRange: 1,
            attackArea: "single_front",
            bonusAtk: 4,
            bonusDef: 8,
            bonusHp: 35,
            parryChance: 0.35,
            statusImmune: true,
            special: "Kebal racun/slow/lumpuh & 35% tangkis serangan",
            counterHint: "Tahan semua & Unggul vs Boss (+15% DMG)",
            skill: {
                id: "skill-benteng-cahaya",
                name: "Benteng Cahaya",
                cooldown: 8.0,
                energyCost: 8,
                desc: "Kebal & pantul 50% ATK penyerang selama 4d + dorong musuh sekitar.",
            },
        },
        "great-sword": {
            id: "great-sword",
            name: "Ksatria Pedang Besar",
            icon: "sword",
            desc: "Pedang raksasa pemotong rimba! Ayunan pedang luas mencakup 3 grid menyamping dengan peningkatan daya serang cukup banyak.",
            attackCooldown: 440,
            attackRange: 1,
            attackArea: "sweep_3_lateral",
            bonusAtk: 14,
            bonusDef: 2,
            bonusHp: 20,
            special: "Ayunan luas 3 grid menyamping",
            counterHint: "Unggul vs Golem (+35%) • Rentan vs Goblin",
            skill: {
                id: "skill-gelombang-gempa",
                name: "Gelombang Gempa",
                cooldown: 7.5,
                energyCost: 9,
                desc: "Hantaman gelombang tanah luas (165% ATK) & hentikan musuh 2 detik.",
            },
        },
        "spear-sword": {
            id: "spear-sword",
            name: "Ksatria Pedang Tongkat",
            icon: "sword",
            desc: "Pedang bertongkat panjang! Tusukan lurus menjangkau 3 grid lurus ke depan dengan peningkatan daya serang.",
            attackCooldown: 410,
            attackRange: 3,
            attackArea: "line_3_forward",
            bonusAtk: 7,
            bonusDef: 1,
            bonusHp: 15,
            special: "Tusukan lurus 3 grid ke depan",
            counterHint: "Unggul vs Goblin (+35%) • Rentan vs Slime",
            skill: {
                id: "skill-tombak-badai",
                name: "Tombak Badai",
                cooldown: 7.0,
                energyCost: 7,
                desc: "Tembakan tombak energi menembus seluruh musuh hingga 4.5 grid.",
            },
        },
        "archer": {
            id: "archer",
            name: "Ksatria Pemanah",
            icon: "bolt",
            desc: "Busur panah rimbun! Tembakan proyektil anak panah jangkauan 3 sampai 10 grid. Musuh terkena akan terus mengikuti pemain.",
            attackCooldown: 320,
            attackRange: 10,
            minRange: 3,
            attackArea: "projectile_arrow",
            bonusAtk: 5,
            bonusDef: 0,
            bonusHp: 10,
            aggroOnHit: true,
            special: "Tembakan panah 3-10 grid, musuh terpancing mengejar",
            counterHint: "Unggul vs Goblin (+35%) • Rentan vs Slime",
            skill: {
                id: "skill-hujan-panah",
                name: "Hujan Panah",
                cooldown: 6.5,
                energyCost: 7,
                desc: "Lepaskan 3 panah kipas menyebar jangkauan 10 grid sekaligus.",
            },
        },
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

    APP_VERSION: "2.14.0",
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
        return null;
    },

    /**
     * Get scaled enemy stats and EXP yields progressive every 3 stages.
     * Uses softened asymptotic DEF growth and balanced evolution curves so high Endless stages remain winnable.
     */
    getScaledEnemy(enemyType, stageNumber = 1, difficultyStars = 1) {
        const span = Math.max(1, this.ENEMY_TIER_STAGE_SPAN || 3);
        const tierInfo = this.getEnemyTierInfo(stageNumber);
        const rawTier = tierInfo.rawTier;
        const cycleTier = tierInfo.cycleTier;
        const evoStage = tierInfo.evoStage;
        const clampedDiff = Math.max(1, Math.min(5, Number(difficultyStars) || 1));
        const cacheKey = `${enemyType || "slime-rimba"}_${rawTier}_${clampedDiff}`;
        if (this._scaledEnemyCache && this._scaledEnemyCache.has(cacheKey)) {
            return { ...this._scaledEnemyCache.get(cacheKey) };
        }

        const base = this.ENEMY_CATALOG[enemyType] || this.ENEMY_CATALOG["slime-rimba"];
        const diffMult = 1 + (clampedDiff - 1) * 0.12;
        const evoVisual = this.ENEMY_EVOLUTION_STAGES[evoStage] || this.ENEMY_EVOLUTION_STAGES[0];
        const evolutionBase = evoStage === 0
            ? { hp: base.baseHp, atk: base.baseAtk, def: base.baseDef }
            : (() => {
                  const checkpointRawTier = evoStage * 5 - 1;
                  const checkpoint = this.getScaledEnemy(enemyType, checkpointRawTier * span + 1, clampedDiff);
                  return { hp: checkpoint.maxHp, atk: checkpoint.atk, def: checkpoint.def };
              })();

        const isGolem = enemyType === "golem-akar";
        const isGoblin = enemyType === "goblin-pencuri";
        const isSlime = enemyType === "slime-rimba";

        const hpSignature = isGoblin || isSlime;
        const atkSignature = isGolem || isGoblin;
        const defSignature = isGolem || isSlime;

        const extraCycle = Math.max(0, Math.floor(rawTier / 5) - 2);
        const cycleDampen = 1 + Math.sqrt(extraCycle) * 0.16;
        const evoGenMult = (evoStage === 0 ? 1.0 : evoStage === 1 ? 1.18 : 1.38) * cycleDampen;
        const evoSpecMult = (evoStage === 0 ? 1.0 : evoStage === 1 ? 1.3 : 1.62) * (1 + Math.sqrt(extraCycle) * 0.2);

        const dampedTier = rawTier <= 5 ? rawTier : 5 + Math.pow(rawTier - 5, 0.84);
        const defDampedTier = rawTier / (1 + rawTier * 0.055);

        const hpTierMult = 1 + dampedTier * (hpSignature ? 0.24 : 0.14);
        const atkTierMult = 1 + dampedTier * (atkSignature ? 0.18 : 0.11);
        const defTierMult = 1 + defDampedTier * (defSignature ? 0.2 : 0.1);

        const hpFlat = dampedTier * (hpSignature ? 3.5 : 1.8);
        const atkFlat = dampedTier * (atkSignature ? 0.85 : 0.4);
        const defFlat = defDampedTier * (defSignature ? 0.65 : 0.25);

        const rawHp = (base.baseHp + hpFlat) * hpTierMult * (hpSignature ? evoSpecMult : evoGenMult) * diffMult;
        const rawAtk = (base.baseAtk + atkFlat) * atkTierMult * (atkSignature ? evoSpecMult : evoGenMult) * diffMult;
        const rawDef = (base.baseDef + defFlat) * defTierMult * (defSignature ? Math.min(1.48, evoSpecMult) : Math.min(1.28, evoGenMult)) * Math.min(1.35, diffMult);

        const maxHp = Math.max(evolutionBase.hp, Math.round(rawHp));
        const atk = Math.max(evolutionBase.atk, Math.round(rawAtk));
        const def = Math.max(evolutionBase.def, Math.round(rawDef));

        const expMult = (1 + rawTier * 0.42) * (evoStage === 0 ? 1.0 : evoStage === 1 ? 1.55 : 2.25);
        let speedMult = 1.0;
        let attackCooldownMult = 1.0;
        let attackEffect = null;

        if (evoStage === 1) {
            if (isSlime) {
                attackEffect = { type: "slow_attack", duration: 2.6, desc: "Memperlambat jeda serangan" };
            } else if (isGoblin) {
                speedMult = 1.12;
                attackCooldownMult = 0.9;
                attackEffect = { type: "poison", dps: 2, duration: 3.0, desc: "Racun bertahap" };
            } else if (isGolem) {
                attackEffect = { type: "knockback", distance: 1, desc: "Terlempar ke belakang" };
            }
        } else if (evoStage >= 2) {
            if (isSlime) {
                attackEffect = { type: "slow_attack", duration: 3.4, desc: "Memperlambat jeda serangan" };
            } else if (isGoblin) {
                speedMult = 1.2;
                attackCooldownMult = 0.82;
                attackEffect = { type: "poison", dps: 3, duration: 3.5, desc: "Racun bertahap" };
            } else if (isGolem) {
                attackEffect = { type: "knockback", distance: 1, desc: "Terlempar ke belakang" };
            }
        }

        const specialAbility = this.buildEnemySpecialAbility(enemyType, evoStage, false);
        const ultimateSkill = this.buildEnemyUltimateSkill(enemyType, evoStage, false);
        const renderScale = cycleTier === 5 ? Math.max(evoVisual.renderScale, 1.18) : evoVisual.renderScale;
        const result = {
            type: enemyType,
            name: base.name,
            stageTier: rawTier,
            cycleTier,
            evoStage,
            baseHp: evolutionBase.hp,
            baseAtk: evolutionBase.atk,
            baseDef: evolutionBase.def,
            bonusHp: maxHp - evolutionBase.hp,
            bonusAtk: atk - evolutionBase.atk,
            bonusDef: def - evolutionBase.def,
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

    getScaledBossEnemy(enemyType, stageNumber = 15, difficultyStars = 1) {
        const scaled = this.getScaledEnemy(enemyType, stageNumber, difficultyStars);
        const bossTitles = {
            "slime-rimba": "Raja Slime Rimba",
            "goblin-pencuri": "Kapten Goblin Batu",
            "golem-akar": "Golem Akar Penjaga",
        };
        const bossHp = Math.round(scaled.maxHp * 2.35);
        const bossAtk = Math.round(scaled.atk * 1.2);
        const bossDef = Math.round(scaled.def * 1.15);
        return {
            ...scaled,
            isBoss: true,
            name: bossTitles[enemyType] || `Boss ${scaled.name}`,
            maxHp: bossHp,
            hp: bossHp,
            atk: bossAtk,
            def: bossDef,
            exp: Math.round(scaled.exp * 3.4),
            speed: scaled.speed * 1.06,
            attackCooldownMult: Math.min(0.9, scaled.attackCooldownMult || 1),
            renderScale: 1.55,
            specialAbility: this.buildEnemySpecialAbility(enemyType, scaled.evoStage, true),
            ultimateSkill: this.buildEnemyUltimateSkill(enemyType, scaled.evoStage, true),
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
            bonusPerLevel: 20,
            getDesc: lvl => `Tambahan HP Maks: +${(lvl + 1) * 20} HP (Langsung pulihkan HP).`,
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
            bonusPerLevel: 4,
            getDesc: lvl => `Daya serang tebasan pedang: +${(lvl + 1) * 4} ATK.`,
        },
        {
            id: "statDef",
            name: "Upgrade Pertahanan (DEF)",
            category: "status",
            icon: "shield",
            maxLevel: 10,
            baseCost: 5,
            calcCost: currentLevel => Math.round(5 + currentLevel * 4 + Math.pow(currentLevel, 1.45) * 3),
            bonusPerLevel: 3,
            getDesc: lvl => `Ketahanan zirah & tameng: +${(lvl + 1) * 3} DEF.`,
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
                skillDesc: "Mencapai Level 15 di Mode Endless membuka pilihan 1 dari 5 Evolusi Ksatria permanen beserta skill khusus.",
                counterHint: "Netral terhadap semua tipe musuh (1.0x)",
                unlockHint: "Otomatis terbuka saat memulai petualangan.",
            },
            ...Object.values(this.PLAYER_EVOLUTIONS || {}).map(evo => ({
                id: evo.id,
                category: "player",
                name: evo.name,
                subtitle: "Evolusi Ksatria (Lv. 15)",
                weaponClass: evo.id,
                desc: evo.desc,
                attackDesc: `${evo.special} • Jangkauan ${evo.attackRange || 1} grid (jeda ${evo.attackCooldown || 320}ms).`,
                stats: {
                    hp: `+${evo.bonusHp || 0} Bonus`,
                    energy: "Efisiensi Tinggi",
                    atk: `+${evo.bonusAtk || 0} Bonus`,
                    def: `+${evo.bonusDef || 0} Bonus`,
                    speed: evo.attackCooldown <= 200 ? "Sangat Cepat" : "Normal",
                },
                skillName: evo.skill ? `${evo.skill.name} (${evo.skill.energyCost}E • CD ${evo.skill.cooldown}d)` : "-",
                skillDesc: evo.skill ? evo.skill.desc : "-",
                counterHint: evo.counterHint || "Seimbang",
                unlockHint: `Capai Level 15 di Mode Endless dan pilih evolusi ${evo.name}.`,
            })),
        ];

        const enemyCounterNotes = {
            "slime-rimba": "Rentan vs Dua Pedang (+35%) • Tahan Tongkat & Pemanah (-20%)",
            "goblin-pencuri": "Rentan vs Tongkat & Pemanah (+35%) • Tahan Pedang Besar (-20%)",
            "golem-akar": "Rentan vs Pedang Besar (+35%) • Tahan Dua Pedang (-20%)",
        };
        const enemyDescriptions = {
            "slime-rimba": "Makhluk jel rimba yang kenyal dengan pertahanan alami dan serangan pelambat.",
            "goblin-pencuri": "Pengintai lincah penghuni semak hutan dengan HP & daya serang tinggi.",
            "golem-akar": "Raksasa batu berbalut sulur akar purba dengan serangan dan zirah terkuat.",
        };
        const enemyBaseAttackDesc = {
            "slime-rimba": "Tubrukan lendir jarak dekat.",
            "goblin-pencuri": "Serangan cepat belati rimba jarak dekat.",
            "golem-akar": "Hantaman lengan batu jarak dekat berdaya tinggi.",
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
                    subtitle: stageSpec.stage === 0 ? "Stage 1–15" : stageSpec.stage === 1 ? "Stage 16–30" : "Stage 31+",
                    desc: enemyDescriptions[base.type] || base.name,
                    attackDesc: `${enemyBaseAttackDesc[base.type] || "Serangan jarak dekat."}${effectText}`,
                    stats: {
                        hp: scaled.maxHp,
                        atk: scaled.atk,
                        def: scaled.def,
                        speed: `${Math.round((scaled.speed || 0.6) * 100)}%`,
                    },
                    skillName: special ? special.name : "Serangan Dasar",
                    skillDesc: skillParts.length ? skillParts.join(" | ") : "Belum memiliki skill khusus pada tahap ini.",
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
                skillName: bossUlt ? `${bossSpecial?.name || "Khusus"} + ${bossUlt.name}` : bossSpecial?.name || "Aura Boss",
                skillDesc: [bossSpecial?.desc, bossUlt ? `Ultimate ${bossUlt.name} dengan peringatan arena.` : null]
                    .filter(Boolean)
                    .join(" "),
                counterHint: `${enemyCounterNotes[base.type]} • Pedang Perisai unggul +15% vs Boss`,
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
            const rawItemUpgrades = pState.itemUpgrades && typeof pState.itemUpgrades === "object" ? pState.itemUpgrades : {};
            return {
                ...pState,
                charLevel: Math.max(1, Number(pState.charLevel) || 1),
                exp: Math.max(0, Number(pState.exp) || 0),
                sessionCoins: Math.max(0, Number(pState.sessionCoins ?? slotData.coopSessionCoins ?? slotData.coins ?? 0) || 0),
                skillRemainingMs: Math.max(0, Number(pState.skillRemainingMs) || 0),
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

    /**
     * Connect open clearings with narrow trails, leaving forest pockets as natural barriers.
     * Supports custom options: { coopMode: boolean, gameMode: string, difficultyStars: number }
     */
    generateThemedMaze(
        level,
        seed = Math.floor(Math.random() * 0xffffffff),
        size = 30 + (level - 1) * 4,
        options = {},
    ) {
        const themes = [
            {
                name: "Hutan Tropis",
                ground: "#315b3b",
                wall: "#17412d",
                trim: "#74a65c",
                accent: "#f1b85b",
                water: "#1d4ed8",
                waterDeep: "#1e3a8a",
                waterFoam: "#93c5fd",
                bridgeWood: "#78350f",
                bridgeRailing: "#a16207",
            },
            {
                name: "Hutan Lumut",
                ground: "#526447",
                wall: "#314b36",
                trim: "#9ab76b",
                accent: "#e8c879",
                water: "#0f766e",
                waterDeep: "#134e4a",
                waterFoam: "#99f6e4",
                bridgeWood: "#713f12",
                bridgeRailing: "#a16207",
            },
            {
                name: "Hutan Rawa",
                ground: "#465b4d",
                wall: "#263f3b",
                trim: "#7fa38a",
                accent: "#d8b567",
                water: "#0369a1",
                waterDeep: "#0c4a6e",
                waterFoam: "#7dd3fc",
                bridgeWood: "#582f0e",
                bridgeRailing: "#854d0e",
            },
            {
                name: "Hutan Lereng",
                ground: "#665c47",
                wall: "#4d483b",
                trim: "#b7a16d",
                accent: "#e8c879",
                water: "#2563eb",
                waterDeep: "#1e3a8a",
                waterFoam: "#bfdbfe",
                bridgeWood: "#7c2d12",
                bridgeRailing: "#9a3412",
            },
            {
                name: "Hutan Bambu",
                ground: "#3d5b3e",
                wall: "#24432f",
                trim: "#95b85d",
                accent: "#f0ce72",
                water: "#0284c7",
                waterDeep: "#075985",
                waterFoam: "#bae6fd",
                bridgeWood: "#854d0e",
                bridgeRailing: "#b45309",
            },
        ];

        if (typeof size === "object" && size !== null) {
            options = size;
            size = 30 + (level - 1) * 4;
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
        const total = size * size;
        const walkable = new Uint8Array(total);
        const rooms = [];
        const carveRoom = (cx, cy, width, height) => {
            const x = Math.max(2, Math.min(size - width - 2, cx - Math.floor(width / 2)));
            const y = Math.max(2, Math.min(size - height - 2, cy - Math.floor(height / 2)));
            const room = { x, y, width, height, cx: x + Math.floor(width / 2), cy: y + Math.floor(height / 2) };
            for (let row = y; row < y + height; row += 1) {
                walkable.fill(1, row * size + x, row * size + x + width);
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

        const first = carveRoom(Math.floor(size / 2), Math.floor(size / 2), 5, 5);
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
            carveCorridor(previousRoom, room, 1 + Math.floor(rng() * 3));
            if (index > 2 && rng() < 0.28) {
                carveCorridor(rooms[Math.floor(rng() * (index - 1))], room, 1);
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
            .filter(index => index !== startIndex && distance[index] >= 0)
            .sort((a, b) => distance[b] - distance[a]);
        const goalIndex = candidates[0];
        const route = [];
        for (let index = goalIndex; index !== -1; index = previous[index]) route.push(index);
        route.reverse();
        const routeSet = new Set(route);

        // =========================================================================
        // RIVER, BRANCH, AND REALISTIC PERPENDICULAR BRIDGES (Categories f, g, h)
        // =========================================================================
        const riverCells = new Map();
        const bridgeCells = new Map();
        const riverWidth = Math.min(2, Math.max(1, (level % 2) + 1));
        const riverIsHorizontal = level % 2 === 0;

        const riverBaseY = Math.floor(size * (0.34 + rng() * 0.24));
        const riverBaseX = Math.floor(size * (0.34 + rng() * 0.24));

        if (riverIsHorizontal) {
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

            // Tributary
            for (let y = Math.max(1, riverBaseY - 4); y < riverBaseY; y += 1) {
                const idx = y * size + branchX;
                if (!riverCells.has(idx)) {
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

            // Tributary
            for (let x = Math.max(1, riverBaseX - 4); x < riverBaseX; x += 1) {
                const idx = branchY * size + x;
                if (!riverCells.has(idx)) {
                    riverCells.set(idx, x === riverBaseX - 4 ? "river-branch-y-w" : "river-h");
                }
            }
        }

        // Place bridge perpendicular to river, minimum spacing >= 6 tiles
        const placeBridgeSegment = (crossingX, crossingY, isHorizontalRiver) => {
            if (isHorizontalRiver) {
                for (let rw = 0; rw < riverWidth; rw += 1) {
                    const by = crossingY + rw;
                    const idx = by * size + crossingX;
                    let bKind = "bridge-single-v";
                    if (riverWidth === 2) {
                        bKind = rw === 0 ? "bridge-edge-n" : "bridge-edge-s";
                    }
                    bridgeCells.set(idx, bKind);
                    walkable[idx] = 1;
                }
                const northBank = (crossingY - 1) * size + crossingX;
                const southBank = (crossingY + riverWidth) * size + crossingX;
                if (crossingY - 1 >= 0) walkable[northBank] = 1;
                if (crossingY + riverWidth < size) walkable[southBank] = 1;
            } else {
                for (let rw = 0; rw < riverWidth; rw += 1) {
                    const bx = crossingX + rw;
                    const idx = crossingY * size + bx;
                    let bKind = "bridge-single-h";
                    if (riverWidth === 2) {
                        bKind = rw === 0 ? "bridge-edge-w" : "bridge-edge-e";
                    }
                    bridgeCells.set(idx, bKind);
                    walkable[idx] = 1;
                }
                const westBank = crossingY * size + (crossingX - 1);
                const eastBank = crossingY * size + (crossingX + riverWidth);
                if (crossingX - 1 >= 0) walkable[westBank] = 1;
                if (crossingX + riverWidth < size) walkable[eastBank] = 1;
            }
        };

        const bridgeCrossingCoords = [];
        const MIN_BRIDGE_SPACING = 6;

        if (riverIsHorizontal) {
            const candidateXs = [];
            route.forEach(idx => {
                const rx = idx % size;
                const ry = Math.floor(idx / size);
                if (ry >= riverBaseY && ry < riverBaseY + riverWidth && rx > 2 && rx < size - 3) {
                    if (!candidateXs.includes(rx)) candidateXs.push(rx);
                }
            });
            for (let x = 3; x < size - 3; x += 1) {
                const northIdx = (riverBaseY - 1) * size + x;
                const southIdx = (riverBaseY + riverWidth) * size + x;
                if (walkable[northIdx] && walkable[southIdx] && !candidateXs.includes(x)) {
                    candidateXs.push(x);
                }
            }
            candidateXs.forEach(x => {
                const tooClose = bridgeCrossingCoords.some(bx => Math.abs(bx - x) < MIN_BRIDGE_SPACING);
                if (!tooClose) {
                    bridgeCrossingCoords.push(x);
                    placeBridgeSegment(x, riverBaseY, true);
                }
            });
        } else {
            const candidateYs = [];
            route.forEach(idx => {
                const rx = idx % size;
                const ry = Math.floor(idx / size);
                if (rx >= riverBaseX && rx < riverBaseX + riverWidth && ry > 2 && ry < size - 3) {
                    if (!candidateYs.includes(ry)) candidateYs.push(ry);
                }
            });
            for (let y = 3; y < size - 3; y += 1) {
                const westIdx = y * size + (riverBaseX - 1);
                const eastIdx = y * size + (riverBaseX + riverWidth);
                if (walkable[westIdx] && walkable[eastIdx] && !candidateYs.includes(y)) {
                    candidateYs.push(y);
                }
            }
            candidateYs.forEach(y => {
                const tooClose = bridgeCrossingCoords.some(by => Math.abs(by - y) < MIN_BRIDGE_SPACING);
                if (!tooClose) {
                    bridgeCrossingCoords.push(y);
                    placeBridgeSegment(riverBaseX, y, false);
                }
            });
        }

        // Ensure start room and goal gate have guaranteed 3-tile clearance from unbridged rivers
        const safeClearCoords = [
            { x: first.cx, y: first.cy },
            { x: goalIndex % size, y: Math.floor(goalIndex / size) },
        ];
        safeClearCoords.forEach(pt => {
            for (let dy = -2; dy <= 2; dy += 1) {
                for (let dx = -2; dx <= 2; dx += 1) {
                    const cx = pt.x + dx;
                    const cy = pt.y + dy;
                    if (cx > 0 && cy > 0 && cx < size - 1 && cy < size - 1) {
                        const sIdx = cy * size + cx;
                        if (riverCells.has(sIdx) && !bridgeCells.has(sIdx)) {
                            riverCells.delete(sIdx);
                            walkable[sIdx] = 1;
                        }
                    }
                }
            }
        });

        riverCells.forEach((_, idx) => {
            if (!bridgeCells.has(idx)) {
                walkable[idx] = 0;
            }
        });

        const getReachableInfo = () => {
            const reachableMask = new Uint8Array(total);
            const queue = [startIndex];
            reachableMask[startIndex] = 1;
            let reachableCount = 1;
            let goalReached = false;
            for (let i = 0; i < queue.length; i += 1) {
                const curr = queue[i];
                if (curr === goalIndex) goalReached = true;
                const cx = curr % size;
                const cy = Math.floor(curr / size);
                const neighbors = [
                    cy > 0 ? curr - size : -1,
                    cx < size - 1 ? curr + 1 : -1,
                    cy < size - 1 ? curr + size : -1,
                    cx > 0 ? curr - 1 : -1,
                ];
                for (let j = 0; j < 4; j += 1) {
                    const n = neighbors[j];
                    if (n >= 0 && walkable[n] && !reachableMask[n]) {
                        reachableMask[n] = 1;
                        reachableCount += 1;
                        queue.push(n);
                    }
                }
            }
            return { reachableMask, reachableCount, goalReached };
        };

        let reachInfo = getReachableInfo();
        if (!reachInfo.goalReached) {
            route.forEach(idx => {
                if (riverCells.has(idx)) {
                    const rx = idx % size;
                    const ry = Math.floor(idx / size);
                    if (riverIsHorizontal) placeBridgeSegment(rx, riverBaseY, true);
                    else placeBridgeSegment(riverBaseX, ry, false);
                }
            });
            reachInfo = getReachableInfo();
        }

        // Clean up any isolated walkable pockets cut off by rivers/tributaries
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

        // =========================================================================
        // NATURAL OBJECTS & COLLISION (pohon, batu, lubang = solid; akar, tanaman = 0.78x speed)
        // Non-blocking placement: solid obstacles must not disconnect any walkable cells!
        // =========================================================================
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
                if (!walkable[idx] || bridgeCells.has(idx) || routeSet.has(idx) || occupied.has(idx)) continue;
                if (hasRiverCardinally(x, y)) continue;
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
        const finalReach = getReachableInfo();

        // Flood-fill outsideMask from outer grid edges so grid cells outside the arena perimeter render transparent
        const isPlayableGroundOrWater = idx =>
            Boolean(walkable[idx] || bridgeCells.has(idx) || riverCells.has(idx) || placedNaturalObjects.has(idx));
        const hasWalkable8Neighbor = (tx, ty) => {
            for (let dy = -1; dy <= 1; dy += 1) {
                for (let dx = -1; dx <= 1; dx += 1) {
                    if (dx === 0 && dy === 0) continue;
                    const nx = tx + dx;
                    const ny = ty + dy;
                    if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
                        const nIdx = ny * size + nx;
                        if (walkable[nIdx] || bridgeCells.has(nIdx)) return true;
                    }
                }
            }
            return false;
        };
        const outsideMask = new Uint8Array(total);
        const outQueue = [];
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                if (x !== 0 && x !== size - 1 && y !== 0 && y !== size - 1) continue;
                const idx = y * size + x;
                if (!isPlayableGroundOrWater(idx) && !hasWalkable8Neighbor(x, y)) {
                    outsideMask[idx] = 1;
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
                if (nIdx < 0 || outsideMask[nIdx] || isPlayableGroundOrWater(nIdx)) continue;
                const nx = nIdx % size;
                const ny = Math.floor(nIdx / size);
                if (!hasWalkable8Neighbor(nx, ny)) {
                    outsideMask[nIdx] = 1;
                    outQueue.push(nIdx);
                }
            }
        }
        // Any non-walkable wall block cardinally bordering a river grid stays wall-free (marked void/transparent)
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const idx = y * size + x;
                if (!isPlayableGroundOrWater(idx) && hasRiverCardinally(x, y)) {
                    outsideMask[idx] = 1;
                }
            }
        }

        // =========================================================================
        // BUILD TILES (Ground, Walls 1/2/3, Rivers, Bridges, Objects, Outer Void)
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
                if (bridgeCells.has(idx)) {
                    tiles[idx] = { category: "h", type: "bridge", kind: bridgeCells.get(idx), walkable: true };
                } else if (riverCells.has(idx)) {
                    const rKind = riverCells.get(idx);
                    const isBranch = rKind.includes("branch");
                    tiles[idx] = {
                        category: isBranch ? "g" : "f",
                        type: isBranch ? "river-branch" : "river",
                        kind: rKind,
                        walkable: false,
                    };
                } else if (placedNaturalObjects.has(idx)) {
                    const spec = placedNaturalObjects.get(idx);
                    if (spec.solid) {
                        tiles[idx] = {
                            category: "e",
                            type: spec.type,
                            kind: spec.kind,
                            object: spec.object,
                            walkable: false,
                        };
                    } else {
                        tiles[idx] = {
                            category: "e",
                            type: spec.type,
                            kind: spec.kind,
                            object: spec.object,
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
                        tiles[idx] = { category: "a", type: "ground", kind: "empty", walkable: true };
                    } else if (wallCount === 1) {
                        const dir = n ? "n" : s ? "s" : w ? "w" : "e";
                        tiles[idx] = { category: "b", type: "wall-1", dir, kind: "wall-1-" + dir, walkable: true };
                    } else if (wallCount === 2) {
                        let dir = "ne";
                        if (n && e) dir = "ne";
                        else if (n && w) dir = "nw";
                        else if (s && e) dir = "se";
                        else if (s && w) dir = "sw";
                        else if (n && s) dir = "ns";
                        else if (w && e) dir = "ew";
                        tiles[idx] = { category: "c", type: "wall-2", dir, kind: "wall-2-" + dir, walkable: true };
                    } else if (wallCount === 3) {
                        let dir = "new";
                        if (n && e && w) dir = "new";
                        else if (s && e && w) dir = "sew";
                        else if (n && s && e) dir = "nse";
                        else if (n && s && w) dir = "nsw";
                        tiles[idx] = { category: "d", type: "wall-3", dir, kind: "wall-3-" + dir, walkable: true };
                    } else {
                        tiles[idx] = { category: "dense", type: "forest", kind: "dense-tree", walkable: false };
                    }
                } else if (outsideMask[idx]) {
                    tiles[idx] = { category: "void", type: "void", kind: "outside", walkable: false, outside: true };
                } else {
                    tiles[idx] = { category: "dense", type: "forest", kind: "dense-tree", walkable: false };
                }
            }
        }

        // =========================================================================
        // STRATIFIED SECTOR SAMPLING FOR COINS & APPLES (100% Reachable Cells)
        // =========================================================================
        const sectors = Array.from({ length: 9 }, () => []);
        const allReachableOpenCells = [];
        for (let y = 1; y < size - 1; y += 1) {
            for (let x = 1; x < size - 1; x += 1) {
                const idx = y * size + x;
                if (
                    walkable[idx] &&
                    finalReach.reachableMask[idx] &&
                    !bridgeCells.has(idx) &&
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
            let chosenMerchant =
                buckets[2][0] || buckets[1][0] || buckets[3][0] || buckets[4][0] || null;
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

        // Save Portal hanya muncul di Mode Endless pada arena pemain manusia
        let savePortal = null;
        if (gameMode === "endless" && !options.isCpu) {
            for (const cell of allReachableOpenCells) {
                if (!occupied.has(cell.idx) && distCheck(cell.x, cell.y, apples, 2) && distCheck(cell.x, cell.y, coins, 2)) {
                    const startDist = Math.abs(cell.x - first.cx) + Math.abs(cell.y - first.cy);
                    const goalDist = Math.abs(cell.x - (goalIndex % size)) + Math.abs(cell.y - Math.floor(goalIndex / size));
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

        const openEdges = [];
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const current = y * size + x;
                if (!walkable[current]) continue;
                if (x + 1 < size && walkable[current + 1]) openEdges.push(`${current}:${current + 1}`);
                if (y + 1 < size && walkable[current + size]) openEdges.push(`${current}:${current + size}`);
            }
        }

        const theme = themes[Math.floor(rng() * themes.length)];
        const mazeResult = {
            level,
            seed: normalizedSeed,
            title: `Level ${level}: ${theme.name}`,
            theme,
            gridSize: size,
            walkable,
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

                // Bridge Tile (Category h)
                if (tileSpec && tileSpec.type === "bridge") {
                    context.fillStyle = maze.theme.water || "#1d4ed8";
                    context.fillRect(worldX, worldY, tile + 1, tile + 1);
                    context.fillStyle = maze.theme.bridgeWood || "#78350f";
                    const isV =
                        (tileSpec.kind || "").includes("v") ||
                        (tileSpec.kind || "").includes("n") ||
                        (tileSpec.kind || "").includes("s");
                    if (isV) {
                        context.fillRect(worldX + 7, worldY, tile - 14, tile);
                        context.fillStyle = maze.theme.bridgeRailing || "#a16207";
                        context.fillRect(worldX + 5, worldY, 3, tile);
                        context.fillRect(worldX + tile - 8, worldY, 3, tile);
                        context.fillStyle = "rgba(0,0,0,0.35)";
                        context.fillRect(worldX + 7, worldY + 10, tile - 14, 1.5);
                        context.fillRect(worldX + 7, worldY + 22, tile - 14, 1.5);
                        context.fillRect(worldX + 7, worldY + 34, tile - 14, 1.5);
                    } else {
                        context.fillRect(worldX, worldY + 7, tile, tile - 14);
                        context.fillStyle = maze.theme.bridgeRailing || "#a16207";
                        context.fillRect(worldX, worldY + 5, tile, 3);
                        context.fillRect(worldX, worldY + tile - 8, tile, 3);
                        context.fillStyle = "rgba(0,0,0,0.35)";
                        context.fillRect(worldX + 10, worldY + 7, 1.5, tile - 14);
                        context.fillRect(worldX + 22, worldY + 7, 1.5, tile - 14);
                        context.fillRect(worldX + 34, worldY + 7, 1.5, tile - 14);
                    }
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
                // Walkable Ground Tile (Categories a, b, c, d, e)
                else if (maze.walkable[index]) {
                    context.fillStyle = maze.theme.ground;
                    context.fillRect(worldX, worldY, tile + 1, tile + 1);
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
                        const obj = tileSpec.object;
                        if (obj === "pohon") {
                            context.fillStyle = "#78350f";
                            context.fillRect(worldX + 18, worldY + 26, 6, 12);
                            context.fillStyle = "#14532d";
                            context.beginPath();
                            context.arc(worldX + 21, worldY + 17, 14, 0, Math.PI * 2);
                            context.fill();
                            context.fillStyle = "#16a34a";
                            context.beginPath();
                            context.arc(worldX + 21, worldY + 15, 9, 0, Math.PI * 2);
                            context.fill();
                        } else if (obj === "batu") {
                            context.fillStyle = "#475569";
                            context.beginPath();
                            context.ellipse(worldX + 21, worldY + 24, 12, 9, 0, 0, Math.PI * 2);
                            context.fill();
                            context.fillStyle = "#86efac";
                            context.beginPath();
                            context.ellipse(worldX + 18, worldY + 21, 6, 3, 0.3, 0, Math.PI * 2);
                            context.fill();
                        } else if (obj === "lubang") {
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
                    }
                }
                // Forest Wall Block
                else {
                    context.fillStyle = maze.theme.wall;
                    context.beginPath();
                    context.arc(worldX + 21, worldY + 21, 21, 0, Math.PI * 2);
                    context.fill();
                    context.fillStyle = "rgba(10,31,21,.24)";
                    context.beginPath();
                    context.arc(worldX + 22, worldY + 25, 16, 0, Math.PI * 2);
                    context.fill();
                }
            }
        }

        // Hedge trim borders (skip drawing walls along river, river-branch, or bridge edges)
        const isWaterAt = idx => {
            const spec = maze.tiles && maze.tiles[idx];
            return Boolean(spec && (spec.type === "river" || spec.type === "river-branch" || spec.type === "bridge"));
        };
        context.lineCap = "round";
        context.lineWidth = 9;
        context.strokeStyle = maze.theme.trim;
        context.beginPath();
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const index = y * size + x;
                if (!maze.walkable[index] || isWaterAt(index)) continue;
                const px = x * tile;
                const py = y * tile;
                if (x === 0 || (!maze.walkable[index - 1] && !isWaterAt(index - 1))) {
                    context.moveTo(px, py + 4);
                    context.lineTo(px, py + tile - 4);
                }
                if (x === size - 1 || (!maze.walkable[index + 1] && !isWaterAt(index + 1))) {
                    context.moveTo(px + tile, py + 4);
                    context.lineTo(px + tile, py + tile - 4);
                }
                if (y === 0 || (!maze.walkable[index - size] && !isWaterAt(index - size))) {
                    context.moveTo(px + 4, py);
                    context.lineTo(px + tile - 4, py);
                }
                if (y === size - 1 || (!maze.walkable[index + size] && !isWaterAt(index + size))) {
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
