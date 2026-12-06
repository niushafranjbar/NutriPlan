// SMOOTH SCROLLING

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", function(event) {
        const target = document.querySelector(
            this.getAttribute("href")
        );

        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
        }
    });
});


// PROFILE FORM

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    // LOAD SAVED PROFILE

    const existingProfile = localStorage.getItem("userProfile");

    if (existingProfile) {
        const profile = JSON.parse(existingProfile);

        document.getElementById("age").value = profile.age;
        document.getElementById("gender").value = profile.gender;
        document.getElementById("height").value = profile.height;
        document.getElementById("weight").value = profile.weight;
        document.getElementById("activity").value = profile.activity;
        document.getElementById("goal").value = profile.goal;
    }

    // SAVE PROFILE

    profileForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const age = Number(document.getElementById("age").value);
        const height = Number(document.getElementById("height").value);
        const weight = Number(document.getElementById("weight").value);

        if (age < 18 || age > 120) {
            document.getElementById("profileMessage").textContent =
                "You must be between 18 and 120 years old.";
            return;
        }

        if (height < 100 || height > 250) {
            document.getElementById("profileMessage").textContent =
                "Height must be between 100 and 250 cm.";
            return;
        }

        if (weight < 25 || weight > 300) {
            document.getElementById("profileMessage").textContent =
                "Weight must be between 25 and 300 kg.";
            return;
        }

        const profile = {
            age: age,
            gender: document.getElementById("gender").value,
            height: height,
            weight: weight,
            activity: document.getElementById("activity").value,
            goal: document.getElementById("goal").value
        };

        localStorage.setItem("userProfile", JSON.stringify(profile));

        document.getElementById("profileMessage").textContent =
            "Your profile has been saved successfully!";

    });
}


// BMI AND CALORIE CALCULATOR

const calculatorContent = document.getElementById("calculatorContent");

if (calculatorContent) {

    const savedProfile = localStorage.getItem("userProfile");
    const message = document.getElementById("calculatorMessage");

    if (!savedProfile) {

        message.textContent = "Please create your profile first.";
        calculatorContent.style.display = "none";

    } else {

        const profile = JSON.parse(savedProfile);

        const age = Number(profile.age);
        const height = Number(profile.height);
        const weight = Number(profile.weight);
        const activity = Number(profile.activity);

        const gender = profile.gender;
        const goal = profile.goal;

        if (
            !age || !height || !weight ||
            !activity || !gender || !goal ||
            age < 18 || age > 120 ||
            height < 100 || height > 250 ||
            weight < 25 || weight > 300
        ) {

            message.textContent =
                "Your profile information is incomplete or invalid. Please edit your profile.";

            calculatorContent.style.display = "none";

        } else {

            // BMI CALCULATION

            const heightInMeters = height / 100;
            const bmi = weight / (heightInMeters * heightInMeters);

            let category;

            if (bmi < 18.5) {
                category = "Underweight";
            } else if (bmi < 25) {
                category = "Normal weight";
            } else if (bmi < 30) {
                category = "Overweight";
            } else {
                category = "Obesity range";
            }

            // BMR CALCULATION

            let bmr;

            if (gender === "male") {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
            } else {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
            }

            // TDEE CALCULATION

            const tdee = bmr * activity;

            // DAILY CALORIE TARGET

            let calorieTarget;
            let goalText;

            if (goal === "lose") {
                calorieTarget = tdee * 0.85;
                goalText = "Your goal is weight loss.";
            } else if (goal === "gain") {
                calorieTarget = tdee * 1.10;
                goalText = "Your goal is weight gain.";
            } else {
                calorieTarget = tdee;
                goalText = "Your goal is weight maintenance.";
            }

            // DISPLAY RESULTS

            document.getElementById("bmiResult").textContent =
                bmi.toFixed(1);

            document.getElementById("bmiCategory").textContent =
                category;

            document.getElementById("bmrResult").textContent =
                Math.round(bmr);

            document.getElementById("tdeeResult").textContent =
                Math.round(tdee);

            document.getElementById("targetResult").textContent =
                Math.round(calorieTarget);

            document.getElementById("goalMessage").textContent =
                goalText;
        }
    }
}
// MEAL PLANNER

const mealContainer = document.querySelector(".meal-container");

if (mealContainer) {

    const savedProfile = localStorage.getItem("userProfile");

    let dailyGoal = 0;

    if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        const age = Number(profile.age);
        const height = Number(profile.height);
        const weight = Number(profile.weight);
        const activity = Number(profile.activity);

        let bmr;

        if (profile.gender === "male") {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
        } else {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }

        const tdee = bmr * activity;

        if (profile.goal === "lose") {
            dailyGoal = Math.round(tdee * 0.85);
        } else if (profile.goal === "gain") {
            dailyGoal = Math.round(tdee * 1.10);
        } else {
            dailyGoal = Math.round(tdee);
        }
    }

    let totalCalories = 0;

    document.getElementById("dailyGoal").textContent =
        dailyGoal || "--";

    document.querySelectorAll(".add-meal").forEach(button => {

        button.addEventListener("click", function() {

            const card = button.closest(".meal-card");

            const nameInput = card.querySelector(".food-name");
            const caloriesInput = card.querySelector(".food-calories");

            const foodName = nameInput.value.trim();
            const calories = Number(caloriesInput.value);

            if (!foodName || calories <= 0 || !Number.isFinite(calories)) {
                alert("Please enter a food name and valid calories.");
                return;
            }

            const list = card.querySelector(".food-list");

            const item = document.createElement("li");

            item.textContent = foodName + " - " + calories + " kcal";

            list.appendChild(item);

            totalCalories += calories;

            document.getElementById("caloriesConsumed").textContent =
                totalCalories;

            document.getElementById("caloriesRemaining").textContent =
                dailyGoal ? dailyGoal - totalCalories : "--";

            nameInput.value = "";
            caloriesInput.value = "";

        });

    });

    document.getElementById("caloriesRemaining").textContent =
        dailyGoal || "--";
}
// RESTAURANT FINDER

const restaurantSearchButton = document.getElementById("searchRestaurants");

if (restaurantSearchButton) {

    const locationInput = document.getElementById("restaurantLocation");
    const cuisineFilter = document.getElementById("cuisineFilter");
    const priceFilter = document.getElementById("priceFilter");
    const resultsContainer = document.getElementById("restaurantResults");

    // INITIALIZE MAP

    const map = new maplibregl.Map({
        container: "restaurantMap",
        style: "https://styles.maptoolkit.org/summer.json",
        center: [0, 20],
        zoom: 2
    });

    map.addControl(
        new maplibregl.NavigationControl(),
        "top-right"
    );

    // DEMO RESTAURANT DATA

    let restaurants = [];

    // DISPLAY RESTAURANTS

    function displayRestaurants() {

        const selectedCuisine = cuisineFilter.value;
        const selectedPrice = priceFilter.value;

        const filteredRestaurants = restaurants.filter(restaurant => {

            const matchesCuisine =
    !selectedCuisine ||
    restaurant.cuisine === selectedCuisine;

const matchesPrice =
    !selectedPrice ||
    restaurant.price === selectedPrice;

            return matchesCuisine && matchesPrice;
        });

        resultsContainer.innerHTML = "";

        const heading = document.createElement("p");
        heading.textContent = "Restaurants near your selected location";
        resultsContainer.appendChild(heading);

        if (filteredRestaurants.length === 0) {

            const message = document.createElement("p");
            message.textContent = "No restaurants found. Try different filters.";
            resultsContainer.appendChild(message);

            return;
        }

        filteredRestaurants.forEach(restaurant => {

            const card = document.createElement("div");
            card.className = "restaurant-card";

            const name = document.createElement("h2");
            name.textContent = restaurant.name;

            const description = document.createElement("p");
            description.textContent = restaurant.description;

            const cuisine = document.createElement("p");
            cuisine.textContent = "Cuisine: " + restaurant.cuisine;

            const price = document.createElement("p");
            price.textContent = "Price: " + restaurant.price;

            card.appendChild(name);
            card.appendChild(description);
            card.appendChild(cuisine);
            card.appendChild(price);

            resultsContainer.appendChild(card);
        });
    }
// FETCH REAL RESTAURANTS

async function fetchRestaurants(latitude, longitude) {

    resultsContainer.innerHTML = "<p>Finding nearby restaurants...</p>";

   const query = `
    [out:json][timeout:25];
    nwr["amenity"="restaurant"](around:2000,${latitude},${longitude});
    out center tags;
`;
    try {

       const response = await fetch(
    "https://overpass.kumi.systems/api/interpreter",
            {
                method: "POST",
                body: "data=" + encodeURIComponent(query)
            }
        );

      if (!response.ok) {
    throw new Error("Restaurant search failed. Status: " + response.status);
}

       const responseText = await response.text();

if (!response.ok) {
    throw new Error("Restaurant search failed. Status: " + response.status);
}

let data;

try {
    data = JSON.parse(responseText);
} catch (error) {
    throw new Error(
        "The restaurant server returned invalid data."
    );
}
        restaurants = data.elements.map(place => {

            const tags = place.tags || {};

            return {
                name: tags.name || "Unnamed Restaurant",
                cuisine: tags.cuisine || "Not specified",
                price: "unknown",
                description: tags["addr:street"] || "Address not available",
                latitude: place.lat || place.center?.lat,
                longitude: place.lon || place.center?.lon
            };

        });

        displayRestaurants();

    } catch (error) {

    console.error("Restaurant Error:", error);

    resultsContainer.innerHTML =
        "<p>Error: " + error.message + "</p>";

}
}
    // SEARCH LOCATION

    restaurantSearchButton.addEventListener("click", async function() {

        const location = locationInput.value.trim();

        if (!location) {
            alert("Please enter a location first.");
            return;
        }

        try {

            const response = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
            );
            if (!response.ok) {
                throw new Error("Location search failed.");
            }

            const data = await response.json();

            if (!data.results || data.results.length === 0) {
                alert("Location not found. Try another name.");
                return;
            }

            const place = data.results[0];

            map.flyTo({
                center: [place.longitude, place.latitude],
                zoom: 12,
                essential: true
            });

           await fetchRestaurants(place.latitude, place.longitude);

        } catch (error) {

            console.error(error);
            alert("Could not find this location. Please try again.");

        }
    });

    // FILTERS

    cuisineFilter.addEventListener("change", displayRestaurants);
    priceFilter.addEventListener("change", displayRestaurants);

}