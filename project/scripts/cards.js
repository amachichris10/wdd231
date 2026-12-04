const SAVED_KEY = "limaUncoveredSavedIds";

export function getSavedIds() {
    try {
        const raw = localStorage.getItem(SAVED_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function toggleSavedId(id) {
    const saved = new Set(getSavedIds());

    if (saved.has(id)) {
        saved.delete(id);
    } else {
        saved.add(id);
    }

    const updated = [...saved];
    localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
    return updated
}

function createCardElement(place, { showTypeBadge = false, onOpenModal, onToggleSave } = {}) {
  const savedIds = getSavedIds();
  const isSaved = savedIds.includes(place.id);

  const article = document.createElement("article");
  article.className = "place-card";
  article.dataset.id = place.id;

  article.innerHTML = `
    <div class="card-media">
        <img
            src="${place.image}"
            alt="${place.name} in ${place.district}"
            loading="lazy"
            width="600"
            height="400"
        >
        ${showTypeBadge ? `<span class="badge badge-type">${place.type}</span>` : ""}
        <span class="badge badge-price">${place.priceRange}</span>
    </div>
    <div class="card-body">
        <p class="card-meta">${place.district} &bull; ${place.category}</p>
        <h3 class="card-title">${place.name}</h3>
        <p class="card-description">${place.description}</p>
        <p class="card-highlight"><strong>Must-try / Tip:</strong> ${place.highlight}</p>
        <div class="card-actions">
            <button type="button" class="btn btn-details" data-id="${place.id}">
              View Details
            </button>
            <button
                type="button"
                class="btn btn-save ${isSaved ? "is-saved" : ""}"
                data-id="${place.id}"
                aria-pressed="${isSaved}"
            >
                ${isSaved ? "Saved ✓" : "Save to Trip"}
            </button>
        </div>
    </div>
    `;
    
    article.querySelector(".btn-details").addEventListener("click", () => {
        if (onOpenModal) onOpenModal(place);
    });

    const saveBtn = article.querySelector(".btn-save");
    saveBtn.addEventListener("click", () => {
        const updated = toggleSavedId(place.id);
        const nowSaved = updated.includes(place.id);
        saveBtn.classList.toggle("is-saved", nowSaved);
        saveBtn.setAttribute("aria-pressed", String(nowSaved));
        saveBtn.textContent = nowSaved ? "Saved ✓" : "Save to Trip";
        if (onToggleSave) onToggleSave(updated);
    });

    return article;
}

export function renderPlaces(container, places, options = {}) {
    if (!container) return;
    container.innerHTML = "";

    if (!places.length) {
        container.innerHTML = `<p class="empty-state">No matching spots found. Try another filter.</p>`;
        return;
    }

    const fragment = document.createDocumentFragment();
    places.forEach((place) => {
        fragment.appendChild(createCardElement(place, options));
    });
    container.appendChild(fragment);
}