import { getSavedIds, syncCardSaveButton, toggleSavedId } from "./cards.js";

let modalEl = null;
let currentPlace = null;
let onSaveCallback = null;

function ensureModalExists() {
    if (modalEl) return modalEl;

    modalEl = document.querySelector('#place-modal');

    if (!modalEl) {
        modalEl = document.createElement("dialog");
        modalEl.id = 'place-modal';
        modalEl.className = 'place-modal';
        modalEl.innerHTML = `
            <div class="modal-content">
                <button type="button" class="modal-close" aria-label="Close modal">&times;</button>
                <img class="modal-image" src="" alt="" width="300" height="200">
                <div class="modal-body">
                    <p class="modal-meta"></p>
                    <h2 class="modal-title"></h2>
                    <p class="modal-price"></p>
                    <p class="modal-description"></p>
                    <p class="modal-highlight"></p>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-save modal-save-btn">Save to Trip</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalEl);
    }

    const closeBtn = modalEl.querySelector(".modal-close");
    closeBtn?.addEventListener('click', () => modalEl.close());

    modalEl.addEventListener('click', (event) => {
        if (event.target === modalEl) {
            modalEl.close();
        }
    });

    const saveBtn = modalEl.querySelector('.modal-save-btn');
    saveBtn?.addEventListener('click', () => {
        if (!currentPlace) return;
        const updated = toggleSavedId(currentPlace.id);
        syncCardSaveButton(currentPlace.id, updated)
        syncSaveButtonState(currentPlace.id, updated);
        if (onSaveCallback) onSaveCallback(updated);
    });

    return modalEl;
}

function syncSaveButtonState(placeId, savedIds = getSavedIds()) {
    if (!modalEl) return;
    const saveBtn = modalEl.querySelector('.modal-save-btn');
    if (!saveBtn) return;

    const isSaved = savedIds.includes(placeId);
    saveBtn.classList.toggle('is-saved', isSaved);
    saveBtn.setAttribute('aria-pressed', String(isSaved));
    saveBtn.textContent = isSaved ? "Saved ✓" : "Save to Trip";
}

export function openPlaceModal(place, { onToggleSave } = {}) {
    if (!place) return;

    const dialog = ensureModalExists();
    currentPlace = place;
    onSaveCallback = onToggleSave || null;

    const highlightLabel = 
        place.type === "restaurant" ? "Must-Try Dish:" : "Insider Tip:";

    const img = dialog.querySelector(".modal-image");
    img.src = `images/${place.image}`;
    img.alt = `${place.name} in ${place.district}`;

    dialog.querySelector(".modal-meta").textContent = `${place.district} • ${place.category}`;
    dialog.querySelector(".modal-title").textContent = place.name;
    dialog.querySelector(".modal-price").textContent = `Price Range: ${place.priceRange}`;
    dialog.querySelector(".modal-description").textContent = place.description;

    const highlightEl = dialog.querySelector(".modal-highlight");
    highlightEl.innerHTML = `<strong>${highlightLabel}</strong> ${place.highlight}`;

    syncSaveButtonState(place.id);

    if (!dialog.open) {
        dialog.showModal();
    }
}