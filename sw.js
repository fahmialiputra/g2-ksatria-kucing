const CACHE_NAME = "ksatria-kucing-grade2-v2.14.0";
const ENEMY_EVOLUTION_ASSETS = ["slime-rimba", "goblin-pencuri", "golem-akar"].flatMap(enemy =>
    ["evo1", "evo2"].flatMap(evolution =>
        ["idle", "walk", "attack"].flatMap(state =>
            ["down", "up", "right", "left"].map(direction =>
                `./assets/enemies/${enemy}-${evolution}/${state}-${direction}.svg`,
            ),
        ),
    ),
);
const ASSETS_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./css/style.css",
    "./js/dom-utils.js",
    "./js/audio.js",
    "./js/sprites.js",
    "./js/data.js",
    "./js/presentation.js",
    "./js/quiz.js",
    "./js/worksheet.js",
    "./js/game.js",
    "./js/app.js",
    // App & PWA Icons
    "./assets/icons/icon-192.svg",
    "./assets/icons/icon-512.svg",
    "./assets/icons/shortcut-game.svg",
    "./assets/icons/shortcut-presentation.svg",
    "./assets/icons/shortcut-quiz.svg",
    "./assets/icons/shortcut-worksheet.svg",
    // Standalone Item SVGs
    "./assets/items/buah-apel.svg",
    "./assets/items/madu-emas.svg",
    "./assets/items/koin-emas.svg",
    "./assets/items/ramuan-kuat.svg",
    "./assets/items/perisai-kayu.svg",
    "./assets/items/embun-angin.svg",
    "./assets/items/bubuk-tidur.svg",
    "./assets/items/jaring-akar.svg",
    "./assets/items/bunga-kebangkitan.svg",
    "./assets/items/kristal-angin.svg",
    "./assets/items/kantong-rimba.svg",
    "./assets/items/jantung-rimba.svg",
    "./assets/items/inti-aether.svg",
    "./assets/items/batu-asah.svg",
    "./assets/items/pelat-zirah.svg",
    "./assets/items/elixir-vitalitas.svg",
    "./assets/items/elixir-energi.svg",
    "./assets/items/elixir-amarah.svg",
    "./assets/items/elixir-benteng.svg",
    "./assets/items/elixir-ksatria-abadi.svg",
    "./assets/items/jimat-kecepatan-abadi.svg",
    "./assets/items/ramuan-pulih-kecil.svg",
    "./assets/items/ramuan-pulih-sedang.svg",
    "./assets/items/ramuan-pulih-besar.svg",
    "./assets/items/ramuan-pulih-penuh.svg",
    "./assets/items/embun-regenerasi.svg",
    "./assets/items/tonik-kilat.svg",
    "./assets/items/kristal-fokus.svg",
    "./assets/items/jimat-penyeimbang.svg",
    "./assets/items/bom-kabut-keliru.svg",
    "./assets/items/botol-racun-rimba.svg",
    "./assets/items/seruling-hipnotis.svg",
    "./assets/items/panah-petunjuk.svg",
    "./assets/items/panah-ksatria.svg",
    "./assets/items/batu-goblin.svg",
    "./assets/items/tas-petualang.svg",
    // Standalone NPC SVGs
    "./assets/npcs/pedagang-mercenary.svg",
    // Standalone Enemy SVGs - Slime Rimba
    "./assets/enemies/slime-rimba/idle-down.svg",
    "./assets/enemies/slime-rimba/idle-up.svg",
    "./assets/enemies/slime-rimba/idle-right.svg",
    "./assets/enemies/slime-rimba/idle-left.svg",
    "./assets/enemies/slime-rimba/walk-down.svg",
    "./assets/enemies/slime-rimba/walk-up.svg",
    "./assets/enemies/slime-rimba/walk-right.svg",
    "./assets/enemies/slime-rimba/walk-left.svg",
    "./assets/enemies/slime-rimba/attack-down.svg",
    "./assets/enemies/slime-rimba/attack-up.svg",
    "./assets/enemies/slime-rimba/attack-right.svg",
    "./assets/enemies/slime-rimba/attack-left.svg",
    // Standalone Enemy SVGs - Goblin Pencuri
    "./assets/enemies/goblin-pencuri/idle-down.svg",
    "./assets/enemies/goblin-pencuri/idle-up.svg",
    "./assets/enemies/goblin-pencuri/idle-right.svg",
    "./assets/enemies/goblin-pencuri/idle-left.svg",
    "./assets/enemies/goblin-pencuri/walk-down.svg",
    "./assets/enemies/goblin-pencuri/walk-up.svg",
    "./assets/enemies/goblin-pencuri/walk-right.svg",
    "./assets/enemies/goblin-pencuri/walk-left.svg",
    "./assets/enemies/goblin-pencuri/attack-down.svg",
    "./assets/enemies/goblin-pencuri/attack-up.svg",
    "./assets/enemies/goblin-pencuri/attack-right.svg",
    "./assets/enemies/goblin-pencuri/attack-left.svg",
    // Standalone Enemy SVGs - Golem Akar
    "./assets/enemies/golem-akar/idle-down.svg",
    "./assets/enemies/golem-akar/idle-up.svg",
    "./assets/enemies/golem-akar/idle-right.svg",
    "./assets/enemies/golem-akar/idle-left.svg",
    "./assets/enemies/golem-akar/walk-down.svg",
    "./assets/enemies/golem-akar/walk-up.svg",
    "./assets/enemies/golem-akar/walk-right.svg",
    "./assets/enemies/golem-akar/walk-left.svg",
    "./assets/enemies/golem-akar/attack-down.svg",
    "./assets/enemies/golem-akar/attack-up.svg",
    "./assets/enemies/golem-akar/attack-right.svg",
    "./assets/enemies/golem-akar/attack-left.svg",
    // Standalone Knight Animations SVGs (48 Directional Animation Frames)
    "./assets/animations/idle/down/frame-1.svg",
    "./assets/animations/idle/down/frame-2.svg",
    "./assets/animations/idle/down/frame-3.svg",
    "./assets/animations/idle/down/frame-4.svg",
    "./assets/animations/idle/up/frame-1.svg",
    "./assets/animations/idle/up/frame-2.svg",
    "./assets/animations/idle/up/frame-3.svg",
    "./assets/animations/idle/up/frame-4.svg",
    "./assets/animations/idle/left/frame-1.svg",
    "./assets/animations/idle/left/frame-2.svg",
    "./assets/animations/idle/left/frame-3.svg",
    "./assets/animations/idle/left/frame-4.svg",
    "./assets/animations/idle/right/frame-1.svg",
    "./assets/animations/idle/right/frame-2.svg",
    "./assets/animations/idle/right/frame-3.svg",
    "./assets/animations/idle/right/frame-4.svg",
    "./assets/animations/bergerak/down/frame-1.svg",
    "./assets/animations/bergerak/down/frame-2.svg",
    "./assets/animations/bergerak/down/frame-3.svg",
    "./assets/animations/bergerak/down/frame-4.svg",
    "./assets/animations/bergerak/up/frame-1.svg",
    "./assets/animations/bergerak/up/frame-2.svg",
    "./assets/animations/bergerak/up/frame-3.svg",
    "./assets/animations/bergerak/up/frame-4.svg",
    "./assets/animations/bergerak/left/frame-1.svg",
    "./assets/animations/bergerak/left/frame-2.svg",
    "./assets/animations/bergerak/left/frame-3.svg",
    "./assets/animations/bergerak/left/frame-4.svg",
    "./assets/animations/bergerak/right/frame-1.svg",
    "./assets/animations/bergerak/right/frame-2.svg",
    "./assets/animations/bergerak/right/frame-3.svg",
    "./assets/animations/bergerak/right/frame-4.svg",
    "./assets/animations/mengayunkan-pedang/down/frame-1.svg",
    "./assets/animations/mengayunkan-pedang/down/frame-2.svg",
    "./assets/animations/mengayunkan-pedang/down/frame-3.svg",
    "./assets/animations/mengayunkan-pedang/down/frame-4.svg",
    "./assets/animations/mengayunkan-pedang/up/frame-1.svg",
    "./assets/animations/mengayunkan-pedang/up/frame-2.svg",
    "./assets/animations/mengayunkan-pedang/up/frame-3.svg",
    "./assets/animations/mengayunkan-pedang/up/frame-4.svg",
    "./assets/animations/mengayunkan-pedang/left/frame-1.svg",
    "./assets/animations/mengayunkan-pedang/left/frame-2.svg",
    "./assets/animations/mengayunkan-pedang/left/frame-3.svg",
    "./assets/animations/mengayunkan-pedang/left/frame-4.svg",
    "./assets/animations/mengayunkan-pedang/right/frame-1.svg",
    "./assets/animations/mengayunkan-pedang/right/frame-2.svg",
    "./assets/animations/mengayunkan-pedang/right/frame-3.svg",
    "./assets/animations/mengayunkan-pedang/right/frame-4.svg",
    ...ENEMY_EVOLUTION_ASSETS,
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(ASSETS_TO_CACHE);
            })
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches
            .keys()
            .then(keys => {
                return Promise.all(
                    keys.map(key => {
                        if (key !== CACHE_NAME) {
                            return caches.delete(key);
                        }
                    }),
                );
            })
            .then(() => self.clients.claim()),
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;
    // Network-First with Cache Fallback for instant updates and reliable offline play
    event.respondWith(
        fetch(event.request)
            .then(networkResponse => {
                if (networkResponse && networkResponse.status === 200) {
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseToCache);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                return caches.match(event.request);
            }),
    );
});
