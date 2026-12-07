import { 
    renderPlaces,
    getSavedIds,
    getSavedCountsByType,
    createSaveController
} from "./cards.js";
import { openPlaceModal } from "./modal.js";

async function initActivities() {
    const grid = document.querySelector("#activities-grid");
    const districtSelect = document.querySelector("#district-filter");
    const savedOnlyCheckbox = document.querySelector("#saved-only-filter");
    const savedActivitiesCountEl = document.querySelector("#saved-activities-count");

    let activities = [];

    const updateCounts = (ids = getSavedIds()) => {
        const { activities: savedActivityCount } = getSavedCountsByType(activities, ids);
        if (savedActivitiesCountEl) {
            savedActivitiesCountEl.textContent = savedActivityCount
        }
    };

    const handleSavedChange = createSaveController({
        getPlaces: () => activities,
        getOnlySaved: () => Boolean(savedOnlyCheckbox?.checked),
        onSavedChange: (counts, _ids, { shouldRefilter = false } = {}) => {
            if (savedActivitiesCountEl) {
                savedActivitiesCountEl.textContent = counts.activities;
            }
            if (shouldRefilter) {
                applyFilters();
            }
        },
    });

    const applyFilters = () => {
        const selectedDistrict = districtSelect ? districtSelect.value : "all";
        const onlySaved = savedOnlyCheckbox ? savedOnlyCheckbox.checked : false;
        const savedIds = getSavedIds();

        const filtered = activities.filter((place) => {
            const matchesDistrict =
                selectedDistrict === "all" || place.district === selectedDistrict;
                const matchesSaved = !onlySaved || savedIds.includes(place.id);
                return matchesDistrict && matchesSaved;
        });

        renderPlaces(grid, filtered, {
            showTypeBadge: false,
            onOpenModal: (place) => 
                openPlaceModal(place, {
                    onToggleSave: handleSavedChange,
                }),
            onToggleSave: handleSavedChange,
        });
    };

    districtSelect?.addEventListener("change", applyFilters);
    savedOnlyCheckbox?.addEventListener("change", applyFilters);

    try {
        const response = await fetch("data/lima.json");
        if (!response.ok) throw new Error("Failed to laod activities");
        const data = await response.json();

        activities = data.places.filter((place) => place.type === "activity");
        updateCounts();
        applyFilters();
    } catch (err) {
        grid.innerHTML = `<p>Unable to load activities</p>`;
        console.error(err);
    }
}

initActivities();