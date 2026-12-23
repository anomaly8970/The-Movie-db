const API_BASE = "https://api.themoviedb.org/3";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGMzMDRmMjZmOTYxYmY4Njk3ZDVkMGIzZjdjZjJmNCIsIm5iZiI6MTc4ODQyNzI4Ni4zMzEsInN1YiI6IjZhOTkzYzE2ZTZlNGUzMGFkMmE1OTI4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.zSL7-_0euoHVRWdFN7w8ygDdPMJjbRljqsy2eiodK_U";
const IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const FALLBACK_POSTER = "https://placehold.co/300x450/132231/8ea0b2?text=Нет+постера";

const params = new URLSearchParams(window.location.search);
let mediaType = params.get("type") === "tv" ? "tv" : "movie";
let activeCategory = params.get("category") || "popular";
let currentLang = "ru-RU";
let currentPage = 1;
let totalPages = 1;
let useDiscover = false;
let selectedGenres = new Set();
let favorites = new Set(JSON.parse(localStorage.getItem("tmdb_favorites") || "[]"));

const MOVIE_CHIPS = [
    { id: "popular", ru: "Популярные", en: "Popular", icon: "📺" },
    { id: "now_playing", ru: "В кинотеатрах", en: "In Theatres", icon: "🎬" },
    { id: "upcoming", ru: "Ожидаемые", en: "Upcoming", icon: "📅" },
    { id: "rent", ru: "Напрокат", en: "For Rent", icon: "🎟" },
    { id: "streaming", ru: "Новые онлайн", en: "New on Streaming", icon: "📱" },
    { id: "top_rated", ru: "Высокий рейтинг", en: "Top Rated", icon: "🏆" },
    { id: "hidden", ru: "Скрытые шедевры", en: "Hidden Gems", icon: "💎" }
];

const TV_CHIPS = [
    { id: "popular", ru: "Популярные", en: "Popular", icon: "📺" },
    { id: "airing_today", ru: "В эфире сегодня", en: "Airing Today", icon: "📡" },
    { id: "on_the_air", ru: "Сейчас идут", en: "Currently Airing", icon: "🔥" },
    { id: "top_rated", ru: "Высокий рейтинг", en: "Top Rated", icon: "🏆" },
    { id: "streaming", ru: "Онлайн", en: "Streaming", icon: "📱" },
    { id: "hidden", ru: "Скрытые шедевры", en: "Hidden Gems", icon: "💎" }
];

function getHeaders() {
    return {
        accept: "application/json",
        Authorization: `Bearer ${TOKEN}`
    };
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatDate(dateStr) {
    if (!dateStr) return currentLang === "ru-RU" ? "Дата неизвестна" : "Unknown date";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(currentLang === "ru-RU" ? "ru-RU" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { t.hidden = true; }, 2200);
}

function updateActiveNav() {
    document.querySelectorAll(".main-nav a[data-type]").forEach((link) => {
        link.classList.toggle("nav-active", link.dataset.type === mediaType);
    });
}

function renderHeading() {
    const headingEl = document.getElementById("browse-heading");
    const chips = mediaType === "tv" ? TV_CHIPS : MOVIE_CHIPS;
    const chip = chips.find((c) => c.id === activeCategory) || chips[0];
    const isEn = currentLang === "en-US";
    const baseName = mediaType === "tv"
        ? (isEn ? "TV Shows" : "сериалы")
        : (isEn ? "Movies" : "фильмы");
    const label = isEn ? `${chip.en} ${baseName}` : `${chip.ru} ${baseName}`;
    headingEl.innerHTML = `${escapeHtml(label)} <span class="heading-chevron">▾</span>`;
    document.title = `${label} — TMDB`;
}

function renderChips() {
    const wrap = document.getElementById("browse-chips");
    const chips = mediaType === "tv" ? TV_CHIPS : MOVIE_CHIPS;
    if (!chips.some((c) => c.id === activeCategory)) activeCategory = "popular";

    wrap.innerHTML = chips.map((chip) => `
        <button type="button" class="cat-chip ${chip.id === activeCategory && !useDiscover ? "active" : ""}" data-cat="${chip.id}">
            <span>${chip.icon}</span>
            <span>${escapeHtml(currentLang === "ru-RU" ? chip.ru : chip.en)}</span>
        </button>
    `).join("");

    wrap.querySelectorAll(".cat-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeCategory = btn.dataset.cat;
            useDiscover = false;
            currentPage = 1;
            renderChips();
            renderHeading();
            loadItems(1, false);
        });
    });
}

async function loadGenres() {
    const wrap = document.getElementById("genre-chips");
    try {
        const res = await fetch(`${API_BASE}/genre/${mediaType}/list?language=${currentLang}`, { headers: getHeaders() });
        const data = await res.json();
        wrap.innerHTML = (data.genres || []).map((g) => `
            <button type="button" class="genre-pill ${selectedGenres.has(g.id) ? "active" : ""}" data-id="${g.id}">
                ${escapeHtml(g.name)}
            </button>
        `).join("");

        wrap.querySelectorAll(".genre-pill").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = Number(btn.dataset.id);
                if (selectedGenres.has(id)) {
                    selectedGenres.delete(id);
                    btn.classList.remove("active");
                } else {
                    selectedGenres.add(id);
                    btn.classList.add("active");
                }
            });
        });
    } catch (error) {
        console.error(error);
    }
}

function buildUrl(page) {
    if (useDiscover) {
        const sortBy = document.getElementById("sort-select").value;
        const fromDate = document.getElementById("date-from").value;
        const toDate = document.getElementById("date-to").value;
        const qp = new URLSearchParams({
            language: currentLang,
            page: String(page),
            sort_by: sortBy
        });
        if (selectedGenres.size) {
            qp.set("with_genres", [...selectedGenres].join(","));
        }
        if (mediaType === "movie") {
            if (fromDate) qp.set("primary_release_date.gte", fromDate);
            if (toDate) qp.set("primary_release_date.lte", toDate);
        } else {
            if (fromDate) qp.set("first_air_date.gte", fromDate);
            if (toDate) qp.set("first_air_date.lte", toDate);
        }
        return `${API_BASE}/discover/${mediaType}?${qp.toString()}`;
    }

    if (activeCategory === "rent") {
        return `${API_BASE}/discover/${mediaType}?with_watch_monetization_types=rent&sort_by=popularity.desc&language=${currentLang}&page=${page}`;
    }
    if (activeCategory === "streaming") {
        return `${API_BASE}/discover/${mediaType}?with_watch_monetization_types=flatrate&sort_by=popularity.desc&language=${currentLang}&page=${page}`;
    }
    if (activeCategory === "hidden") {
        return `${API_BASE}/discover/${mediaType}?vote_average.gte=7.5&vote_count.gte=150&vote_count.lte=1200&sort_by=vote_average.desc&language=${currentLang}&page=${page}`;
    }

    return `${API_BASE}/${mediaType}/${activeCategory}?language=${currentLang}&page=${page}`;
}

async function loadItems(page = 1, append = false) {
    const grid = document.getElementById("browse-grid");
    const loadMoreBtn = document.getElementById("load-more-btn");

    if (!append) {
        grid.innerHTML = `<div class="browse-loading">${currentLang === "ru-RU" ? "Загрузка..." : "Loading..."}</div>`;
    }
    loadMoreBtn.disabled = true;

    try {
        const res = await fetch(buildUrl(page), { headers: getHeaders() });
        if (!res.ok) throw new Error(`TMDB Error: ${res.status}`);
        const data = await res.json();
        totalPages = data.total_pages || 1;

        let items = data.results || [];
        const showMe = document.querySelector('input[name="showme"]:checked')?.value || "all";
        if (showMe === "seen") {
            items = items.filter((it) => favorites.has(`${mediaType}:${it.id}`));
        } else if (showMe === "unseen") {
            items = items.filter((it) => !favorites.has(`${mediaType}:${it.id}`));
        }

        if (!append) grid.innerHTML = "";

        if (!items.length && !append) {
            grid.innerHTML = `<div class="browse-loading">${currentLang === "ru-RU" ? "Ничего не найдено по фильтрам." : "No items match your filters."}</div>`;
        }

        items.forEach((item) => {
            const title = item.title || item.name || "Без названия";
            const date = item.release_date || item.first_air_date || "";
            const poster = item.poster_path ? `${IMG_POSTER}${item.poster_path}` : FALLBACK_POSTER;
            const favKey = `${mediaType}:${item.id}`;
            const isFav = favorites.has(favKey);

            const card = document.createElement("article");
            card.className = "browse-card";
            card.innerHTML = `
                <div class="browse-poster">
                    <img src="${poster}" alt="${escapeHtml(title)}" loading="lazy">
                    <button class="more-btn ${isFav ? "is-fav" : ""}" title="В избранное" aria-label="В избранное">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="5" cy="12" r="2.2"/>
                            <circle cx="12" cy="12" r="2.2"/>
                            <circle cx="19" cy="12" r="2.2"/>
                        </svg>
                    </button>
                </div>
                <div class="browse-meta">
                    <div class="browse-title">${escapeHtml(title)}</div>
                    <div class="browse-date-text">${escapeHtml(formatDate(date))}</div>
                </div>
            `;

            card.querySelector(".more-btn").addEventListener("click", (event) => {
                event.stopPropagation();
                if (favorites.has(favKey)) {
                    favorites.delete(favKey);
                    event.currentTarget.classList.remove("is-fav");
                    showToast(`Удалено из избранного: ${title}`);
                } else {
                    favorites.add(favKey);
                    event.currentTarget.classList.add("is-fav");
                    showToast(`Добавлено в избранное: ${title}`);
                }
                localStorage.setItem("tmdb_favorites", JSON.stringify([...favorites]));
            });

            card.addEventListener("click", () => {
                window.location.href = `detail.html?id=${item.id}&type=${mediaType}`;
            });
            grid.appendChild(card);
        });

        loadMoreBtn.hidden = currentPage >= totalPages;
        loadMoreBtn.disabled = false;
    } catch (error) {
        console.error(error);
        if (!append) {
            grid.innerHTML = `<div class="browse-loading">Ошибка загрузки каталога.</div>`;
        }
        loadMoreBtn.disabled = false;
    }
}

// Accordions
document.querySelectorAll(".filter-panel-head").forEach((head) => {
    head.addEventListener("click", () => {
        const target = document.getElementById(head.dataset.toggle);
        const isHidden = target.hidden;
        target.hidden = !isHidden;
        head.classList.toggle("open", isHidden);
        head.querySelector(".accordion-arrow").textContent = isHidden ? "▾" : "›";
    });
});

// View toggle
document.getElementById("view-list-btn").addEventListener("click", (e) => {
    e.currentTarget.classList.add("active");
    document.getElementById("view-cal-btn").classList.remove("active");
    document.getElementById("browse-grid").classList.remove("calendar-mode");
});

document.getElementById("view-cal-btn").addEventListener("click", (e) => {
    e.currentTarget.classList.add("active");
    document.getElementById("view-list-btn").classList.remove("active");
    document.getElementById("browse-grid").classList.add("calendar-mode");
});

// Apply filters button
document.getElementById("apply-filters-btn").addEventListener("click", () => {
    useDiscover = true;
    currentPage = 1;
    renderChips();
    loadItems(1, false);
});

// Load more
document.getElementById("load-more-btn").addEventListener("click", () => {
    if (currentPage < totalPages) {
        currentPage++;
        loadItems(currentPage, true);
    }
});

// Language toggle
document.getElementById("lang-toggle").addEventListener("click", (event) => {
    currentLang = currentLang === "ru-RU" ? "en-US" : "ru-RU";
    event.currentTarget.textContent = currentLang === "ru-RU" ? "RU" : "EN";
    currentPage = 1;
    renderHeading();
    renderChips();
    loadGenres();
    loadItems(1, false);
});

updateActiveNav();
renderHeading();
renderChips();
loadGenres();
loadItems(1, false);
