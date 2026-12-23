const API_BASE = "https://api.themoviedb.org/3";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGMzMDRmMjZmOTYxYmY4Njk3ZDVkMGIzZjdjZjJmNCIsIm5iZiI6MTc4ODQyNzI4Ni4zMzEsInN1YiI6IjZhOTkzYzE2ZTZlNGUzMGFkMmE1OTI4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.zSL7-_0euoHVRWdFN7w8ygDdPMJjbRljqsy2eiodK_U";

const IMAGE = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const FALLBACK_POSTER = "https://placehold.co/300x450/132231/8ea0b2?text=Нет+постера";
const FALLBACK_ACTOR = "https://placehold.co/240x320/132231/8ea0b2?text=Нет+фото";

const container = document.getElementById("detail-container");
const params = new URLSearchParams(window.location.search);
const itemId = params.get("id");
const mediaType = params.get("type") === "tv" ? "tv" : "movie";

const headers = {
    accept: "application/json",
    Authorization: `Bearer ${TOKEN}`
};

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getScoreColor(percent) {
    if (percent >= 70) return "#21d07a";
    if (percent >= 40) return "#d2d531";
    return "#db2360";
}

function formatDateRu(dateStr) {
    if (!dateStr) return "Дата неизвестна";
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

async function fetchJson(url) {
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
}

async function loadDetails() {
    if (!itemId || !/^\d+$/.test(itemId)) {
        container.innerHTML = `<div class="detail-loading">ID фильма не найден.</div>`;
        return;
    }

    try {
        const [item, credits] = await Promise.all([
            fetchJson(`${API_BASE}/${mediaType}/${itemId}?language=ru-RU`),
            fetchJson(`${API_BASE}/${mediaType}/${itemId}/credits?language=ru-RU`)
        ]);

        let overview = item.overview;
        if (!overview) {
            try {
                const fallbackEn = await fetchJson(`${API_BASE}/${mediaType}/${itemId}?language=en-US`);
                overview = fallbackEn.overview;
            } catch (_) {
                overview = "";
            }
        }

        renderDetails(item, credits, overview);
    } catch (error) {
        console.error(error);
        container.innerHTML = `<div class="detail-loading">Не удалось загрузить информацию о фильме.</div>`;
    }
}

function renderDetails(item, credits, overviewText) {
    const title = item.title || item.name || "Без названия";
    const originalTitle = item.original_title || item.original_name || title;
    const releaseDate = item.release_date || item.first_air_date || "";
    const year = releaseDate ? releaseDate.slice(0, 4) : "";
    const runtime = item.runtime
        ? `${Math.floor(item.runtime / 60)}ч ${item.runtime % 60}м`
        : (item.episode_run_time && item.episode_run_time[0] ? `${item.episode_run_time[0]} мин / серия` : "");
    const percent = Math.round((item.vote_average || 0) * 10);
    const ringColor = getScoreColor(percent);
    const poster = item.poster_path ? `${IMAGE}${item.poster_path}` : FALLBACK_POSTER;
    const backdrop = item.backdrop_path ? `${BACKDROP}${item.backdrop_path}` : poster;
    const genres = (item.genres || []).map((g) => g.name).join(", ");

    document.title = `${title} — TMDB`;

    const castHtml = (credits.cast || []).slice(0, 14).map((actor) => `
        <a class="cast-card" href="person.html?id=${actor.id}">
            <img src="${actor.profile_path ? IMAGE + actor.profile_path : FALLBACK_ACTOR}" alt="${escapeHtml(actor.name)}" loading="lazy">
            <div class="cast-info">
                <h3>${escapeHtml(actor.name)}</h3>
                <p>${escapeHtml(actor.character || "Роль не указана")}</p>
            </div>
        </a>
    `).join("");

    const budgetText = item.budget ? `$${item.budget.toLocaleString("en-US")}` : "Нет данных";
    const revenueText = item.revenue ? `$${item.revenue.toLocaleString("en-US")}` : "Нет данных";

    container.innerHTML = `
        <section class="detail-hero" style="background-image: url('${backdrop}')">
            <div class="detail-overlay"></div>
            <div class="detail-content">
                <div class="detail-poster">
                    <img src="${poster}" alt="${escapeHtml(title)}">
                </div>

                <div class="detail-info">
                    <h1>${escapeHtml(title)} ${year ? `<span class="detail-year">(${year})</span>` : ""}</h1>

                    <div class="detail-meta">
                        <span>${escapeHtml(formatDateRu(releaseDate))}</span>
                        ${genres ? `<span class="meta-dot">•</span><span class="genre-inline">${escapeHtml(genres)}</span>` : ""}
                        ${runtime ? `<span class="meta-dot">•</span><span>${escapeHtml(runtime)}</span>` : ""}
                    </div>

                    <div class="detail-actions">
                        <div class="score-block">
                            <div class="score-ring" style="background: conic-gradient(${ringColor} ${percent * 3.6}deg, #204529 0deg);">
                                <span class="score-value">${percent}<sup>%</sup></span>
                            </div>
                            <span class="score-label">Рейтинг<br>пользователей</span>
                        </div>

                        <button class="trailer-btn" id="open-trailer-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <polygon points="6,4 20,12 6,20"/>
                            </svg>
                            Смотреть трейлер
                        </button>

                        <button class="back-btn" onclick="history.back()">← Назад</button>
                    </div>

                    ${item.tagline ? `<p class="detail-tagline">${escapeHtml(item.tagline)}</p>` : ""}

                    <h3>Обзор</h3>
                    <p class="detail-overview">${escapeHtml(overviewText || "Описание отсутствует.")}</p>
                </div>
            </div>
        </section>

        <section class="detail-lower">
            <h2>В главных ролях</h2>
            <div class="cast-scroller">
                ${castHtml || `<p class="detail-loading">Информация об актёрах отсутствует.</p>`}
            </div>

            <h2>Дополнительная информация</h2>
            <div class="extra-grid">
                <div class="extra-card">
                    <span>Оригинальное название</span>
                    <strong>${escapeHtml(originalTitle)}</strong>
                </div>
                <div class="extra-card">
                    <span>Язык оригинала</span>
                    <strong>${escapeHtml((item.original_language || "-").toUpperCase())}</strong>
                </div>
                <div class="extra-card">
                    <span>Статус</span>
                    <strong>${escapeHtml(item.status || "Неизвестно")}</strong>
                </div>
                <div class="extra-card">
                    <span>Бюджет</span>
                    <strong>${escapeHtml(budgetText)}</strong>
                </div>
                <div class="extra-card">
                    <span>Сборы</span>
                    <strong>${escapeHtml(revenueText)}</strong>
                </div>
                <div class="extra-card">
                    <span>Количество голосов</span>
                    <strong>${(item.vote_count || 0).toLocaleString("ru-RU")}</strong>
                </div>
            </div>
        </section>
    `;

    document.getElementById("open-trailer-btn").addEventListener("click", () => {
        openTrailerModal(title);
    });
}

async function openTrailerModal(title) {
    const modal = document.getElementById("trailer-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");

    modalTitle.textContent = `${title} — Трейлер`;
    modalBody.innerHTML = `<div class="modal-empty">Загрузка трейлера...</div>`;
    modal.hidden = false;
    document.body.style.overflow = "hidden";

    try {
        const ruData = await fetchJson(`${API_BASE}/${mediaType}/${itemId}/videos?language=ru-RU`);
        let video = (ruData.results || []).find((v) => v.site === "YouTube" && v.type === "Trailer")
            || (ruData.results || []).find((v) => v.site === "YouTube");

        if (!video) {
            const enData = await fetchJson(`${API_BASE}/${mediaType}/${itemId}/videos?language=en-US`);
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
            modalBody.innerHTML = `<div class="modal-empty">Трейлер пока не найден.</div>`;
        }
    } catch (error) {
        console.error(error);
        modalBody.innerHTML = `<div class="modal-empty">Ошибка загрузки видео.</div>`;
    }
}

function closeTrailerModal() {
    const modal = document.getElementById("trailer-modal");
    document.getElementById("modal-body").innerHTML = "";
    modal.hidden = true;
    document.body.style.overflow = "";
}

document.getElementById("modal-close").addEventListener("click", closeTrailerModal);
document.getElementById("trailer-modal").addEventListener("click", (event) => {
    if (event.target.id === "trailer-modal") closeTrailerModal();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeTrailerModal();
});

loadDetails();
