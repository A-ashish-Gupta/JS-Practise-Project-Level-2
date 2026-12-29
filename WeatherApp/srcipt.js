const themeToggle = document.querySelector("#themeToggle");
const themeIcon = document.querySelector("#themeIcon");
const themeText = document.querySelector("#themeText");
const cityInput = document.querySelector("#cityInput");
const searchBtn = document.querySelector("#searchBtn");
const message = document.querySelector("#message");
const cityName = document.querySelector("#cityName");
const currentDate = document.querySelector("#currentDate");
const temperature = document.querySelector("#temperature");
const weatherCondition = document.querySelector("#weatherCondition");
const feelsLike = document.querySelector("#feelsLike");
const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#windSpeed");
const feelsLikeDetail = document.querySelector("#feelsLikeDetail");
const weatherIcon = document.querySelector("#weatherIcon");
const hourlyContainer = document.querySelector(".hourly-container");
const weeklyContainer = document.querySelector(".weekly-container");
const today = document.querySelector("#day");
const currentMonth = document.querySelector("#currentMonth");
const date = document.querySelector("#date");
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
let currentTheme = localStorage.getItem("weatherTheme") || "dark";
let cityInformation = [];

function applyTheme() {
  document.body.classList.toggle("light-theme", currentTheme === "light");
  themeIcon.textContent = currentTheme === "dark" ? "☀️" : "🌙";
  themeText.textContent = currentTheme === "dark" ? "Light Mode" : "Dark Mode";
}
function showMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`;
}
function getWeatherCondition(code) {
  const weatherConditions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm with Hail",
  };

  return weatherConditions[code] || "Unknown Condition";
}
function displayHourlyForecast(hourlyForecast) {
  hourlyContainer.innerHTML = "";

  const currentHour = new Date();

  const upcomingHours = hourlyForecast
    .filter((item) => {
      return new Date(item.time) >= currentHour;
    })
    .slice(0, 5);

  upcomingHours.forEach((item) => {
    const time = new Date(item.time);

    const formattedTime = time.toLocaleTimeString("en-IN", {
      hour: "numeric",
      hour12: true,
    });

    const icon = getWeatherIcon(item.weatherCode, 1);

    const card = document.createElement("div");

    card.classList.add("forecast-card");

    card.innerHTML = `
            <p>${formattedTime}</p>
            <span>${icon}</span>
            <h3>${Math.round(item.temperature)}°C</h3>
        `;

    hourlyContainer.appendChild(card);
  });
}

function getWeatherIcon(code, isDay) {
  if (code === 0) {
    return isDay ? "☀️" : "🌙";
  }

  if ([1, 2].includes(code)) {
    return isDay ? "🌤️" : "☁️";
  }

  if ([3, 45, 48].includes(code)) {
    return "☁️";
  }

  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return "🌧️";
  }

  if ([71, 73, 75].includes(code)) {
    return "❄️";
  }

  if ([95, 96, 99].includes(code)) {
    return "⛈️";
  }

  return "🌡️";
}
function displayWeeklyForecast(dailyForecast) {
  weeklyContainer.innerHTML = "";

  dailyForecast.forEach((item, index) => {
    const date = new Date(`${item.date}T00:00:00`);

    const day =
      index === 0
        ? "Today"
        : date.toLocaleDateString("en-IN", {
            weekday: "long",
          });

    const icon = getWeatherIcon(item.weatherCode, 1);

    const card = document.createElement("div");

    card.classList.add("weekly-card");

    card.innerHTML = `
            <p>${day}</p>
            <span>${icon}</span>
            <h3>
                ${Math.round(item.maxTemperature)}° /
                ${Math.round(item.minTemperature)}°
            </h3>
        `;

    weeklyContainer.appendChild(card);
  });
}
function displayWeather(city, weather) {
  cityName.textContent = `${city.name}, ${city.country}`;

  temperature.textContent = `${Math.round(weather.temperature)}°C`;

  weatherCondition.textContent = getWeatherCondition(weather.weatherCode);

  feelsLike.textContent = `${Math.round(weather.feelsLike)}°C`;

  humidity.textContent = `${weather.humidity}%`;

  windSpeed.textContent = `${weather.windSpeed} km/h`;

  feelsLikeDetail.textContent = `${Math.round(weather.feelsLike)}°C`;

  weatherIcon.textContent = getWeatherIcon(weather.weatherCode, weather.isDay);

  currentDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  displayHourlyForecast(weather.hourlyForecast);
  displayWeeklyForecast(weather.dailyForecast);
}
function timeoutPromise(milliseconds) {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error("Request timeout"));
    }, milliseconds);
  });
}
async function fetchingWeatherDetails(latitude, longitude) {
  try {
    const weather_url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
    const response = await fetch(weather_url);

    if (!response.ok) {
      throw new Error("Failed to fetch weather data");
    }

    const data = await response.json();

    const current = data.current;
    const hourly = data.hourly;
    const daily = data.daily;

    const dailyForecast = daily.time.map((date, index) => {
      return {
        date: date,
        weatherCode: daily.weather_code[index],
        maxTemperature: daily.temperature_2m_max[index],
        minTemperature: daily.temperature_2m_min[index],
      };
    });

    const hourlyForecast = hourly.time.map((time, index) => {
      return {
        time: time,
        temperature: hourly.temperature_2m[index],
        weatherCode: hourly.weather_code[index],
      };
    });
    const weatherDetails = {
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      feelsLike: current.apparent_temperature,
      windSpeed: current.wind_speed_10m,
      weatherCode: current.weather_code,
      isDay: current.is_day,
      hourlyForecast: hourlyForecast,
      dailyForecast: dailyForecast,
    };

    return weatherDetails;
  } catch (error) {
    console.error("Weather Error:", error);
    message.textContent = "Unable to fetch weather data.";
    return null;
  }
}
async function searchCity() {
  const city = cityInput.value.trim();
  const URL = `${GEO_URL}?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
  if (!city) {
    showMessage("Please enter a city name", "error");
    return;
  }

  showMessage("Searching weather...", "loading");
  try {
    const response = await Promise.race([fetch(URL), timeoutPromise(5000)]);

    if (!response.ok) {
      throw new Error("Failed to fetch city data");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      showMessage("City not found. Try another city.", "error");
      return;
    }
    const result = data.results[0];
    const weather = await fetchingWeatherDetails(
      result.latitude,
      result.longitude,
    );

    if (weather) {
      displayWeather(result, weather);
      showMessage(`Weather updated for ${result.name}!`, "success");
    }
  } catch (error) {
    console.error("Search Error:", error);

    if (error.message === "Request timeout") {
      showMessage("Search is taking too long. Please try again.", "error");
    } else {
      showMessage("Something went wrong. Please try again.", "error");
    }
  } finally {
    searchBtn.disable = false;
  }
}

themeToggle.addEventListener("click", function () {
  currentTheme = currentTheme === "dark" ? "light" : "dark";

  localStorage.setItem("weatherTheme", currentTheme);

  applyTheme();
});

searchBtn.addEventListener("click", searchCity);

cityInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchCity();
  }
});

(function(){
    const now = new Date();
    const day =  now.getDay();
    const month = now.getMonth();   
    switch (day) {
        case 0:
            today.textContent = "Sunday"
            break;
        case 1:
            today.textContent = "Monday"
            break;
        case 2:
            today.textContent = "Tuesday"
            break;
        case 3:
            today.textContent = "Wednesday"
            break;
        case 4:
            today.textContent = "Thurday"
            break;
        case 5:
            today.textContent = "friday"
            break;
        case 6:
            today.textContent = "Saturday"
        default:
            break;
    }
    switch (month) {
    case 0:
        currentMonth.textContent = "January";
        break;
    case 1:
        currentMonth.textContent = "February";
        break;
    case 2:
        currentMonth.textContent = "March";
        break;
    case 3:
        currentMonth.textContent = "April";
        break;
    case 4:
        currentMonth.textContent = "May";
        break;
    case 5:
        currentMonth.textContent = "June";
        break;
    case 6:
        currentMonth.textContent = "July";
        break;
    case 7:
        currentMonth.textContent = "August";
        break;
    case 8:
        currentMonth.textContent = "September";
        break;
    case 9:
        currentMonth.textContent = "October";
        break;
    case 10:
        currentMonth.textContent = "November";
        break;
    case 11:
        currentMonth.textContent = "December";
        break;
    default:
        break;
    }
    date.textContent = now.getDate();
    searchCity
})();