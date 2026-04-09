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
    
    // Update expense list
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

function loadMeals() {
    const dietaryPref = localStorage.getItem('dietaryPreferences') || 'default';
    let meals = mealsDatabase[dietaryPref.toLowerCase()] || mealsDatabase.default;
    
    // If dietary preference is an array (multiple selections), combine meals
    if (dietaryPref.includes(',')) {
        const prefs = dietaryPref.split(',');
        meals = [];
        prefs.forEach(pref => {
            const key = pref.toLowerCase().trim();
            if (mealsDatabase[key]) {
                meals = [...meals, ...mealsDatabase[key]];
            }
        });
        if (meals.length === 0) meals = mealsDatabase.default;
        meals = [...new Map(meals.map(m => [m.name, m])).values()]; // Remove duplicates
    }
    
    const mealsList = document.getElementById('mealsList');
    if (mealsList) {
        mealsList.innerHTML = meals.map(meal => `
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

// ========== NUTRITION TRACKER ==========
let currentNutrition = JSON.parse(localStorage.getItem('currentNutrition')) || { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };

function updateNutritionDisplay() {
    const proteinPercent = Math.min((currentNutrition.protein / 45) * 100, 100);
    const carbsPercent = Math.min((currentNutrition.carbs / 250) * 100, 100);
    const fatsPercent = Math.min((currentNutrition.fats / 50) * 100, 100);
    const fiberPercent = Math.min((currentNutrition.fiber / 30) * 100, 100);
    const caloriesPercent = Math.min((currentNutrition.calories / 2300) * 100, 100);
    
    const proteinValue = document.getElementById('proteinValue');
    const carbsValue = document.getElementById('carbsValue');
    const fatsValue = document.getElementById('fatsValue');
    const fiberValue = document.getElementById('fiberValue');
    
    if (proteinValue) proteinValue.innerHTML = `${currentNutrition.protein}g / 45g`;
    if (carbsValue) carbsValue.innerHTML = `${currentNutrition.carbs}g / 250g`;
    if (fatsValue) fatsValue.innerHTML = `${currentNutrition.fats}g / 50g`;
    if (fiberValue) fiberValue.innerHTML = `${currentNutrition.fiber}g / 30g`;
    
    // Update progress bars
    const proteinFill = document.querySelector('.protein-fill');
    const carbsFill = document.querySelector('.carbs-fill');
    const fatsFill = document.querySelector('.fats-fill');
    const fiberFill = document.querySelector('.fiber-fill');
    
    if (proteinFill) proteinFill.style.width = `${proteinPercent}%`;
    if (carbsFill) carbsFill.style.width = `${carbsPercent}%`;
    if (fatsFill) fatsFill.style.width = `${fatsPercent}%`;
    if (fiberFill) fiberFill.style.width = `${fiberPercent}%`;
    
    // Update circle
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
    currentNutrition.calories += meal.calories;
    currentNutrition.protein += meal.protein;
    currentNutrition.carbs += meal.carbs;
    currentNutrition.fats += meal.fats;
    currentNutrition.fiber += meal.fiber;
    
    localStorage.setItem('currentNutrition', JSON.stringify(currentNutrition));
    updateNutritionDisplay();
    
    // Show success message
    const mealCard = event?.currentTarget;
    if (mealCard) {
        const originalBg = mealCard.style.background;
        mealCard.style.background = '#e8f5e9';
        setTimeout(() => {
            mealCard.style.background = originalBg;
        }, 500);
    }
    
    alert(`✅ Added ${meal.name} to your daily nutrition!\n\nCalories: ${meal.calories}\nProtein: ${meal.protein}g`);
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
        
        // Add play button event listeners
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

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // ========== STEPS PAGE ==========
    if (document.querySelector('.steps-container')) {
        console.log('Steps page detected');
        
        let currentStep = 1;
        let userData = {
            workoutFrequency: '',
            dietaryPreferences: [],
            allergies: [],
            location: '',
            budget: { daily: 150, weekly: 1050, monthly: 4500 }
        };
        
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
        
        // Step 1: Workout Frequency
        const workoutOptions = document.querySelectorAll('[data-step="1"] .option-card');
        console.log('Workout options found:', workoutOptions.length);
        
        workoutOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                workoutOptions.forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                userData.workoutFrequency = opt.dataset.value;
                const nextBtn = document.querySelector('[data-step="1"] .btn-next');
                if (nextBtn) nextBtn.disabled = false;
                console.log('Workout selected:', userData.workoutFrequency);
            });
        });
        
        // Step 2: Dietary Preferences (Multi-select)
        const dietOptions = document.querySelectorAll('[data-step="2"] .option-card');
        console.log('Diet options found:', dietOptions.length);
        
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
                console.log('Dietary preferences:', userData.dietaryPreferences);
                
                // Save to localStorage for meals page
                localStorage.setItem('dietaryPreferences', userData.dietaryPreferences.join(','));
            });
        });
        
        // Step 3: Allergies (Multi-select)
        const allergyOptions = document.querySelectorAll('[data-step="3"] .option-card');
        console.log('Allergy options found:', allergyOptions.length);
        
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
                console.log('Allergies:', userData.allergies);
            });
        });
        
        // Step 4: Location with city chips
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
        
        // City chips functionality
        const cityChips = document.querySelectorAll('.city-chip');
        console.log('City chips found:', cityChips.length);
        
        cityChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const city = chip.dataset.city;
                if (locationInput) {
                    locationInput.value = city;
                    if (locationNext) locationNext.disabled = false;
                    userData.location = city;
                    console.log('Location selected:', city);
                }
            });
        });
        
        // Step 5: Budget calculations with slider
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
        
        // Quick budget buttons
        const quickBudgetBtns = document.querySelectorAll('.quick-budget-btn');
        quickBudgetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.dataset.amount);
                if (dailyBudget) dailyBudget.value = amount;
                if (budgetSlider) budgetSlider.value = amount;
                updateBudgetCalculations(amount);
            });
        });
        
        // Initialize budget
        updateBudgetCalculations(150);
        
        // Navigation buttons
        document.querySelectorAll('.btn-next').forEach(btn => {
            btn.addEventListener('click', () => {
                console.log('Next clicked, current step:', currentStep);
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
        
        // Complete button
        const completeBtn = document.getElementById('completeBtn');
        if (completeBtn) {
            completeBtn.addEventListener('click', async () => {
                const daily = parseInt(dailyBudget?.value) || 150;
                updateBudgetCalculations(daily);
                
                // Validate required fields
                if (!userData.workoutFrequency) {
                    alert('Please select how often you work out');
                    showStep(1);
                    return;
                }
                
                if (userData.dietaryPreferences.length === 0) {
                    alert('Please select at least one dietary preference');
                    showStep(2);
                    return;
                }
                
                if (!userData.location) {
                    alert('Please enter your location');
                    showStep(4);
                    return;
                }
                
                console.log('Saving user data:', userData);
                
                // Save dietary preferences to localStorage
                localStorage.setItem('dietaryPreferences', userData.dietaryPreferences.join(','));
                
                // Show loading state
                const originalText = completeBtn.innerHTML;
                completeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
                completeBtn.disabled = true;
                
                try {
                    const response = await fetch('/api/save-profile', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            userId: parseInt(getUserId()),
                            ...userData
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
        
        // Initialize
        updateProgress();
        console.log('Steps page initialized');
    }
    
    // ========== REGISTRATION PAGE ==========
    if (document.getElementById('registerForm')) {
        console.log('Registration page detected');
        
        // Toggle password visibility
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
        
        // Registration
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
        
        // Login modal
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
        
        // Login form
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
                        
                        if (profileData.profile) {
                            window.location.href = '/dashboard';
                        } else {
                            window.location.href = '/steps';
                        }
                    } else {
                        alert('Invalid credentials');
                    }
                } catch (error) {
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
        
        // Load budget data from profile
        fetch(`/api/profile/${userId}`)
            .then(res => res.json())
            .then(data => {
                if (data.profile && data.profile.budget) {
                    userBudget = data.profile.budget;
                    updateBudgetDisplay();
                }
            });
        
        // Load meals
        loadMeals();
        
        // Load routines
        loadRoutines();
        
        // Initialize nutrition display
        updateNutritionDisplay();
        
        // Expense buttons
        document.querySelectorAll('.expense-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.dataset.amount);
                addExpense(amount);
            });
        });
        
        // Custom expense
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
        
        // Close modal
        const closeModal = document.querySelector('.exercise-close');
        if (closeModal) {
            closeModal.addEventListener('click', () => {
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
        
        // Regenerate meals button (if exists)
        const regenerateMealsBtn = document.getElementById('regenerateMealsBtn');
        if (regenerateMealsBtn) {
            regenerateMealsBtn.addEventListener('click', loadMeals);
        }
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                clearAuth();
                window.location.href = '/';
            });
        }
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
    
});