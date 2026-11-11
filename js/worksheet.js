/**
 * Printable A4 Worksheet Module with 8:2 Visual Ratio.
 * Fills 1 full A4 page completely with 5 variable activity blocks and zero empty space.
 */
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
          Dom.el('h3', {}, 'Lembar Kerja Visual Ksatria Kucing (8:2 Visual Ratio)'),
          Dom.el('p', {}, 'Latihan 5 Jenis Variabel: Waktu, Progres, Saklar, Kejadian, dan Status Gabungan.')
        ])
      ]),
      Dom.el('button', {
        className: 'btn btn-primary',
        type: 'button',
        onclick: () => { AudioManager.playPop(); window.print(); }
      }, [Sprites.icon('printer', 18), Dom.el('span', {}, 'Cetak / Simpan PDF')])
    ]);

    const worksheet = Dom.el('article', { className: 'a4-printable-sheet learning-worksheet-a4-full' }, [
      // Compact Header
      Dom.el('header', { className: 'worksheet-header-a4' }, [
        Dom.el('div', { className: 'worksheet-brand-a4' }, [
          Sprites.brandLogo(46),
          Dom.el('div', {}, [
            Dom.el('h2', {}, 'PETUALANGAN KSATRIA KUCING: MISI 5 VARIABEL'),
            Dom.el('p', {}, 'Lembar Aktivitas Visual Mandiri (Kelas 2 SD Fase A)')
          ])
        ]),
        Dom.el('div', { className: 'worksheet-student-box' }, [
          Dom.el('span', {}, 'Nama: _______________________'),
          Dom.el('span', {}, 'Kelas: _________'),
          Dom.el('span', {}, 'Nilai: [   /100 ]')
        ])
      ]),

      // 5 Activity Blocks in A4 Full-Page Grid (80% Visual : 20% Prompt)
      Dom.el('div', { className: 'worksheet-activities-grid-a4' }, [
        // 1. Variabel Energi (Waktu)
        this.buildVisualActivity(
          'energy',
          '1. Variabel Energi (Berubah Seiring Waktu)',
          'Amati bar energi ksatria. Berlari kurangi 2 energi/detik, santai kurangi 1 energi/5 detik.',
          Sprites.visualEnergyBar(60, 100, 290, 32),
          [
            'Energi awal 60 -> Lari 5 detik (-10 energi) -> Sisa energi ksatria: _______ energi.',
            'Berapa energi yang berkurang jika ksatria diam santai selama 10 detik? _______ energi.'
          ]
        ),

        // 2. Pola Koin (Progres)
        this.buildVisualActivity(
          'coin',
          '2. Pola Koin (Berubah Berdasarkan Progres)',
          'Hitung progres koin emas menuju target gerbang portal.',
          Sprites.visualPortalCoins(1, 5, 3, 290, 42),
          [
            'Target portal adalah 5 koin emas. Ksatria sudah punya 3 koin -> Kurang: _______ koin.',
            'Lingkari angka koin yang cocok untuk level ganjil:   [ 3 ]      [ 4 ]      [ 6 ]'
          ]
        ),

        // 3. Saklar Ajaib (Aktif / Tidak Aktif)
        this.buildVisualActivity(
          'bolt',
          '3. Saklar Ajaib (Bernilai Aktif / Tidak Aktif)',
          'Variabel saklar hanya punya dua keadaan pasti: Menyala (Aktif) atau Padam (Tidak Aktif).',
          Sprites.visualSwitchIndicator(true, 290, 42, 'Perisai Ajaib'),
          [
            'Lampu perisai sedang MENYALA terang. Nilai variabel saklar saat ini adalah: [ AKTIF  /  TIDAK AKTIF ]',
            'Jika tombol saklar disentuh satu kali, apa yang terjadi pada lampu perisai? ______________________'
          ]
        ),

        // 4. Tas dan Buah (Kejadian)
        this.buildVisualActivity(
          'backpack',
          '4. Tas dan Buah (Berubah Berdasarkan Kejadian)',
          'Isi variabel tas berubah saat terjadi kejadian mengambil atau memakan bekal buah.',
          Sprites.visualBackpackApples(2, 3, 290, 42),
          [
            'Ada 2 apel di tas. Terjadi kejadian memungut 1 apel -> Isi tas sekarang: _______ buah.',
            'Energi ksatria 50. Ksatria memakan 1 apel (+25) -> Energi ksatria menjadi: _______ energi.'
          ]
        ),

        // 5. Status Karakter (Variabel Gabungan)
        this.buildVisualActivity(
          'users',
          '5. Status Karakter (Variabel Gabungan)',
          'Satu kartu status profil menggabungkan variabel HP, Serangan (ATK), dan Bertahan (DEF).',
          Sprites.visualCompositeStatus(true, 2, 118, 118, 90, 18, 7, 'Ksatria Kucing', 290, 52),
          [
            'Tuliskan 3 nama variabel yang tergabung di dalam kartu status ksatria: 1._______ 2._______ 3._______',
            'Manakah angka yang menunjukkan nilai daya Serangan ksatria pada kartu di atas? _______'
          ]
        )
      ]),

      // Compact Footer
      Dom.el('footer', { className: 'worksheet-footer-a4' }, [
        Dom.el('span', {}, 'SADIQ Belajar • Computational Thinking Fase A SD • Kelas 2 • 5 Jenis Variabel Game'),
        Dom.el('span', {}, 'Hal. 1 dari 1 (Penuh Presisi)')
      ])
    ]);

    container.append(toolbar, worksheet);
  },

  buildVisualActivity(icon, title, instruction, visualDiagram, prompts) {
    return Dom.el('section', { className: 'worksheet-activity-a4' }, [
      Dom.el('div', { className: 'worksheet-act-header-a4' }, [
        Dom.el('div', { className: 'act-title-box' }, [
          Sprites.icon(icon, 16, '#0f291e'),
          Dom.el('strong', {}, title)
        ]),
        Dom.el('span', { className: 'act-instr-text' }, instruction)
      ]),
      Dom.el('div', { className: 'worksheet-visual-center-a4' }, [visualDiagram]),
      Dom.el('div', { className: 'worksheet-prompts-a4' }, prompts.map((prompt, idx) =>
        Dom.el('div', { className: 'prompt-line-a4' }, [
          Dom.el('span', { className: 'prompt-num' }, `${String.fromCharCode(97 + idx)})`),
          Dom.el('span', { className: 'prompt-text' }, prompt)
        ])
      ))
    ]);
  },

  buildActivity(icon, title, instruction, prompts) {
    return this.buildVisualActivity(icon, title, instruction, Dom.el('div'), prompts);
  }
};
