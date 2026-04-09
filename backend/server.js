const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// In-memory user storage (replace with MongoDB later)
const users = [];
const userProfiles = [];

// Registration endpoint
app.post('/api/register', (req, res) => {
    const { username, email, password } = req.body;
    
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: "User already exists" });
    }
    
    const user = { id: users.length + 1, username, email, password };
    users.push(user);
    
    res.json({ success: true, userId: user.id });
});

// Login endpoint
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    
    res.json({ success: true, userId: user.id, username: user.username });
});

// Save user profile (steps data) - UPDATED with health metrics
app.post('/api/save-profile', (req, res) => {
    const { userId, workoutFrequency, dietaryPreferences, allergies, location, budget, age, height, weight, gender, dailyCalorieNeeds, dailyProteinNeeds } = req.body;
    
    const existingIndex = userProfiles.findIndex(p => p.userId === userId);
    const profile = { 
        userId, 
        workoutFrequency, 
        dietaryPreferences, 
        allergies, 
        location, 
        budget,
        age,
        height,
        weight,
        gender,
        dailyCalorieNeeds,
        dailyProteinNeeds,
        createdAt: new Date() 
    };
    
    if (existingIndex >= 0) {
        userProfiles[existingIndex] = profile;
    } else {
        userProfiles.push(profile);
    }
    
    res.json({ success: true });
});

// Get user profile - UPDATED to return health metrics
app.get('/api/profile/:userId', (req, res) => {
    const profile = userProfiles.find(p => p.userId === parseInt(req.params.userId));
    res.json({ 
        success: true, 
        profile: profile || null 
    });
});

// Generate meal plan based on profile
app.post('/api/generate-meal-plan', (req, res) => {
    const { userId, budget } = req.body;
    
    const profile = userProfiles.find(p => p.userId === userId);
    
    const foods = {
        vegetarian: ["🥗 Paneer Tikka", "🍛 Dal Makhani", "🥬 Palak Paneer", "🍚 Veg Biryani"],
        vegan: ["🥑 Avocado Sandwich", "🥗 Chana Masala", "🍛 Veg Curry", "🥬 Mixed Salad"],
        "high protein": ["🥚 Egg Curry", "🍗 Chicken Breast", "🥛 Greek Yogurt", "🥜 Protein Shake"],
        default: ["🍛 Dal Chawal", "🥗 Mixed Veggies", "🍚 Rice", "🥛 Curd"]
    };
    
    let recommendedFoods = foods.default;
    if (profile && profile.dietaryPreferences) {
        for (let [key, value] of Object.entries(foods)) {
            if (profile.dietaryPreferences.includes(key)) {
                recommendedFoods = value;
                break;
            }
        }
    }
    
    const dailyBudget = budget || (profile?.budget?.daily || 150);
    const mealPlan = recommendedFoods.slice(0, 3).map(food => ({
        name: food,
        price: Math.round(dailyBudget / 3),
        calories: Math.round(300 + Math.random() * 200),
        protein: Math.round(10 + Math.random() * 15)
    }));
    
    res.json({
        success: true,
        mealPlan: {
            items: mealPlan,
            totalCost: dailyBudget,
            remainingBudget: 0,
            totalProtein: mealPlan.reduce((sum, m) => sum + m.protein, 0),
            totalCalories: mealPlan.reduce((sum, m) => sum + m.calories, 0)
        },
        tips: [
            "💧 Drink 8 glasses of water daily",
            "🥗 Add more vegetables to your meals",
            "🏃‍♂️ Stay active with regular exercise"
        ]
    });
});

// Serve pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, '../frontend/register.html')));
app.get('/steps', (req, res) => res.sendFile(path.join(__dirname, '../frontend/steps.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, '../frontend/dashboard.html')));

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});