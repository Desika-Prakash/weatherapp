const cityInput = document.getElementById("cityInput");
const searchForm = document.getElementById("searchForm");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");


// 1. Get city coordinates

async function getCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network error");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    return data.results[0];
}


// 2. Get weather information

async function getWeather(latitude, longitude) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&forecast_days=6&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network error");
    }

    const data = await response.json();

    if (!data.current || !data.daily ||
        !data.daily.time || data.daily.time.length < 6) {
        throw new Error("Weather data not available");
    }

    return data;
}


// 3. Display weather information

function renderWeather(city, data) {

    weatherCard.innerHTML = `
        <div class="weather-card">

            <h2>${city.name}, ${city.country}</h2>

            <p class="temperature">
                ${data.current.temperature_2m} °C
            </p>

            <p>Humidity:
                ${data.current.relative_humidity_2m} %
            </p>

            <p>Wind Speed:
                ${data.current.wind_speed_10m} km/h
            </p>

        </div>
    `;

    forecastTitle.textContent = "Next 5 Days";

    forecast.innerHTML = "";

    // Skip today and show the next 5 days

    for (let i = 1; i <= 5; i++) {

        let date = data.daily.time[i];

        let max = data.daily.temperature_2m_max[i];

        let min = data.daily.temperature_2m_min[i];

        forecast.innerHTML += `
            <div class="forecast-card">

                <h3>${date.slice(5)}</h3>

                <p>Max: ${max} °C</p>

                <p>Min: ${min} °C</p>

            </div>
        `;
    }
}


// 4. Search city and display weather

async function searchCity(city) {

    message.textContent = "Loading...";

    weatherCard.innerHTML = "";
    forecast.innerHTML = "";
    forecastTitle.textContent = "";

    try {

        const cityData = await getCoordinates(city);

        const weatherData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        renderWeather(cityData, weatherData);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        console.log("Weather search completed");

    }
}


// 5. Search button and Enter key

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        searchCity(city);
    }

});

