const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/health_budget');

// Recipe Schema with all filtering fields
const recipeSchema = new mongoose.Schema({
    name: String,
    mealType: String, // breakfast, lunch, dinner
    prepTime: String,
    calories: Number,
    protein: Number,
    carbs: Number,
    fats: Number,
    fiber: Number,
    difficulty: String,
    
    // Diet filtering
    dietaryTags: [String], // Vegetarian, Vegan, High Protein, Low Carb, Keto, Gluten-Free
    
    // Allergy filtering
    containsAllergens: [String], // Dairy, Eggs, Nuts, Gluten, Shellfish, Soy
    
    // Age filtering
    minAge: Number,
    maxAge: Number,
    
    // Weight/BMI filtering
    recommendedForBMI: [String], // underweight, normal, overweight, obese
    
    // Health goal filtering
    suitableForGoals: [String], // weight_loss, muscle_gain, maintenance, energy_boost
    
    // Budget filtering
    pricePerServing: Number,
    totalCost: Number,
    
    // Location availability (ingredients available in which cities)
    availableInCities: [String], // mumbai, delhi, bangalore, etc.
    
    ingredients: [{
        name: String,
        amount: String,
        cost: Number,
        locallyAvailable: Boolean
    }],
    steps: [String]
});

const Recipe = mongoose.model('Recipe', recipeSchema);

// ========== COMPLETE RECIPES WITH ALL FILTERS ==========
const recipes = [

    // ========== CHILDREN (Ages 2-12) ==========
    {
        name: "🥛 Banana Milkshake",
        mealType: "breakfast",
        prepTime: "5 min",
        calories: 180,
        protein: 6,
        carbs: 30,
        fats: 5,
        fiber: 2,
        difficulty: "easy",
        dietaryTags: ["Vegetarian"],
        containsAllergens: ["Dairy"],
        minAge: 2,
        maxAge: 12,
        recommendedForBMI: ["underweight", "normal"],
        suitableForGoals: ["maintenance", "energy_boost"],
        pricePerServing: 27,
        totalCost: 27,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune", "kolkata"],
        ingredients: [
            { name: "Banana", amount: "1", cost: 10, locallyAvailable: true },
            { name: "Milk", amount: "1 cup", cost: 15, locallyAvailable: true },
            { name: "Honey", amount: "1 tsp", cost: 2, locallyAvailable: true }
        ],
        steps: ["Peel and chop banana", "Add all ingredients to blender", "Blend until smooth", "Serve chilled"]
    },
    {
        name: "🧀 Cheese Sandwich",
        mealType: "lunch",
        prepTime: "10 min",
        calories: 250,
        protein: 10,
        carbs: 28,
        fats: 12,
        fiber: 2,
        difficulty: "easy",
        dietaryTags: ["Vegetarian"],
        containsAllergens: ["Dairy", "Gluten"],
        minAge: 3,
        maxAge: 12,
        recommendedForBMI: ["underweight", "normal"],
        suitableForGoals: ["maintenance", "energy_boost"],
        pricePerServing: 30,
        totalCost: 30,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune", "kolkata"],
        ingredients: [
            { name: "Bread", amount: "2 slices", cost: 10, locallyAvailable: true },
            { name: "Cheese", amount: "1 slice", cost: 15, locallyAvailable: true },
            { name: "Butter", amount: "1 tsp", cost: 5, locallyAvailable: true }
        ],
        steps: ["Butter the bread", "Place cheese between slices", "Grill until golden", "Cut and serve"]
    },

    // ========== TEENAGERS (Ages 13-19) - High Protein for Growth ==========
    {
        name: "🍗 Grilled Chicken Breast",
        mealType: "lunch",
        prepTime: "25 min",
        calories: 350,
        protein: 38,
        carbs: 5,
        fats: 18,
        fiber: 0,
        difficulty: "medium",
        dietaryTags: ["High Protein"],
        containsAllergens: [],
        minAge: 13,
        maxAge: 19,
        recommendedForBMI: ["underweight", "normal"],
        suitableForGoals: ["muscle_gain", "maintenance"],
        pricePerServing: 80,
        totalCost: 80,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad"],
        ingredients: [
            { name: "Chicken Breast", amount: "150g", cost: 60, locallyAvailable: true },
            { name: "Olive Oil", amount: "1 tbsp", cost: 10, locallyAvailable: true },
            { name: "Spices", amount: "as needed", cost: 10, locallyAvailable: true }
        ],
        steps: ["Marinate chicken with spices", "Heat oil in pan", "Cook 6-7 minutes each side", "Let rest before serving"]
    },
    {
        name: "🥚 Egg Paneer Scramble",
        mealType: "breakfast",
        prepTime: "15 min",
        calories: 320,
        protein: 28,
        carbs: 8,
        fats: 20,
        fiber: 1,
        difficulty: "easy",
        dietaryTags: ["High Protein", "Vegetarian"],
        containsAllergens: ["Eggs", "Dairy"],
        minAge: 13,
        maxAge: 19,
        recommendedForBMI: ["underweight", "normal"],
        suitableForGoals: ["muscle_gain", "maintenance"],
        pricePerServing: 55,
        totalCost: 55,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune"],
        ingredients: [
            { name: "Eggs", amount: "2", cost: 12, locallyAvailable: true },
            { name: "Paneer", amount: "50g", cost: 25, locallyAvailable: true },
            { name: "Onion", amount: "1/4", cost: 5, locallyAvailable: true }
        ],
        steps: ["Scramble eggs in a pan", "Add crumbled paneer", "Add chopped onions", "Cook until done", "Serve hot"]
    },

    // ========== YOUNG ADULTS (Ages 20-30) - Balanced Nutrition ==========
    {
        name: "🥗 Quinoa Power Bowl",
        mealType: "lunch",
        prepTime: "20 min",
        calories: 380,
        protein: 16,
        carbs: 45,
        fats: 14,
        fiber: 10,
        difficulty: "easy",
        dietaryTags: ["Vegetarian", "Vegan", "High Protein", "Gluten-Free"],
        containsAllergens: [],
        minAge: 20,
        maxAge: 30,
        recommendedForBMI: ["underweight", "normal", "overweight"],
        suitableForGoals: ["weight_loss", "maintenance", "muscle_gain"],
        pricePerServing: 65,
        totalCost: 65,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune", "kolkata"],
        ingredients: [
            { name: "Quinoa", amount: "1/2 cup", cost: 25, locallyAvailable: true },
            { name: "Mixed Vegetables", amount: "1 cup", cost: 20, locallyAvailable: true },
            { name: "Olive Oil", amount: "1 tbsp", cost: 10, locallyAvailable: true },
            { name: "Lemon", amount: "1/2", cost: 10, locallyAvailable: true }
        ],
        steps: ["Cook quinoa in water for 15 minutes", "Chop vegetables", "Mix everything with olive oil", "Add lemon juice", "Season with salt and pepper"]
    },
    {
        name: "🍛 Dal Chawal",
        mealType: "dinner",
        prepTime: "30 min",
        calories: 400,
        protein: 16,
        carbs: 60,
        fats: 10,
        fiber: 8,
        difficulty: "easy",
        dietaryTags: ["Vegetarian", "Gluten-Free"],
        containsAllergens: [],
        minAge: 20,
        maxAge: 30,
        recommendedForBMI: ["underweight", "normal", "overweight"],
        suitableForGoals: ["maintenance"],
        pricePerServing: 35,
        totalCost: 35,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune", "kolkata", "ahmedabad", "jaipur", "lucknow"],
        ingredients: [
            { name: "Rice", amount: "1 cup", cost: 10, locallyAvailable: true },
            { name: "Toor Dal", amount: "1/2 cup", cost: 15, locallyAvailable: true },
            { name: "Tomato", amount: "1", cost: 5, locallyAvailable: true },
            { name: "Spices", amount: "as needed", cost: 5, locallyAvailable: true }
        ],
        steps: ["Cook rice separately", "Pressure cook dal with tomatoes and spices for 3 whistles", "Temper with cumin and garlic", "Serve hot with rice"]
    },

    // ========== WEIGHT LOSS (Low Calorie) ==========
    {
        name: "🥬 Low Calorie Vegetable Soup",
        mealType: "dinner",
        prepTime: "20 min",
        calories: 120,
        protein: 5,
        carbs: 18,
        fats: 3,
        fiber: 6,
        difficulty: "easy",
        dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free", "Low Carb"],
        containsAllergens: [],
        minAge: 18,
        maxAge: 30,
        recommendedForBMI: ["overweight", "obese"],
        suitableForGoals: ["weight_loss"],
        pricePerServing: 40,
        totalCost: 40,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad"],
        ingredients: [
            { name: "Mixed Vegetables", amount: "2 cups", cost: 20, locallyAvailable: true },
            { name: "Vegetable Stock", amount: "2 cups", cost: 10, locallyAvailable: true },
            { name: "Garlic", amount: "2 cloves", cost: 5, locallyAvailable: true },
            { name: "Herbs", amount: "as needed", cost: 5, locallyAvailable: true }
        ],
        steps: ["Sauté garlic in a pot", "Add chopped vegetables", "Add vegetable stock", "Simmer for 15 minutes", "Blend if smooth soup desired", "Serve hot"]
    },
    {
        name: "🥗 Detox Salad",
        mealType: "lunch",
        prepTime: "10 min",
        calories: 150,
        protein: 6,
        carbs: 20,
        fats: 6,
        fiber: 8,
        difficulty: "easy",
        dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"],
        containsAllergens: [],
        minAge: 18,
        maxAge: 30,
        recommendedForBMI: ["overweight", "obese", "normal"],
        suitableForGoals: ["weight_loss"],
        pricePerServing: 45,
        totalCost: 45,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune"],
        ingredients: [
            { name: "Lettuce", amount: "1 cup", cost: 15, locallyAvailable: true },
            { name: "Cucumber", amount: "1/2", cost: 10, locallyAvailable: true },
            { name: "Cherry Tomatoes", amount: "5-6", cost: 10, locallyAvailable: true },
            { name: "Lemon Juice", amount: "1 tbsp", cost: 5, locallyAvailable: true },
            { name: "Olive Oil", amount: "1 tsp", cost: 5, locallyAvailable: true }
        ],
        steps: ["Chop all vegetables", "Mix in a bowl", "Add lemon juice and olive oil", "Season with salt and pepper", "Toss and serve"]
    },

    // ========== VEGAN RECIPES ==========
    {
        name: "🥑 Vegan Avocado Toast",
        mealType: "breakfast",
        prepTime: "5 min",
        calories: 280,
        protein: 8,
        carbs: 25,
        fats: 18,
        fiber: 7,
        difficulty: "easy",
        dietaryTags: ["Vegan", "Vegetarian", "Gluten-Free"],
        containsAllergens: [],
        minAge: 15,
        maxAge: 30,
        recommendedForBMI: ["normal", "underweight"],
        suitableForGoals: ["maintenance", "energy_boost"],
        pricePerServing: 45,
        totalCost: 45,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune"],
        ingredients: [
            { name: "Whole Wheat Bread", amount: "2 slices", cost: 10, locallyAvailable: true },
            { name: "Avocado", amount: "1/2", cost: 25, locallyAvailable: true },
            { name: "Lemon Juice", amount: "1 tsp", cost: 5, locallyAvailable: true },
            { name: "Salt & Pepper", amount: "to taste", cost: 5, locallyAvailable: true }
        ],
        steps: ["Toast the bread slices", "Mash avocado in a bowl", "Add lemon juice, salt, and pepper", "Spread avocado mixture on toast", "Serve immediately"]
    },
    {
        name: "🌱 Vegan Chana Masala",
        mealType: "dinner",
        prepTime: "25 min",
        calories: 320,
        protein: 14,
        carbs: 40,
        fats: 12,
        fiber: 10,
        difficulty: "easy",
        dietaryTags: ["Vegan", "Vegetarian", "High Protein", "Gluten-Free"],
        containsAllergens: [],
        minAge: 12,
        maxAge: 30,
        recommendedForBMI: ["underweight", "normal"],
        suitableForGoals: ["maintenance", "muscle_gain"],
        pricePerServing: 45,
        totalCost: 45,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune", "kolkata"],
        ingredients: [
            { name: "Chickpeas", amount: "1 can", cost: 25, locallyAvailable: true },
            { name: "Onion", amount: "1", cost: 5, locallyAvailable: true },
            { name: "Tomato", amount: "2", cost: 10, locallyAvailable: true },
            { name: "Spices", amount: "as needed", cost: 5, locallyAvailable: true }
        ],
        steps: ["Sauté onions until golden", "Add tomatoes and spices", "Cook until tomatoes soften", "Add chickpeas and water", "Simmer for 15 minutes", "Serve with rice or bread"]
    },

    // ========== LOW CARB / KETO RECIPES ==========
    {
        name: "🥑 Keto Avocado Egg Bowl",
        mealType: "breakfast",
        prepTime: "10 min",
        calories: 380,
        protein: 18,
        carbs: 8,
        fats: 32,
        fiber: 6,
        difficulty: "easy",
        dietaryTags: ["Low Carb", "Keto", "Gluten-Free"],
        containsAllergens: ["Eggs"],
        minAge: 16,
        maxAge: 30,
        recommendedForBMI: ["overweight", "obese"],
        suitableForGoals: ["weight_loss"],
        pricePerServing: 50,
        totalCost: 50,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad"],
        ingredients: [
            { name: "Avocado", amount: "1", cost: 25, locallyAvailable: true },
            { name: "Eggs", amount: "2", cost: 12, locallyAvailable: true },
            { name: "Lemon", amount: "1/2", cost: 5, locallyAvailable: true },
            { name: "Salt & Pepper", amount: "to taste", cost: 8, locallyAvailable: true }
        ],
        steps: ["Cut avocado in half and remove pit", "Crack an egg into each avocado half", "Bake at 200°C for 15 minutes", "Season with salt, pepper, and lemon juice", "Serve warm"]
    },
    {
        name: "🥗 Low Carb Zucchini Noodles",
        mealType: "lunch",
        prepTime: "15 min",
        calories: 220,
        protein: 12,
        carbs: 10,
        fats: 16,
        fiber: 3,
        difficulty: "easy",
        dietaryTags: ["Low Carb", "Keto", "Vegetarian", "Gluten-Free"],
        containsAllergens: [],
        minAge: 15,
        maxAge: 30,
        recommendedForBMI: ["overweight", "obese", "normal"],
        suitableForGoals: ["weight_loss"],
        pricePerServing: 55,
        totalCost: 55,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune"],
        ingredients: [
            { name: "Zucchini", amount: "2", cost: 20, locallyAvailable: true },
            { name: "Garlic", amount: "2 cloves", cost: 5, locallyAvailable: true },
            { name: "Olive Oil", amount: "1 tbsp", cost: 10, locallyAvailable: true },
            { name: "Parmesan Cheese", amount: "1 tbsp", cost: 20, locallyAvailable: true }
        ],
        steps: ["Spiralize zucchini into noodles", "Sauté garlic in olive oil", "Add zucchini noodles and cook for 2 minutes", "Top with parmesan cheese", "Serve immediately"]
    },

    // ========== GLUTEN-FREE RECIPES ==========
    {
        name: "🍚 Gluten-Free Vegetable Pulao",
        mealType: "lunch",
        prepTime: "25 min",
        calories: 350,
        protein: 8,
        carbs: 55,
        fats: 10,
        fiber: 6,
        difficulty: "easy",
        dietaryTags: ["Vegetarian", "Gluten-Free"],
        containsAllergens: [],
        minAge: 8,
        maxAge: 30,
        recommendedForBMI: ["underweight", "normal"],
        suitableForGoals: ["maintenance"],
        pricePerServing: 40,
        totalCost: 40,
        availableInCities: ["mumbai", "delhi", "bangalore", "chennai", "hyderabad", "pune", "kolkata", "ahmedabad", "jaipur", "lucknow"],
        ingredients: [
            { name: "Basmati Rice", amount: "1 cup", cost: 15, locallyAvailable: true },
            { name: "Mixed Vegetables", amount: "1 cup", cost: 15, locallyAvailable: true },
            { name: "Onion", amount: "1", cost: 5, locallyAvailable: true },
            { name: "Spices", amount: "as needed", cost: 5, locallyAvailable: true }
        ],
        steps: ["Sauté onions in oil", "Add vegetables and cook for 2 minutes", "Add rice and water", "Cook until rice is done", "Fluff with fork and serve"]
    }
];

// ========== GROCERY STORES WITH PROPER LOCATION FILTERING ==========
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
    isGrocery: Boolean
});

const GroceryStore = mongoose.model('GroceryStore', grocerySchema);

const allCities = ['mumbai', 'delhi', 'bangalore', 'chennai', 'kolkata', 'hyderabad', 'pune', 'ahmedabad', 'jaipur', 'lucknow'];

const groceryStores = [];

allCities.forEach(city => {
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    
    groceryStores.push({
        name: `🛒 DMart - ${cityName}`,
        city: city,
        type: "grocery",
        priceRange: "budget",
        distance: "1.2 km",
        rating: 4.5,
        menu: [
            { name: "Fresh Vegetables (1 kg mixed)", price: 40, calories: 150, protein: 3, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Fresh Fruits (1 kg seasonal)", price: 60, calories: 200, protein: 2, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Rice (5 kg)", price: 200, calories: 3500, protein: 50, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Whole Wheat Atta (5 kg)", price: 180, calories: 4000, protein: 80, dietaryTags: ["Vegetarian", "Vegan"] },
            { name: "Toor Dal (1 kg)", price: 100, calories: 1200, protein: 70, dietaryTags: ["Vegetarian", "Vegan", "High Protein"] }
        ],
        address: `Main Market, ${cityName}`,
        openingHours: "9 AM - 9 PM",
        deliveryAvailable: true,
        isGrocery: true
    });
    
    groceryStores.push({
        name: `🛒 BigBasket - ${cityName}`,
        city: city,
        type: "grocery",
        priceRange: "budget",
        distance: "Online Delivery",
        rating: 4.3,
        menu: [
            { name: "Fresh Vegetables (1 kg mixed)", price: 45, calories: 150, protein: 3, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Fresh Fruits (1 kg seasonal)", price: 65, calories: 200, protein: 2, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Organic Vegetables (1 kg)", price: 80, calories: 150, protein: 3, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] }
        ],
        address: `Delivery across ${cityName}`,
        openingHours: "6 AM - 11 PM",
        deliveryAvailable: true,
        isGrocery: true
    });
    
    groceryStores.push({
        name: `🛒 Local Kirana - ${cityName}`,
        city: city,
        type: "grocery",
        priceRange: "budget",
        distance: "0.5 km",
        rating: 4.2,
        menu: [
            { name: "Fresh Vegetables (daily)", price: 35, calories: 150, protein: 3, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Fresh Fruits (seasonal)", price: 55, calories: 200, protein: 2, dietaryTags: ["Vegetarian", "Vegan", "Gluten-Free"] },
            { name: "Essentials Pack", price: 150, calories: 2000, protein: 40, dietaryTags: ["Vegetarian", "Vegan"] }
        ],
        address: `Near You, ${cityName}`,
        openingHours: "7 AM - 9 PM",
        deliveryAvailable: false,
        isGrocery: true
    });
});

async function seedDatabase() {
    try {
        await Recipe.deleteMany({});
        await GroceryStore.deleteMany({});
        
        await Recipe.insertMany(recipes);
        await GroceryStore.insertMany(groceryStores);
        
        console.log('✅ Database seeded successfully!');
        console.log(`📚 Added ${recipes.length} recipes with full filters`);
        console.log(`🏪 Added ${groceryStores.length} grocery stores`);
        console.log('\n📊 Filtering available for:');
        console.log('   - Age groups (Children, Teens, Adults)');
        console.log('   - Dietary preferences (Vegan, Vegetarian, High Protein, Low Carb, Keto, Gluten-Free)');
        console.log('   - Allergies (Dairy, Eggs, Gluten, etc.)');
        console.log('   - BMI/Weight goals (Weight loss, Muscle gain, Maintenance)');
        console.log('   - Budget (Low, Medium, High)');
        console.log('   - Location (10+ cities)');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

mongoose.connection.once('open', () => {
    console.log('Connected to MongoDB, seeding...');
    seedDatabase();
});