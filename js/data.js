/**
 * Learning content, procedural forest maps, shop upgrades, and randomized quizzes.
 */
const GameData = {
  /**
   * Four lessons on energy, backpack capacity, fruit, coins and portal patterns.
   */
  slides: [
    {
      id: 1,
      badge: 'KONSEP 1: VARIABEL ENERGI',
      title: 'Variabel Energi',
      narration: 'Energi ksatria terus berubah! Berlari mengurangi 2 energi setiap detik, sedangkan diam santai hanya mengurangi 1 energi setiap 5 detik.',
      summary: 'Lari kurangi 2 energi/detik. Diam santai kurangi 1 energi/5 detik.',
      points: [
        { icon: 'energy', label: 'Kucing Lari', desc: 'Kurang 2 energi setiap detik.' },
        { icon: 'timer', label: 'Kucing Diam', desc: 'Kurang 1 energi setiap 5 detik.' },
        { icon: 'backpack', label: 'Bar Energi', desc: 'Menunjukkan sisa tenaga ksatria.' }
      ],
      labType: 'energy_sim'
    },
    {
      id: 2,
      badge: 'KONSEP 2: TAS DAN BUAH',
      title: 'Tas dan Buah',
      narration: 'Petik apel segar ke dalam tas! Tekan tombol Makan untuk pulihkan +25 energi sampai batas tas penuh 100.',
      summary: '1 apel pulihkan +25 energi sampai batas tas penuh 100.',
      points: [
        { icon: 'backpack', label: 'Simpan di Tas', desc: 'Tas ksatria menyimpan buah apel.' },
        { icon: 'apple', label: 'Makan Apel', desc: 'Tambah +25 energi ksatria.' },
        { icon: 'bolt', label: 'Batas Penuh', desc: 'Energi maksimal terisi 100.' }
      ],
      labType: 'fruit_sim'
    },
    {
      id: 3,
      badge: 'KONSEP 3: POLA KOIN',
      title: 'Pola Koin',
      narration: 'Kumpulkan koin emas sesuai pola portal! Level ganjil butuh 3, 5, atau 7 koin. Level genap butuh 4, 6, atau 8 koin.',
      summary: 'Level ganjil butuh 3, 5, atau 7 koin. Level genap butuh 4, 6, atau 8 koin.',
      points: [
        { icon: 'coin', label: 'Level Ganjil (1, 3, 5)', desc: 'Minta 3, 5, atau 7 koin emas.' },
        { icon: 'coin', label: 'Level Genap (2, 4, 6)', desc: 'Minta 4, 6, atau 8 koin emas.' },
        { icon: 'seed', label: 'Gerbang Portal', desc: 'Terbuka saat koin ksatria lengkap.' }
      ],
      labType: 'coin_sim'
    },
    {
      id: 4,
      badge: 'KONSEP 4: POLA ENERGI',
      title: 'Pola Energi',
      narration: 'Bandingkan energi saat ksatria lari dan saat diam. Hitung waktu langkahmu agar tenaga ksatria selalu cukup.',
      summary: 'Lari 5 detik (-10 energi). Diam 5 detik (-1 energi).',
      points: [
        { icon: 'right', label: 'Pola Bergerak', desc: '5 detik lari = berkurang 10 energi.' },
        { icon: 'timer', label: 'Pola Diam', desc: '5 detik diam = berkurang 1 energi.' },
        { icon: 'users', label: 'Ksatria Cermat', desc: 'Atur langkah agar energi tidak habis.' }
      ],
      labType: 'pattern_sim'
    }
  ],

  /**
   * Builds a fresh ten-question quiz from the current learning rules.
   */
  generateQuizQuestions() {
    const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
    const pick = (items) => items[randomInt(0, items.length - 1)];
    const make = (category, question, hint, correct, distractors, explanation, visualData = null) => {
      const answer = String(correct);
      const choices = [...new Set([answer, ...distractors.map(String)])].slice(0, 4);
      const numericAnswer = answer.match(/^(-?\d+)(.*)$/);
      for (let offset = 1; choices.length < 4; offset += 1) {
        const option = numericAnswer
          ? `${Number(numericAnswer[1]) + offset}${numericAnswer[2]}`
          : `Tidak (${offset})`;
        if (!choices.includes(option)) choices.push(option);
      }
      for (let index = choices.length - 1; index > 0; index -= 1) {
        const swap = randomInt(0, index);
        [choices[index], choices[swap]] = [choices[swap], choices[index]];
      }
      return { category, question, visualHint: hint, options: choices, correctIndex: choices.indexOf(answer), explanation, visualData };
    };

    const moveSeconds = randomInt(2, 8);
    const startingEnergy = randomInt(55, 100);
    const movingEnergy = startingEnergy - moveSeconds * 2;
    const idleIntervals = randomInt(2, 8);
    const idleSeconds = idleIntervals * 5;
    const idleLoss = idleIntervals;
    const fruitEnergy = randomInt(45, 80);
    const recoveredEnergy = Math.min(100, fruitEnergy + 25);
    const fruitCount = randomInt(2, 3);
    const levelRequirement = pick([3, 5, 7]);
    const evenRequirement = pick([4, 6, 8]);
    const portalRequirement = pick([3, 4, 5, 6, 7, 8]);
    const collectedCoins = randomInt(0, portalRequirement - 1);
    const coinsRemaining = portalRequirement - collectedCoins;
    const comparisonIntervals = randomInt(2, 7);
    const comparisonSeconds = comparisonIntervals * 5;
    const moveLoss = comparisonSeconds * 2;
    const restLoss = comparisonIntervals;
    const lossQuestionSeconds = randomInt(2, 8);
    const lossQuestion = lossQuestionSeconds * 2;

    const questions = [
      make('Variabel Energi', `Energi awal ${startingEnergy}. Kucing lari ${moveSeconds} detik (-${moveSeconds * 2}). Sisa berapa energi?`, `Lari: 2 energi x ${moveSeconds} detik = -${moveSeconds * 2}`, `${movingEnergy} energi`, [`${movingEnergy + 2} energi`, `${movingEnergy - 2} energi`, `${startingEnergy - moveSeconds} energi`], `Lari kurangi ${moveSeconds} x 2 = ${moveSeconds * 2} energi, tersisa ${movingEnergy}.`, { type: 'energy', current: movingEnergy, max: 100, start: startingEnergy, loss: moveSeconds * 2 }),
      make('Variabel Energi', `Kucing diam selama ${idleSeconds} detik. Berapa energi yang berkurang?`, 'Diam: 1 energi setiap 5 detik', `${idleLoss} energi`, [`${idleLoss + 1} energi`, `${idleLoss + 3} energi`, `${idleSeconds} energi`], `${idleSeconds} detik = ${idleIntervals} kali 5 detik, jadi berkurang ${idleLoss} energi.`, { type: 'idle', seconds: idleSeconds, intervals: idleIntervals, loss: idleLoss }),
      make('Variabel Energi', `Kucing lari selama ${lossQuestionSeconds} detik. Berapa energi yang berkurang?`, `Lari: ${lossQuestionSeconds} detik x 2 energi`, `${lossQuestion} energi`, [`${lossQuestion + 2} energi`, `${lossQuestion - 2} energi`, `${lossQuestionSeconds} energi`], `Lari kurangi 2 energi/detik: ${lossQuestionSeconds} x 2 = ${lossQuestion} energi.`, { type: 'run_loss', seconds: lossQuestionSeconds, loss: lossQuestion }),
      make('Tas dan Buah', `Energi ${fruitEnergy}. Makan 1 apel (+25). Berapa energi ksatria sekarang?`, '1 apel = +25 energi (maksimal 100)', `${recoveredEnergy} energi`, [`${Math.max(0, recoveredEnergy - 10)} energi`, `${Math.max(0, recoveredEnergy - 5)} energi`, `${fruitEnergy} energi`], `Energi bertambah 25 sampai batas tas: hasilnya ${recoveredEnergy}.`, { type: 'fruit_eat', start: fruitEnergy, gain: 25, result: recoveredEnergy }),
      make('Tas dan Buah', `Ada ${fruitCount} apel di tas ksatria. Dimakan 1 apel. Sisa berapa apel di tas?`, 'Makan 1 apel kurangi isi tas', `${fruitCount - 1} buah`, [`${fruitCount} buah`, `${fruitCount + 1} buah`, '0 buah'], `${fruitCount} apel dikurangi 1 = sisa ${fruitCount - 1} buah.`, { type: 'fruit_count', before: fruitCount, after: fruitCount - 1 }),
      make('Tas dan Buah', `Energi ${fruitEnergy}. Kucing makan 2 apel (+50). Berapa energi ksatria?`, '2 apel = +50 energi (maksimal 100)', `${Math.min(100, fruitEnergy + 50)} energi`, [`${Math.max(0, fruitEnergy - 50)} energi`, `${Math.max(0, fruitEnergy - 10)} energi`, `${Math.min(100, fruitEnergy + 10)} energi`], `2 apel tambah 50 energi (maksimal 100): hasilnya ${Math.min(100, fruitEnergy + 50)}.`, { type: 'fruit_eat_two', start: fruitEnergy, gain: 50, result: Math.min(100, fruitEnergy + 50) }),
      make('Pola Koin', `Level ganjil minta ${levelRequirement} koin. Apakah sesuai pola level ganjil (3, 5, 7)?`, 'Level ganjil: 3, 5, atau 7 koin', 'Ya', ['Tidak', 'Hanya jika diam', 'Hanya jika tas penuh'], `${levelRequirement} koin cocok dengan pola level ganjil (3, 5, 7).`, { type: 'coin_pattern', level: 1, req: levelRequirement, isMatch: true }),
      make('Pola Koin', `Portal level genap minta ${evenRequirement} koin. Apakah sesuai pola level genap (4, 6, 8)?`, 'Level genap: 4, 6, atau 8 koin', 'Ya', ['Tidak', 'Hanya di level ganjil', 'Hanya setelah makan'], `${evenRequirement} koin cocok dengan pola level genap (4, 6, 8).`, { type: 'coin_pattern', level: 2, req: evenRequirement, isMatch: true }),
      make('Pola Koin', `Portal butuh ${portalRequirement} koin. Kucing punya ${collectedCoins}. Kurang berapa koin lagi?`, `${portalRequirement} - ${collectedCoins} = ?`, `${coinsRemaining} koin`, [`${coinsRemaining + 1} koin`, `${portalRequirement} koin`, `${collectedCoins} koin`], `Koin yang kurang: ${portalRequirement} - ${collectedCoins} = ${coinsRemaining} koin.`, { type: 'coin_remaining', req: portalRequirement, gathered: collectedCoins, remaining: coinsRemaining }),
      make('Pola Energi', `Lari ${comparisonSeconds}s (-${moveLoss}) vs Diam ${comparisonSeconds}s (-${restLoss}). Berapa selisihnya?`, `Selisih: ${moveLoss} - ${restLoss}`, `${moveLoss - restLoss} energi`, [`${moveLoss} energi`, `${restLoss} energi`, `${moveLoss + restLoss} energi`], `Lari kurangi ${moveLoss}, diam kurangi ${restLoss}. Selisihnya ${moveLoss - restLoss}.`, { type: 'energy_compare', seconds: comparisonSeconds, moveLoss, restLoss, diff: moveLoss - restLoss })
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
      id: 'backpack_tier1',
      name: 'Ransel Petualang Kecil',
      desc: 'Menambah kapasitas Max Energi +2 (Total 12 Energi)',
      cost: 3,
      bonusMaxEnergy: 2,
      icon: 'backpack'
    },
    {
      id: 'backpack_tier2',
      name: 'Ransel Ksatria Hutan',
      desc: 'Menambah kapasitas Max Energi +3 lagi (Total 15 Energi)',
      cost: 6,
      bonusMaxEnergy: 3,
      icon: 'backpack'
    },
    {
      id: 'backpack_tier3',
      name: 'Ransel Agung Zamrud',
      desc: 'Menambah kapasitas Max Energi +5 lagi (Total 20 Energi)',
      cost: 10,
      bonusMaxEnergy: 5,
      icon: 'backpack'
    },
    {
      id: 'juicy_apple_charm',
      name: 'Kantong Buah Tambahan',
      desc: 'Menambah kapasitas tas buah sebanyak 1 buah.',
      cost: 5,
      bonusFruitCapacity: 1,
      icon: 'apple'
    }
  ],

  /**
   * 6 Campaign Levels (Kampanye Utama: Misi Kebun & Hutan Ajaib)
   * Grid size: 8x8 (0..7, 0..7)
   */
  campaignLevels: [
    {
      level: 1,
      title: 'Level 1: Jalan Lurus Kebun Apel',
      concept: 'Pola Dasar & Variabel Energi',
      hint: 'Susun langkah ke KANAN melewati Apel dan Koin menuju Bibit Ajaib! Coba gunakan tombol [Ulangi 2x] atau [Ulangi 3x] agar lebih cepat.',
      gridSize: 8,
      start: { x: 1, y: 4 },
      goal: { x: 6, y: 4 },
      optimalCommands: 2,
      apples: [{ x: 3, y: 4 }],
      coins: [{ x: 4, y: 4 }, { x: 5, y: 4 }],
      rocks: [
        { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 5, y: 2 },
        { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 }
      ],
      muds: []
    },
    {
      level: 2,
      title: 'Level 2: Tikungan L-Shape Pohon Rindang',
      concept: 'Pengulangan (Looping) 2 Arah',
      hint: 'Jalan ke KANAN 4 kali untuk mengambil Apel & Koin, lalu belok ke ATAS 3 kali menuju Bibit Ajaib!',
      gridSize: 8,
      start: { x: 1, y: 5 },
      goal: { x: 5, y: 2 },
      optimalCommands: 3,
      apples: [{ x: 3, y: 5 }, { x: 5, y: 4 }],
      coins: [{ x: 5, y: 5 }, { x: 5, y: 3 }],
      rocks: [
        { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 4, y: 3 },
        { x: 3, y: 2 }, { x: 4, y: 2 }
      ],
      muds: [{ x: 2, y: 4 }]
    },
    {
      level: 3,
      title: 'Level 3: Tangga Zig-Zag Batu Hutan',
      concept: 'Pola Berulang (Kanan -> Atas)',
      hint: 'Perhatikan polanya! Melangkah KANAN lalu ATAS secara berulang untuk menaiki tangga kebun dan memetik semua Apel.',
      gridSize: 8,
      start: { x: 1, y: 6 },
      goal: { x: 5, y: 2 },
      optimalCommands: 4,
      apples: [{ x: 2, y: 5 }, { x: 4, y: 3 }],
      coins: [{ x: 2, y: 6 }, { x: 3, y: 4 }, { x: 5, y: 3 }],
      rocks: [
        { x: 1, y: 4 }, { x: 2, y: 3 }, { x: 3, y: 2 },
        { x: 3, y: 6 }, { x: 4, y: 5 }, { x: 5, y: 4 }
      ],
      muds: []
    },
    {
      level: 4,
      title: 'Level 4: Jembatan Semak Berduri',
      concept: 'Manajemen Variabel Energi & Apel',
      hint: 'Hati-hati! Semak lumpur mengurangi -2 Energi. Ambil jalur atas yang memiliki Pohon Apel agar Energimu tetap penuh!',
      gridSize: 8,
      start: { x: 1, y: 4 },
      goal: { x: 6, y: 4 },
      optimalCommands: 5,
      apples: [{ x: 2, y: 2 }, { x: 5, y: 2 }],
      coins: [{ x: 3, y: 2 }, { x: 4, y: 2 }, { x: 6, y: 2 }],
      rocks: [
        { x: 2, y: 4 }, { x: 3, y: 3 }, { x: 4, y: 3 }
      ],
      muds: [
        { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 }
      ]
    },
    {
      level: 5,
      title: 'Level 5: Labirin Kembar Ksatria',
      concept: 'Kombinasi Loop & Optimasi Rute',
      hint: 'Gunakan [ATAS] + [Ulangi 3x], lalu [KANAN] + [Ulangi 4x], kemudian turun ke Bibit Ajaib!',
      gridSize: 8,
      start: { x: 1, y: 6 },
      goal: { x: 6, y: 5 },
      optimalCommands: 5,
      apples: [{ x: 1, y: 3 }, { x: 4, y: 3 }, { x: 6, y: 3 }],
      coins: [{ x: 2, y: 3 }, { x: 3, y: 3 }, { x: 5, y: 3 }, { x: 6, y: 4 }],
      rocks: [
        { x: 2, y: 6 }, { x: 2, y: 5 }, { x: 2, y: 4 },
        { x: 4, y: 5 }, { x: 4, y: 6 }, { x: 5, y: 5 }
      ],
      muds: [{ x: 3, y: 6 }]
    },
    {
      level: 6,
      title: 'Level 6: Puncak Pohon Bibit Ajaib',
      concept: 'Misi Puncak Pola, Loop & Variabel',
      hint: 'Misi terakhir Kampanye! Kumpulkan Apel di sudut kiri atas terlebih dahulu agar Energimu cukup menembus gerbang ke Bibit Ajaib!',
      gridSize: 8,
      start: { x: 1, y: 6 },
      goal: { x: 6, y: 1 },
      optimalCommands: 4,
      apples: [{ x: 1, y: 3 }, { x: 1, y: 1 }, { x: 4, y: 1 }],
      coins: [{ x: 1, y: 4 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 5, y: 1 }],
      rocks: [
        { x: 2, y: 6 }, { x: 2, y: 5 }, { x: 2, y: 4 }, { x: 2, y: 3 },
        { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 6, y: 3 }
      ],
      muds: [{ x: 3, y: 2 }, { x: 5, y: 2 }]
    }
  ],

  /**
   * 5 Deterministic Fixed-Seed Levels for Speed Run Mode
   * ("Peta/seed sudah ditentukan, tidak acak, dengan 5 level spesifik. Timer menghitung naik dari 00:00.")
   */
  speedRunLevels: [
    {
      level: 1,
      seedCode: 'SR-SEED-101',
      title: 'Speed Run #1: Sprint Lurus Zamrud',
      concept: 'Optimasi Loop Tunggal',
      hint: 'Gunakan [KANAN] + [Ulangi 3x] + [Ulangi 2x] untuk melesat lurus 5 petak dalam sekejap!',
      gridSize: 8,
      start: { x: 1, y: 3 },
      goal: { x: 6, y: 3 },
      optimalCommands: 2,
      apples: [{ x: 3, y: 3 }, { x: 5, y: 3 }],
      coins: [{ x: 2, y: 3 }, { x: 4, y: 3 }],
      rocks: [{ x: 3, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 2 }, { x: 5, y: 4 }],
      muds: []
    },
    {
      level: 2,
      seedCode: 'SR-SEED-202',
      title: 'Speed Run #2: Sudut Siku Ksatria',
      concept: '2 Loop Beruntun',
      hint: 'Susun [KANAN (x4)] lalu [BAWAH (x4)] untuk menaklukkan sudut siku tercepat!',
      gridSize: 8,
      start: { x: 1, y: 1 },
      goal: { x: 5, y: 5 },
      optimalCommands: 4,
      apples: [{ x: 4, y: 1 }, { x: 5, y: 3 }],
      coins: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 4 }],
      rocks: [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 4 }],
      muds: []
    },
    {
      level: 3,
      seedCode: 'SR-SEED-303',
      title: 'Speed Run #3: Koridor Ganda Hutan',
      concept: 'Pola U-Turn Efisien',
      hint: 'Naik 3 petak, geser Kanan 4 petak, lalu turun 2 petak ke Bibit Ajaib!',
      gridSize: 8,
      start: { x: 1, y: 5 },
      goal: { x: 5, y: 4 },
      optimalCommands: 4,
      apples: [{ x: 1, y: 2 }, { x: 4, y: 2 }],
      coins: [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 5, y: 2 }],
      rocks: [{ x: 2, y: 5 }, { x: 2, y: 4 }, { x: 2, y: 3 }, { x: 3, y: 4 }, { x: 4, y: 4 }],
      muds: []
    },
    {
      level: 4,
      seedCode: 'SR-SEED-404',
      title: 'Speed Run #4: Tangga Cepat Tiga Langkah',
      concept: 'Pola Tangga Cepat',
      hint: 'Naik ke baris atas lewat jalur kiri, lalu sapu bersih deretan Apel ke kanan!',
      gridSize: 8,
      start: { x: 1, y: 6 },
      goal: { x: 6, y: 2 },
      optimalCommands: 4,
      apples: [{ x: 1, y: 3 }, { x: 3, y: 2 }, { x: 5, y: 2 }],
      coins: [{ x: 1, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 2 }],
      rocks: [{ x: 2, y: 6 }, { x: 2, y: 5 }, { x: 2, y: 4 }, { x: 4, y: 4 }, { x: 5, y: 4 }],
      muds: [{ x: 3, y: 5 }]
    },
    {
      level: 5,
      seedCode: 'SR-SEED-505',
      title: 'Speed Run #5: Grand Finale Mahkota Kode',
      concept: 'Optimasi Master Kelas 2 SD',
      hint: 'Rute juara: Kanan 5 petak di baris bawah (ambil 2 Apel), lalu Atas 5 petak lurus menuju Bibit Ajaib!',
      gridSize: 8,
      start: { x: 1, y: 6 },
      goal: { x: 6, y: 1 },
      optimalCommands: 4,
      apples: [{ x: 3, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 3 }],
      coins: [{ x: 2, y: 6 }, { x: 5, y: 6 }, { x: 6, y: 4 }, { x: 6, y: 2 }],
      rocks: [
        { x: 2, y: 5 }, { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 },
        { x: 4, y: 3 }, { x: 4, y: 2 }
      ],
      muds: []
    }
  ],

  /**
   * Deterministic seeded pseudo-random generator (Mulberry32) for map generation.
   */
  createRng(seedNum) {
    let a = seedNum >>> 0;
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  /**
   * Connect open clearings with narrow trails, leaving forest pockets as natural barriers.
   */
  generateThemedMaze(level, seed = Math.floor(Math.random() * 0xffffffff), size = 30 + (level - 1) * 4) {
    const themes = [
      { name: 'Hutan Tropis', ground: '#315b3b', wall: '#17412d', trim: '#74a65c', accent: '#f1b85b' },
      { name: 'Hutan Lumut', ground: '#526447', wall: '#314b36', trim: '#9ab76b', accent: '#e8c879' },
      { name: 'Hutan Rawa', ground: '#465b4d', wall: '#263f3b', trim: '#7fa38a', accent: '#d8b567' },
      { name: 'Hutan Lereng', ground: '#665c47', wall: '#4d483b', trim: '#b7a16d', accent: '#e8c879' },
      { name: 'Hutan Bambu', ground: '#3d5b3e', wall: '#24432f', trim: '#95b85d', accent: '#f0ce72' }
    ];
    size = Math.min(50, Math.max(30, Math.floor(size)));
    const rng = this.createRng((seed + level * 7919) >>> 0);
    const total = size * size;
    const walkable = new Uint8Array(total);
    const rooms = [];
    const carveRoom = (cx, cy, width, height) => {
      const x = Math.max(1, Math.min(size - width - 1, cx - Math.floor(width / 2)));
      const y = Math.max(1, Math.min(size - height - 1, cy - Math.floor(height / 2)));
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
          if (cx > 0 && cy > 0 && cx < size - 1 && cy < size - 1) walkable[cy * size + cx] = 1;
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
      if (horizontalFirst) { walkX(); walkY(); }
      else { walkY(); walkX(); }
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
        height
      );
      const previous = rooms[index - 1];
      carveCorridor(previous, room, 1 + Math.floor(rng() * 3));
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
      [y > 0 ? current - size : -1, x < size - 1 ? current + 1 : -1,
        y < size - 1 ? current + size : -1, x > 0 ? current - 1 : -1]
        .filter((next) => next >= 0 && walkable[next])
        .forEach((next) => {
        if (distance[next] === -1) {
          distance[next] = distance[current] + 1;
          previous[next] = current;
          breadthFirst.push(next);
        }
      });
    }

    const candidates = Array.from({ length: total }, (_, index) => index)
      .filter((index) => index !== startIndex && distance[index] >= 0)
      .sort((a, b) => distance[b] - distance[a]);
    const goalIndex = candidates[0];
    const route = [];
    for (let index = goalIndex; index !== -1; index = previous[index]) route.push(index);
    route.reverse();
    const occupied = new Set([startIndex, goalIndex]);
    const theme = themes[Math.floor(rng() * themes.length)];
    const apples = [];
    for (let index = 2; index < route.length - 1; index += 2) {
      const position = route[index];
      occupied.add(position);
      apples.push({ x: position % size, y: Math.floor(position / size) });
    }
    const coins = [];
    const coinCandidates = candidates.filter((index) => !occupied.has(index));
    while (coinCandidates.length && coins.length < 12) {
      const [picked] = coinCandidates.splice(Math.floor(rng() * coinCandidates.length), 1);
      occupied.add(picked);
      coins.push({ x: picked % size, y: Math.floor(picked / size) });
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

    const coinOptions = level % 2 === 1 ? [3, 5, 7] : [4, 6, 8];
    return {
      level,
      title: `Level ${level}: ${theme.name}`,
      theme,
      gridSize: size,
      walkable,
      rooms,
      start: { x: first.cx, y: first.cy },
      goal: { x: goalIndex % size, y: Math.floor(goalIndex / size) },
      openEdges,
      apples,
      fruits: apples.map((fruit) => ({ ...fruit })),
      coins,
      coinsRequired: coinOptions[Math.floor(rng() * coinOptions.length)]
    };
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
      concept: 'Kecepatan & Ketepatan Kode (+15 Detik Bonus)',
      hint: 'Capai Bibit Ajaib secepat mungkin untuk mendapat tambahan waktu +15 detik!',
      gridSize,
      start,
      goal,
      optimalCommands: 4,
      apples,
      coins,
      rocks,
      muds: []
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
  }
};
