


const searchForm = document.querySelector("#searchForm");
const usernameInput = document.querySelector("#usernameInput");
const searchBtn = document.querySelector("#searchBtn");

const dashboard = document.querySelector("#dashboard");
const welcomeSection = document.querySelector("#welcomeSection");
const loadingIndicator = document.querySelector("#loadingIndicator");
const errorMessage = document.querySelector("#errorMessage");

const profileAvatar = document.querySelector("#profileAvatar");
const profileName = document.querySelector("#profileName");
const profileUsername = document.querySelector("#profileUsername");
const profileBio = document.querySelector("#profileBio");
const profileLocation = document.querySelector("#profileLocation");
const profileJoined = document.querySelector("#profileJoined");
const profileLink = document.querySelector("#profileLink");

const repoCount = document.querySelector("#repoCount");
const followersCount = document.querySelector("#followersCount");
const followingCount = document.querySelector("#followingCount");
const gistCount = document.querySelector("#gistCount");

const totalStars = document.querySelector("#totalStars");
const totalForks = document.querySelector("#totalForks");
const totalRepos = document.querySelector("#totalRepos");

const repositoriesContainer = document.querySelector("#repositoriesContainer");
const repoTotalLabel = document.querySelector("#repoTotalLabel");

const themeToggle = document.querySelector("#themeToggle");

let currentUsername = "";
let isLoading = false;

function validateUsername(username) {
    return username.trim().length > 0;
}

async function fetchGitHubUser(username) {
    const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (!response.ok) {
        const error = new Error("Unable to fetch GitHub profile.");
        error.status = response.status;
        throw error;
    }

    return await response.json();
}

async function fetchUserRepositories(username) {
    try {
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&type=owner`
        );

        if (!response.ok) {
            const error = new Error("Unable to fetch repositories.");
            error.status = response.status;
            throw error;
        }

        return await response.json();

    } catch (error) {
        console.error("Repository Fetch Error:", error);
        throw error;
    }
}

function calculateRepositoryStats(repositories) {
    const stats = repositories.reduce(
        (accumulator, repository) => {
            accumulator.totalStars += repository.stargazers_count;
            accumulator.totalForks += repository.forks_count;

            return accumulator;
        },
        {
            totalStars: 0,
            totalForks: 0
        }
    );

    return {
        totalRepos: repositories.length,
        totalStars: stats.totalStars,
        totalForks: stats.totalForks
    };
}

function displayUserProfile(user) {
    profileAvatar.src = user.avatar_url;
    profileName.textContent = user.name || user.login;
    profileUsername.textContent = `@${user.login}`;
    profileBio.textContent = user.bio || "No bio available";

    profileLocation.textContent =
        `📍 ${user.location || "Location not specified"}`;

    const joinedDate = new Date(user.created_at);

    profileJoined.textContent = `📅 Joined ${joinedDate.toLocaleDateString(
        "en-US",
        {
            month: "short",
            year: "numeric"
        }
    )}`;

    profileLink.href = user.html_url;

    repoCount.textContent = user.public_repos;
    followersCount.textContent = user.followers;
    followingCount.textContent = user.following;
    gistCount.textContent = user.public_gists;
}

function displayRepositoryStats(stats) {
    totalRepos.textContent = stats.totalRepos;
    totalStars.textContent = stats.totalStars;
    totalForks.textContent = stats.totalForks;

    repoTotalLabel.textContent = `${stats.totalRepos} repositories`;
}

function displayRepositories(repositories) {
    repositoriesContainer.innerHTML = "";

    if (repositories.length === 0) {
        repositoriesContainer.textContent = "No public repositories found.";
        return;
    }

    repositories.forEach(repository => {
        const repoCard = document.createElement("article");
        repoCard.className = "repo-card";

        const repoName = document.createElement("a");
        repoName.className = "repo-name";
        repoName.textContent = repository.name;
        repoName.href = repository.html_url;
        repoName.target = "_blank";
        repoName.rel = "noopener noreferrer";

        const repoDescription = document.createElement("p");
        repoDescription.textContent =
            repository.description || "No description available.";

        const repoMeta = document.createElement("div");
        repoMeta.className = "repo-meta";

        const language = document.createElement("span");
        language.textContent = repository.language || "Other";

        const stars = document.createElement("span");
        stars.textContent = `★ ${repository.stargazers_count}`;

        const forks = document.createElement("span");
        forks.textContent = `⑂ ${repository.forks_count}`;

        repoMeta.append(language, stars, forks);
        repoCard.append(repoName, repoDescription, repoMeta);

        repositoriesContainer.appendChild(repoCard);
    });
}

function displayDashboard(user, repositories) {
    displayUserProfile(user);

    const stats = calculateRepositoryStats(repositories);

    displayRepositoryStats(stats);
    displayRepositories(repositories);

    dashboard.classList.remove("hidden");
    welcomeSection.classList.add("hidden");
}

function showError(message) {
    errorMessage.textContent = message;
}

function setLoading(state) {
    isLoading = state;

    loadingIndicator.classList.toggle("hidden", !state);
    searchBtn.disabled = state;
    searchBtn.textContent = state ? "Searching..." : "Search →";
}

async function handleSearch(event) {
    event.preventDefault();

    const username = usernameInput.value.trim();

    if (!validateUsername(username)) {
        showError("Please enter a GitHub username.");
        return;
    }

    currentUsername = username;
    
    
    errorMessage.textContent = "";

    setLoading(true);

    try {
        const [user, repositories] = await Promise.all([
            fetchGitHubUser(currentUsername),
            fetchUserRepositories(currentUsername)
        ]);

        displayDashboard(user, repositories);

    } catch (error) {
        dashboard.classList.add("hidden");

        if (error.status === 404) {
            showError("GitHub user not found.");
        } else if (error.status === 403) {
            showError("GitHub API rate limit exceeded. Try again later.");
        } else {
            showError("Something went wrong. Please try again.");
        }

        console.error(error);

    } finally {
        setLoading(false);
    }
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    themeToggle.textContent =
        document.body.classList.contains("light-theme") ? "☾" : "☀";
});

searchForm.addEventListener("submit", handleSearch);
