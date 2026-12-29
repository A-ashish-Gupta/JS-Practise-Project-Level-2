const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");

const recipeGrid = document.querySelector("#recipeGrid");
const recipeCount = document.querySelector("#recipeCount");

const cuisineList = document.querySelector("#cuisineList");
const sortRecipes = document.querySelector("#sortRecipes");

const loadingStatus = document.querySelector("#loadingStatus");
const errorMessage = document.querySelector("#errorMessage");
const emptyMessage = document.querySelector("#emptyMessage");

const favoritesGrid = document.querySelector("#favoritesGrid");
const emptyFavorites = document.querySelector("#emptyFavorites");

const recipeModal = document.querySelector("#recipeModal");
const modalContent = document.querySelector("#modalContent");
const closeModal = document.querySelector("#closeModal");

const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector(".nav-links");

const loadMoreBtn = document.querySelector("#loadMoreBtn");

const API_BASE = "https://www.themealdb.com/api/json/v1/1/";

const STORAGE_KEYS = {
  favorites: "recipehub_favorites",
  history: "recipehub_search_history",
};

const RECIPES_PER_PAGE = 6;
const DEFAULT_SEARCH = "chicken";

let allRecipes = [];
let filteredRecipes = [];
let favoriteRecipes = [];

let searchHistory = [];

let activeCuisine = "All";
let currentSearch = DEFAULT_SEARCH;

let currentPage = 1;

let isLoading = false;
let requestController = null;
let searchTimeout = null;

function loadStorageData() {
  try {
    favoriteRecipes =
      JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites)) || [];

    searchHistory =
      JSON.parse(localStorage.getItem(STORAGE_KEYS.history)) || [];
  } catch (error) {
    console.error("Storage loading error:", error);

    favoriteRecipes = [];
    searchHistory = [];
  }
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteRecipes));
}

function saveSearchHistory() {
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(searchHistory));
}

function showLoading() {
  isLoading = true;

  loadingStatus.hidden = false;
  errorMessage.hidden = true;
  emptyMessage.hidden = true;

  loadMoreBtn.hidden = true;
}

function hideLoading() {
  isLoading = false;
  loadingStatus.hidden = true;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  emptyMessage.hidden = true;
}

function showEmptyMessage() {
  emptyMessage.hidden = false;
  errorMessage.hidden = true;
}

let historyContainer = document.querySelector("#searchHistory");

if (!historyContainer) {
  historyContainer = document.createElement("div");
  historyContainer.id = "searchHistory";
  historyContainer.className = "search-history";

  searchForm.insertAdjacentElement("afterend", historyContainer);
}

function addSearchHistory(term) {
  if (!term) return;

  searchHistory = searchHistory.filter(
    (item) => item.toLowerCase() !== term.toLowerCase(),
  );

  searchHistory.unshift(term);

  searchHistory = searchHistory.slice(0, 5);

  saveSearchHistory();
  displaySearchHistory();
}

function displaySearchHistory() {
  historyContainer.innerHTML = "";

  if (searchHistory.length === 0) return;

  const heading = document.createElement("p");
  heading.textContent = "Recent searches:";

  historyContainer.append(heading);

  searchHistory.forEach((term) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = term;
    button.className = "history-item";

    button.addEventListener("click", () => {
      searchInput.value = term;
      performSearch(term);
    });

    historyContainer.append(button);
  });
}

async function fetchRecipes(url) {
  if (requestController) {
    requestController.abort();
  }

  requestController = new AbortController();

  const currentController = requestController;

  showLoading();

  try {
    const response = await fetch(url, {
      signal: currentController.signal,
    });

    if (!response.ok) {
      throw new Error("Failed to fetch recipes");
    }

    const data = await response.json();

    if (currentController !== requestController) return;

    allRecipes = data.meals || [];

    filteredRecipes = [...allRecipes];

    currentPage = 1;

    hideLoading();

    displayRecipes();
  } catch (error) {
    if (error.name === "AbortError") return;

    console.error("API error:", error);

    allRecipes = [];
    filteredRecipes = [];

    hideLoading();

    showError("Unable to load recipes. Please try again.");

    displayRecipes();
  }
}

function initializeApp() {
  loadStorageData();
  displaySearchHistory();
  displayFavorites();

  fetchRecipes(`${API_BASE}search.php?s=${DEFAULT_SEARCH}`);
}

initializeApp();

function createRecipeCard(recipe, isFavoriteSection = false) {
  const card = document.createElement("article");

  card.className = "recipe-card";

  const imageContainer = document.createElement("div");
  imageContainer.className = "recipe-image";

  const image = document.createElement("img");

  image.src = recipe.strMealThumb || "";
  image.alt = recipe.strMeal || "Recipe";
  image.loading = "lazy";

  imageContainer.append(image);

  const info = document.createElement("div");
  info.className = "recipe-info";

  const category = document.createElement("span");

  category.className = "recipe-category";
  category.textContent = recipe.strCategory || "Recipe";

  const name = document.createElement("h3");
  name.textContent = recipe.strMeal;

  const meta = document.createElement("div");

  meta.className = "recipe-meta";
  meta.textContent = `Cuisine: ${recipe.strArea || "View details"}`;

  const favoriteButton = document.createElement("button");

  favoriteButton.className = "favorite-btn";
  favoriteButton.type = "button";

  const isFavorite = favoriteRecipes.some(
    (item) => item.idMeal === recipe.idMeal,
  );

  favoriteButton.textContent = isFavorite ? "♥" : "♡";

  favoriteButton.setAttribute(
    "aria-label",
    isFavorite ? "Remove from favorites" : "Add to favorites",
  );

  favoriteButton.addEventListener("click", () => {
    toggleFavorite(recipe);
  });

  const viewButton = document.createElement("button");

  viewButton.className = "view-recipe-btn";
  viewButton.type = "button";
  viewButton.textContent = "View Recipe";
  viewButton.dataset.id = recipe.idMeal;

  info.append(category, name, meta, favoriteButton, viewButton);

  card.append(imageContainer, info);

  return card;
}

function displayRecipes() {
  recipeGrid.innerHTML = "";

  recipeCount.textContent = `${filteredRecipes.length} recipes found`;

  if (filteredRecipes.length === 0) {
    showEmptyMessage();
    loadMoreBtn.hidden = true;
    return;
  }

  emptyMessage.hidden = true;
  errorMessage.hidden = true;

  const start = 0;
  const end = currentPage * RECIPES_PER_PAGE;

  const visibleRecipes = filteredRecipes.slice(start, end);

  visibleRecipes.forEach((recipe) => {
    const card = createRecipeCard(recipe);

    recipeGrid.append(card);
  });

  loadMoreBtn.hidden = end >= filteredRecipes.length;
}

async function performSearch(term) {
  const value = term.trim();

  if (!value) return;

  currentSearch = value;
  activeCuisine = "All";

  updateCuisineButtons();

  addSearchHistory(value);

  await fetchRecipes(`${API_BASE}search.php?s=${encodeURIComponent(value)}`);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  clearTimeout(searchTimeout);

  performSearch(searchInput.value);
});

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);

  const value = searchInput.value.trim();

  if (!value) return;

  searchTimeout = setTimeout(() => {
    performSearch(value);
  }, 600);
});

function updateCuisineButtons() {
  cuisineList.querySelectorAll("[data-cuisine]").forEach((button) => {
    button.classList.toggle("active", button.dataset.cuisine === activeCuisine);
  });
}

cuisineList.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-cuisine]");

  if (!button) return;

  activeCuisine = button.dataset.cuisine;

  updateCuisineButtons();

  const url =
    activeCuisine === "All"
      ? `${API_BASE}search.php?s=${encodeURIComponent(currentSearch)}`
      : `${API_BASE}filter.php?a=${encodeURIComponent(activeCuisine)}`;

  await fetchRecipes(url);
});

sortRecipes.addEventListener("change", () => {
  const sortValue = sortRecipes.value;

  if (sortValue === "name") {
    filteredRecipes.sort((a, b) => a.strMeal.localeCompare(b.strMeal));
  } else {
    filteredRecipes = [...allRecipes];
  }

  currentPage = 1;

  displayRecipes();
});

loadMoreBtn.addEventListener("click", () => {
  currentPage += 1;

  displayRecipes();
});

function toggleFavorite(recipe) {
  const existingIndex = favoriteRecipes.findIndex(
    (item) => item.idMeal === recipe.idMeal,
  );

  if (existingIndex !== -1) {
    favoriteRecipes.splice(existingIndex, 1);
  } else {
    favoriteRecipes.push({
      idMeal: recipe.idMeal,
      strMeal: recipe.strMeal,
      strMealThumb: recipe.strMealThumb,
      strCategory: recipe.strCategory || "",
      strArea: recipe.strArea || "",
    });
  }

  saveFavorites();

  displayRecipes();
  displayFavorites();
}

function displayFavorites() {
  favoritesGrid.innerHTML = "";
  // console.log(favoriteRecipes)
  emptyFavorites.hidden = favoriteRecipes.length > 0;

  favoriteRecipes.forEach((recipe) => {
    const card = createRecipeCard(recipe, true);

    favoritesGrid.append(card);
  });
}

async function fetchRecipeDetails(recipeId) {
  modalContent.textContent = "Loading recipe details...";

  recipeModal.classList.add("active");

  try {
    const response = await fetch(`${API_BASE}lookup.php?i=${recipeId}`);

    if (!response.ok) {
      throw new Error("Failed to fetch recipe details");
    }

    const data = await response.json();

    const recipe = data.meals?.[0];

    if (!recipe) {
      throw new Error("Recipe not found");
    }

    displayRecipeDetails(recipe);
  } catch (error) {
    console.error(error);

    modalContent.textContent =
      "Unable to load recipe details. Please try again.";
  }
}

function displayRecipeDetails(recipe) {
  modalContent.innerHTML = "";

  const container = document.createElement("div");

  container.className = "modal-recipe";

  const image = document.createElement("img");

  image.src = recipe.strMealThumb || "";
  image.alt = recipe.strMeal;
  image.loading = "lazy";

  const title = document.createElement("h2");
  title.textContent = recipe.strMeal;

  const category = document.createElement("p");
  category.textContent = `Category: ${recipe.strCategory || "Unknown"}`;

  const area = document.createElement("p");
  area.textContent = `Cuisine: ${recipe.strArea || "Unknown"}`;

  const ingredientHeading = document.createElement("h3");

  ingredientHeading.textContent = "Ingredients";

  const ingredientList = document.createElement("ul");

  for (let i = 1; i <= 20; i++) {
    const ingredient = recipe[`strIngredient${i}`]?.trim();

    const measure = recipe[`strMeasure${i}`]?.trim();

    if (ingredient) {
      const item = document.createElement("li");

      item.textContent = `${measure || ""} ${ingredient}`.trim();

      ingredientList.append(item);
    }
  }

  const instructionHeading = document.createElement("h3");

  instructionHeading.textContent = "Instructions";

  const instructions = document.createElement("p");

  instructions.textContent =
    recipe.strInstructions || "No instructions available.";

  container.append(
    image,
    title,
    category,
    area,
    ingredientHeading,
    ingredientList,
    instructionHeading,
    instructions,
  );

  if (recipe.strYoutube) {
    const youtube = document.createElement("a");

    youtube.href = recipe.strYoutube;
    youtube.target = "_blank";
    youtube.rel = "noopener noreferrer";
    youtube.textContent = "Watch Cooking Video";

    container.append(youtube);
  }

  modalContent.append(container);
}

recipeGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".view-recipe-btn");

  if (!button) return;

  fetchRecipeDetails(button.dataset.id);
});

favoritesGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".view-recipe-btn");

  if (!button) return;

  fetchRecipeDetails(button.dataset.id);
});

function closeRecipeModal() {
  recipeModal.classList.remove("active");
}

closeModal.addEventListener("click", closeRecipeModal);

recipeModal.addEventListener("click", (event) => {
  if (event.target === recipeModal) {
    closeRecipeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeRecipeModal();
  }
});

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("active");
  }
});
