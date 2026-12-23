const API_BASE = "https://api.themoviedb.org/3";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGMzMDRmMjZmOTYxYmY4Njk3ZDVkMGIzZjdjZjJmNCIsIm5iZiI6MTc4ODQyNzI4Ni4zMzEsInN1YiI6IjZhOTkzYzE2ZTZlNGUzMGFkMmE1OTI4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.zSL7-_0euoHVRWdFN7w8ygDdPMJjbRljqsy2eiodK_U";

const IMG_PROFILE = "https://image.tmdb.org/t/p/w500";
const IMG_POSTER = "https://image.tmdb.org/t/p/w342";
const FALLBACK_PROFILE = "https://placehold.co/400x600/132231/8ea0b2?text=Нет+фото";
const FALLBACK_POSTER = "https://placehold.co/300x450/132231/8ea0b2?text=Нет+постера";

const container = document.getElementById("person-container");
const params = new URLSearchParams(window.location.search);
const personId = params.get("id");

let currentLang = "ru-RU";
let cachedPerson = null;
let cachedCredits = null;
let cachedExternal = null;
let activeDepartment = "Acting";
let activeMediaFilter = "all";
let searchTerm = "";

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

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
        toast.hidden = true;
    }, 2400);
}

async function fetchJson(url) {
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`TMDB API Error: ${res.status}`);
    return res.json();
}

function getGenderText(gender) {
    if (currentLang === "en-US") {
        if (gender === 1) return "Female";
        if (gender === 2) return "Male";
        if (gender === 3) return "Non-binary";
        return "Not specified";
    }
    if (gender === 1) return "Женский";
    if (gender === 2) return "Мужской";
    if (gender === 3) return "Небинарный";
    return "Не указан";
}

function formatBirthdayWithAge(birthday, deathday) {
    if (!birthday) return null;
    const birthDate = new Date(birthday);
    if (Number.isNaN(birthDate.getTime())) return birthday;

    const endDate = deathday ? new Date(deathday) : new Date();
    let age = endDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = endDate.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < birthDate.getDate())) {
        age--;
    }

    const formatted = birthDate.toLocaleDateString(currentLang === "ru-RU" ? "ru-RU" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    if (currentLang === "en-US") {
        return deathday ? formatted : `${formatted} (${age} years old)`;
    }
    return deathday ? formatted : `${formatted} (${age} ${pluralizeAge(age)})`;
}

function pluralizeAge(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "год";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "года";
    return "лет";
}

function pluralizeEpisodes(n) {
    if (currentLang === "en-US") return n === 1 ? "1 episode" : `${n} episodes`;
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} эпизод`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} эпизода`;
    return `${n} эпизодов`;
}

function computeContentScore(person, credits, external) {
    let score = 20;
    if (person.profile_path) score += 20;
    if (person.biography) score += 20;
    if (person.birthday) score += 12;
    if (person.place_of_birth) score += 10;
    if (person.also_known_as && person.also_known_as.length) score += 6;
    if (external && (external.instagram_id || external.twitter_id || external.imdb_id || external.facebook_id)) score += 6;
    if ((credits.cast || []).length + (credits.crew || []).length >= 5) score += 6;
    return Math.min(100, score);
}

function getScoreCaption(score) {
    if (currentLang === "en-US") {
        if (score >= 95) return "Looking great!";
        if (score >= 75) return "Almost there...";
        return "Needs a bit more work...";
    }
    if (score >= 95) return "Отлично заполнено!";
    if (score >= 75) return "Почти готово...";
    return "Можно дополнить профиль...";
}

function buildSocialLinks(ext) {
    if (!ext) return "";
    const links = [];

    if (ext.facebook_id) {
        links.push(`<a href="https://facebook.com/${encodeURIComponent(ext.facebook_id)}" target="_blank" rel="noopener" title="Facebook" aria-label="Facebook">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>
        </a>`);
    }
    if (ext.twitter_id) {
        links.push(`<a href="https://x.com/${encodeURIComponent(ext.twitter_id)}" target="_blank" rel="noopener" title="X / Twitter" aria-label="Twitter">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M18.24 2H21l-6.02 6.88L22 22h-5.5l-4.3-6.64L6.3 22H3.5l6.45-7.37L2 2h5.64l3.88 6.02L18.24 2zm-.96 18h1.53L7.28 3.9H5.64L17.28 20z"/></svg>
        </a>`);
    }
    if (ext.instagram_id) {
        links.push(`<a href="https://instagram.com/${encodeURIComponent(ext.instagram_id)}" target="_blank" rel="noopener" title="Instagram" aria-label="Instagram">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
        </a>`);
    }
    if (ext.imdb_id) {
        links.push(`<a href="https://www.imdb.com/name/${encodeURIComponent(ext.imdb_id)}" target="_blank" rel="noopener" title="IMDb" aria-label="IMDb">
            <svg width="24" height="20" viewBox="0 0 32 22" fill="currentColor"><rect width="32" height="22" rx="3" fill="#f5c518"/><text x="16" y="15.5" text-anchor="middle" font-size="11" font-weight="900" fill="#000" font-family="Arial, sans-serif">IMDb</text></svg>
        </a>`);
    }

    return links.length ? `<div class="social-links">${links.join("")}</div>` : "";
}

function getKnownForItems(credits) {
    const map = new Map();
    const all = [...(credits.cast || []), ...(credits.crew || [])];
    for (const item of all) {
        if (!item.id || !item.poster_path) continue;
        const key = `${item.media_type}:${item.id}`;
        if (!map.has(key)) {
            map.set(key, item);
        }
    }
    return [...map.values()]
        .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0) || (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 12);
}

function getDepartments(credits) {
    const depts = new Set();
    if ((credits.cast || []).length) depts.add("Acting");
    for (const item of credits.crew || []) {
        if (item.department) depts.add(item.department);
    }
    return [...depts];
}

function getFilteredCredits() {
    if (!cachedCredits) return [];
    let list = activeDepartment === "Acting"
        ? (cachedCredits.cast || [])
        : (cachedCredits.crew || []).filter((item) => item.department === activeDepartment);

    if (activeMediaFilter !== "all") {
        list = list.filter((item) => item.media_type === activeMediaFilter);
    }

    if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        list = list.filter((item) => {
            const title = (item.title || item.name || "").toLowerCase();
            const role = (item.character || item.job || "").toLowerCase();
            return title.includes(q) || role.includes(q);
        });
    }

    return [...list].sort((a, b) => {
        const dateA = a.release_date || a.first_air_date || "";
        const dateB = b.release_date || b.first_air_date || "";
        if (!dateA && !dateB) return 0;
        if (!dateA) return -1;
        if (!dateB) return 1;
        return dateB.localeCompare(dateA);
    });
}

function renderCreditsTable() {
    const tableEl = document.getElementById("credits-table");
    const headingEl = document.getElementById("credits-heading");
    if (!tableEl) return;

    if (headingEl) {
        headingEl.textContent = activeDepartment === "Acting"
            ? (currentLang === "en-US" ? "Acting" : "Актёрские работы")
            : activeDepartment;
    }

    const items = getFilteredCredits();
    if (!items.length) {
        tableEl.innerHTML = `<div class="credits-empty">${currentLang === "en-US" ? "No credits found." : "Работы не найдены."}</div>`;
        return;
    }

    // Group by year (keeping order)
    const groups = [];
    for (const item of items) {
        const dateStr = item.release_date || item.first_air_date || "";
        const year = dateStr ? dateStr.slice(0, 4) : "—";
        const last = groups[groups.length - 1];
        if (!last || last.year !== year) {
            groups.push({ year, items: [item] });
        } else {
            last.items.push(item);
        }
    }

    const rolePrefix = currentLang === "en-US" ? "as" : "в роли";

    tableEl.innerHTML = groups.map((group) => `
        <div class="credits-group">
            ${group.items.map((item) => {
                const title = item.title || item.name || "Без названия";
                const mediaType = item.media_type === "tv" ? "tv" : "movie";
                const role = item.character || item.job || "";
                const epCount = item.media_type === "tv" && item.episode_count ? item.episode_count : 0;

                let sub = "";
                if (epCount || role) {
                    const epHtml = epCount ? `<span class="credit-ep-count">${pluralizeEpisodes(epCount)}</span>` : "";
                    const roleHtml = role ? `${epCount ? " " : ""}${rolePrefix} ${escapeHtml(role)}` : "";
                    sub = `<div class="credit-sub">${epHtml}${roleHtml}</div>`;
                }

                return `
                    <div class="credit-row">
                        <div class="credit-year">${escapeHtml(group.year)}</div>
                        <div class="credit-dot-cell"><span class="credit-dot"></span></div>
                        <div>
                            <a class="credit-title" href="detail.html?id=${item.id}&type=${mediaType}">${escapeHtml(title)}</a>
                            ${sub}
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `).join("");
}

function renderPersonPage(person, credits, external) {
    const t = currentLang === "en-US"
        ? {
            personalInfo: "Personal Info",
            knownForLabel: "Known For",
            knownCredits: "Known Credits",
            gender: "Gender",
            birthday: "Birthday",
            deathday: "Day of Death",
            placeOfBirth: "Place of Birth",
            alsoKnownAs: "Also Known As",
            contentScore: "Content Score",
            loginToEdit: "LOGIN TO EDIT",
            shortcuts: "Keyboard Shortcuts",
            reportIssue: "Login to report an issue",
            biography: "Biography",
            noBio: `We don't have a biography for ${person.name}.`,
            readMore: "Read More ›",
            readLess: "Show Less",
            knownFor: "Known For",
            all: "All",
            movies: "Movies",
            tvShows: "TV Shows",
            searchPlaceholder: "Search..."
        }
        : {
            personalInfo: "Личная информация",
            knownForLabel: "Известность за",
            knownCredits: "Известных работ",
            gender: "Пол",
            birthday: "Дата рождения",
            deathday: "Дата смерти",
            placeOfBirth: "Место рождения",
            alsoKnownAs: "Также известен(на) как",
            contentScore: "Оценка контента",
            loginToEdit: "ВОЙТИ ДЛЯ РЕДАКТИРОВАНИЯ",
            shortcuts: "Горячие клавиши",
            reportIssue: "Сообщить об ошибке",
            biography: "Биография",
            noBio: `У нас пока нет биографии для ${person.name}.`,
            readMore: "Читать далее ›",
            readLess: "Свернуть",
            knownFor: "Известные работы",
            all: "Все",
            movies: "Фильмы",
            tvShows: "Сериалы",
            searchPlaceholder: "Поиск..."
        };

    document.title = `${person.name} — TMDB`;

    const photo = person.profile_path ? `${IMG_PROFILE}${person.profile_path}` : FALLBACK_PROFILE;
    const totalCredits = (credits.cast || []).length + (credits.crew || []).length;
    const birthdayStr = formatBirthdayWithAge(person.birthday, person.deathday);
    const score = computeContentScore(person, credits, external);
    const knownFor = getKnownForItems(credits);
    const departments = getDepartments(credits);
    if (!departments.includes(activeDepartment)) {
        activeDepartment = departments[0] || "Acting";
    }

    const bioText = person.biography || t.noBio;
    const isLongBio = bioText.length > 420;

    container.innerHTML = `
        <div class="person-layout" id="person-overview">
            <!-- LEFT SIDEBAR -->
            <aside class="person-sidebar">
                <div class="person-photo-wrap">
                    <img src="${photo}" alt="${escapeHtml(person.name)}">
                </div>

                ${buildSocialLinks(external)}

                <section class="personal-info">
                    <h3>${t.personalInfo}</h3>

                    <div class="info-block">
                        <strong>${t.knownForLabel}</strong>
                        <p>${escapeHtml(person.known_for_department || "Acting")}</p>
                    </div>

                    <div class="info-block">
                        <strong>${t.knownCredits}</strong>
                        <p>${totalCredits}</p>
                    </div>

                    <div class="info-block">
                        <strong>${t.gender}</strong>
                        <p>${escapeHtml(getGenderText(person.gender))}</p>
                    </div>

                    ${birthdayStr ? `
                        <div class="info-block">
                            <strong>${t.birthday}</strong>
                            <p>${escapeHtml(birthdayStr)}</p>
                        </div>
                    ` : ""}

                    ${person.deathday ? `
                        <div class="info-block">
                            <strong>${t.deathday}</strong>
                            <p>${escapeHtml(formatBirthdayWithAge(person.deathday, person.deathday))}</p>
                        </div>
                    ` : ""}

                    ${person.place_of_birth ? `
                        <div class="info-block">
                            <strong>${t.placeOfBirth}</strong>
                            <p>${escapeHtml(person.place_of_birth)}</p>
                        </div>
                    ` : ""}

                    <div class="info-block">
                        <strong>${t.alsoKnownAs}</strong>
                        ${(person.also_known_as && person.also_known_as.length)
                            ? `<ul class="aka-list">${person.also_known_as.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>`
                            : `<p>-</p>`}
                    </div>
                </section>

                <div class="content-score-wrap">
                    <div class="content-score-label">
                        <span>${t.contentScore}</span>
                    </div>
                    <div class="content-score-box">
                        <div class="content-score-bar-track">
                            <div class="content-score-bar-fill" style="width: ${score}%;">${score}</div>
                        </div>
                        <div class="content-score-caption">${getScoreCaption(score)}</div>
                    </div>
                </div>

                <button class="edit-login-btn" id="login-edit-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-3a2 2 0 0 1 4 0v3h-4V7z"/>
                    </svg>
                    ${t.loginToEdit}
                </button>

                <div class="sidebar-links">
                    <button class="sidebar-link-item" type="button" id="shortcuts-btn">⌨ ${t.shortcuts}</button>
                    <button class="sidebar-link-item" type="button" id="report-btn">ⓘ ${t.reportIssue}</button>
                </div>
            </aside>

            <!-- RIGHT COLUMN -->
            <div class="person-main">
                <h1 class="person-name">${escapeHtml(person.name)}</h1>

                <section class="person-section">
                    <h2>${t.biography}</h2>
                    <p class="biography-text ${isLongBio ? "clamped" : ""}" id="bio-text">${escapeHtml(bioText)}</p>
                    ${isLongBio ? `<button type="button" class="bio-toggle-btn" id="bio-toggle">${t.readMore}</button>` : ""}
                </section>

                <section class="person-section" id="known-for-section">
                    <h2>${t.knownFor}</h2>
                    <div class="known-for-scroller">
                        ${knownFor.map((item) => {
                            const title = item.title || item.name || "Без названия";
                            const mediaType = item.media_type === "tv" ? "tv" : "movie";
                            return `
                                <a class="known-for-card" href="detail.html?id=${item.id}&type=${mediaType}">
                                    <div class="known-for-poster">
                                        <img src="${IMG_POSTER}${item.poster_path}" alt="${escapeHtml(title)}" loading="lazy">
                                    </div>
                                    <div class="known-for-title">${escapeHtml(title)}</div>
                                </a>
                            `;
                        }).join("")}
                    </div>
                </section>

                <section class="person-section" id="credits-section">
                    <div class="credits-header">
                        <h2 id="credits-heading">${activeDepartment === "Acting" ? (currentLang === "en-US" ? "Acting" : "Актёрские работы") : escapeHtml(activeDepartment)}</h2>

                        <div class="credits-controls">
                            <div class="credits-search-wrap">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                                    <circle cx="10.5" cy="10.5" r="6.5"/>
                                    <line x1="15.5" y1="15.5" x2="21" y2="21"/>
                                </svg>
                                <input type="text" id="credits-search" class="credits-search-input" placeholder="${t.searchPlaceholder}" value="${escapeHtml(searchTerm)}">
                            </div>

                            <select id="media-filter" class="credits-select" aria-label="Фильтр типа">
                                <option value="all" ${activeMediaFilter === "all" ? "selected" : ""}>${t.all}</option>
                                <option value="movie" ${activeMediaFilter === "movie" ? "selected" : ""}>${t.movies}</option>
                                <option value="tv" ${activeMediaFilter === "tv" ? "selected" : ""}>${t.tvShows}</option>
                            </select>

                            <select id="dept-filter" class="credits-select" aria-label="Отдел">
                                ${departments.map((d) => `<option value="${escapeHtml(d)}" ${d === activeDepartment ? "selected" : ""}>${escapeHtml(d)}</option>`).join("")}
                            </select>
                        </div>
                    </div>

                    <div class="credits-table" id="credits-table"></div>
                </section>
            </div>
        </div>
    `;

    // Bio expand toggle
    const bioToggle = document.getElementById("bio-toggle");
    if (bioToggle) {
        bioToggle.addEventListener("click", () => {
            const bioEl = document.getElementById("bio-text");
            const isClamped = bioEl.classList.toggle("clamped");
            bioToggle.textContent = isClamped ? t.readMore : t.readLess;
        });
    }

    // Sidebar button feedback
    document.getElementById("login-edit-btn").addEventListener("click", () => {
        showToast(currentLang === "en-US" ? "Sign in on TMDB to edit profiles." : "Войдите в TMDB для редактирования профиля.");
    });
    document.getElementById("shortcuts-btn").addEventListener("click", () => {
        showToast(currentLang === "en-US" ? "Esc — close modal, / — search" : "Esc — закрыть окно, / — поиск");
    });
    document.getElementById("report-btn").addEventListener("click", () => {
        showToast(currentLang === "en-US" ? "Sign in to report an issue." : "Авторизуйтесь, чтобы сообщить об ошибке.");
    });

    // Credits controls
    document.getElementById("credits-search").addEventListener("input", (event) => {
        searchTerm = event.target.value;
        renderCreditsTable();
    });
    document.getElementById("media-filter").addEventListener("change", (event) => {
        activeMediaFilter = event.target.value;
        renderCreditsTable();
    });
    document.getElementById("dept-filter").addEventListener("change", (event) => {
        activeDepartment = event.target.value;
        renderCreditsTable();
    });

    renderCreditsTable();
}

async function loadPerson() {
    if (!personId || !/^\d+$/.test(personId)) {
        container.innerHTML = `<div class="person-loading">ID актёра не найден.</div>`;
        return;
    }

    try {
        const [person, credits, external] = await Promise.all([
            fetchJson(`${API_BASE}/person/${personId}?language=${currentLang}`),
            fetchJson(`${API_BASE}/person/${personId}/combined_credits?language=${currentLang}`),
            fetchJson(`${API_BASE}/person/${personId}/external_ids`)
        ]);

        // Fallback to EN biography if RU biography is empty
        if (!person.biography && currentLang === "ru-RU") {
            try {
                const enPerson = await fetchJson(`${API_BASE}/person/${personId}?language=en-US`);
                if (enPerson.biography) person.biography = enPerson.biography;
            } catch (_) {
                // Keep empty
            }
        }

        cachedPerson = person;
        cachedCredits = credits;
        cachedExternal = external;

        renderPersonPage(cachedPerson, cachedCredits, cachedExternal);
    } catch (error) {
        console.error(error);
        container.innerHTML = `<div class="person-loading">Не удалось загрузить информацию об актёре.</div>`;
    }
}

document.getElementById("lang-toggle").addEventListener("click", (event) => {
    currentLang = currentLang === "ru-RU" ? "en-US" : "ru-RU";
    event.currentTarget.textContent = currentLang === "ru-RU" ? "RU" : "EN";
    loadPerson();
});

document.getElementById("share-btn").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(window.location.href);
        showToast(currentLang === "en-US" ? "Profile link copied!" : "Ссылка на профиль скопирована!");
    } catch (_) {
        showToast(window.location.href);
    }
});

loadPerson();
