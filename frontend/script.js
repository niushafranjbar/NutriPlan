// NUTRIPLAN — WEBSITE ANALYTICS

(function () {
    const ANALYTICS_API =
        "https://nutriplan-b88a.onrender.com/api/analytics/events/";

    let visitorId = localStorage.getItem("nutriplanVisitorId");

    if (!visitorId) {
        visitorId = (
            window.crypto && crypto.randomUUID
                ? crypto.randomUUID()
                : "visitor-" + Date.now() + "-" + Math.random().toString(36).slice(2)
        );

        localStorage.setItem("nutriplanVisitorId", visitorId);
    }

    async function recordPageVisit() {
        const token = localStorage.getItem("authToken");

        const headers = {
            "Content-Type": "application/json"
        };

        if (token) {
            headers["Authorization"] = "Token " + token;
        }

        try {
            const response = await fetch(ANALYTICS_API, {
                method: "POST",
                headers: headers,
                body: JSON.stringify({
                    event_type: "page_view",
                    page: window.location.pathname,
                    visitor_id: visitorId
                })
            });

            if (!response.ok) {
                console.error("Analytics error:", response.status);
            }

        } catch (error) {
            console.error("Analytics connection error:", error);
        }
    }

    recordPageVisit();
})();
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

    const token = localStorage.getItem("authToken");
    const message = document.getElementById("profileMessage");

    let messageTimer;
function showProfileMessage(text) {
    alert(text);
}
    // LOAD PROFILE FROM BACKEND

    async function loadProfile() {

        if (!token) {
            showProfileMessage("Please log in first.");
            return;
        }

        try {
            const response = await fetch(
                "https://nutriplan-b88a.onrender.com/api/profile/",
                {
                    method: "GET",
                    headers: {
                        "Authorization": "Token " + token
                    }
                }
            );

            if (!response.ok) {
                showProfileMessage("Could not load profile.");
                console.error("Profile GET error:", await response.text());
                return;
            }

            const profile = await response.json();

            document.getElementById("name").value = profile.name || "";
            document.getElementById("age").value = profile.age ?? "";
            document.getElementById("gender").value = profile.gender || "";
            document.getElementById("height").value = profile.height ?? "";
            document.getElementById("weight").value = profile.weight ?? "";
            document.getElementById("activity").value = profile.activity || "";
            document.getElementById("goal").value = profile.goal || "";

            localStorage.setItem(
                "userProfile",
                JSON.stringify(profile)
            );

        } catch (error) {
            showProfileMessage("Could not connect to the server.");
            console.error("Profile loading error:", error);
        }
    }

    // SAVE PROFILE TO BACKEND

    profileForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!token) {
            showProfileMessage("Please log in first.");
            return;
        }

        const age = Number(document.getElementById("age").value);
        const height = Number(document.getElementById("height").value);
        const weight = Number(document.getElementById("weight").value);

        if (age < 18 || age > 120) {
            showProfileMessage("You must be between 18 and 120 years old.");
            return;
        }

        if (height < 100 || height > 250) {
            showProfileMessage("Height must be between 100 and 250 cm.");
            return;
        }

        if (weight < 25 || weight > 300) {
            showProfileMessage("Weight must be between 25 and 300 kg.");
            return;
        }

        const profile = {
            name: document.getElementById("name").value.trim(),
            age: age,
            gender: document.getElementById("gender").value,
            height: height,
            weight: weight,
            activity: document.getElementById("activity").value,
            goal: document.getElementById("goal").value
        };

        try {

            const response = await fetch(
                "https://nutriplan-b88a.onrender.com/api/profile/",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Token " + token
                    },
                    body: JSON.stringify(profile)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                showProfileMessage("Could not save profile.");
                console.error("Profile PUT error:", data);
                return;
            }

            localStorage.setItem(
                "userProfile",
                JSON.stringify(data)
            );

            showProfileMessage("Profile saved successfully!");

        } catch (error) {

            showProfileMessage("Could not connect to the server.");
            console.error("Profile saving error:", error);

        }

    });

    loadProfile();

}



// BMI AND CALORIE CALCULATOR

const calculatorContent = document.getElementById("calculatorContent");

if (calculatorContent) {

    const message = document.getElementById("calculatorMessage");
    const token = localStorage.getItem("authToken");

    async function calculateCalories() {

        if (!token) {
            message.textContent = "Please log in first.";
            calculatorContent.style.display = "none";
            return;
        }

        try {

            const response = await fetch(
                "https://nutriplan-b88a.onrender.com/api/profile/",
                {
                    method: "GET",
                    headers: {
                        "Authorization": "Token " + token
                    }
                }
            );

            if (!response.ok) {
                message.textContent = "Could not load your profile.";
                calculatorContent.style.display = "none";
                return;
            }

            const profile = await response.json();

            // UPDATE LOCAL PROFILE

            localStorage.setItem(
                "userProfile",
                JSON.stringify(profile)
            );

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
                return;
            }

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

            if (goal === "lose") {
                calorieTarget = tdee * 0.85;
            } else if (goal === "gain") {
                calorieTarget = tdee * 1.10;
            } else {
                calorieTarget = tdee;
            }

            // GOAL MESSAGES

            const goalMessages = {
                lose: {
                    en: "Your goal is weight loss.",
                    fa: "هدف شما کاهش وزن است."
                },
                maintain: {
                    en: "Your goal is to maintain your weight.",
                    fa: "هدف شما حفظ وزن فعلی است."
                },
                gain: {
                    en: "Your goal is weight gain.",
                    fa: "هدف شما افزایش وزن است."
                }
            };

            const goalMessage = document.getElementById("goalMessage");
            const selectedGoal = goalMessages[goal];

            if (selectedGoal && goalMessage) {
                goalMessage.dataset.en = selectedGoal.en;
                goalMessage.dataset.fa = selectedGoal.fa;
                goalMessage.textContent = selectedGoal.en;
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

            calculatorContent.style.display = "block";
            message.textContent = "";

        } catch (error) {

            message.textContent = "Could not connect to the server.";
            calculatorContent.style.display = "none";

            console.error("Calculator error:", error);
        }
    }

    calculateCalories();
}

// MEAL PLANNER + FOOD DATABASE

const mealContainer = document.querySelector(".meal-container");

if (mealContainer) {

    // PROFILE AND DAILY CALORIE GOAL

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

    // DAILY NUTRITION GOALS

    let proteinGoal = 0;
    let carbsGoal = 0;
    let fatGoal = 0;
    let fiberGoal = 0;

    if (savedProfile && dailyGoal > 0) {
        const profile = JSON.parse(savedProfile);
        const weight = Number(profile.weight);

        proteinGoal = Math.round(weight * 1.4);
        fatGoal = Math.round((dailyGoal * 0.30) / 9);

        carbsGoal = Math.max(0, Math.round(
            (dailyGoal - proteinGoal * 4 - fatGoal * 9) / 4
        ));

        fiberGoal = Math.round(dailyGoal * 14 / 1000);
    }

    const proteinGoalElement = document.getElementById("proteinGoal");
    const carbsGoalElement = document.getElementById("carbsGoal");
    const fatGoalElement = document.getElementById("fatGoal");

    if (proteinGoalElement) proteinGoalElement.textContent = proteinGoal || "--";
    if (carbsGoalElement) carbsGoalElement.textContent = carbsGoal || "--";
    if (fatGoalElement) fatGoalElement.textContent = fatGoal || "--";

    // TOTAL NUTRIENTS

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;

    const dailyGoalElement = document.getElementById("dailyGoal");
    const consumedElement = document.getElementById("caloriesConsumed");
    const remainingElement = document.getElementById("caloriesRemaining");

    if (dailyGoalElement) dailyGoalElement.textContent = dailyGoal || "--";
    if (remainingElement) remainingElement.textContent = dailyGoal || "--";

    // UPDATE CALORIES

    function updateCalories() {
        if (consumedElement) {
            consumedElement.textContent = Math.round(totalCalories);
        }

        if (remainingElement) {
            remainingElement.textContent = dailyGoal
                ? Math.round(dailyGoal - totalCalories)
                : "--";
        }
    }

    // UPDATE NUTRITION PROGRESS

    function updateNutrition() {
        const elements = {
            proteinConsumed: Math.round(totalProtein),
            carbsConsumed: Math.round(totalCarbs),
            fatConsumed: Math.round(totalFat),
            proteinRemaining: proteinGoal - Math.round(totalProtein),
            carbsRemaining: carbsGoal - Math.round(totalCarbs),
            fatRemaining: fatGoal - Math.round(totalFat)
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
    }

    // BACKEND CONNECTION

    const API_URL = "https://nutriplan-b88a.onrender.com/api/meals/";

    function getAuthHeaders() {
        const token = localStorage.getItem("authToken");

        return {
            "Content-Type": "application/json",
            "Authorization": "Token " + token
        };
    }

    function getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // DISPLAY SAVED MEAL

    function renderSavedMeal(meal) {
        const mealCard = Array.from(
            document.querySelectorAll(".meal-card")
        ).find(card => {
            return card.querySelector("h2").textContent.trim()
                === meal.meal_type;
        });

        if (!mealCard) return;

        const item = document.createElement("li");
        item.className = "meal-food-item";

        const foodInfo = document.createElement("span");

        foodInfo.textContent =
            meal.food_name + " - " +
            (meal.serving || "") + " - " +
            meal.calories + " kcal";

        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";
        removeButton.type = "button";
        removeButton.className = "remove-food";

        removeButton.addEventListener("click", async function() {
            try {
                const response = await fetch(API_URL + meal.id + "/", {
                    method: "DELETE",
                    headers: getAuthHeaders()
                });

                if (!response.ok) {
                    throw new Error("Could not delete meal.");
                }

                item.remove();

                totalCalories -= Number(meal.calories || 0);
                totalProtein -= Number(meal.protein || 0);
                totalCarbs -= Number(meal.carbs || 0);
                totalFat -= Number(meal.fat || 0);
                totalFiber -= Number(meal.fiber || 0);

                updateCalories();
                updateNutrition();

            } catch (error) {
                alert("Could not remove this food.");
                console.error(error);
            }
        });

        item.appendChild(foodInfo);
        item.appendChild(removeButton);

        mealCard.querySelector(".food-list").appendChild(item);

        totalCalories += Number(meal.calories || 0);
        totalProtein += Number(meal.protein || 0);
        totalCarbs += Number(meal.carbs || 0);
        totalFat += Number(meal.fat || 0);
        totalFiber += Number(meal.fiber || 0);

        updateCalories();
        updateNutrition();
    }

    // LOAD SAVED MEALS

    async function loadMeals() {
        try {
            const response = await fetch(API_URL, {
                method: "GET",
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error("Could not load meals.");
            }

            const meals = await response.json();

            document.querySelectorAll(".food-list").forEach(list => {
                list.innerHTML = "";
            });

            totalCalories = 0;
            totalProtein = 0;
            totalCarbs = 0;
            totalFat = 0;
            totalFiber = 0;

            meals
                .filter(meal => meal.date === getTodayDate())
                .forEach(meal => renderSavedMeal(meal));

            updateCalories();
            updateNutrition();

        } catch (error) {
            console.error("Meal loading error:", error);
        }
    }

    // MANUAL FOOD ENTRY

    document.querySelectorAll(".add-meal").forEach(button => {

        button.addEventListener("click", async function() {

            const card = button.closest(".meal-card");

            const nameInput = card.querySelector(".food-name");
            const caloriesInput = card.querySelector(".food-calories");

            const foodName = nameInput.value.trim();
            const calories = Number(caloriesInput.value);

            if (!foodName || !Number.isFinite(calories) || calories <= 0) {
                alert("Please enter a food name and valid calories.");
                return;
            }

            const mealName = card.querySelector("h2").textContent.trim();

            const mealData = {
                food_name: foodName,
                meal_type: mealName,
                serving: "Manual entry",
                grams: null,
                calories: calories,
                protein: 0,
                carbs: 0,
                fat: 0,
                fiber: 0,
                date: getTodayDate()
            };

            try {
                const response = await fetch(API_URL, {
                    method: "POST",
                    headers: getAuthHeaders(),
                    body: JSON.stringify(mealData)
                });

                if (!response.ok) {
                    const error = await response.json();
                    console.error(error);
                    throw new Error("Could not save manual food.");
                }

                const savedMeal = await response.json();

                renderSavedMeal(savedMeal);

                nameInput.value = "";
                caloriesInput.value = "";

            } catch (error) {
                alert("Food could not be saved.");
                console.error(error);
            }
        });
    });

    // FOOD DATABASE

    const foods = [
        {
            name: "Chicken Breast",
            persian: "سینه مرغ",
            category: "protein",
            calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0,
            servings: [
                ["1 tablespoon shredded", 15],
                ["Half palm", 45],
                ["1 palm", 85],
                ["100 grams", 100]
            ]
        },
        {
            name: "Egg",
            persian: "تخم مرغ",
            category: "protein",
            calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0,
            servings: [
                ["1 small egg", 38],
                ["1 medium egg", 44],
                ["1 large egg", 50],
                ["2 large eggs", 100]
            ]
        },
        {
            name: "Tuna",
            persian: "تن ماهی",
            category: "protein",
            calories: 132, protein: 29, carbs: 0, fat: 1, fiber: 0,
            servings: [
                ["1 tablespoon", 15],
                ["Half palm", 45],
                ["1 palm", 85],
                ["100 grams", 100]
            ]
        },
        {
            name: "Ground Turkey",
            persian: "گوشت بوقلمون چرخ کرده",
            category: "protein",
            calories: 170, protein: 21, carbs: 0, fat: 9, fiber: 0,
            servings: [
                ["1 tablespoon", 15],
                ["Half palm", 45],
                ["1 palm", 85],
                ["100 grams", 100]
            ]
        },
        {
            name: "Cooked Beef",
            persian: "گوشت گوساله پخته",
            category: "protein",
            calories: 217, protein: 26, carbs: 0, fat: 12, fiber: 0,
            servings: [
                ["1 tablespoon", 15],
                ["Half palm", 45],
                ["1 palm", 85],
                ["100 grams", 100]
            ]
        },
        {
            name: "Cooked Rice",
            persian: "برنج پخته",
            category: "grains",
            calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4,
            servings: [
                ["1 tablespoon", 15],
                ["5 tablespoons", 75],
                ["1 cup", 158],
                ["100 grams", 100]
            ]
        },
        {
            name: "Cooked Pasta",
            persian: "ماکارونی پخته",
            category: "grains",
            calories: 157, protein: 5.8, carbs: 30.9, fat: 0.9, fiber: 1.8,
            servings: [
                ["1 tablespoon", 15],
                ["5 tablespoons", 75],
                ["1 cup", 140],
                ["100 grams", 100]
            ]
        },
        {
            name: "Lavash Bread",
            persian: "نان لواش",
            category: "grains",
            calories: 275, protein: 9, carbs: 56, fat: 1.2, fiber: 2,
            servings: [
                ["1 small palm-sized piece", 15],
                ["1 large palm-sized piece", 25],
                ["1 sheet", 50],
                ["100 grams", 100]
            ]
        },
        {
            name: "Oats",
            persian: "جو دوسر پرک",
            category: "grains",
            calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, fiber: 10.6,
            servings: [
                ["1 tablespoon", 5],
                ["3 tablespoons", 15],
                ["Half cup", 40],
                ["100 grams", 100]
            ]
        },
        {
            name: "Potato",
            persian: "سیب زمینی",
            category: "vegetables",
            calories: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2.2,
            servings: [
                ["1 tablespoon diced", 15],
                ["Half medium potato", 75],
                ["1 medium potato", 150],
                ["100 grams", 100]
            ]
        },
        {
            name: "Tomato",
            persian: "گوجه فرنگی",
            category: "vegetables",
            calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2,
            servings: [
                ["1 tablespoon chopped", 15],
                ["Half medium tomato", 60],
                ["1 medium tomato", 120],
                ["100 grams", 100]
            ]
        },
        {
            name: "Cucumber",
            persian: "خیار",
            category: "vegetables",
            calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1, fiber: 0.5,
            servings: [
                ["1 tablespoon chopped", 10],
                ["Half cucumber", 100],
                ["1 medium cucumber", 200],
                ["100 grams", 100]
            ]
        },
        {
            name: "Broccoli",
            persian: "بروکلی",
            category: "vegetables",
            calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4, fiber: 2.6,
            servings: [
                ["1 tablespoon", 10],
                ["Half cup", 45],
                ["1 cup", 90],
                ["100 grams", 100]
            ]
        },
        {
            name: "Apple",
            persian: "سیب",
            category: "fruits",
            calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2, fiber: 2.4,
            servings: [
                ["Half small apple", 65],
                ["1 small apple", 130],
                ["1 medium apple", 180],
                ["100 grams", 100]
            ]
        },
        {
            name: "Banana",
            persian: "موز",
            category: "fruits",
            calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6,
            servings: [
                ["Half banana", 60],
                ["1 small banana", 100],
                ["1 medium banana", 118],
                ["100 grams", 100]
            ]
        },
        {
            name: "Orange",
            persian: "پرتقال",
            category: "fruits",
            calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1, fiber: 2.4,
            servings: [
                ["Half orange", 65],
                ["1 small orange", 100],
                ["1 medium orange", 130],
                ["100 grams", 100]
            ]
        },
        {
            name: "Plain Yogurt",
            persian: "ماست ساده",
            category: "dairy",
            calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0,
            servings: [
                ["1 tablespoon", 15],
                ["5 tablespoons", 75],
                ["1 cup", 245],
                ["100 grams", 100]
            ]
        },
        {
            name: "Milk",
            persian: "شیر",
            category: "dairy",
            calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0,
            servings: [
                ["1 tablespoon", 15],
                ["Half cup", 120],
                ["1 cup", 244],
                ["100 grams", 100]
            ]
        },
        {
            name: "Walnuts",
            persian: "گردو",
            category: "nuts",
            calories: 654, protein: 15.2, carbs: 13.7, fat: 65.2, fiber: 6.7,
            servings: [
                ["1 walnut half", 2],
                ["3 walnut halves", 6],
                ["1 whole walnut kernel", 8],
                ["100 grams", 100]
            ]
        },
        {
            name: "Almonds",
            persian: "بادام",
            category: "nuts",
            calories: 579, protein: 21.2, carbs: 21.6, fat: 49.9, fiber: 12.5,
            servings: [
                ["5 almonds", 6],
                ["10 almonds", 12],
                ["20 almonds", 24],
                ["100 grams", 100]
            ]
        },
        {
            name: "Olive Oil",
            persian: "روغن زیتون",
            category: "oils",
            calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0,
            servings: [
                ["1 teaspoon", 4.5],
                ["1 tablespoon", 13.5],
                ["2 tablespoons", 27],
                ["100 grams", 100]
            ]
        },
        {
            name: "Chia Seeds",
            persian: "دانه چیا",
            category: "nuts",
            calories: 486, protein: 16.5, carbs: 42.1, fat: 30.7, fiber: 34.4,
            servings: [
                ["1 teaspoon", 4],
                ["1 tablespoon", 12],
                ["2 tablespoons", 24],
                ["100 grams", 100]
            ]
        }
    ];

    // SEARCH AND FILTER

    const foodSearch = document.getElementById("foodSearch");
    const foodResults = document.getElementById("foodResults");
    const foodInformation = document.getElementById("foodInformation");
    const servingSize = document.getElementById("servingSize");
    const targetMeal = document.getElementById("targetMeal");
    const addSelectedFood = document.getElementById("addSelectedFood");

    let selectedFood = null;
    let selectedCategory = "all";

    function displayFoods() {
        const searchTerm = foodSearch.value.trim().toLowerCase();

        const filteredFoods = foods.filter(food => {
            const matchesSearch =
                food.name.toLowerCase().includes(searchTerm) ||
                food.persian.includes(searchTerm);

            const matchesCategory =
                selectedCategory === "all" ||
                food.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        foodResults.innerHTML = "";

        if (filteredFoods.length === 0) {
            foodResults.textContent = "No food items found.";
            return;
        }

        filteredFoods.forEach(food => {
            const card = document.createElement("div");
            card.className = "food-item";

            const name = document.createElement("h3");
            name.textContent = food.name;

            const persian = document.createElement("p");
            persian.textContent = food.persian;

            const calories = document.createElement("p");
            calories.textContent = food.calories + " kcal / 100 g";

            card.appendChild(name);
            card.appendChild(persian);
            card.appendChild(calories);

            card.addEventListener("click", function() {
                selectFood(food);
            });

            foodResults.appendChild(card);
        });
    }

    // SELECT FOOD

    function selectFood(food) {
        selectedFood = food;
        foodInformation.innerHTML = "";

        const name = document.createElement("h3");
        name.textContent = food.name + " / " + food.persian;

        const nutrition = document.createElement("p");
        nutrition.textContent =
            "Per 100 g: " +
            food.calories + " kcal | " +
            "Protein: " + food.protein + " g | " +
            "Carbs: " + food.carbs + " g | " +
            "Fat: " + food.fat + " g | " +
            "Fiber: " + food.fiber + " g";

        foodInformation.appendChild(name);
        foodInformation.appendChild(nutrition);

        servingSize.innerHTML = "";

        food.servings.forEach(serving => {
            const option = document.createElement("option");
            option.value = serving[1];
            option.textContent =
                serving[0] + " (approx. " + serving[1] + " g)";

            servingSize.appendChild(option);
        });

        servingSize.disabled = false;
        addSelectedFood.disabled = false;

        updateServingInformation();
    }

    // CALCULATE SELECTED SERVING

    function updateServingInformation() {
        if (!selectedFood || !servingSize.value) return;

        const grams = Number(servingSize.value);
        const factor = grams / 100;

        const calories = Math.round(selectedFood.calories * factor);
        const protein = (selectedFood.protein * factor).toFixed(1);
        const carbs = (selectedFood.carbs * factor).toFixed(1);
        const fat = (selectedFood.fat * factor).toFixed(1);
        const fiber = (selectedFood.fiber * factor).toFixed(1);

        const result = document.createElement("p");

        result.textContent =
            "Selected serving: " + calories + " kcal | " +
            "Protein: " + protein + " g | " +
            "Carbs: " + carbs + " g | " +
            "Fat: " + fat + " g | " +
            "Fiber: " + fiber + " g";

        const oldResult = foodInformation.querySelector(".serving-result");

        if (oldResult) oldResult.remove();

        result.className = "serving-result";
        foodInformation.appendChild(result);
    }

    servingSize.addEventListener("change", updateServingInformation);

    // ADD SELECTED FOOD TO MEAL

    addSelectedFood.addEventListener("click", async function() {
        if (!selectedFood || !servingSize.value) return;

        const grams = Number(servingSize.value);
        const factor = grams / 100;

        const calories = Number((selectedFood.calories * factor).toFixed(2));
        const protein = Number((selectedFood.protein * factor).toFixed(2));
        const carbs = Number((selectedFood.carbs * factor).toFixed(2));
        const fat = Number((selectedFood.fat * factor).toFixed(2));
        const fiber = Number((selectedFood.fiber * factor).toFixed(2));

        const mealName = targetMeal.value;

        const mealCard = Array.from(
            document.querySelectorAll(".meal-card")
        ).find(card => {
            return card.querySelector("h2").textContent.trim() === mealName;
        });

        if (!mealCard) {
            alert("Meal section not found.");
            return;
        }

        const servingLabel =
            servingSize.options[servingSize.selectedIndex].textContent;

        const mealData = {
            food_name: selectedFood.name,
            meal_type: mealName,
            serving: servingLabel,
            grams: grams,
            calories: calories,
            protein: protein,
            carbs: carbs,
            fat: fat,
            fiber: fiber,
            date: getTodayDate()
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(mealData)
            });

            if (!response.ok) {
                const error = await response.json();
                console.error(error);
                throw new Error("Could not save food.");
            }

            const savedMeal = await response.json();
            renderSavedMeal(savedMeal);

        } catch (error) {
            alert("Food could not be saved. Check your login and backend server.");
            console.error(error);
        }
    });

    // CATEGORY BUTTONS

    document.querySelectorAll(".food-categories button").forEach(button => {
        button.addEventListener("click", function() {
            selectedCategory = button.dataset.category;

            document.querySelectorAll(".food-categories button").forEach(btn => {
                btn.classList.remove("active-category");
            });

            button.classList.add("active-category");
            displayFoods();
        });
    });

    foodSearch.addEventListener("input", displayFoods);

    // INITIALIZE

    displayFoods();
    updateCalories();
    updateNutrition();
    loadMeals();
}



// RESTAURANT FINDER

const restaurantSearchButton = document.getElementById("searchRestaurants");

if (restaurantSearchButton) {

    const locationInput = document.getElementById("restaurantLocation");
    const cuisineFilter = document.getElementById("cuisineFilter");
    const resultsContainer = document.getElementById("restaurantResults");
    const snappfoodSuggestion = document.getElementById("snappfoodSuggestion");

    //RTL TEXT SUPPORT
maplibregl.setRTLTextPlugin(
    "https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js",
    true
);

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


    // RESTAURANT DATA

    let restaurants = [];
    let restaurantMarkers = [];

    let currentLatitude = null;
    let currentLongitude = null;


    // DISPLAY RESTAURANTS

    function displayRestaurants() {

        resultsContainer.innerHTML = "";

        const heading = document.createElement("p");
        heading.textContent = "Restaurants near your selected location";

        resultsContainer.appendChild(heading);

        if (restaurants.length === 0) {

            const message = document.createElement("p");
            message.textContent =
                "No restaurants found. Try another location or cuisine.";

            resultsContainer.appendChild(message);
            return;
        }

        restaurants.forEach(restaurant => {

            const card = document.createElement("div");
            card.className = "restaurant-card";
            card.style.cursor = "pointer";

            // MOVE MAP WHEN CLICKING RESTAURANT CARD

            card.addEventListener("click", function() {

                if (
                    restaurant.latitude === null ||
                    restaurant.longitude === null
                ) {
                    alert("Location is not available for this restaurant.");
                    return;
                }

                map.flyTo({
                    center: [
                        restaurant.longitude,
                        restaurant.latitude
                    ],
                    zoom: 16,
                    speed: 1.2,
                    essential: true
                });

            });

            const name = document.createElement("h2");
            name.textContent = restaurant.name;

            const description = document.createElement("p");
            description.textContent = restaurant.description;

            const cuisine = document.createElement("p");
            cuisine.textContent = "Cuisine: " + restaurant.cuisine;

            card.appendChild(name);
            card.appendChild(description);
            card.appendChild(cuisine);

            resultsContainer.appendChild(card);

        });
    }


    // FETCH RESTAURANTS FROM FOURSQUARE

    async function fetchRestaurants(latitude, longitude) {

        currentLatitude = latitude;
        currentLongitude = longitude;

        // REMOVE OLD MARKERS

        restaurantMarkers.forEach(marker => marker.remove());
        restaurantMarkers = [];

        resultsContainer.innerHTML =
            "<p>Finding nearby restaurants...</p>";

        const selectedCuisine = cuisineFilter.value || "All";

        const apiURL =
            `https://nutriplan-b88a.onrender.com/api/restaurants/` +
            `?latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&cuisine=${encodeURIComponent(selectedCuisine)}`;

        try {

            const response = await fetch(apiURL);

            if (!response.ok) {
                throw new Error(
                    "Restaurant search failed. Status: " + response.status
                );
            }

            const data = await response.json();

            if (!data.results || !Array.isArray(data.results)) {
                throw new Error("Invalid restaurant data received.");
            }

            restaurants = data.results.map(place => {

                const categories = place.categories || [];

                const address =
                    place.location?.formatted_address ||
                    place.location?.address ||
                    "Address not available";

                // GET RESTAURANT COORDINATES

                const rawLatitude =
                    place.latitude ??
                    place.geocodes?.main?.latitude;

                const rawLongitude =
                    place.longitude ??
                    place.geocodes?.main?.longitude;

                const restaurantLatitude = Number(rawLatitude);
                const restaurantLongitude = Number(rawLongitude);

                const validCoordinates =
                    rawLatitude != null &&
                    rawLongitude != null &&
                    Number.isFinite(restaurantLatitude) &&
                    Number.isFinite(restaurantLongitude) &&
                    restaurantLatitude >= -90 &&
                    restaurantLatitude <= 90 &&
                    restaurantLongitude >= -180 &&
                    restaurantLongitude <= 180;

                const restaurant = {

                    name: place.name || "Unnamed Restaurant",

                    cuisine: selectedCuisine === "All"
                        ? (categories[0]?.name || "Not specified")
                        : selectedCuisine,

                    description: address,

                    latitude: validCoordinates
                        ? restaurantLatitude
                        : null,

                    longitude: validCoordinates
                        ? restaurantLongitude
                        : null

                };

                console.log(
                    "Restaurant location:",
                    restaurant.name,
                    restaurant.latitude,
                    restaurant.longitude
                );

                return restaurant;

            });

            console.log("All restaurants:", restaurants);

            // DISPLAY RESTAURANTS

            displayRestaurants();


            // ADD MARKERS TO MAP

            restaurants.forEach(restaurant => {

                if (
                    restaurant.latitude === null ||
                    restaurant.longitude === null
                ) {
                    return;
                }

                const popup = new maplibregl.Popup({
                    offset: 25
                }).setText(
                    restaurant.name + " - " + restaurant.description
                );

              const marker = new maplibregl.Marker()
    .setLngLat([
        restaurant.longitude,
        restaurant.latitude
    ])
    .setPopup(popup)
    .addTo(map);

// ZOOM IN WHEN MARKER IS CLICKED

marker.getElement().addEventListener("click", function() {

    map.flyTo({
        center: [
            restaurant.longitude,
            restaurant.latitude
        ],
        zoom: 16,
        speed: 1.2,
        essential: true
    });

});

                restaurantMarkers.push(marker);

            });

        } catch (error) {

            console.error("Restaurant Error:", error);

            restaurants = [];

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

        snappfoodSuggestion.style.display = "none";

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

            // MOVE MAP TO SELECTED CITY

            map.flyTo({
                center: [place.longitude, place.latitude],
                zoom: 12,
                essential: true
            });

            // CHECK IF CITY IS IN IRAN

            const countryCode = (place.country_code || "").toUpperCase();

            if (countryCode === "IR") {
                snappfoodSuggestion.style.display = "block";
            } else {
                snappfoodSuggestion.style.display = "none";
            }

            // FETCH RESTAURANTS

            await fetchRestaurants(
                place.latitude,
                place.longitude
            );

        } catch (error) {

            console.error("Location Search Error:", error);

            alert(
                "Location search failed: " + error.message
            );

        }

    });


    // CUISINE FILTER

    cuisineFilter.addEventListener("change", function() {

        if (
            currentLatitude !== null &&
            currentLongitude !== null
        ) {

            fetchRestaurants(
                currentLatitude,
                currentLongitude
            );

        }

    });

} // END RESTAURANT FINDER



// CALCULATOR LANGUAGE SWITCH

const languageToggle = document.getElementById("languageToggle");

if (languageToggle) {

    let currentLanguage = "en";

    languageToggle.addEventListener("click", function () {

        currentLanguage = currentLanguage === "en" ? "fa" : "en";

        // TRANSLATE EDUCATIONAL TEXTS
        const texts = document.querySelectorAll(".lang-text");

        texts.forEach(element => {
            element.textContent = element.dataset[currentLanguage];
        });

        // TRANSLATE GOAL MESSAGE AND OTHER DYNAMIC TEXTS
        const dynamicTexts = document.querySelectorAll(
            "[data-en][data-fa]:not(.lang-text)"
        );

        dynamicTexts.forEach(element => {
            element.textContent = element.dataset[currentLanguage];
        });

        // CHANGE PAGE DIRECTION
        if (currentLanguage === "fa") {

            document.documentElement.lang = "fa";
            document.documentElement.dir = "rtl";
            languageToggle.textContent = "English";

        } else {

            document.documentElement.lang = "en";
            document.documentElement.dir = "ltr";
            languageToggle.textContent = "فارسی";
        }

    });
}

// PROFILE NAVIGATION

const profileNavLink = document.getElementById("profileNavLink");

if (profileNavLink) {

    if (localStorage.getItem("authToken")) {
        profileNavLink.style.display = "inline-block";
    }

}

// LOGIN FORM

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            alert("Please fill in all fields.");
            return;
        }

        try {
            const response = await fetch(
                "https://nutriplan-b88a.onrender.com/api/login/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Invalid email or password.");
                return;
            }

            localStorage.setItem("authToken", data.token);

            if (profileNavLink) {
                profileNavLink.style.display = "inline-block";
            }

            // CHECK ADMIN ACCESS

            const adminResponse = await fetch(
                "https://nutriplan-b88a.onrender.com/api/admin/dashboard/",
                {
                    headers: {
                        "Authorization": "Token " + data.token
                    }
                }
            );

            if (adminResponse.ok) {
                window.location.href = "admin-dashboard.html";
                return;
            }

            alert("Login successful!");

        } catch (error) {
            alert("Could not connect to the server.");
            console.error(error);
        }
    });
}
// SIGN UP FORM

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const username = document.getElementById("signupUsername").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;
        const message = document.getElementById("signupMessage");

        if (!name || !username || !email || !password) {
            message.textContent = "Please fill in all fields.";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            return;
        }
console.log("Username being sent:", username);
        try {
            const response = await fetch("https://nutriplan-b88a.onrender.com/api/register/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
              body: JSON.stringify({
    username: username,
    name: name,
    email: email,
    password: password
})
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = JSON.stringify(data);
                return;
            }

            localStorage.setItem("authToken", data.token);
            if (profileNavLink) {
    profileNavLink.style.display = "inline-block";
}
            localStorage.setItem("username", data.username);

           message.textContent = "Account created successfully!";
alert("Account created successfully!");
        } catch (error) {
            message.textContent = "Could not connect to the server.";
            console.error(error);
        }
    });
}
// PROGRESS PAGE

const weightForm = document.getElementById("weightForm");

if (weightForm) {

    const weightInput = document.getElementById("weightInput");
    const weightHistory = document.getElementById("weightHistory");

    const WEIGHT_API = "https://nutriplan-b88a.onrender.com/api/weights/";
    let weights = [];
    let weightChart = null;

// LOAD DAILY CALORIE GOAL

async function loadCalorieGoal() {

    const calorieGoalElement = document.getElementById("calorieGoal");
    const token = localStorage.getItem("authToken");

    if (!token) return;

    try {

        const response = await fetch(
            "https://nutriplan-b88a.onrender.com/api/profile/",
            {
                method: "GET",
                headers: {
                    "Authorization": "Token " + token
                }
            }
        );

        if (!response.ok) return;

        const profile = await response.json();

        localStorage.setItem(
            "userProfile",
            JSON.stringify(profile)
        );

        const age = Number(profile.age);
        const height = Number(profile.height);
        const weight = Number(profile.weight);
        const activity = Number(profile.activity);

        const gender = profile.gender;
        const goal = profile.goal;

        if (!age || !height || !weight || !activity || !gender || !goal) {
            return;
        }

        let bmr;

        if (gender === "male") {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
        } else {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }

        const tdee = bmr * activity;

        let calorieTarget;

        if (goal === "lose") {
            calorieTarget = tdee * 0.85;
        } else if (goal === "gain") {
            calorieTarget = tdee * 1.10;
        } else {
            calorieTarget = tdee;
        }

        calorieGoalElement.textContent =
            Math.round(calorieTarget) + " kcal";

    } catch (error) {
        console.error("Calorie goal error:", error);
    }
}

loadCalorieGoal();
    function getAuthHeaders() {
        const token = localStorage.getItem("authToken");

        return {
            "Content-Type": "application/json",
            "Authorization": "Token " + token
        };
    }

    function formatDate(dateString) {
        const parts = dateString.split("-");
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    function getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    async function loadWeights() {

        try {
            const response = await fetch(WEIGHT_API, {
                method: "GET",
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error("Could not load weight history.");
            }

            weights = await response.json();

            updateProgress();

        } catch (error) {
            console.error(error);
            weightHistory.innerHTML =
                "<p>Could not load weight history. Please log in again.</p>";
        }
    }

    function updateProgress() {

        const currentWeight = document.getElementById("currentWeight");
        const startingWeight = document.getElementById("startingWeight");
        const weightChange = document.getElementById("weightChange");

        if (weights.length === 0) {

            currentWeight.textContent = "-- kg";
            startingWeight.textContent = "-- kg";
            weightChange.textContent = "-- kg";

            weightHistory.innerHTML = "<p>No weight records yet.</p>";

        } else {

            const firstWeight = Number(weights[0].weight);
            const latestWeight = Number(weights[weights.length - 1].weight);

            const change = latestWeight - firstWeight;

            currentWeight.textContent = latestWeight.toFixed(1) + " kg";
            startingWeight.textContent = firstWeight.toFixed(1) + " kg";

            weightChange.textContent =
                (change > 0 ? "+" : "") + change.toFixed(1) + " kg";

            weightHistory.innerHTML = "<h3>Recorded Weights</h3>";

            weights.slice().reverse().forEach(record => {

                const item = document.createElement("div");
                item.className = "weight-history-item";

                const text = document.createElement("span");

                text.textContent =
                    formatDate(record.date) + " — " +
                    Number(record.weight).toFixed(1) + " kg";

                const removeButton = document.createElement("button");

                removeButton.textContent = "Remove";
                removeButton.className = "remove-weight";

                removeButton.addEventListener("click", async function() {

                    if (!confirm("Are you sure you want to remove this record?")) {
                        return;
                    }

                    try {
                        const response = await fetch(
                            WEIGHT_API + record.id + "/",
                            {
                                method: "DELETE",
                                headers: getAuthHeaders()
                            }
                        );

                        if (!response.ok) {
                            throw new Error("Could not remove this weight.");
                        }

                        await loadWeights();

                    } catch (error) {
                        console.error(error);
                        alert("Could not remove this weight.");
                    }

                });

                item.appendChild(text);
                item.appendChild(removeButton);

                weightHistory.appendChild(item);

            });
        }

        // WEIGHT CHART

        const chartCanvas = document.getElementById("weightChart");

        if (chartCanvas && typeof Chart !== "undefined") {

            if (weightChart) {
                weightChart.destroy();
            }

            weightChart = new Chart(chartCanvas, {

                type: "line",

                data: {
                    labels: weights.map(record => formatDate(record.date)),

                    datasets: [{
                        label: "Weight (kg)",
                        data: weights.map(record => Number(record.weight)),
                        borderColor: "#789477",
                        backgroundColor: "rgba(120, 148, 119, 0.15)",
                        borderWidth: 3,
                        tension: 0.3,
                        fill: true
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    scales: {
                        y: {
                            title: {
                                display: true,
                                text: "Weight (kg)"
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: "Date"
                            }
                        }
                    }
                }

            });
        }
    }

    // ADD NEW WEIGHT

    weightForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const weight = parseFloat(weightInput.value);

        if (isNaN(weight) || weight <= 0) {
            alert("Please enter a valid weight.");
            return;
        }

        try {

            const response = await fetch(WEIGHT_API, {

                method: "POST",

                headers: getAuthHeaders(),

                body: JSON.stringify({
                    weight: weight,
                    date: getTodayDate()
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            // UPDATE LOCAL PROFILE

            const savedProfile = JSON.parse(
                localStorage.getItem("userProfile")
            ) || {};

            savedProfile.weight = weight;

            localStorage.setItem(
                "userProfile",
                JSON.stringify(savedProfile)
            );

            weightInput.value = "";

            await loadWeights();

        } catch (error) {

            console.error(error);
            alert("Could not save weight. Please check your login and try again.");

        }

    });

    // LOAD WEIGHT HISTORY

    loadWeights();

}


// PROFILE DROPDOWN

const profileIcon = document.getElementById("profileIcon");
const profileDropdown = document.getElementById("profileDropdown");

if (profileIcon && profileDropdown) {

    profileIcon.addEventListener("click", function() {

        profileDropdown.classList.toggle("show");

        const profile = JSON.parse(
            localStorage.getItem("userProfile")
        ) || {};

        document.getElementById("menuName").textContent =
            profile.name || "--";

        document.getElementById("menuAge").textContent =
            profile.age || "--";

        document.getElementById("menuHeight").textContent =
            profile.height || "--";

        document.getElementById("menuWeight").textContent =
            profile.weight || "--";

    });
}

document.addEventListener("click", function(event) {

    if (
        profileIcon &&
        profileDropdown &&
        !profileIcon.contains(event.target) &&
        !profileDropdown.contains(event.target)
    ) {
        profileDropdown.classList.remove("show");
    }

});


// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navbar = document.querySelector(".navbar");

if (menuToggle && navbar) {
    menuToggle.addEventListener("click", function() {
        navbar.classList.toggle("menu-open");

        menuToggle.textContent = navbar.classList.contains("menu-open")
            ? "×"
            : "☰";
    });
} 
// LOGOUT

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", function() {

        localStorage.removeItem("authToken");
        localStorage.removeItem("userProfile");

        window.location.href = "login.html";

    });
}
// ===============================
// NUTRIPLAN — LIGHT / DARK MODE
// ===============================

(function () {
    function initializeThemeToggle() {
        const navbar = document.querySelector(".navbar");

        if (!navbar || document.getElementById("themeToggle")) return;

        const savedTheme = localStorage.getItem("nutriplanTheme") || "light";

        document.documentElement.setAttribute("data-theme", savedTheme);

        const toggle = document.createElement("button");
        toggle.id = "themeToggle";
        toggle.type = "button";
        toggle.className = "theme-toggle";
        toggle.setAttribute("aria-label", "Switch color theme");

        function updateButton() {
            const isDark =
                document.documentElement.getAttribute("data-theme") === "dark";

            toggle.textContent = isDark ? "☀️" : "🌙";
            toggle.title = isDark ? "Switch to light mode" : "Switch to dark mode";
        }

        toggle.addEventListener("click", function () {
            const currentTheme =
                document.documentElement.getAttribute("data-theme");

            const newTheme = currentTheme === "dark" ? "light" : "dark";

            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("nutriplanTheme", newTheme);

            updateButton();
        });

        navbar.appendChild(toggle);
        updateButton();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeThemeToggle);
    } else {
        initializeThemeToggle();
    }
})();