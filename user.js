const API_BASE = "https://api.themoviedb.org/3";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGMzMDRmMjZmOTYxYmY4Njk3ZDVkMGIzZjdjZjJmNCIsIm5iZiI6MTc4ODQyNzI4Ni4zMzEsInN1YiI6IjZhOTkzYzE2ZTZlNGUzMGFkMmE1OTI4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.zSL7-_0euoHVRWdFN7w8ygDdPMJjbRljqsy2eiodK_U";
const IMG_BACKDROP = "https://image.tmdb.org/t/p/w780";
const IMG_HERO = "https://image.tmdb.org/t/p/w1280";

const USERS = {
    "Banana": {
        name: "Banana",
        avatar: "assets/banana.png",
        initials: "B",
        bg: "linear-gradient(135deg, #275882, #123456)",
        memberSinceRu: "Участник с июля 2013",
        memberSinceEn: "Member since July 2013",
        movieScore: 51,
        tvScore: 57,
        totalEdits: 2625069,
        totalRatings: 3078,
        badges: 55,
        bio: "Be clear and concise. I won't be reading any more big, AI-generated wall of texts.",
        ratings: [14, 24, 38, 62, 68, 76, 82, 54, 42, 22],
        genres: [
            { name: "Drama", pct: 32, color: "#0177d2" },
            { name: "Comedy", pct: 22, color: "#00559c" },
            { name: "Crime", pct: 18, color: "#0197f6" },
            { name: "Mystery", pct: 14, color: "#2b6ca3" },
            { name: "Other", pct: 14, color: "#1d3d59" }
        ]
    },
    "idone": {
        name: "idone",
        avatar: "assets/idone.png",
        initials: "i",
        bg: "linear-gradient(135deg, #b88a58, #6b4b2a)",
        memberSinceRu: "Участник с марта 2018",
        memberSinceEn: "Member since March 2018",
        movieScore: 68,
        tvScore: 72,
        totalEdits: 142752,
        totalRatings: 842,
        badges: 34,
        bio: "Curating international cinema, metadata, and release dates.",
        ratings: [6, 12, 20, 35, 58, 72, 92, 85, 56, 30],
        genres: [
            { name: "Action", pct: 30, color: "#0177d2" },
            { name: "Sci-Fi", pct: 24, color: "#00559c" },
            { name: "Drama", pct: 20, color: "#0197f6" },
            { name: "Thriller", pct: 14, color: "#2b6ca3" },
            { name: "Other", pct: 12, color: "#1d3d59" }
        ]
    },
    "Shei": {
        name: "Shei",
        avatar: "assets/shei.png",
        initials: "S",
        bg: "linear-gradient(135deg, #1b5e43, #0f3827)",
        memberSinceRu: "Участник с октября 2011",
        memberSinceEn: "Member since October 2011",
        movieScore: 64,
        tvScore: 69,
        totalEdits: 3586912,
        totalRatings: 4920,
        badges: 64,
        bio: "Top contributor keeping TV episode guides, cast lists, and posters up to date.",
        ratings: [10, 18, 28, 46, 62, 78, 90, 74, 48, 26],
        genres: [
            { name: "Drama", pct: 34, color: "#0177d2" },
            { name: "Animation", pct: 20, color: "#00559c" },
            { name: "Comedy", pct: 18, color: "#0197f6" },
            { name: "Fantasy", pct: 15, color: "#2b6ca3" },
            { name: "Other", pct: 13, color: "#1d3d59" }
        ]
    },
    "dimir96": {
        name: "dimir96",
        avatar: "assets/dimir96.png",
        initials: "D",
        bg: "linear-gradient(135deg, #3c4f65, #1e2a38)",
        memberSinceRu: "Участник с мая 2019",
        memberSinceEn: "Member since May 2019",
        movieScore: 71,
        tvScore: 66,
        totalEdits: 77086,
        totalRatings: 512,
        badges: 28,
        bio: "Adding clean Russian & European film translations and credits.",
        ratings: [4, 10, 18, 30, 48, 65, 88, 92, 60, 28],
        genres: [
            { name: "Thriller", pct: 28, color: "#0177d2" },
            { name: "Drama", pct: 26, color: "#00559c" },
            { name: "Crime", pct: 20, color: "#0197f6" },
            { name: "History", pct: 14, color: "#2b6ca3" },
            { name: "Other", pct: 12, color: "#1d3d59" }
        ]
    },
    "LonnekeCS": {
        name: "LonnekeCS",
        avatar: "",
        initials: "L",
        bg: "#d4026b",
        memberSinceRu: "Участник с января 2020",
        memberSinceEn: "Member since January 2020",
        movieScore: 62,
        tvScore: 74,
        totalEdits: 79339,
        totalRatings: 619,
        badges: 31,
        bio: "TV series editor & fan of European dramas.",
        ratings: [8, 12, 22, 34, 52, 74, 86, 78, 44, 20],
        genres: [
            { name: "Drama", pct: 36, color: "#0177d2" },
            { name: "Romance", pct: 20, color: "#00559c" },
            { name: "Comedy", pct: 18, color: "#0197f6" },
            { name: "Mystery", pct: 14, color: "#2b6ca3" },
            { name: "Other", pct: 12, color: "#1d3d59" }
        ]
    },
    "Rebecca": {
        name: "Rebecca",
        avatar: "",
        initials: "R",
        bg: "#805be7",
        memberSinceRu: "Участник с апреля 2015",
        memberSinceEn: "Member since April 2015",
        movieScore: 66,
        tvScore: 70,
        totalEdits: 629140,
        totalRatings: 1840,
        badges: 47,
        bio: "Movie lover, collector of classic posters and soundtracks.",
        ratings: [6, 14, 24, 38, 56, 76, 88, 80, 52, 24],
        genres: [
            { name: "Drama", pct: 30, color: "#0177d2" },
            { name: "Comedy", pct: 24, color: "#00559c" },
            { name: "Family", pct: 16, color: "#0197f6" },
            { name: "Music", pct: 15, color: "#2b6ca3" },
            { name: "Other", pct: 15, color: "#1d3d59" }
        ]
    },
    "cgarnold": {
        name: "cgarnold",
        avatar: "assets/cgarnold.png",
        initials: "C",
        bg: "linear-gradient(135deg, #4b5563, #1f2937)",
        memberSinceRu: "Участник с ноября 2021",
        memberSinceEn: "Member since November 2021",
        movieScore: 59,
        tvScore: 63,
        totalEdits: 19749,
        totalRatings: 294,
        badges: 19,
        bio: "Westerns, indie documentaries, and classic sci-fi.",
        ratings: [12, 16, 26, 40, 60, 74, 72, 58, 36, 18],
        genres: [
            { name: "Western", pct: 26, color: "#0177d2" },
            { name: "Doc", pct: 22, color: "#00559c" },
            { name: "Drama", pct: 22, color: "#0197f6" },
            { name: "Sci-Fi", pct: 16, color: "#2b6ca3" },
            { name: "Other", pct: 14, color: "#1d3d59" }
        ]
    },
    "爸爸": {
        name: "爸爸",
        avatar: "assets/baba.png",
        initials: "爸",
        bg: "linear-gradient(135deg, #e5b822, #996c00)",
        memberSinceRu: "Участник с февраля 2017",
        memberSinceEn: "Member since February 2017",
        movieScore: 73,
        tvScore: 68,
        totalEdits: 116084,
        totalRatings: 905,
        badges: 39,
        bio: "Asian cinema, anime & TV credits contributor.",
        ratings: [6, 10, 16, 28, 44, 62, 84, 94, 68, 32],
        genres: [
            { name: "Animation", pct: 32, color: "#0177d2" },
            { name: "Action", pct: 24, color: "#00559c" },
            { name: "Drama", pct: 18, color: "#0197f6" },
            { name: "Adventure", pct: 14, color: "#2b6ca3" },
            { name: "Other", pct: 12, color: "#1d3d59" }
        ]
    },
    "TUTUTUa": {
        name: "TUTUTUa",
        avatar: "",
        initials: "T",
        bg: "#0177d2",
        memberSinceRu: "Участник с сентября 2022",
        memberSinceEn: "Member since September 2022",
        movieScore: 61,
        tvScore: 65,
        totalEdits: 30652,
        totalRatings: 412,
        badges: 22,
        bio: "Always fixing missing titles, trailers, and backdrops.",
        ratings: [8, 14, 22, 36, 54, 70, 82, 68, 40, 18],
        genres: [
            { name: "Comedy", pct: 28, color: "#0177d2" },
            { name: "Action", pct: 24, color: "#00559c" },
            { name: "Drama", pct: 20, color: "#0197f6" },
            { name: "Horror", pct: 14, color: "#2b6ca3" },
            { name: "Other", pct: 14, color: "#1d3d59" }
        ]
    },
    "Roman": {
        name: "Roman",
        avatar: "assets/roman.png",
        initials: "R",
        bg: "linear-gradient(135deg, #64748b, #334155)",
        memberSinceRu: "Участник с августа 2014",
        memberSinceEn: "Member since August 2014",
        movieScore: 69,
        tvScore: 71,
        totalEdits: 1337866,
        totalRatings: 2210,
        badges: 52,
        bio: "Keeping international TV databases accurate one episode at a time.",
        ratings: [6, 12, 20, 32, 48, 70, 88, 86, 58, 28],
        genres: [
            { name: "Drama", pct: 31, color: "#0177d2" },
            { name: "Crime", pct: 23, color: "#00559c" },
            { name: "Thriller", pct: 18, color: "#0197f6" },
            { name: "Mystery", pct: 15, color: "#2b6ca3" },
            { name: "Other", pct: 13, color: "#1d3d59" }
        ]
    }
};

const BADGES_META = [
    { icon: "✎", bg: "#7d51d6" },
    { icon: "★", bg: "#e2b10c" },
    { icon: "◈", bg: "#3b82f6" },
    { icon: "▣", bg: "#059669" },
    { icon: "◫", bg: "#e11d48" },
    { icon: "♥", bg: "#6366f1" },
    { icon: "⚙", bg: "#6d28d9" }
];

const container = document.getElementById("user-container");
const params = new URLSearchParams(window.location.search);
const username = params.get("u") || "Banana";
const user = USERS[username] || USERS["Banana"];

let currentLang = "ru-RU";
let activityItems = [];
let activeChartTab = "movie";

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

function buildConicGradient(genres) {
    let acc = 0;
    const stops = genres.map((g) => {
        const start = acc;
        acc += g.pct;
        return `${g.color} ${start}% ${acc}%`;
    });
    return `conic-gradient(${stops.join(", ")})`;
}

function build30DayBars(tab) {
    const seed = user.name.length * 7 + (tab === "tv" ? 13 : tab === "person" ? 29 : 3);
    return Array.from({ length: 30 }, (_, i) => {
        const val = 16 + ((Math.sin(i * 0.7 + seed) + 1) * 34) + ((i * 19 + seed) % 24);
        const h = Math.min(96, Math.round(val));
        return `<div class="day-bar" style="height: ${h}%;" title="День ${i + 1}: ${h * 3} правок"></div>`;
    }).join("");
}

function renderProfile() {
    const isEn = currentLang === "en-US";
    const t = isEn
        ? {
            avgMovie: "Average<br>Movie Score",
            avgTv: "Average<br>TV Score",
            overview: "Overview",
            reviews: "Reviews",
            lists: "Lists",
            badges: "Badges",
            totalEdits: "Total Edits",
            totalRatings: "Total Ratings",
            ratingOverview: "Rating Overview",
            mostGenres: "Most Watched Genres",
            recentActivity: "Recent Activity",
            viewMore: "View More",
            activity30: "30 Day Activity",
            movies: "Movies",
            tv: "TV",
            people: "People",
            memberSince: user.memberSinceEn,
            hoursAgo: "hours ago",
            edits: "edits"
        }
        : {
            avgMovie: "Средний рейтинг<br>фильмов",
            avgTv: "Средний рейтинг<br>сериалов",
            overview: "Обзор",
            reviews: "Отзывы",
            lists: "Списки",
            badges: "Значки",
            totalEdits: "Всего правок",
            totalRatings: "Всего оценок",
            ratingOverview: "Обзор оценок",
            mostGenres: "Любимые жанры",
            recentActivity: "Недавняя активность",
            viewMore: "Смотреть все",
            activity30: "Активность за 30 дней",
            movies: "Фильмы",
            tv: "Сериалы",
            people: "Люди",
            memberSince: user.memberSinceRu,
            hoursAgo: "ч. назад",
            edits: "правок"
        };

    document.title = `${user.name} — TMDB`;

    const heroBgItem = activityItems.find((item) => item.backdrop_path);
    const heroBgStyle = heroBgItem ? `background-image: url('${IMG_HERO}${heroBgItem.backdrop_path}');` : "";
    const maxRating = Math.max(...user.ratings);

    const avatarInner = user.avatar
        ? `<img src="${user.avatar}" alt="${escapeHtml(user.name)}">`
        : escapeHtml(user.initials);

    const activityCardsHtml = activityItems.length
        ? activityItems.map((item, idx) => {
            const title = item.title || item.name || "Без названия";
            const mediaType = item.media_type === "person" ? "person" : (item.media_type === "tv" ? "tv" : "movie");
            const imgPath = mediaType === "person" ? item.profile_path : (item.backdrop_path || item.poster_path);
            const showPlaceholder = idx === 0 || idx === 1 || idx === 3 || !imgPath;
            const href = mediaType === "person"
                ? `person.html?id=${item.id}`
                : `detail.html?id=${item.id}&type=${mediaType}`;
            const hours = idx < 3 ? 7 : 11;
            const editCount = [1, 6, 3, 1, 2, 4, 5, 2][idx % 8];

            return `
                <a class="activity-card" href="${href}">
                    ${showPlaceholder
                        ? `<svg class="activity-placeholder-icon" width="52" height="52" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                           </svg>`
                        : `<img src="${IMG_BACKDROP}${imgPath}" alt="${escapeHtml(title)}" loading="lazy">`}
                    <div class="activity-card-footer">
                        <div class="activity-card-title">${escapeHtml(title)}</div>
                        <div class="activity-card-meta">
                            <span>${hours} ${t.hoursAgo}</span>
                            <span>${editCount} ${t.edits}</span>
                        </div>
                    </div>
                </a>
            `;
        }).join("")
        : `<div class="user-loading">Загрузка активности...</div>`;

    container.innerHTML = `
        <!-- HERO BANNER -->
        <section class="user-hero">
            <div class="user-hero-bg" style="${heroBgStyle}"></div>
            <div class="user-hero-overlay"></div>
            <div class="user-hero-inner">
                <div class="user-avatar-lg" style="background: ${user.bg};">
                    ${avatarInner}
                </div>

                <div class="user-hero-info">
                    <div class="user-name-row">
                        <h1>${escapeHtml(user.name)}</h1>
                        <span class="user-member-since">${escapeHtml(t.memberSince)}</span>
                    </div>

                    <div class="user-scores-row">
                        <div class="user-score-item">
                            <div class="user-score-ring" style="background: conic-gradient(${getScoreColor(user.movieScore)} ${user.movieScore * 3.6}deg, #204529 0deg);">
                                <span class="user-score-val">${user.movieScore}<sup>%</sup></span>
                            </div>
                            <span class="user-score-label">${t.avgMovie}</span>
                        </div>

                        <div class="user-score-divider"></div>

                        <div class="user-score-item">
                            <div class="user-score-ring" style="background: conic-gradient(${getScoreColor(user.tvScore)} ${user.tvScore * 3.6}deg, #204529 0deg);">
                                <span class="user-score-val">${user.tvScore}<sup>%</sup></span>
                            </div>
                            <span class="user-score-label">${t.avgTv}</span>
                        </div>
                    </div>

                    <div class="user-badges-row">
                        ${BADGES_META.map((b) => `<span class="badge-chip" style="background: ${b.bg};">${b.icon}</span>`).join("")}
                        <span class="badge-more">+9</span>
                    </div>

                    <p class="user-bio-line">${escapeHtml(user.bio)}</p>
                </div>
            </div>
        </section>

        <!-- SUB NAVIGATION -->
        <nav class="user-subnav">
            <div class="user-subnav-inner">
                <a href="#stats-section" class="user-subnav-link active">${t.overview} <span>▾</span></a>
                <a href="#recent-section" class="user-subnav-link">${t.reviews} <span>▾</span></a>
                <a href="#recent-section" class="user-subnav-link">${t.lists}</a>
                <a href="#stats-section" class="user-subnav-link">${t.badges}</a>
            </div>
        </nav>

        <!-- BODY -->
        <div class="user-body">
            <!-- STATS ROW -->
            <section class="stats-grid" id="stats-section">
                <div class="stat-block">
                    <h3>${t.totalEdits}</h3>
                    <div class="stat-big">${user.totalEdits.toLocaleString("en-US")}</div>
                </div>

                <div class="stat-block">
                    <h3>${t.totalRatings}</h3>
                    <div class="stat-big">${user.totalRatings.toLocaleString("en-US")}</div>
                </div>

                <div class="stat-block">
                    <h3>${t.badges}</h3>
                    <div class="stat-big">${user.badges}<span class="stat-denom">/75</span></div>
                </div>

                <div class="stat-block">
                    <h3>${t.ratingOverview}</h3>
                    <div class="rating-hist">
                        ${user.ratings.map((val, idx) => `<div class="hist-bar" style="height: ${Math.max(8, Math.round((val / maxRating) * 100))}%;" title="${idx + 1}/10"></div>`).join("")}
                    </div>
                    <div class="rating-hist-labels">
                        ${Array.from({ length: 10 }, (_, i) => `<span>${i + 1}</span>`).join("")}
                    </div>
                </div>

                <div class="stat-block">
                    <h3>${t.mostGenres}</h3>
                    <div class="genres-donut-wrap">
                        <div class="genres-donut" style="background: ${buildConicGradient(user.genres)};"></div>
                        <div class="genres-legend">
                            ${user.genres.map((g) => `
                                <span class="genre-legend-item">
                                    <span class="genre-swatch" style="background: ${g.color};"></span>
                                    ${escapeHtml(g.name)}
                                </span>
                            `).join("")}
                        </div>
                    </div>
                </div>
            </section>

            <!-- RECENT ACTIVITY -->
            <section class="activity-section" id="recent-section">
                <div class="activity-header">
                    <h2>${t.recentActivity}</h2>
                    <a href="index.html#trending-section" class="view-more-link">${t.viewMore}</a>
                </div>
                <div class="activity-scroller">
                    ${activityCardsHtml}
                </div>
            </section>

            <!-- 30 DAY ACTIVITY -->
            <section class="activity-section">
                <div class="activity-header">
                    <h2>${t.activity30}</h2>
                    <div class="activity-tabs">
                        <button type="button" class="activity-tab ${activeChartTab === "movie" ? "active" : ""}" data-tab="movie">${t.movies}</button>
                        <button type="button" class="activity-tab ${activeChartTab === "tv" ? "active" : ""}" data-tab="tv">${t.tv}</button>
                        <button type="button" class="activity-tab ${activeChartTab === "person" ? "active" : ""}" data-tab="person">${t.people}</button>
                    </div>
                </div>
                <div class="thirty-day-chart" id="thirty-day-chart">
                    ${build30DayBars(activeChartTab)}
                </div>
            </section>
        </div>
    `;

    document.querySelectorAll(".activity-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeChartTab = btn.dataset.tab;
            document.querySelectorAll(".activity-tab").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            document.getElementById("thirty-day-chart").innerHTML = build30DayBars(activeChartTab);
        });
    });
}

async function loadActivity() {
    renderProfile();
    try {
        const res = await fetch(`${API_BASE}/trending/all/day?language=${currentLang}`, {
            headers: {
                accept: "application/json",
                Authorization: `Bearer ${TOKEN}`
            }
        });
        if (!res.ok) throw new Error(`TMDB API Error: ${res.status}`);
        const data = await res.json();
        activityItems = (data.results || []).slice(0, 10);
        renderProfile();
    } catch (error) {
        console.error(error);
    }
}

document.getElementById("lang-toggle").addEventListener("click", (event) => {
    currentLang = currentLang === "ru-RU" ? "en-US" : "ru-RU";
    event.currentTarget.textContent = currentLang === "ru-RU" ? "RU" : "EN";
    loadActivity();
});

loadActivity();
