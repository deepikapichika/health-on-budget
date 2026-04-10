// ========== HELPER FUNCTIONS ==========
function getUserId() {
    return localStorage.getItem('userId');
}

function setUserId(id) {
    localStorage.setItem('userId', id);
}

function getUsername() {
    return localStorage.getItem('username');
}

function setUsername(name) {
    localStorage.setItem('username', name);
}

function clearAuth() {
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    localStorage.removeItem('userExpenses');
    localStorage.removeItem('userBudget');
    localStorage.removeItem('currentNutrition');
    localStorage.removeItem('dietaryPreferences');
    localStorage.removeItem('userHealthData');
    localStorage.removeItem('userAllergies');
}

// ========== BUDGET TRACKER FUNCTIONS ==========
let userExpenses = JSON.parse(localStorage.getItem('userExpenses')) || [];
let userBudget = JSON.parse(localStorage.getItem('userBudget')) || { daily: 200, weekly: 1400, monthly: 6000 };

function updateBudgetDisplay() {
    const totalExpenses = userExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = userBudget.daily - totalExpenses;
    
    const dailyDisplay = document.getElementById('dailyBudgetDisplay');
    const weeklyDisplay = document.getElementById('weeklyBudgetDisplay');
    const monthlyDisplay = document.getElementById('monthlyBudgetDisplay');
    const remainingDisplay = document.getElementById('remainingBudget');
    const expenseList = document.getElementById('expenseList');
    
    if (dailyDisplay) dailyDisplay.innerHTML = `₹${userBudget.daily}`;
    if (weeklyDisplay) weeklyDisplay.innerHTML = `₹${userBudget.weekly}`;
    if (monthlyDisplay) monthlyDisplay.innerHTML = `₹${userBudget.monthly}`;
    if (remainingDisplay) remainingDisplay.innerHTML = `₹${remaining}`;
    
    if (expenseList) {
        if (userExpenses.length === 0) {
            expenseList.innerHTML = '<div class="expense-item empty">No expenses added yet</div>';
        } else {
            expenseList.innerHTML = userExpenses.map(exp => `
                <div class="expense-item">
                    <span>${exp.description || 'Expense'}</span>
                    <span>₹${exp.amount}</span>
                </div>
            `).join('');
        }
    }
    
    localStorage.setItem('userExpenses', JSON.stringify(userExpenses));
    localStorage.setItem('userBudget', JSON.stringify(userBudget));
}

function addExpense(amount, description = 'Expense') {
    if (amount > 0) {
        userExpenses.push({ amount, description, date: new Date() });
        updateBudgetDisplay();
        return true;
    }
    return false;
}

// ========== MEALS DATABASE ==========
const mealsDatabase = {
    vegetarian: [
        { name: "🥗 Sprouts Salad", price: 35, calories: 180, protein: 14, carbs: 25, fats: 5, fiber: 8, tags: ["Vegetarian", "High Protein", "Gluten-Free"] },
        { name: "🍛 Dal Chawal", price: 40, calories: 350, protein: 12, carbs: 55, fats: 8, fiber: 6, tags: ["Vegetarian", "High Protein"] },
        { name: "🥬 Palak Paneer", price: 60, calories: 320, protein: 15, carbs: 15, fats: 18, fiber: 4, tags: ["Vegetarian", "High Protein"] },
        { name: "🍚 Veg Biryani", price: 50, calories: 400, protein: 10, carbs: 65, fats: 12, fiber: 5, tags: ["Vegetarian"] },
        { name: "🥘 Paneer Butter Masala", price: 70, calories: 450, protein: 18, carbs: 20, fats: 22, fiber: 3, tags: ["Vegetarian"] },
        { name: "🍲 Mix Veg Curry", price: 45, calories: 280, protein: 8, carbs: 30, fats: 12, fiber: 6, tags: ["Vegetarian", "Gluten-Free"] }
    ],
    vegan: [
        { name: "🥑 Avocado Toast", price: 45, calories: 250, protein: 8, carbs: 30, fats: 12, fiber: 7, tags: ["Vegan", "Gluten-Free"] },
        { name: "🥗 Chickpea Salad", price: 35, calories: 220, protein: 12, carbs: 30, fats: 8, fiber: 10, tags: ["Vegan", "High Protein"] },
        { name: "🍛 Chana Masala", price: 45, calories: 300, protein: 14, carbs: 40, fats: 10, fiber: 8, tags: ["Vegan", "High Protein"] },
        { name: "🥘 Tofu Curry", price: 65, calories: 350, protein: 16, carbs: 25, fats: 15, fiber: 5, tags: ["Vegan", "High Protein"] }
    ],
    "high protein": [
        { name: "🥚 Egg White Omelette", price: 50, calories: 280, protein: 22, carbs: 8, fats: 15, fiber: 2, tags: ["High Protein", "Gluten-Free"] },
        { name: "🍗 Grilled Chicken", price: 80, calories: 350, protein: 35, carbs: 5, fats: 20, fiber: 0, tags: ["High Protein"] },
        { name: "🥛 Greek Yogurt Bowl", price: 60, calories: 200, protein: 18, carbs: 15, fats: 8, fiber: 3, tags: ["High Protein", "Vegetarian"] },
        { name: "🐟 Tuna Salad", price: 75, calories: 250, protein: 28, carbs: 10, fats: 12, fiber: 2, tags: ["High Protein", "Gluten-Free"] }
    ],
    default: [
        { name: "🥗 Mixed Vegetable Salad", price: 30, calories: 150, protein: 5, carbs: 20, fats: 6, fiber: 5, tags: ["Vegetarian", "Gluten-Free"] },
        { name: "🍚 Rice + Dal", price: 35, calories: 320, protein: 10, carbs: 55, fats: 6, fiber: 4, tags: ["Vegetarian"] },
        { name: "🥪 Veg Sandwich", price: 25, calories: 200, protein: 7, carbs: 30, fats: 7, fiber: 4, tags: ["Vegetarian"] },
        { name: "🍝 Veg Pasta", price: 45, calories: 380, protein: 12, carbs: 50, fats: 14, fiber: 5, tags: ["Vegetarian"] }
    ]
};

// ========== PERSONALIZED MEALS BASED ON USER DATA ==========
function loadMeals() {
    const dietaryPref = localStorage.getItem('dietaryPreferences') || '';
    const userAllergies = JSON.parse(localStorage.getItem('userAllergies')) || [];
    const userBudgetData = JSON.parse(localStorage.getItem('userBudget')) || { daily: 150 };
    
    console.log('Dietary Preferences:', dietaryPref);
    
    let meals = [];
    const dailyBudget = userBudgetData.daily;
    const maxMealPrice = dailyBudget / 3;
    
    // Split dietary preferences (they are stored as comma-separated)
    const dietPrefs = dietaryPref ? dietaryPref.split(',') : [];
    
    // If user selected specific diets, filter meals accordingly
    if (dietPrefs.length > 0 && dietPrefs[0] !== '') {
        dietPrefs.forEach(pref => {
            const trimmedPref = pref.trim();
            
            if (trimmedPref === 'Vegetarian') {
                meals.push(...mealsDatabase.vegetarian);
            } else if (trimmedPref === 'Vegan') {
                meals.push(...mealsDatabase.vegan);
            } else if (trimmedPref === 'High Protein') {
                meals.push(...mealsDatabase['high protein']);
            } else if (trimmedPref === 'Low Carb') {
                const lowCarbMeals = [...mealsDatabase.vegetarian, ...mealsDatabase.vegan, ...mealsDatabase['high protein']]
                    .filter(m => m.carbs < 30);
                meals.push(...lowCarbMeals);
            } else if (trimmedPref === 'Keto') {
                const ketoMeals = [...mealsDatabase.vegetarian, ...mealsDatabase.vegan, ...mealsDatabase['high protein']]
                    .filter(m => m.carbs < 15 && m.fats > 10);
                meals.push(...ketoMeals);
            } else if (trimmedPref === 'Paleo') {
                const paleoMeals = mealsDatabase['high protein'].filter(m => 
                    !m.name.includes('Dairy') && !m.name.includes('Bread') && !m.name.includes('Rice')
                );
                meals.push(...paleoMeals);
            }
        });
        
        meals = [...new Map(meals.map(m => [m.name, m])).values()];
    }
    
    if (meals.length === 0) {
        meals = [...mealsDatabase.default];
        console.log('No matching meals, showing default');
    }
    
    if (userAllergies.length > 0 && !userAllergies.includes('No allergies')) {
        meals = meals.filter(meal => {
            const mealTags = meal.tags.map(t => t.toLowerCase());
            return !userAllergies.some(allergy => 
                mealTags.includes(allergy.toLowerCase()) ||
                meal.name.toLowerCase().includes(allergy.toLowerCase())
            );
        });
    }
    
    meals = meals.filter(meal => meal.price <= maxMealPrice);
    meals.sort((a, b) => (b.protein / b.price) - (a.protein / a.price));
    
    const topMeals = meals.slice(0, 4);
    
    const mealsList = document.getElementById('mealsList');
    if (mealsList) {
        if (topMeals.length === 0) {
            mealsList.innerHTML = '<div class="meal-card">No meals match your criteria. Try adjusting your budget or dietary preferences.</div>';
        } else {
            mealsList.innerHTML = topMeals.map(meal => `
                <div class="meal-card" onclick="selectMeal(${JSON.stringify(meal).replace(/"/g, '&quot;')})">
                    <div class="meal-header">
                        <span class="meal-name">${meal.name}</span>
                        <span class="meal-price">₹${meal.price}</span>
                    </div>
                    <div class="meal-stats">
                        <span>🔥 ${meal.calories} cal</span>
                        <span>💪 ${meal.protein}g protein</span>
                        <span>🍚 ${meal.carbs}g carbs</span>
                    </div>
                    <div class="meal-tags">
                        ${meal.tags.map(tag => `<span class="tag ${tag.toLowerCase().replace(' ', '-')}">${tag}</span>`).join('')}
                    </div>
                </div>
            `).join('');
        }
    }
}

// ========== PERSONALIZED NUTRITION TRACKER ==========
let currentNutrition = JSON.parse(localStorage.getItem('currentNutrition')) || { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };

function updateNutritionDisplay() {
    const healthData = JSON.parse(localStorage.getItem('userHealthData'));
    const proteinTarget = healthData?.dailyProteinNeeds || 45;
    const calorieTarget = healthData?.dailyCalorieNeeds || 2300;
    const carbsTarget = 250;
    const fatsTarget = 55;
    const fiberTarget = 30;
    
    const proteinPercent = Math.min((currentNutrition.protein / proteinTarget) * 100, 100);
    const carbsPercent = Math.min((currentNutrition.carbs / carbsTarget) * 100, 100);
    const fatsPercent = Math.min((currentNutrition.fats / fatsTarget) * 100, 100);
    const fiberPercent = Math.min((currentNutrition.fiber / fiberTarget) * 100, 100);
    const caloriesPercent = Math.min((currentNutrition.calories / calorieTarget) * 100, 100);
    
    const proteinValue = document.getElementById('proteinValue');
    const carbsValue = document.getElementById('carbsValue');
    const fatsValue = document.getElementById('fatsValue');
    const fiberValue = document.getElementById('fiberValue');
    
    if (proteinValue) proteinValue.innerHTML = `${currentNutrition.protein}g / ${proteinTarget}g`;
    if (carbsValue) carbsValue.innerHTML = `${currentNutrition.carbs}g / ${carbsTarget}g`;
    if (fatsValue) fatsValue.innerHTML = `${currentNutrition.fats}g / ${fatsTarget}g`;
    if (fiberValue) fiberValue.innerHTML = `${currentNutrition.fiber}g / ${fiberTarget}g`;
    
    const proteinFill = document.querySelector('.protein-fill');
    const carbsFill = document.querySelector('.carbs-fill');
    const fatsFill = document.querySelector('.fats-fill');
    const fiberFill = document.querySelector('.fiber-fill');
    
    if (proteinFill) proteinFill.style.width = `${proteinPercent}%`;
    if (carbsFill) carbsFill.style.width = `${carbsPercent}%`;
    if (fatsFill) fatsFill.style.width = `${fatsPercent}%`;
    if (fiberFill) fiberFill.style.width = `${fiberPercent}%`;
    
    const circle = document.querySelector('.nutrition-circle svg circle:last-child');
    const text = document.querySelector('.nutrition-circle text');
    if (circle && text) {
        const circumference = 283;
        const offset = circumference - (caloriesPercent / 100) * circumference;
        circle.style.strokeDashoffset = offset;
        text.textContent = `${Math.round(caloriesPercent)}%`;
    }
}

function selectMeal(meal) {
    let currentNutrition = JSON.parse(localStorage.getItem('currentNutrition')) || { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };
    
    currentNutrition.calories += meal.calories;
    currentNutrition.protein += meal.protein;
    currentNutrition.carbs += meal.carbs;
    currentNutrition.fats += meal.fats;
    currentNutrition.fiber += meal.fiber || 0;
    
    localStorage.setItem('currentNutrition', JSON.stringify(currentNutrition));
    updateNutritionDisplay();
    
    const healthData = JSON.parse(localStorage.getItem('userHealthData'));
    const proteinTarget = healthData?.dailyProteinNeeds || 45;
    const calorieTarget = healthData?.dailyCalorieNeeds || 2300;
    
    const mealCard = event?.currentTarget;
    if (mealCard) {
        const originalBg = mealCard.style.background;
        mealCard.style.background = '#e8f5e9';
        setTimeout(() => {
            mealCard.style.background = originalBg;
        }, 500);
    }
    
    alert(`✅ Added ${meal.name} to your daily nutrition!\n\n📊 Nutrition:\n• Calories: ${meal.calories} / ${calorieTarget}\n• Protein: ${meal.protein}g / ${proteinTarget}g\n• Carbs: ${meal.carbs}g\n• Fats: ${meal.fats}g`);
}

// ========== LOAD PERSONALIZED USER DATA ON DASHBOARD ==========
function loadPersonalizedData() {
    const healthData = JSON.parse(localStorage.getItem('userHealthData'));
    
    if (healthData) {
        const heightInMeters = healthData.height / 100;
        const bmi = (healthData.weight / (heightInMeters * heightInMeters)).toFixed(1);
        
        let bmiStatus = '';
        let bmiColor = '#4CAF50';
        if (bmi < 18.5) { bmiStatus = 'Underweight'; bmiColor = '#FF9800'; }
        else if (bmi < 25) { bmiStatus = 'Healthy'; bmiColor = '#4CAF50'; }
        else if (bmi < 30) { bmiStatus = 'Overweight'; bmiColor = '#FF9800'; }
        else { bmiStatus = 'Obese'; bmiColor = '#f44336'; }
        
        const ageEl = document.getElementById('displayAge');
        const heightEl = document.getElementById('displayHeight');
        const weightEl = document.getElementById('displayWeight');
        const bmiEl = document.getElementById('displayBMI');
        const calorieEl = document.getElementById('displayCalorieTarget');
        const proteinEl = document.getElementById('displayProteinTarget');
        
        if (ageEl) ageEl.innerHTML = healthData.age;
        if (heightEl) heightEl.innerHTML = `${healthData.height} cm`;
        if (weightEl) weightEl.innerHTML = `${healthData.weight} kg`;
        if (bmiEl) bmiEl.innerHTML = `${bmi} <span style="color: ${bmiColor};">(${bmiStatus})</span>`;
        if (calorieEl) calorieEl.innerHTML = `${healthData.dailyCalorieNeeds} cal`;
        if (proteinEl) proteinEl.innerHTML = `${healthData.dailyProteinNeeds}g`;
    }
}

// ========== ROUTINES DATABASE ==========
const routinesDatabase = [
    {
        name: "🏃 7 Minute Morning Boost",
        time: "7 min",
        calories: "80 cal",
        difficulty: "beginner",
        exercises: [
            { name: "Jumping Jacks", reps: "30 seconds" },
            { name: "Wall Sit", reps: "30 seconds" },
            { name: "Push-ups", reps: "10 reps" },
            { name: "Squats", reps: "15 reps" },
            { name: "Plank", reps: "30 seconds" },
            { name: "High Knees", reps: "30 seconds" },
            { name: "Lunges", reps: "10 each leg" }
        ]
    },
    {
        name: "⚡ Quick HIIT Session",
        time: "15 min",
        calories: "180 cal",
        difficulty: "intermediate",
        exercises: [
            { name: "High Knees", reps: "45 seconds" },
            { name: "Burpees", reps: "10 reps" },
            { name: "Mountain Climbers", reps: "45 seconds" },
            { name: "Lunges", reps: "12 each leg" },
            { name: "Rest", reps: "15 seconds" },
            { name: "Squat Jumps", reps: "15 reps" },
            { name: "Push-ups", reps: "12 reps" }
        ]
    },
    {
        name: "💺 Desk Break Stretch",
        time: "5 min",
        calories: "30 cal",
        difficulty: "beginner",
        exercises: [
            { name: "Neck Rolls", reps: "10 each side" },
            { name: "Shoulder Shrugs", reps: "15 reps" },
            { name: "Seated Twist", reps: "10 each side" },
            { name: "Wrist Stretches", reps: "15 seconds" },
            { name: "Ankle Rotations", reps: "10 each side" },
            { name: "Deep Breathing", reps: "5 breaths" }
        ]
    },
    {
        name: "💪 Core Strength Builder",
        time: "12 min",
        calories: "120 cal",
        difficulty: "pro",
        exercises: [
            { name: "Crunches", reps: "20 reps" },
            { name: "Leg Raises", reps: "15 reps" },
            { name: "Russian Twists", reps: "20 reps" },
            { name: "Bicycle Crunches", reps: "20 reps" },
            { name: "Plank Hold", reps: "45 seconds" },
            { name: "Side Plank", reps: "30 seconds each side" },
            { name: "Mountain Climbers", reps: "30 seconds" }
        ]
    }
];

function loadRoutines() {
    const routinesList = document.getElementById('routinesList');
    if (routinesList) {
        routinesList.innerHTML = routinesDatabase.map((routine, index) => `
            <div class="routine-card">
                <div class="routine-header">
                    <span class="routine-name">${routine.name}</span>
                    <button class="play-btn" data-routine="${index}">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
                <div class="routine-details">
                    <span>⏱️ ${routine.time}</span>
                    <span>🔥 ${routine.calories}</span>
                </div>
                <span class="difficulty ${routine.difficulty}">${routine.difficulty}</span>
            </div>
        `).join('');
        
        document.querySelectorAll('.play-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const routineIndex = parseInt(btn.dataset.routine);
                showExerciseModal(routineIndex);
            });
        });
    }
}

function showExerciseModal(routineIndex) {
    const routine = routinesDatabase[routineIndex];
    const modal = document.getElementById('exerciseModal');
    const title = document.getElementById('exerciseTitle');
    const details = document.getElementById('exerciseDetails');
    
    if (modal && title && details) {
        title.innerHTML = `<i class="fas fa-dumbbell"></i> ${routine.name}`;
        details.innerHTML = `
            <div style="margin-bottom: 1rem; padding: 1rem; background: #f0f2f5; border-radius: 12px;">
                <p>⏱️ <strong>Duration:</strong> ${routine.time}</p>
                <p>🔥 <strong>Calories Burn:</strong> ${routine.calories}</p>
                <p>📊 <strong>Difficulty:</strong> <span class="difficulty ${routine.difficulty}">${routine.difficulty}</span></p>
            </div>
            <h4 style="margin-bottom: 0.5rem;">📋 Exercises:</h4>
            ${routine.exercises.map(ex => `
                <div class="exercise-item">
                    <span class="exercise-name">${ex.name}</span>
                    <span class="exercise-reps">${ex.reps}</span>
                </div>
            `).join('')}
            <div style="margin-top: 1rem; padding: 1rem; background: #e8f5e9; border-radius: 12px;">
                <p>💡 <strong>Tip:</strong> Stay hydrated and listen to your body. Start slow and increase intensity gradually!</p>
            </div>
        `;
        modal.style.display = 'flex';
    }
}

// ========== WEEKLY CALENDAR FUNCTIONS ==========
function loadWeeklyCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    if (!calendarGrid) return;
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    
    const nutritionHistory = JSON.parse(localStorage.getItem('nutritionHistory')) || {};
    const healthData = JSON.parse(localStorage.getItem('userHealthData'));
    const calorieTarget = healthData?.dailyCalorieNeeds || 2300;
    
    let calendarHtml = '';
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = days[date.getDay()];
        const dayDate = date.getDate();
        
        const dayData = nutritionHistory[dateStr];
        let statusClass = '';
        let statusTitle = 'No data recorded';
        
        if (dayData) {
            const caloriePercent = (dayData.calories / calorieTarget) * 100;
            if (caloriePercent >= 80) {
                statusClass = 'good';
                statusTitle = `Good day! ${Math.round(caloriePercent)}% of target`;
            } else if (caloriePercent >= 50) {
                statusClass = 'average';
                statusTitle = `Average day: ${Math.round(caloriePercent)}% of target`;
            } else {
                statusClass = 'below';
                statusTitle = `Below target: ${Math.round(caloriePercent)}% of target`;
            }
        }
        
        calendarHtml += `
            <div class="calendar-day ${statusClass}" onclick="showDayDetails('${dateStr}')" title="${statusTitle}">
                <div class="day-name">${dayName}</div>
                <div class="day-date">${dayDate}</div>
            </div>
        `;
    }
    calendarGrid.innerHTML = calendarHtml;
}

function saveDailyNutrition() {
    const currentNutrition = JSON.parse(localStorage.getItem('currentNutrition')) || { calories: 0, protein: 0, carbs: 0, fats: 0 };
    const healthData = JSON.parse(localStorage.getItem('userHealthData'));
    const today = new Date().toISOString().split('T')[0];
    const nutritionHistory = JSON.parse(localStorage.getItem('nutritionHistory')) || {};
    
    nutritionHistory[today] = {
        calories: currentNutrition.calories,
        protein: currentNutrition.protein,
        carbs: currentNutrition.carbs,
        fats: currentNutrition.fats,
        calorieTarget: healthData?.dailyCalorieNeeds || 2300,
        proteinTarget: healthData?.dailyProteinNeeds || 45,
        date: today
    };
    
    localStorage.setItem('nutritionHistory', JSON.stringify(nutritionHistory));
}

function showDayDetails(dateStr) {
    const nutritionHistory = JSON.parse(localStorage.getItem('nutritionHistory')) || {};
    const dayData = nutritionHistory[dateStr];
    
    if (dayData) {
        alert(`📊 Nutrition for ${dateStr}:\n\n• Calories: ${dayData.calories} / ${dayData.calorieTarget}\n• Protein: ${dayData.protein}g / ${dayData.proteinTarget}g\n• Carbs: ${dayData.carbs}g\n• Fats: ${dayData.fats}g`);
    } else {
        alert(`No data recorded for ${dateStr}. Add meals to track your nutrition!`);
    }
}

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // ========== STEPS PAGE ==========
    if (document.querySelector('.steps-container')) {
        console.log('Steps page detected');
        
        let currentStep = 1;
        let userData = {
            age: '',
            height: '',
            weight: '',
            gender: '',
            workoutFrequency: '',
            dietaryPreferences: [],
            allergies: [],
            location: '',
            budget: { daily: 150, weekly: 1050, monthly: 4500 },
            dailyCalorieNeeds: 0,
            dailyProteinNeeds: 0
        };
        
        const ageInput = document.getElementById('userAge');
        const heightInput = document.getElementById('userHeight');
        const weightInput = document.getElementById('userWeight');
        const genderSelect = document.getElementById('userGender');
        const personalInfoNext = document.getElementById('personalInfoNext');
        
        function calculateCalorieNeeds(age, height, weight, gender) {
            let bmr;
            if (gender === 'male') {
                bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
            } else {
                bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
            }
            return Math.round(bmr * 1.55);
        }
        
        function calculateProteinNeeds(weight) {
            return Math.round(weight * 1.6);
        }
        
        function validatePersonalInfo() {
            const age = ageInput?.value;
            const height = heightInput?.value;
            const weight = weightInput?.value;
            const gender = genderSelect?.value;
            
            const isValid = age && height && weight && gender && 
                           age >= 2 && age <= 30 && 
                           height >= 50 && height <= 250 &&
                           weight >= 10 && weight <= 200;
            
            if (personalInfoNext) personalInfoNext.disabled = !isValid;
            
            if (isValid) {
                userData.age = parseInt(age);
                userData.height = parseInt(height);
                userData.weight = parseInt(weight);
                userData.gender = gender;
                userData.dailyCalorieNeeds = calculateCalorieNeeds(userData.age, userData.height, userData.weight, userData.gender);
                userData.dailyProteinNeeds = calculateProteinNeeds(userData.weight);
            }
        }
        
        if (ageInput) ageInput.addEventListener('input', validatePersonalInfo);
        if (heightInput) heightInput.addEventListener('input', validatePersonalInfo);
        if (weightInput) weightInput.addEventListener('input', validatePersonalInfo);
        if (genderSelect) genderSelect.addEventListener('change', validatePersonalInfo);
        
        function updateProgress() {
            const progress = ((currentStep - 1) / 5) * 100;
            const progressFill = document.getElementById('progressFill');
            if (progressFill) progressFill.style.width = `${progress}%`;
            
            document.querySelectorAll('.step-indicator').forEach((ind, idx) => {
                if (idx + 1 < currentStep) {
                    ind.classList.add('completed');
                    ind.classList.remove('active');
                } else if (idx + 1 === currentStep) {
                    ind.classList.add('active');
                    ind.classList.remove('completed');
                } else {
                    ind.classList.remove('active', 'completed');
                }
            });
        }
        
        function showStep(step) {
            document.querySelectorAll('.step-content').forEach(content => {
                content.classList.remove('active');
            });
            const targetContent = document.querySelector(`.step-content[data-step="${step}"]`);
            if (targetContent) targetContent.classList.add('active');
            currentStep = step;
            updateProgress();
        }
        
        const workoutOptions = document.querySelectorAll('[data-step="1"] .option-card');
        workoutOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                workoutOptions.forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                userData.workoutFrequency = opt.dataset.value;
                const nextBtn = document.querySelector('[data-step="1"] .btn-next');
                if (nextBtn) nextBtn.disabled = false;
            });
        });
        
        const dietOptions = document.querySelectorAll('[data-step="2"] .option-card');
        dietOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                opt.classList.toggle('selected');
                const value = opt.dataset.value;
                if (opt.classList.contains('selected')) {
                    if (!userData.dietaryPreferences.includes(value)) {
                        userData.dietaryPreferences.push(value);
                    }
                } else {
                    userData.dietaryPreferences = userData.dietaryPreferences.filter(v => v !== value);
                }
                const nextBtn = document.querySelector('[data-step="2"] .btn-next');
                if (nextBtn) nextBtn.disabled = userData.dietaryPreferences.length === 0;
                localStorage.setItem('dietaryPreferences', userData.dietaryPreferences.join(','));
            });
        });
        
        const allergyOptions = document.querySelectorAll('[data-step="3"] .option-card');
        allergyOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                opt.classList.toggle('selected');
                const value = opt.dataset.value;
                if (opt.classList.contains('selected')) {
                    if (value === 'No allergies') {
                        allergyOptions.forEach(o => {
                            if (o.dataset.value !== 'No allergies') {
                                o.classList.remove('selected');
                                userData.allergies = userData.allergies.filter(v => v !== o.dataset.value);
                            }
                        });
                        userData.allergies = ['No allergies'];
                    } else {
                        if (userData.allergies.includes('No allergies')) {
                            userData.allergies = userData.allergies.filter(v => v !== 'No allergies');
                            const noAllergyOpt = document.querySelector('[data-step="3"] .option-card[data-value="No allergies"]');
                            if (noAllergyOpt) noAllergyOpt.classList.remove('selected');
                        }
                        if (!userData.allergies.includes(value)) {
                            userData.allergies.push(value);
                        }
                    }
                } else {
                    userData.allergies = userData.allergies.filter(v => v !== value);
                }
                localStorage.setItem('userAllergies', JSON.stringify(userData.allergies));
            });
        });
        
        const locationInput = document.getElementById('location');
        const locationNext = document.getElementById('locationNext');
        
        if (locationInput) {
            locationInput.addEventListener('input', () => {
                if (locationNext) locationNext.disabled = !locationInput.value.trim();
                if (locationInput.value.trim()) {
                    userData.location = locationInput.value.trim();
                }
            });
        }
        
        const cityChips = document.querySelectorAll('.city-chip');
        cityChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const city = chip.dataset.city;
                if (locationInput) {
                    locationInput.value = city;
                    if (locationNext) locationNext.disabled = false;
                    userData.location = city;
                }
            });
        });
        
        const dailyBudget = document.getElementById('dailyBudget');
        const weeklyBudget = document.getElementById('weeklyBudget');
        const monthlyBudget = document.getElementById('monthlyBudget');
        const budgetSlider = document.getElementById('budgetSlider');
        
        function updateBudgetCalculations(daily) {
            const weekly = daily * 7;
            const monthly = daily * 30;
            if (weeklyBudget) weeklyBudget.value = weekly;
            if (monthlyBudget) monthlyBudget.value = monthly;
            userData.budget = { daily, weekly, monthly };
        }
        
        if (dailyBudget) {
            dailyBudget.addEventListener('input', () => {
                const daily = parseInt(dailyBudget.value) || 0;
                if (budgetSlider) budgetSlider.value = daily;
                updateBudgetCalculations(daily);
            });
        }
        
        if (budgetSlider) {
            budgetSlider.addEventListener('input', () => {
                const value = parseInt(budgetSlider.value);
                if (dailyBudget) dailyBudget.value = value;
                updateBudgetCalculations(value);
            });
        }
        
        const quickBudgetBtns = document.querySelectorAll('.quick-budget-btn');
        quickBudgetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.dataset.amount);
                if (dailyBudget) dailyBudget.value = amount;
                if (budgetSlider) budgetSlider.value = amount;
                updateBudgetCalculations(amount);
            });
        });
        
        updateBudgetCalculations(150);
        
        document.querySelectorAll('.btn-next').forEach(btn => {
            btn.addEventListener('click', () => {
                if (currentStep < 5) {
                    if (currentStep === 4 && locationInput) {
                        userData.location = locationInput.value;
                    }
                    showStep(currentStep + 1);
                }
            });
        });
        
        document.querySelectorAll('.btn-back').forEach(btn => {
            btn.addEventListener('click', () => {
                if (currentStep > 1) {
                    showStep(currentStep - 1);
                }
            });
        });
        
        const completeBtn = document.getElementById('completeBtn');
        if (completeBtn) {
            completeBtn.addEventListener('click', async () => {
                const daily = parseInt(dailyBudget?.value) || 150;
                updateBudgetCalculations(daily);
                
                if (!userData.age || !userData.height || !userData.weight || !userData.gender) {
                    alert('Please complete your personal information in Step 1 (Age, Height, Weight, Gender)');
                    showStep(1);
                    return;
                }
                
                if (!userData.workoutFrequency) {
                    alert('Please select how often you work out');
                    showStep(2);
                    return;
                }
                
                if (userData.dietaryPreferences.length === 0) {
                    alert('Please select at least one dietary preference');
                    showStep(3);
                    return;
                }
                
                if (!userData.location) {
                    alert('Please enter your location');
                    showStep(4);
                    return;
                }
                
                localStorage.setItem('dietaryPreferences', userData.dietaryPreferences.join(','));
                localStorage.setItem('userAllergies', JSON.stringify(userData.allergies));
                localStorage.setItem('userBudget', JSON.stringify(userData.budget));
                localStorage.setItem('userHealthData', JSON.stringify({
                    age: userData.age,
                    height: userData.height,
                    weight: userData.weight,
                    gender: userData.gender,
                    dailyCalorieNeeds: userData.dailyCalorieNeeds,
                    dailyProteinNeeds: userData.dailyProteinNeeds
                }));
                
                const originalText = completeBtn.innerHTML;
                completeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
                completeBtn.disabled = true;
                
                try {
                    const response = await fetch('/api/save-profile', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            userId: parseInt(getUserId()),
                            age: userData.age,
                            height: userData.height,
                            weight: userData.weight,
                            gender: userData.gender,
                            dailyCalorieNeeds: userData.dailyCalorieNeeds,
                            dailyProteinNeeds: userData.dailyProteinNeeds,
                            workoutFrequency: userData.workoutFrequency,
                            dietaryPreferences: userData.dietaryPreferences,
                            allergies: userData.allergies,
                            location: userData.location,
                            budget: userData.budget
                        })
                    });
                    
                    const data = await response.json();
                    if (data.success) {
                        window.location.href = '/dashboard';
                    } else {
                        alert('Error saving profile. Please try again.');
                        completeBtn.innerHTML = originalText;
                        completeBtn.disabled = false;
                    }
                } catch (error) {
                    console.error('Error:', error);
                    alert('Failed to save profile. Make sure server is running.');
                    completeBtn.innerHTML = originalText;
                    completeBtn.disabled = false;
                }
            });
        }
        
        updateProgress();
        console.log('Steps page initialized');
    }
    
    // ========== REGISTRATION PAGE ==========
    if (document.getElementById('registerForm')) {
        console.log('Registration page detected');
        
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = document.getElementById(btn.dataset.target);
                if (target) {
                    const type = target.type === 'password' ? 'text' : 'password';
                    target.type = type;
                    const icon = btn.querySelector('i');
                    if (icon) {
                        icon.classList.toggle('fa-eye');
                        icon.classList.toggle('fa-eye-slash');
                    }
                }
            });
        });
        
        document.getElementById('registerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const termsCheckbox = document.getElementById('termsCheckbox');
            
            if (!username || !email || !password || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }
            
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }
            
            if (password.length < 6) {
                alert('Password must be at least 6 characters long');
                return;
            }
            
            if (termsCheckbox && !termsCheckbox.checked) {
                alert('Please agree to the Terms of Service');
                return;
            }
            
            try {
                const response = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    setUserId(data.userId);
                    setUsername(username);
                    window.location.href = '/steps';
                } else {
                    alert(data.error || 'Registration failed');
                }
            } catch (error) {
                alert('Registration failed. Please make sure server is running.');
            }
        });
        
        const modal = document.getElementById('loginModal');
        const showLoginBtn = document.getElementById('showLogin');
        const closeModal = document.querySelector('.close-modal');
        
        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (modal) modal.style.display = 'flex';
            });
        }
        
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                if (modal) modal.style.display = 'none';
            });
        }
        
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                
                try {
                    const response = await fetch('/api/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password })
                    });
                    
                    const data = await response.json();
                    
                    if (data.success) {
                        setUserId(data.userId);
                        setUsername(data.username);
                        
                        const profileRes = await fetch(`/api/profile/${data.userId}`);
                        const profileData = await profileRes.json();
                        
                        if (profileData.profile && profileData.profile.age) {
                            const profile = profileData.profile;
                            localStorage.setItem('dietaryPreferences', profile.dietaryPreferences?.join(',') || '');
                            localStorage.setItem('userAllergies', JSON.stringify(profile.allergies || []));
                            localStorage.setItem('userBudget', JSON.stringify(profile.budget || { daily: 150, weekly: 1050, monthly: 4500 }));
                            localStorage.setItem('userHealthData', JSON.stringify({
                                age: profile.age,
                                height: profile.height,
                                weight: profile.weight,
                                gender: profile.gender,
                                dailyCalorieNeeds: profile.dailyCalorieNeeds,
                                dailyProteinNeeds: profile.dailyProteinNeeds
                            }));
                            window.location.href = '/dashboard';
                        } else {
                            window.location.href = '/steps';
                        }
                    } else {
                        alert('Invalid credentials');
                    }
                } catch (error) {
                    console.error('Login error:', error);
                    alert('Login failed');
                }
            });
        }
        
        window.onclick = (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        };
    }
    
    // ========== DASHBOARD PAGE ==========
    if (document.querySelector('.dashboard-container')) {
        console.log('Dashboard page detected');
        
        const userId = getUserId();
        const username = getUsername();
        
        if (!userId) {
            window.location.href = '/';
        }
        
        const greetingElement = document.getElementById('userGreeting');
        if (greetingElement) {
            greetingElement.innerHTML = `<i class="fas fa-user-circle"></i> Welcome, ${username || 'User'}!`;
        }
        
        const savedBudget = localStorage.getItem('userBudget');
        if (savedBudget) {
            userBudget = JSON.parse(savedBudget);
            updateBudgetDisplay();
        }
        
        loadMeals();
        loadRoutines();
        updateNutritionDisplay();
        loadPersonalizedData();
        loadWeeklyCalendar();  // ADDED: Load weekly calendar
        
        document.querySelectorAll('.expense-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.dataset.amount);
                addExpense(amount);
            });
        });
        
        const addCustomBtn = document.getElementById('addCustomExpense');
        const customAmount = document.getElementById('customAmount');
        if (addCustomBtn && customAmount) {
            addCustomBtn.addEventListener('click', () => {
                const amount = parseInt(customAmount.value);
                if (amount > 0) {
                    addExpense(amount, 'Custom expense');
                    customAmount.value = '';
                } else {
                    alert('Please enter a valid amount');
                }
            });
        }
        
        const closeModalBtn = document.querySelector('.exercise-close');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                const modal = document.getElementById('exerciseModal');
                if (modal) modal.style.display = 'none';
            });
        }
        
        window.onclick = (e) => {
            const modal = document.getElementById('exerciseModal');
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        };
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                saveDailyNutrition();  // ADDED: Save nutrition before logout
                clearAuth();
                window.location.href = '/';
            });
        }
        
        // ADDED: Save nutrition when page is closed/refreshed
        window.addEventListener('beforeunload', function() {
            saveDailyNutrition();
        });
    }
    
    // ========== CONTACT FORM ==========
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Thank you for your message! We will get back to you soon.');
            e.target.reset();
        });
    }
    
    // ========== MOBILE MENU TOGGLE ==========
    const menuIcon = document.querySelector('.menu-icon');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuIcon && navLinks) {
        menuIcon.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // ========== RECIPES PAGE FUNCTIONS ==========
    if (document.querySelector('.recipes-page')) {
        let currentMeal = 'breakfast';
        
        async function loadRecipes() {
            const userId = getUserId();
            if (!userId) return;
            
            try {
                const response = await fetch(`/api/recipes?mealType=${currentMeal}&userId=${userId}`);
                const data = await response.json();
                
                if (data.success) {
                    displayRecipes(data.recipes);
                }
            } catch (error) {
                console.error('Error loading recipes:', error);
                const grid = document.getElementById('recipesGrid');
                if (grid) grid.innerHTML = '<div style="text-align: center;">Error loading recipes. Please try again.</div>';
            }
        }
        
        function displayRecipes(recipes) {
            const grid = document.getElementById('recipesGrid');
            if (!grid) return;
            
            if (recipes.length === 0) {
                grid.innerHTML = '<div style="text-align: center; grid-column: 1/-1;">No recipes match your criteria. Try adjusting your preferences or age group.</div>';
                return;
            }
            
            grid.innerHTML = recipes.map(recipe => `
                <div class="recipe-card" onclick="showRecipeModal('${recipe._id}')">
                    <div class="recipe-card-content">
                        <div class="recipe-name">${recipe.name}</div>
                        <div class="recipe-meta">
                            <span>⏱️ ${recipe.prepTime}</span>
                            <span>🔥 ${recipe.calories} cal</span>
                            <span>💪 ${recipe.protein}g protein</span>
                        </div>
                        <div class="recipe-tags">
                            ${recipe.dietaryTags.slice(0, 3).map(tag => `<span class="recipe-badge">${tag}</span>`).join('')}
                        </div>
                        <div class="recipe-footer">
                            <span class="recipe-price">💰 ₹${recipe.totalCost}</span>
                            <button class="view-btn">View Recipe →</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
        
        window.showRecipeModal = async function(recipeId) {
            try {
                const response = await fetch(`/api/recipe/${recipeId}`);
                const data = await response.json();
                const recipe = data.recipe;
                
                const modal = document.getElementById('recipeModal');
                const title = document.getElementById('recipeTitle');
                const details = document.getElementById('recipeDetails');
                
                if (modal && title && details) {
                    title.innerHTML = `<i class="fas fa-utensils"></i> ${recipe.name}`;
                    details.innerHTML = `
                        <div style="margin-bottom: 1rem; padding: 1rem; background: #f0f2f5; border-radius: 12px;">
                            <p>⏱️ <strong>Prep Time:</strong> ${recipe.prepTime}</p>
                            <p>🔥 <strong>Calories:</strong> ${recipe.calories} cal</p>
                            <p>💪 <strong>Protein:</strong> ${recipe.protein}g | 🍚 Carbs: ${recipe.carbs}g</p>
                            <p>💰 <strong>Estimated Cost:</strong> ₹${recipe.totalCost}</p>
                            <p>📊 <strong>Difficulty:</strong> ${recipe.difficulty}</p>
                        </div>
                        
                        <h4>🛒 Ingredients:</h4>
                        <ul class="ingredients-list">
                            ${recipe.ingredients.map(ing => `<li>${ing.amount} ${ing.name} - ₹${ing.cost}</li>`).join('')}
                        </ul>
                        
                        <h4>📋 Steps to Prepare:</h4>
                        <ol class="steps-list">
                            ${recipe.steps.map(step => `<li>${step}</li>`).join('')}
                        </ol>
                        
                        <div style="margin-top: 1rem; padding: 1rem; background: #e8f5e9; border-radius: 12px;">
                            <p>💡 <strong>Health Tip:</strong> This meal is ${recipe.dietaryTags.join(', ')}. Perfect for your dietary needs!</p>
                        </div>
                        
                        <button onclick="addRecipeToDay(${JSON.stringify(recipe).replace(/"/g, '&quot;')})" style="width: 100%; margin-top: 1rem; padding: 0.75rem; background: #4CAF50; color: white; border: none; border-radius: 40px; cursor: pointer;">
                            📋 Add to My Day
                        </button>
                    `;
                    modal.style.display = 'flex';
                }
            } catch (error) {
                console.error('Error loading recipe:', error);
                alert('Error loading recipe details');
            }
        };
        
        window.addRecipeToDay = function(recipe) {
            let currentNutrition = JSON.parse(localStorage.getItem('currentNutrition')) || { calories: 0, protein: 0, carbs: 0, fats: 0 };
            currentNutrition.calories += recipe.calories;
            currentNutrition.protein += recipe.protein;
            currentNutrition.carbs += recipe.carbs;
            currentNutrition.fats += recipe.fats;
            localStorage.setItem('currentNutrition', JSON.stringify(currentNutrition));
            
            alert(`✅ Added ${recipe.name} to your daily nutrition!\n\n📊 Added: ${recipe.calories} calories, ${recipe.protein}g protein`);
            
            const modal = document.getElementById('recipeModal');
            if (modal) modal.style.display = 'none';
        };
        
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMeal = btn.dataset.meal;
                loadRecipes();
            });
        });
        
        const recipeClose = document.querySelector('.recipe-close');
        if (recipeClose) {
            recipeClose.addEventListener('click', () => {
                document.getElementById('recipeModal').style.display = 'none';
            });
        }
        
        loadRecipes();
    }
    
    // ========== STORES PAGE FUNCTIONS ==========
    if (document.querySelector('.stores-page')) {
        console.log('Stores page detected');
        
        async function loadStores() {
            const userId = getUserId();
            if (!userId) return;
            
            try {
                const profileRes = await fetch(`/api/profile/${userId}`);
                const profileData = await profileRes.json();
                const location = profileData.profile?.location || 'hyderabad';
                console.log('User location:', location);
                
                const response = await fetch(`/api/restaurants?city=${location.toLowerCase()}`);
                const data = await response.json();
                console.log('Stores API response:', data);
                
                if (data.success && data.restaurants) {
                    displayStores(data.restaurants);
                } else {
                    const grid = document.getElementById('storesGrid');
                    if (grid) grid.innerHTML = '<div style="text-align: center; padding: 2rem;">No stores found in your area.</div>';
                }
            } catch (error) {
                console.error('Error loading stores:', error);
                const grid = document.getElementById('storesGrid');
                if (grid) grid.innerHTML = '<div style="text-align: center; padding: 2rem; color: red;">Error loading stores. Please try again.</div>';
            }
        }
        
        function displayStores(stores) {
            const grid = document.getElementById('storesGrid');
            if (!grid) return;
            
            console.log('Displaying', stores.length, 'stores');
            
            if (stores.length === 0) {
                grid.innerHTML = '<div style="text-align: center; padding: 2rem;">No grocery stores found in your area. Try changing your location in profile.</div>';
                return;
            }
            
            grid.innerHTML = stores.map(store => `
                <div class="store-card">
                    <div class="store-card-content">
                        <div class="store-name">🛒 ${store.name}</div>
                        <div class="store-meta">
                            <span>📍 ${store.distance || 'N/A'}</span>
                            <span>⭐ ${store.rating}/5</span>
                            <span>💰 ${store.priceRange || 'budget'}</span>
                        </div>
                        <div class="store-address">${store.address || 'Address not available'}</div>
                        <div class="store-footer">
                            <span>🕒 ${store.openingHours || 'N/A'}</span>
                            <span>🚚 ${store.deliveryAvailable ? 'Delivery Available' : 'Pickup Only'}</span>
                            <button class="menu-btn" onclick="showStoreMenu('${store._id}')">View Items →</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
        
        window.showStoreMenu = async function(storeId) {
            try {
                const response = await fetch(`/api/restaurant/${storeId}`);
                const data = await response.json();
                const store = data.restaurant;
                
                const modal = document.getElementById('menuModal');
                const title = document.getElementById('menuTitle');
                const details = document.getElementById('menuDetails');
                
                if (modal && title && details) {
                    title.innerHTML = `<i class="fas fa-store"></i> ${store.name} - Available Items`;
                    details.innerHTML = `
                        <div style="margin-bottom: 1rem; padding: 1rem; background: #f0f2f5; border-radius: 12px;">
                            <p>📍 ${store.address || 'Address not available'}</p>
                            <p>🕒 ${store.openingHours || 'N/A'}</p>
                            <p>⭐ Rating: ${store.rating}/5 | 🚚 Delivery: ${store.deliveryAvailable ? 'Yes' : 'No'}</p>
                        </div>
                        <h4>🛒 Available Items:</h4>
                        ${store.menu && store.menu.length > 0 ? store.menu.map(item => `
                            <div class="menu-item">
                                <div>
                                    <div class="menu-item-name">${item.name}</div>
                                    <div style="font-size: 0.7rem; color: #666;">${item.calories} cal | ${item.protein}g protein</div>
                                    <div style="font-size: 0.7rem; color: #888;">${item.dietaryTags?.join(', ') || 'N/A'}</div>
                                </div>
                                <div class="menu-item-price">₹${item.price}</div>
                            </div>
                        `).join('') : '<div style="text-align: center; padding: 1rem;">No items available</div>'}
                        <div style="margin-top: 1rem; padding: 1rem; background: #e8f5e9; border-radius: 12px;">
                            <p>💡 <strong>Shopping Tip:</strong> Buying in bulk can save you up to 30% on your monthly food budget!</p>
                        </div>
                    `;
                    modal.style.display = 'flex';
                }
            } catch (error) {
                console.error('Error loading menu:', error);
                alert('Error loading store items');
            }
        };
        
        const menuClose = document.querySelector('.menu-close');
        if (menuClose) {
            menuClose.addEventListener('click', () => {
                document.getElementById('menuModal').style.display = 'none';
            });
        }
        
        loadStores();
    }
    
    // ========== PROFILE PAGE FUNCTIONS ==========
    if (document.querySelector('.profile-page')) {
        let currentEditType = '';
        
        async function loadProfile() {
            const userId = getUserId();
            const username = getUsername();
            
            if (!userId) {
                window.location.href = '/';
                return;
            }
            
            try {
                const profileRes = await fetch(`/api/profile/${userId}`);
                const profileData = await profileRes.json();
                const profile = profileData.profile;
                
                document.getElementById('profileName').innerHTML = username || 'User';
                document.getElementById('profileEmail').innerHTML = '-';
                document.getElementById('profileMemberSince').innerHTML = `Member since ${new Date().getFullYear()}`;
                
                if (profile) {
                    document.getElementById('displayFullName').innerHTML = username || '-';
                    document.getElementById('displayEmail').innerHTML = '-';
                    document.getElementById('displayAge').innerHTML = profile.age || '-';
                    document.getElementById('displayGender').innerHTML = profile.gender || '-';
                    document.getElementById('displayHeight').innerHTML = profile.height ? `${profile.height} cm` : '-';
                    document.getElementById('displayWeight').innerHTML = profile.weight ? `${profile.weight} kg` : '-';
                    document.getElementById('displayLocation').innerHTML = profile.location || '-';
                    
                    if (profile.height && profile.weight) {
                        const heightM = profile.height / 100;
                        const bmi = (profile.weight / (heightM * heightM)).toFixed(1);
                        let bmiStatus = '';
                        if (bmi < 18.5) bmiStatus = 'Underweight';
                        else if (bmi < 25) bmiStatus = 'Healthy';
                        else if (bmi < 30) bmiStatus = 'Overweight';
                        else bmiStatus = 'Obese';
                        document.getElementById('displayBMI').innerHTML = `${bmi} (${bmiStatus})`;
                    }
                    
                    document.getElementById('displayFitnessGoal').innerHTML = calculateFitnessGoal(profile);
                    document.getElementById('displayWorkout').innerHTML = profile.workoutFrequency || '-';
                    document.getElementById('displayCalories').innerHTML = profile.dailyCalorieNeeds ? `${profile.dailyCalorieNeeds} cal` : '-';
                    document.getElementById('displayProtein').innerHTML = profile.dailyProteinNeeds ? `${profile.dailyProteinNeeds}g` : '-';
                    document.getElementById('displayDiet').innerHTML = profile.dietaryPreferences?.join(', ') || '-';
                    document.getElementById('displayAllergies').innerHTML = profile.allergies?.join(', ') || 'None';
                    document.getElementById('displayDailyBudget').innerHTML = profile.budget?.daily ? `₹${profile.budget.daily}` : '-';
                    document.getElementById('displayWeeklyBudget').innerHTML = profile.budget?.weekly ? `₹${profile.budget.weekly}` : '-';
                    document.getElementById('displayMonthlyBudget').innerHTML = profile.budget?.monthly ? `₹${profile.budget.monthly}` : '-';
                }
            } catch (error) {
                console.error('Error loading profile:', error);
            }
        }
        
        function calculateFitnessGoal(profile) {
            if (profile.weight && profile.height) {
                const heightM = profile.height / 100;
                const bmi = profile.weight / (heightM * heightM);
                if (bmi < 18.5) return 'Gain Weight';
                if (bmi < 25) return 'Maintain Weight';
                return 'Lose Weight';
            }
            return 'Not set';
        }
        
        window.openEditModal = function(type) {
            currentEditType = type;
            const modal = document.getElementById('editModal');
            const title = document.getElementById('modalTitle');
            const fieldsDiv = document.getElementById('editFormFields');
            
            if (type === 'personal') {
                title.innerHTML = 'Edit Personal Information';
                fieldsDiv.innerHTML = `
                    <div class="input-group"><label>Full Name</label><input type="text" id="editName"></div>
                    <div class="input-group"><label>Phone Number</label><input type="tel" id="editPhone"></div>
                    <div class="input-group"><label>Age</label><input type="number" id="editAge" min="2" max="30"></div>
                    <div class="input-group"><label>Gender</label><select id="editGender"><option value="">Select</option><option value="male">Male</option><option value="female">Female</option></select></div>
                    <div class="input-group"><label>Height (cm)</label><input type="number" id="editHeight" min="50" max="250"></div>
                    <div class="input-group"><label>Weight (kg)</label><input type="number" id="editWeight" min="10" max="200"></div>
                    <div class="input-group"><label>Location</label><input type="text" id="editLocation"></div>
                `;
            } else if (type === 'health') {
                title.innerHTML = 'Edit Health Preferences';
                fieldsDiv.innerHTML = `
                    <div class="input-group"><label>Workout Frequency</label><select id="editWorkout"><option value="">Select</option><option value="daily">Daily</option><option value="4-6 times">4-6 times/week</option><option value="2-3 times">2-3 times/week</option><option value="once a week">Once a week</option><option value="rarely">Rarely</option></select></div>
                    <div class="input-group"><label>Dietary Preferences</label><select id="editDiet" multiple><option value="Vegetarian">Vegetarian</option><option value="Vegan">Vegan</option><option value="High Protein">High Protein</option><option value="Low Carb">Low Carb</option></select><small>Hold Ctrl to select multiple</small></div>
                    <div class="input-group"><label>Allergies</label><select id="editAllergies" multiple><option value="Dairy">Dairy</option><option value="Eggs">Eggs</option><option value="Peanuts">Peanuts</option><option value="Gluten">Gluten</option><option value="Shellfish">Shellfish</option><option value="No allergies">No allergies</option></select><small>Hold Ctrl to select multiple</small></div>
                `;
            } else if (type === 'budget') {
                title.innerHTML = 'Edit Budget Settings';
                fieldsDiv.innerHTML = `<div class="input-group"><label>Daily Budget (₹)</label><input type="number" id="editDailyBudget" min="20" max="500"></div>`;
            }
            
            loadCurrentValues(type);
            modal.style.display = 'flex';
        };
        
        async function loadCurrentValues(type) {
            const userId = getUserId();
            const profileRes = await fetch(`/api/profile/${userId}`);
            const profileData = await profileRes.json();
            const profile = profileData.profile;
            
            if (type === 'personal' && profile) {
                if (document.getElementById('editAge')) document.getElementById('editAge').value = profile.age || '';
                if (document.getElementById('editGender')) document.getElementById('editGender').value = profile.gender || '';
                if (document.getElementById('editHeight')) document.getElementById('editHeight').value = profile.height || '';
                if (document.getElementById('editWeight')) document.getElementById('editWeight').value = profile.weight || '';
                if (document.getElementById('editLocation')) document.getElementById('editLocation').value = profile.location || '';
            } else if (type === 'health' && profile) {
                if (document.getElementById('editWorkout')) document.getElementById('editWorkout').value = profile.workoutFrequency || '';
                if (document.getElementById('editDiet') && profile.dietaryPreferences) {
                    Array.from(document.getElementById('editDiet').options).forEach(opt => {
                        if (profile.dietaryPreferences.includes(opt.value)) opt.selected = true;
                    });
                }
                if (document.getElementById('editAllergies') && profile.allergies) {
                    Array.from(document.getElementById('editAllergies').options).forEach(opt => {
                        if (profile.allergies.includes(opt.value)) opt.selected = true;
                    });
                }
            } else if (type === 'budget' && profile) {
                if (document.getElementById('editDailyBudget')) document.getElementById('editDailyBudget').value = profile.budget?.daily || '';
            }
        }
        
        window.closeEditModal = function() {
            document.getElementById('editModal').style.display = 'none';
        };
        
        document.getElementById('editForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const userId = getUserId();
            const profileRes = await fetch(`/api/profile/${userId}`);
            const profileData = await profileRes.json();
            let updatedProfile = profileData.profile || {};
            
            if (currentEditType === 'personal') {
                updatedProfile.age = parseInt(document.getElementById('editAge')?.value) || updatedProfile.age;
                updatedProfile.gender = document.getElementById('editGender')?.value || updatedProfile.gender;
                updatedProfile.height = parseInt(document.getElementById('editHeight')?.value) || updatedProfile.height;
                updatedProfile.weight = parseInt(document.getElementById('editWeight')?.value) || updatedProfile.weight;
                updatedProfile.location = document.getElementById('editLocation')?.value || updatedProfile.location;
                
                if (updatedProfile.age && updatedProfile.height && updatedProfile.weight && updatedProfile.gender) {
                    let bmr;
                    if (updatedProfile.gender === 'male') {
                        bmr = 88.362 + (13.397 * updatedProfile.weight) + (4.799 * updatedProfile.height) - (5.677 * updatedProfile.age);
                    } else {
                        bmr = 447.593 + (9.247 * updatedProfile.weight) + (3.098 * updatedProfile.height) - (4.330 * updatedProfile.age);
                    }
                    updatedProfile.dailyCalorieNeeds = Math.round(bmr * 1.55);
                    updatedProfile.dailyProteinNeeds = Math.round(updatedProfile.weight * 1.6);
                }
            } else if (currentEditType === 'health') {
                updatedProfile.workoutFrequency = document.getElementById('editWorkout')?.value || updatedProfile.workoutFrequency;
                updatedProfile.dietaryPreferences = Array.from(document.getElementById('editDiet')?.selectedOptions || []).map(opt => opt.value);
                updatedProfile.allergies = Array.from(document.getElementById('editAllergies')?.selectedOptions || []).map(opt => opt.value);
                localStorage.setItem('dietaryPreferences', updatedProfile.dietaryPreferences.join(','));
                localStorage.setItem('userAllergies', JSON.stringify(updatedProfile.allergies));
            } else if (currentEditType === 'budget') {
                const daily = parseInt(document.getElementById('editDailyBudget')?.value) || updatedProfile.budget?.daily || 150;
                updatedProfile.budget = { daily: daily, weekly: daily * 7, monthly: daily * 30 };
                localStorage.setItem('userBudget', JSON.stringify(updatedProfile.budget));
            }
            
            const response = await fetch('/api/save-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: userId, ...updatedProfile })
            });
            
            const data = await response.json();
            if (data.success) {
                alert('Profile updated successfully!');
                closeEditModal();
                loadProfile();
                localStorage.setItem('userHealthData', JSON.stringify({
                    age: updatedProfile.age, height: updatedProfile.height, weight: updatedProfile.weight,
                    gender: updatedProfile.gender, dailyCalorieNeeds: updatedProfile.dailyCalorieNeeds,
                    dailyProteinNeeds: updatedProfile.dailyProteinNeeds
                }));
            } else {
                alert('Error updating profile');
            }
        });
        
        window.openPasswordModal = function() {
            document.getElementById('passwordModal').style.display = 'flex';
        };
        
        window.closePasswordModal = function() {
            document.getElementById('passwordModal').style.display = 'none';
        };
        
        document.getElementById('passwordForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmNewPassword').value;
            
            if (newPassword !== confirmPassword) {
                alert('New passwords do not match!');
                return;
            }
            if (newPassword.length < 6) {
                alert('Password must be at least 6 characters');
                return;
            }
            alert('Password changed successfully! (Demo)');
            closePasswordModal();
            document.getElementById('passwordForm').reset();
        });
        
        window.openNotificationSettings = function() { alert('Notification preferences will be available in the next update.'); };
        window.openPrivacySettings = function() { alert('Privacy settings will be available in the next update.'); };
        window.openHelp = function() { window.location.href = '/#contact'; };
        window.contactSupport = function() { window.location.href = '/#contact'; };
        
        loadProfile();
    }
    
}); // End of DOMContentLoaded