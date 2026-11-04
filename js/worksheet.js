/** Printable A4 activities matching the energy, fruit and coin lessons. */
const Worksheet = {
  init() {
    this.render();
  },

  render() {
    const container = document.getElementById('worksheet-content-area');
    if (!container) return;
    Dom.clear(container);

    const toolbar = Dom.el('div', { className: 'worksheet-toolbar no-print' }, [
      Dom.el('div', { className: 'worksheet-toolbar-info' }, [
        Sprites.icon('printer', 24, '#f59e0b'),
        Dom.el('div', {}, [
          Dom.el('h3', {}, 'Lembar Kerja Ksatria Kucing'),
          Dom.el('p', {}, 'Latihan variabel energi, tas buah, dan pola koin.')
        ])
      ]),
      Dom.el('button', {
        className: 'btn btn-primary',
        type: 'button',
        onclick: () => { AudioManager.playPop(); window.print(); }
      }, [Sprites.icon('printer', 18), Dom.el('span', {}, 'Cetak / Simpan PDF')])
    ]);

    const worksheet = Dom.el('article', { className: 'a4-printable-sheet learning-worksheet' }, [
      Dom.el('header', { className: 'worksheet-title' }, [
        Dom.el('div', { className: 'worksheet-brand' }, [
          Sprites.brandLogo(54),
          Dom.el('div', {}, [
            Dom.el('h2', {}, 'MISI ENERGI DAN PORTAL'),
            Dom.el('p', {}, 'Lembar Kerja Visual Ksatria Kucing (Kelas 2 SD)')
          ])
        ]),
        Dom.el('p', { className: 'worksheet-student-line' }, 'Nama: __________________________  Kelas: ________')
      ]),

      // 1. Variabel Energi (75% Visual)
      this.buildVisualActivity(
        'energy',
        '1. Variabel Energi',
        'Lari kurangi 2 energi/detik. Diam kurangi 1 energi/5 detik.',
        Sprites.visualEnergyBar(70, 100, 260, 32),
        [
          'Energi awal 70 -> Lari 5 detik (-10) -> Sisa energi: ______',
          'Energi awal 60 -> Diam 10 detik (-2) -> Sisa energi: ______',
          'Energi 90 -> Makan apel (+25) batas 100 -> Energi akhir: ______'
        ]
      ),

      // 2. Tas dan Buah (75% Visual)
      this.buildVisualActivity(
        'backpack',
        '2. Tas dan Buah',
        'Tas menyimpan apel. Makan apel pulihkan +25 energi (maks 100).',
        Sprites.visualBackpackApples(3, 3, 260, 48),
        [
          'Ada 3 apel di tas -> Dimakan 1 apel -> Sisa di tas: ______ buah',
          'Energi 40 -> Makan 2 apel (+50) -> Energi akhir: ______',
          'Lingkari tombol untuk memakai apel dari tas: [ MAKAN ]  atau  [ LARI ]'
        ]
      ),

      // 3. Pola Koin dan Portal (75% Visual)
      this.buildVisualActivity(
        'coin',
        '3. Pola Koin dan Portal',
        'Level ganjil: 3, 5, atau 7 koin. Level genap: 4, 6, atau 8 koin.',
        Sprites.visualPortalCoins(1, 5, 2, 280, 48),
        [
          'Level 3 (Ganjil) minta 5 koin. Sudah ada 2 -> Kurang: ______ koin',
          'Level 4 (Genap) minta 6 koin. Sudah ada 4 -> Kurang: ______ koin',
          'Lingkari angka koin yang cocok untuk level ganjil:   [ 3 ]    [ 4 ]    [ 6 ]'
        ]
      ),

      Dom.el('footer', { className: 'worksheet-footer' }, 'Ksatria Kucing Hebat! Variabel energi berubah seiring waktu, dan koin membuka portal rahasia!')
    ]);

    container.append(toolbar, worksheet);
  },

  buildVisualActivity(icon, title, instruction, visualDiagram, prompts) {
    return Dom.el('section', { className: 'worksheet-activity' }, [
      Dom.el('div', { className: 'worksheet-act-header' }, [
        Dom.el('h3', {}, [Sprites.icon(icon, 20, '#0f291e'), Dom.el('span', {}, title)]),
        Dom.el('span', { className: 'worksheet-act-subtitle' }, instruction)
      ]),
      Dom.el('div', { className: 'worksheet-visual-center' }, [visualDiagram]),
      Dom.el('ol', { className: 'worksheet-prompts-list' }, prompts.map((prompt) => Dom.el('li', {}, prompt)))
    ]);
  },

  buildActivity(icon, title, instruction, prompts) {
    return this.buildVisualActivity(icon, title, instruction, Dom.el('div'), prompts);
  }
};
