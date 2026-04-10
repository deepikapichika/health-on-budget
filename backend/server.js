const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/health_budget');

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'Connection error:'));
db.once('open', () => {
    console.log('✅ Connected to MongoDB');
});

// ========== SCHEMAS ==========
const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    createdAt: { type: Date, default: Date.now }
});

const profileSchema = new mongoose.Schema({
    userId: String,
    age: Number,
    height: Number,
    weight: Number,
    gender: String,
    workoutFrequency: String,
    dietaryPreferences: [String],
    allergies: [String],
    location: String,
    budget: {
        daily: Number,
        weekly: Number,
        monthly: Number
    },
    dailyCalorieNeeds: Number,
    dailyProteinNeeds: Number,
    updatedAt: { type: Date, default: Date.now }
});

const recipeSchema = new mongoose.Schema({
    name: String,
    mealType: String,
    prepTime: String,
    calories: Number,
    protein: Number,
    carbs: Number,
    fats: Number,
    fiber: Number,
    difficulty: String,
    dietaryTags: [String],
    allergies: [String],
    budget: String,
    suitableFor: {
        minAge: { type: Number, default: 2 },
        maxAge: { type: Number, default: 30 },
        genders: [String],
        minWeight: { type: Number, default: 10 },
        maxWeight: { type: Number, default: 200 }
    },
    ingredients: [{
        name: String,
        amount: String,
        cost: Number,
        locallyAvailable: { type: Boolean, default: true }
    }],
    steps: [String],
    totalCost: Number
});

const grocerySchema = new mongoose.Schema({
    name: String,
    city: String,
    type: String,
    priceRange: String,
    distance: String,
    rating: Number,
    menu: [{
        name: String,
        price: Number,
        calories: Number,
        protein: Number,
        dietaryTags: [String]
    }],
    address: String,
    openingHours: String,
    deliveryAvailable: Boolean,
    isGrocery: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);
const Profile = mongoose.model('Profile', profileSchema);
const Recipe = mongoose.model('Recipe', recipeSchema);
const GroceryStore = mongoose.model('GroceryStore', grocerySchema);

// ========== AUTH ENDPOINTS ==========
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }
        
        const user = new User({ username, email, password });
        await user.save();
        
        res.json({ success: true, userId: user._id, username: user.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        
        res.json({ success: true, userId: user._id, username: user.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== PROFILE ENDPOINTS ==========
app.post('/api/save-profile', async (req, res) => {
    try {
        const { userId, age, height, weight, gender, workoutFrequency, 
                dietaryPreferences, allergies, location, budget, 
                dailyCalorieNeeds, dailyProteinNeeds } = req.body;
        
        await Profile.findOneAndUpdate(
            { userId: userId },
            { 
                userId, age, height, weight, gender, workoutFrequency,
                dietaryPreferences, allergies, location, budget,
                dailyCalorieNeeds, dailyProteinNeeds,
                updatedAt: Date.now()
            },
            { upsert: true }
        );
        
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/profile/:userId', async (req, res) => {
    try {
        const profile = await Profile.findOne({ userId: req.params.userId });
        res.json({ success: true, profile: profile || null });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== RECIPE ENDPOINTS ==========
app.get('/api/recipes', async (req, res) => {
    try {
        const { mealType } = req.query;
        let query = { mealType: mealType };
        
        const recipes = await Recipe.find(query);
        res.json({ success: true, recipes });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// IMPORTANT: Add this missing endpoint for single recipe
app.get('/api/recipe/:id', async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) {
            return res.status(404).json({ error: "Recipe not found" });
        }
        res.json({ success: true, recipe });
    } catch (error) {
        console.error('Error fetching recipe:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== GROCERY STORE ENDPOINTS ==========
app.get('/api/restaurants', async (req, res) => {
    try {
        const { city } = req.query;
        let query = { city: city?.toLowerCase(), isGrocery: true };
        
        const stores = await GroceryStore.find(query);
        res.json({ success: true, restaurants: stores });
        
    } catch (error) {
        console.error('Error fetching stores:', error);
        res.status(500).json({ error: error.message });
    }
});

// IMPORTANT: Add this missing endpoint for single store
app.get('/api/restaurant/:id', async (req, res) => {
    try {
        const store = await GroceryStore.findById(req.params.id);
        if (!store) {
            return res.status(404).json({ error: "Store not found" });
        }
        res.json({ success: true, restaurant: store });
    } catch (error) {
        console.error('Error fetching store:', error);
        res.status(500).json({ error: error.message });
    }
});

// ========== SERVE PAGES ==========
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, '../frontend/register.html')));
app.get('/steps', (req, res) => res.sendFile(path.join(__dirname, '../frontend/steps.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, '../frontend/dashboard.html')));
app.get('/recipes', (req, res) => res.sendFile(path.join(__dirname, '../frontend/recipes.html')));
app.get('/stores', (req, res) => res.sendFile(path.join(__dirname, '../frontend/stores.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, '../frontend/profile.html')));

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});