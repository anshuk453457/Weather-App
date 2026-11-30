
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");

// Search button click
searchBtn.addEventListener("click", function () {
    searchWeather();
});

// Press Enter to search
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

// Weather search function
async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.style.color = "#176b87";
    message.textContent = "Searching weather...";

    searchBtn.disabled = true;

    try {

        // Step 1: Find city location
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Location service is unavailable.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please try another name.");
        }

        // Select first matching location
        const place = geoData.results[0];

        const latitude = place.latitude;
        const longitude = place.longitude;

        // Step 2: Get live weather
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather service is unavailable.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // Step 3: Display location
        let location = place.name;

        if (place.admin1) {
            location += ", " + place.admin1;
        }

        if (place.country) {
            location += ", " + place.country;
        }

        document.getElementById("cityName").textContent = location;

        // Step 4: Display temperature
        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        // Step 5: Display weather condition
        const weather = getWeather(current.weather_code);

        document.getElementById("condition").textContent =
            weather.condition;

        document.getElementById("weatherIcon").textContent =
            weather.icon;

        // Step 6: Display other details
        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("feels").textContent =
            Math.round(current.apparent_temperature) + "°C";

        document.getElementById("pressure").textContent =
            Math.round(current.surface_pressure) + " hPa";

        // Update time
        document.getElementById("updated").textContent =
            "Weather time: " + current.time.replace("T", " ");

        message.style.color = "green";
        message.textContent = "Weather updated successfully!";

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

    }
}

// Weather code function
function getWeather(code) {

    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Cloudy", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    const result = weatherTypes[code] ||
        ["Weather information unavailable", "🌍"];

    return {
        condition: result[0],
        icon: result[1]
    };
}

// Show default city weather on opening
cityInput.value = "New Delhi";
searchWeather();
