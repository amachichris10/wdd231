import { renderPlaces, getSavedIds } from "./cards.js";
import { openPlaceModal } from "./modal.js";
import { apiFetch } from "./api.js";

async function initHome() {
    const featuredContainer = document.querySelector("#featured-grid");
    const savedCountEl = document.querySelector("#saved-count");

    const updateSavedCounter = (ids = getSavedIds()) => {
        if (savedCountEl) savedCountEl.textContent = ids.length;
    };
    
    updateSavedCounter();
    
    try {
        const response = await fetch("./data/lima.json");
        if (!response.ok) throw new Error("Failed to load Lima data");
        const data = await response.json();

        // console.table(data.places)
        const featuredPlaces = data.places.filter((place) => place.featured);
        renderPlaces(featuredContainer, featuredPlaces, {
            showTypeBadge: true,
            onOpenModal: openPlaceModal,
            onToggleSave: updateSavedCounter,
        });
    } catch (err) {
        featuredContainer.innerHTML = `<p>Could not load featured spots right now.</p>`;
        console.error(err);
    }
}

initHome();
apiFetch();