const API_BASE = "https://api.themoviedb.org/3";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MGMzMDRmMjZmOTYxYmY4Njk3ZDVkMGIzZjdjZjJmNCIsIm5iZiI6MTc4ODQyNzI4Ni4zMzEsInN1YiI6IjZhOTkzYzE2ZTZlNGUzMGFkMmE1OTI4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.zSL7-_0euoHVRWdFN7w8ygDdPMJjbRljqsy2eiodK_U";
const IMG_PROFILE = "https://image.tmdb.org/t/p/w500";
const FALLBACK_PROFILE = "https://placehold.co/400x420/132231/8ea0b2?text=Нет+фото";

const grid = document.getElementById("people-grid");
const loadMoreBtn = document.getElementById("load-more-btn");
const headingEl = document.getElementById("people-heading");

let currentLang = "ru-RU";
let currentPage = 1;
let totalPages = 1;

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function updateLabels() {
    if (headingEl) {
        headingEl.innerHTML = currentLang === "ru-RU"
            ? `Популярные люди <span class="heading-chevron">▾</span>`
            : `Popular People <span class="heading-chevron">▾</span>`;
    }
    if (loadMoreBtn) {
        loadMoreBtn.textContent = currentLang === "ru-RU" ? "Загрузить ещё" : "Load More";
    }
}

async function fetchPeople(page = 1, append = false) {
    if (!append) {
        grid.innerHTML = `<div class="people-loading">${currentLang === "ru-RU" ? "Загрузка популярных актёров..." : "Loading popular people..."}</div>`;
    }
    loadMoreBtn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/person/popular?language=${currentLang}&page=${page}`, {
            headers: {
                accept: "application/json",
                Authorization: `Bearer ${TOKEN}`
            }
        });
        if (!res.ok) throw new Error(`TMDB Error: ${res.status}`);
        const data = await res.json();
        totalPages = data.total_pages || 1;

        if (!append) grid.innerHTML = "";

        (data.results || []).forEach((person) => {
            const photo = person.profile_path ? `${IMG_PROFILE}${person.profile_path}` : FALLBACK_PROFILE;
            const knownFor = (person.known_for || [])
                .map((k) => k.title || k.name)
                .filter(Boolean)
                .slice(0, 3)
                .join(", ");

            const card = document.createElement("a");
            card.className = "person-grid-card";
            card.href = `person.html?id=${person.id}`;
            card.innerHTML = `
                <div class="person-grid-photo">
                    <img src="${photo}" alt="${escapeHtml(person.name)}" loading="lazy">
                </div>
                <div class="person-grid-info">
                    <div class="person-grid-name">${escapeHtml(person.name)}</div>
                    <div class="person-grid-known">${escapeHtml(knownFor || person.known_for_department || "")}</div>
                </div>
            `;
            grid.appendChild(card);
        });

        loadMoreBtn.hidden = currentPage >= totalPages;
        loadMoreBtn.disabled = false;
    } catch (error) {
        console.error(error);
        if (!append) {
            grid.innerHTML = `<div class="people-loading">Не удалось загрузить список людей.</div>`;
        }
        loadMoreBtn.disabled = false;
    }
}

loadMoreBtn.addEventListener("click", () => {
    if (currentPage < totalPages) {
        currentPage++;
        fetchPeople(currentPage, true);
    }
});

document.getElementById("lang-toggle").addEventListener("click", (event) => {
    currentLang = currentLang === "ru-RU" ? "en-US" : "ru-RU";
    event.currentTarget.textContent = currentLang === "ru-RU" ? "RU" : "EN";
    currentPage = 1;
    updateLabels();
    fetchPeople(1, false);
});

updateLabels();
fetchPeople(1, false);
