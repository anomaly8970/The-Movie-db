// ==================== CONFIGURATION ====================
const POPULAR_URL = "https://api.themoviedb.org/3/movie/popular";
const API_BASE = "https://api.themoviedb.org/3";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGMzMDRmMjZmOTYxYmY4Njk3ZDVkMGIzZjdjZjJmNCIsIm5iZiI6MTc4ODQyNzI4Ni4zMzEsInN1YiI6IjZhOTkzYzE2ZTZlNGUzMGFkMmE1OTI4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.zSL7-_0euoHVRWdFN7w8ygDdPMJjbRljqsy2eiodK_U";

const IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const IMG_BACKDROP = "https://image.tmdb.org/t/p/w780";
const IMG_HERO = "https://image.tmdb.org/t/p/w1280";
const FALLBACK_POSTER = "https://placehold.co/300x450/132231/8ea0b2?text=Нет+постера";
const FALLBACK_BACKDROP = "https://placehold.co/640x360/0f263b/8ea0b2?text=Нет+кадра";

let currentLang = "ru-RU";
let heroSlides = [];
let heroIndex = 0;
let favorites = new Set(JSON.parse(localStorage.getItem("tmdb_favorites") || "[]"));

// ==================== HELPERS ====================
function getHeaders() {
    return {
        accept: "application/json",
        Authorization: `Bearer ${TOKEN}`
    };
}

async function fetchTMDB(url) {
    const separator = url.includes("?") ? "&" : "?";
    const fullUrl = url.includes("language=") ? url : `${url}${separator}language=${currentLang}`;
    const response = await fetch(fullUrl, { headers: getHeaders() });
    if (!response.ok) {
        throw new Error(`TMDB API Error: ${response.status}`);
    }
    return response.json();
}

function formatDateRu(dateStr) {
    if (!dateStr) return "Дата неизвестна";
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString(currentLang === "ru-RU" ? "ru-RU" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
        toast.hidden = true;
    }, 2400);
}

function openDetail(id, mediaType = "movie") {
    window.location.href = `detail.html?id=${id}&type=${mediaType}`;
}

function toggleFavorite(key, title, btn) {
    if (favorites.has(key)) {
        favorites.delete(key);
        btn.classList.remove("is-fav");
        showToast(`Удалено из избранного: ${title}`);
    } else {
        favorites.add(key);
        btn.classList.add("is-fav");
        showToast(`Добавлено в избранное: ${title}`);
    }
    localStorage.setItem("tmdb_favorites", JSON.stringify([...favorites]));
}

// ==================== CARD RENDERERS ====================
function createPosterCard(item, defaultType = "movie") {
    const mediaType = item.media_type === "tv" ? "tv" : defaultType;
    const title = item.title || item.name || "Без названия";
    const date = item.release_date || item.first_air_date || "";
    const poster = item.poster_path ? `${IMG_POSTER}${item.poster_path}` : FALLBACK_POSTER;
    const favKey = `${mediaType}:${item.id}`;
    const isFav = favorites.has(favKey);

    const card = document.createElement("article");
    card.className = "movie-card";
    card.innerHTML = `
        <div class="poster-wrap">
            <img src="${poster}" alt="${escapeHtml(title)}" loading="lazy">
            <button
                class="more-btn ${isFav ? "is-fav" : ""}"
                title="${isFav ? "Убрать из избранного" : "В избранное"}"
                aria-label="Действия"
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2.2"/>
                    <circle cx="12" cy="12" r="2.2"/>
                    <circle cx="19" cy="12" r="2.2"/>
                </svg>
            </button>
        </div>
        <div class="card-meta">
            <div class="card-title">${escapeHtml(title)}</div>
            <div class="card-date">${escapeHtml(formatDateRu(date))}</div>
        </div>
    `;

    card.querySelector(".more-btn").addEventListener("click", (event) => {
        event.stopPropagation();
        toggleFavorite(favKey, title, event.currentTarget);
    });

    card.addEventListener("click", () => openDetail(item.id, mediaType));
    return card;
}

function createTrailerCard(item, defaultType = "movie", trailersBackdropEl) {
    const mediaType = item.media_type === "tv" ? "tv" : defaultType;
    const title = item.title || item.name || "Без названия";
    const subtitle = item.overview
        ? item.overview.slice(0, 68).trim() + (item.overview.length > 68 ? "..." : "")
        : "Official Trailer";
    const backdrop = item.backdrop_path
        ? `${IMG_BACKDROP}${item.backdrop_path}`
        : (item.poster_path ? `${IMG_POSTER}${item.poster_path}` : FALLBACK_BACKDROP);

    const card = document.createElement("article");
    card.className = "trailer-card";
    card.innerHTML = `
        <div class="trailer-thumb">
            <img src="${backdrop}" alt="${escapeHtml(title)}" loading="lazy">
            <div class="play-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                    <polygon points="6,4 20,12 6,20"/>
                </svg>
            </div>
            <button class="more-btn" title="Подробнее" aria-label="Подробнее">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2.2"/>
                    <circle cx="12" cy="12" r="2.2"/>
                    <circle cx="19" cy="12" r="2.2"/>
                </svg>
            </button>
        </div>
        <div class="trailer-info">
            <div class="trailer-title">${escapeHtml(title)}</div>
            <div class="trailer-subtitle">${escapeHtml(subtitle)}</div>
        </div>
    `;

    card.addEventListener("mouseenter", () => {
        if (trailersBackdropEl && item.backdrop_path) {
            trailersBackdropEl.style.backgroundImage = `url('${IMG_HERO}${item.backdrop_path}')`;
        }
    });

    card.querySelector(".more-btn").addEventListener("click", (event) => {
        event.stopPropagation();
        openDetail(item.id, mediaType);
    });

    card.addEventListener("click", () => openTrailerModal(item.id, mediaType, title));
    return card;
}

// ==================== HERO SLIDER ====================
function renderHeroSlide() {
    if (!heroSlides.length) return;
    const item = heroSlides[heroIndex];
    const backdropEl = document.getElementById("hero-backdrop");
    const captionEl = document.getElementById("hero-caption");

    if (item.backdrop_path) {
        backdropEl.style.backgroundImage = `url('${IMG_HERO}${item.backdrop_path}')`;
    }
    captionEl.textContent = item.title || item.name || "Рождественская сказка";
}

function setupHeroControls() {
    document.getElementById("hero-prev").addEventListener("click", () => {
        if (!heroSlides.length) return;
        heroIndex = (heroIndex - 1 + heroSlides.length) % heroSlides.length;
        renderHeroSlide();
    });

    document.getElementById("hero-next").addEventListener("click", () => {
        if (!heroSlides.length) return;
        heroIndex = (heroIndex + 1) % heroSlides.length;
        renderHeroSlide();
    });
}

// ==================== SNOW PARTICLES IN HERO ====================
function initHeroSnow() {
    const canvas = document.getElementById("hero-snow");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let flakes = [];

    function resize() {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
        const count = Math.min(95, Math.floor(width / 14));
        flakes = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 2 + 0.8,
            speed: Math.random() * 0.45 + 0.15,
            drift: (Math.random() - 0.5) * 0.25,
            alpha: Math.random() * 0.65 + 0.25
        }));
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        for (const flake of flakes) {
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
            ctx.fill();

            flake.y += flake.speed;
            flake.x += flake.drift;

            if (flake.y > height + 4) {
                flake.y = -4;
                flake.x = Math.random() * width;
            }
            if (flake.x > width + 4) flake.x = -4;
            if (flake.x < -4) flake.x = width + 4;
        }
        requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
}

// ==================== DATA LOADERS ====================
async function loadTrending(timeWindow = "day") {
    const scroller = document.getElementById("trending-scroller");
    scroller.innerHTML = `<div class="loading-row">Загрузка...</div>`;

    try {
        const data = await fetchTMDB(`${API_BASE}/trending/movie/${timeWindow}`);
        scroller.innerHTML = "";
        const items = (data.results || []).slice(0, 18);
        items.forEach((item) => scroller.appendChild(createPosterCard(item, "movie")));

        if (!heroSlides.length && items.length) {
            heroSlides = items.filter((item) => item.backdrop_path).slice(0, 8);
            renderHeroSlide();
        }
    } catch (error) {
        console.error(error);
        scroller.innerHTML = `<div class="loading-row">Не удалось загрузить тренды.</div>`;
    }
}

async function loadTrailers(category = "popular") {
    const scroller = document.getElementById("trailers-scroller");
    const backdropEl = document.getElementById("trailers-backdrop");
    scroller.innerHTML = `<div class="loading-row">Загрузка трейлеров...</div>`;

    let url = POPULAR_URL;
    let defaultType = "movie";

    if (category === "streaming") {
        url = `${API_BASE}/discover/movie?with_watch_monetization_types=flatrate&sort_by=popularity.desc`;
    } else if (category === "tv") {
        url = `${API_BASE}/tv/on_the_air`;
        defaultType = "tv";
    } else if (category === "rent") {
        url = `${API_BASE}/discover/movie?with_watch_monetization_types=rent&sort_by=popularity.desc`;
    } else if (category === "theaters") {
        url = `${API_BASE}/movie/now_playing`;
    }

    try {
        const data = await fetchTMDB(url);
        scroller.innerHTML = "";
        const items = (data.results || []).slice(0, 14);
        items.forEach((item) => scroller.appendChild(createTrailerCard(item, defaultType, backdropEl)));

        const firstWithBackdrop = items.find((item) => item.backdrop_path);
        if (firstWithBackdrop) {
            backdropEl.style.backgroundImage = `url('${IMG_HERO}${firstWithBackdrop.backdrop_path}')`;
        }
    } catch (error) {
        console.error(error);
        scroller.innerHTML = `<div class="loading-row">Не удалось загрузить трейлеры.</div>`;
    }
}

async function loadPopular(category = "streaming") {
    const scroller = document.getElementById("popular-scroller");
    scroller.innerHTML = `<div class="loading-row">Загрузка...</div>`;

    let url = POPULAR_URL;
    let defaultType = "movie";

    if (category === "tv") {
        url = `${API_BASE}/tv/popular`;
        defaultType = "tv";
    } else if (category === "rent") {
        url = `${API_BASE}/discover/movie?with_watch_monetization_types=rent&sort_by=popularity.desc`;
    } else if (category === "theaters") {
        url = `${API_BASE}/movie/now_playing`;
    }

    try {
        const data = await fetchTMDB(url);
        scroller.innerHTML = "";
        (data.results || []).slice(0, 18).forEach((item) => {
            scroller.appendChild(createPosterCard(item, defaultType));
        });
    } catch (error) {
        console.error(error);
        scroller.innerHTML = `<div class="loading-row">Не удалось загрузить популярные фильмы.</div>`;
    }
}

// ==================== TRAILER MODAL ====================
async function openTrailerModal(id, mediaType, title) {
    const modal = document.getElementById("trailer-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");

    modalTitle.textContent = `${title} — Трейлер`;
    modalBody.innerHTML = `<div class="modal-empty">Загрузка трейлера...</div>`;
    modal.hidden = false;
    document.body.style.overflow = "hidden";

    try {
        const ruData = await fetchTMDB(`${API_BASE}/${mediaType}/${id}/videos?language=ru-RU`);
        let video = (ruData.results || []).find((v) => v.site === "YouTube" && v.type === "Trailer")
            || (ruData.results || []).find((v) => v.site === "YouTube");

        if (!video) {
            const enData = await fetchTMDB(`${API_BASE}/${mediaType}/${id}/videos?language=en-US`);
            video = (enData.results || []).find((v) => v.site === "YouTube" && v.type === "Trailer")
                || (enData.results || []).find((v) => v.site === "YouTube");
        }

        if (video) {
            modalBody.innerHTML = `
                <iframe
                    src="https://www.youtube.com/embed/${video.key}?autoplay=1&rel=0"
                    title="${escapeHtml(title)}"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                ></iframe>
            `;
        } else {
            modalBody.innerHTML = `
                <div class="modal-empty">
                    <span>Трейлер для «${escapeHtml(title)}» пока не найден.</span>
                </div>
            `;
        }
    } catch (error) {
        console.error(error);
        modalBody.innerHTML = `<div class="modal-empty">Ошибка загрузки видео.</div>`;
    }
}

function closeTrailerModal() {
    const modal = document.getElementById("trailer-modal");
    const modalBody = document.getElementById("modal-body");
    modal.hidden = true;
    modalBody.innerHTML = "";
    document.body.style.overflow = "";
}

// ==================== SEARCH ====================
function setupSearch() {
    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("search-clear-btn");
    const closeBtn = document.getElementById("close-search-btn");
    const resultsSection = document.getElementById("search-results-section");
    const resultsTitle = document.getElementById("search-results-title");
    const grid = document.getElementById("search-grid");
    const headerSearchBtn = document.getElementById("header-search-btn");

    let debounceTimer = null;

    function clearSearch() {
        input.value = "";
        clearBtn.hidden = true;
        resultsSection.hidden = true;
        grid.innerHTML = "";
    }

    async function runSearch(query) {
        if (!query.trim()) {
            resultsSection.hidden = true;
            return;
        }
        clearBtn.hidden = false;
        resultsSection.hidden = false;
        resultsTitle.textContent = `Поиск: «${query}»`;
        grid.innerHTML = `<div class="loading-row">Ищем фильмы и сериалы...</div>`;

        try {
            const data = await fetchTMDB(`${API_BASE}/search/multi?query=${encodeURIComponent(query)}`);
            const filtered = (data.results || []).filter((r) => r.media_type === "movie" || r.media_type === "tv" || r.media_type === "person");
            grid.innerHTML = "";

            if (!filtered.length) {
                grid.innerHTML = `<div class="loading-row">Ничего не найдено. Попробуйте другой запрос.</div>`;
                return;
            }

            filtered.slice(0, 20).forEach((item) => {
                if (item.media_type === "person") {
                    const personCard = document.createElement("article");
                    personCard.className = "movie-card";
                    const photo = item.profile_path ? `${IMG_POSTER}${item.profile_path}` : FALLBACK_POSTER;
                    personCard.innerHTML = `
                        <div class="poster-wrap">
                            <img src="${photo}" alt="${escapeHtml(item.name || "Актёр")}" loading="lazy">
                        </div>
                        <div class="card-meta">
                            <div class="card-title">${escapeHtml(item.name || "Актёр")}</div>
                            <div class="card-date">${escapeHtml(item.known_for_department || "Персона")}</div>
                        </div>
                    `;
                    personCard.addEventListener("click", () => {
                        window.location.href = `person.html?id=${item.id}`;
                    });
                    grid.appendChild(personCard);
                } else {
                    grid.appendChild(createPosterCard(item, item.media_type || "movie"));
                }
            });
        } catch (error) {
            console.error(error);
            grid.innerHTML = `<div class="loading-row">Ошибка поиска.</div>`;
        }
    }

    input.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        const query = input.value;
        clearBtn.hidden = !query;
        debounceTimer = setTimeout(() => runSearch(query), 380);
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            clearTimeout(debounceTimer);
            runSearch(input.value);
        }
    });

    clearBtn.addEventListener("click", clearSearch);
    closeBtn.addEventListener("click", clearSearch);
    headerSearchBtn.addEventListener("click", () => {
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
    });
}

// ==================== TOGGLES & INIT ====================
function setupSelectors() {
    document.querySelectorAll(".selector-pill").forEach((pill) => {
        const group = pill.dataset.group;
        pill.querySelectorAll(".selector-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                pill.querySelectorAll(".selector-btn").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                const value = btn.dataset.value;

                if (group === "trending") loadTrending(value);
                if (group === "trailers") loadTrailers(value);
                if (group === "popular") loadPopular(value);
            });
        });
    });

    document.getElementById("lang-toggle").addEventListener("click", (event) => {
        currentLang = currentLang === "ru-RU" ? "en-US" : "ru-RU";
        event.currentTarget.textContent = currentLang === "ru-RU" ? "RU" : "EN";
        heroSlides = [];
        loadTrending(getActiveTab("trending", "day"));
        loadTrailers(getActiveTab("trailers", "popular"));
        loadPopular(getActiveTab("popular", "streaming"));
        renderLeaderboard();
        showToast(currentLang === "ru-RU" ? "Язык данных: Русский" : "Data language: English");
    });

    document.getElementById("favorites-btn").addEventListener("click", () => {
        showToast(`В избранном: ${favorites.size}`);
    });

    document.getElementById("modal-close").addEventListener("click", closeTrailerModal);
    document.getElementById("trailer-modal").addEventListener("click", (event) => {
        if (event.target.id === "trailer-modal") closeTrailerModal();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeTrailerModal();
    });
}

function getActiveTab(group, fallback) {
    const active = document.querySelector(`.selector-pill[data-group="${group}"] .selector-btn.active`);
    return active ? active.dataset.value : fallback;
}

// Start app
setupHeroControls();
setupSelectors();
setupSearch();
initHeroSnow();

loadTrending("day");
loadTrailers("popular");
loadPopular("streaming");


// ==================== LEADERBOARD ====================
const LEADERBOARD_DATA = [
    { name: "Banana", allTime: 2625055, week: 259020, initials: "B", avatar: "assets/banana.png", bg: "linear-gradient(135deg, #275882, #123456)" },
    { name: "idone", allTime: 142752, week: 54816, initials: "i", avatar: "assets/idone.png", bg: "linear-gradient(135deg, #b88a58, #6b4b2a)" },
    { name: "Shei", allTime: 3586912, week: 44684, initials: "S", avatar: "assets/shei.png", bg: "linear-gradient(135deg, #1b5e43, #0f3827)" },
    { name: "dimir96", allTime: 77086, week: 27262, initials: "D", avatar: "assets/dimir96.png", bg: "linear-gradient(135deg, #3c4f65, #1e2a38)" },
    { name: "LonnekeCS", allTime: 79339, week: 25212, initials: "L", avatar: "", bg: "#d4026b" },
    { name: "Rebecca", allTime: 629140, week: 24422, initials: "R", avatar: "", bg: "#805be7" },
    { name: "cgarnold", allTime: 19749, week: 19607, initials: "C", avatar: "assets/cgarnold.png", bg: "linear-gradient(135deg, #4b5563, #1f2937)" },
    { name: "爸爸", allTime: 116084, week: 16107, initials: "爸", avatar: "assets/baba.png", bg: "linear-gradient(135deg, #e5b822, #996c00)" },
    { name: "TUTUTUa", allTime: 30652, week: 15032, initials: "T", avatar: "", bg: "#0177d2" },
    { name: "Roman", allTime: 1337866, week: 14960, initials: "R", avatar: "assets/roman.png", bg: "linear-gradient(135deg, #64748b, #334155)" }
];

function renderLeaderboard() {
    const grid = document.getElementById("leaderboard-grid");
    const titleEl = document.getElementById("leaderboard-title");
    const allText = document.getElementById("legend-all-text");
    const weekText = document.getElementById("legend-week-text");
    if (!grid) return;

    if (titleEl) titleEl.textContent = currentLang === "ru-RU" ? "Доска почёта" : "Leaderboard";
    if (allText) allText.textContent = currentLang === "ru-RU" ? "Правок за всё время" : "All Time Edits";
    if (weekText) weekText.textContent = currentLang === "ru-RU" ? "Правок за эту неделю" : "Edits This Week";

    const maxAll = Math.max(...LEADERBOARD_DATA.map((u) => u.allTime));
    const maxWeek = Math.max(...LEADERBOARD_DATA.map((u) => u.week));

    grid.innerHTML = LEADERBOARD_DATA.map((user) => {
        const allPct = Math.max(4, Math.round((user.allTime / maxAll) * 84));
        const weekPct = Math.max(4, Math.round((user.week / maxWeek) * 84));
        const profileUrl = `user.html?u=${encodeURIComponent(user.name)}`;
        const avatarInner = user.avatar
            ? `<img src="${user.avatar}" alt="${escapeHtml(user.name)}" loading="lazy">`
            : escapeHtml(user.initials);
        return `
            <article class="leader-item">
                <a class="leader-avatar" href="${profileUrl}" style="background: ${user.bg};" aria-label="${escapeHtml(user.name)}">${avatarInner}</a>
                <div class="leader-data">
                    <a class="leader-name" href="${profileUrl}">${escapeHtml(user.name)}</a>
                    <div class="leader-bar-row">
                        <div class="leader-bar all-time" style="width: ${allPct}%;"></div>
                        <span class="leader-count">${user.allTime.toLocaleString("en-US")}</span>
                    </div>
                    <div class="leader-bar-row">
                        <div class="leader-bar this-week" style="width: ${weekPct}%;"></div>
                        <span class="leader-count">${user.week.toLocaleString("en-US")}</span>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

renderLeaderboard();
