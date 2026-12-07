import { 
    renderPlaces,
    getSavedIds,
    getSavedCountsByType,
    createSaveController
} from "./cards.js";
import { openPlaceModal } from "./modal.js";

async function initRestaurants() {
    const grid = document.querySelector("#restaurants-grid");
    const districtSelect = document.querySelector("#district-filter");
    const savedOnlyCheckbox = document.querySelector("#saved-only-filter");
    const savedRestaurantsCountEl = document.querySelector("#saved-restaurants-count");

    let restaurants = [];

    const updateCounts = (ids = getSavedIds()) => {
        const { restaurants: savedRestaurantCount } = getSavedCountsByType(restaurants, ids);
        if (savedRestaurantsCountEl) {
            savedRestaurantsCountEl.textContent = savedRestaurantCount
        }
    };

    const handleSavedChange = createSaveController({
        getPlaces: () => restaurants,
        getOnlySaved: () => Boolean(savedOnlyCheckbox?.checked),
        onSavedChange: (counts, _ids, { shouldRefilter = false } = {}) => {
            if (savedRestaurantsCountEl) {
                savedRestaurantsCountEl.textContent = counts.restaurants;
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

        const filtered = restaurants.filter((place) => {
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
        if (!response.ok) throw new Error("Failed to laod restaurants");
        const data = await response.json();

        restaurants = data.places.filter((place) => place.type === "restaurant");
        updateCounts();
        applyFilters();
    } catch (err) {
        grid.innerHTML = `<p>Unable to load restaurants</p>`;
        console.error(err);
    }
}

initRestaurants();