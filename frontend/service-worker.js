const CACHE_NAME = "lunaris-v9";

const FILES_TO_CACHE = [
    "/",
    "/index.html",
    "/style.css",
    "/script.js",
    "/manifest.json",
    "/icons/icon-192.png",
    "/icons/icon-512.png"
];

// ocorre quando acontece uma nova instalação do service-worker, preparando arquivos p uso
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

// versão ativa, depois que instala
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            );
        })
    );

    self.clients.claim();
});

// pagina controlada solicita algo
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;

    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});

// navegador recebe msg push
self.addEventListener("push", (event) => {
    const dados = event.data.json();

    const opcoes = {
        body: dados.body,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        data: {
            url: dados.url || "/"
        }
    };

    event.waitUntil(
        self.registration.showNotification(
            dados.title,
            opcoes
        )
    );
});

// usuario clica em uma not recebida
self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    event.waitUntil(
        clients.openWindow(event.notification.data.url)
    );
});