const express = require('express');
const path = require('path');
const app = express();
const PORT = 5000;

const STATIC_USER_ID = "JohnDoe-12345678";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

let recipes = [
    {
        recipeId: "R-00001",
        title: "Classic Spaghetti Carbonara",
        chef: STATIC_USER_ID,
        ingredients: ["400g spaghetti", "4 large eggs", "100g Pecorino Romano"],
        instructions: ["Boil salted water for pasta", "Cook pancetta until crispy", "Mix eggs with cheese"],
        mealType: "Dinner",
        cuisineType: "Italian",
        prepTime: 25,
        difficulty: "Medium",
        servings: 4,
        createdDate: "2025-07-20"
    },
    {
        recipeId: "R-00002",
        title: "Chicken Curry",
        chef: STATIC_USER_ID,
        ingredients: ["500g chicken", "2 onions", "200ml coconut milk"],
        instructions: ["Cook chicken", "Add curry spices", "Simmer with coconut milk"],
        mealType: "Dinner",
        cuisineType: "Indian",
        prepTime: 45,
        difficulty: "Medium",
        servings: 6,
        createdDate: "2025-07-21"
    }
];

let userInventory = [
    {
        inventoryId: "I-00001",
        userId: STATIC_USER_ID,
        ingredientName: "Fresh Tomatoes",
        quantity: 8,
        unit: "pieces",
        category: "Vegetables",
        purchaseDate: "2025-07-18",
        expirationDate: "2025-07-25",
        location: "Fridge",
        cost: 6.40,
        createdDate: "2025-07-18"
    },
    {
        inventoryId: "I-00002",
        userId: STATIC_USER_ID,
        ingredientName: "Chicken Breast",
        quantity: 2,
        unit: "kg",
        category: "Meat",
        purchaseDate: "2025-07-19",
        expirationDate: "2025-07-22",
        location: "Freezer",
        cost: 18.50,
        createdDate: "2025-07-19"
    },
    {
        inventoryId: "I-00003",
        userId: STATIC_USER_ID,
        ingredientName: "Milk",
        quantity: 1,
        unit: "liters",
        category: "Dairy",
        purchaseDate: "2025-07-20",
        expirationDate: "2025-07-27",
        location: "Fridge",
        cost: 3.20,
        createdDate: "2025-07-20"
    }
];

function generateRecipeId() {
    const num = (recipes.length + 1).toString();
    let paddedNum = '';
    for (let i = 0; i < 5 - num.length; i++) {
        paddedNum = paddedNum + '0';
    }
    paddedNum = paddedNum + num;
    return 'R-' + paddedNum;
}

function generateInventoryId() {
    const num = (userInventory.length + 1).toString();
    let paddedNum = '';
    for (let i = 0; i < 5 - num.length; i++) {
        paddedNum = paddedNum + '0';
    }
    paddedNum = paddedNum + num;
    return 'I-' + paddedNum;
}

function validateRecipeData(req, res, next) {
    const { title, ingredients, instructions, mealType, cuisineType, prepTime, difficulty, servings } = req.body;
    
    if (!title || !ingredients || !instructions || !mealType || !cuisineType || !prepTime || !difficulty || !servings) {
        return res.status(400).json({ success: false, message: "All recipe fields are required" });
    }

    if (isNaN(prepTime) || prepTime <= 0) {
        return res.status(400).json({ success: false, message: "Preparation time must be a positive number" });
    }

    if (isNaN(servings) || servings <= 0) {
        return res.status(400).json({ success: false, message: "Servings must be a positive number" });
    }

    const validDifficulties = ['Easy', 'Medium', 'Hard'];
    let validDifficulty = false;
    for (let i = 0; i < validDifficulties.length; i++) {
        if (validDifficulties[i] === difficulty) {
            validDifficulty = true;
            break;
        }
    }
    if (!validDifficulty) {
        return res.status(400).json({ success: false, message: "Difficulty must be Easy, Medium, or Hard" });
    }

    next();
}

function validateInventoryData(req, res, next) {
    const { ingredientName, quantity, unit, category, purchaseDate, expirationDate, location, cost } = req.body;
    
    if (!ingredientName || quantity === undefined || !unit || !category || !purchaseDate || !expirationDate || !location || cost === undefined) {
        return res.status(400).json({ success: false, message: "All inventory fields are required" });
    }

    if (isNaN(quantity) || quantity < 0) {
        return res.status(400).json({ success: false, message: "Quantity must be a non-negative number" });
    }

    if (isNaN(cost) || cost < 0) {
        return res.status(400).json({ success: false, message: "Cost must be a non-negative number" });
    }

    next();
}

app.get('/', function(req, res) {
    const userRecipes = [];
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].chef === STATIC_USER_ID) {
            userRecipes.push(recipes[i]);
        }
    }
    
    const userItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            userItems.push(userInventory[i]);
        }
    }
    
    let totalValue = 0;
    for (let i = 0; i < userItems.length; i++) {
        totalValue = totalValue + userItems[i].cost;
    }
    
    const cuisines = [];
    for (let i = 0; i < userRecipes.length; i++) {
        let found = false;
        for (let j = 0; j < cuisines.length; j++) {
            if (cuisines[j] === userRecipes[i].cuisineType) {
                found = true;
                break;
            }
        }
        if (!found) {
            cuisines.push(userRecipes[i].cuisineType);
        }
    }
    
    const roundedValue = Math.round(totalValue * 100) / 100;
    
    let userName = '';
    for (let i = 0; i < STATIC_USER_ID.length; i++) {
        if (STATIC_USER_ID[i] === '-') {
            break;
        }
        userName = userName + STATIC_USER_ID[i];
    }
    
    res.render('homepage', { 
        totalRecipes: userRecipes.length, 
        totalInventoryItems: userItems.length,
        inventoryValue: roundedValue,
        totalCuisines: cuisines.length,
        userName: userName,
        userId: STATIC_USER_ID
    });
});

app.get('/recipes-' + STATIC_USER_ID, function(req, res) {
    const { search, difficulty, cuisineType, mealType } = req.query;
    
    let userRecipes = [];
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].chef === STATIC_USER_ID) {
            userRecipes.push(recipes[i]);
        }
    }

    if (search) {
        let filteredRecipes = [];
        for (let i = 0; i < userRecipes.length; i++) {
            let titleMatch = false;
            const title = userRecipes[i].title.toLowerCase();
            const searchLower = search.toLowerCase();
            
            for (let j = 0; j <= title.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (title[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    titleMatch = true;
                    break;
                }
            }
            
            let cuisineMatch = false;
            const cuisine = userRecipes[i].cuisineType.toLowerCase();
            
            for (let j = 0; j <= cuisine.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (cuisine[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    cuisineMatch = true;
                    break;
                }
            }
            
            if (titleMatch || cuisineMatch) {
                filteredRecipes.push(userRecipes[i]);
            }
        }
        userRecipes = filteredRecipes;
    }

    if (difficulty) {
        let filteredRecipes = [];
        for (let i = 0; i < userRecipes.length; i++) {
            if (userRecipes[i].difficulty === difficulty) {
                filteredRecipes.push(userRecipes[i]);
            }
        }
        userRecipes = filteredRecipes;
    }
    
    if (cuisineType) {
        let filteredRecipes = [];
        for (let i = 0; i < userRecipes.length; i++) {
            const cuisine = userRecipes[i].cuisineType.toLowerCase();
            const searchCuisine = cuisineType.toLowerCase();
            
            let match = false;
            for (let j = 0; j <= cuisine.length - searchCuisine.length; j++) {
                let found = true;
                for (let k = 0; k < searchCuisine.length; k++) {
                    if (cuisine[j + k] !== searchCuisine[k]) {
                        found = false;
                        break;
                    }
                }
                if (found) {
                    match = true;
                    break;
                }
            }
            
            if (match) {
                filteredRecipes.push(userRecipes[i]);
            }
        }
        userRecipes = filteredRecipes;
    }
    
    if (mealType) {
        let filteredRecipes = [];
        for (let i = 0; i < userRecipes.length; i++) {
            if (userRecipes[i].mealType === mealType) {
                filteredRecipes.push(userRecipes[i]);
            }
        }
        userRecipes = filteredRecipes;
    }

    res.render('recipes', { 
        recipes: userRecipes, 
        searchQuery: search || '',
        filters: { difficulty, cuisineType, mealType },
        userId: STATIC_USER_ID
    });
});

app.get('/recipe-create-' + STATIC_USER_ID, function(req, res) {
    res.render('recipe-create', { userId: STATIC_USER_ID });
});

app.post('/recipe-create-' + STATIC_USER_ID, validateRecipeData, function(req, res) {
    const ingredientsText = req.body.ingredients;
    const cleanIngredients = [];
    let currentIngredient = '';
    
    for (let i = 0; i < ingredientsText.length; i++) {
        if (ingredientsText[i] === '\n') {
            if (currentIngredient.length > 0) {
                cleanIngredients.push(currentIngredient);
            }
            currentIngredient = '';
        } else if (ingredientsText[i] !== ' ' || currentIngredient.length > 0) {
            if (ingredientsText[i] !== ' ' || (currentIngredient.length > 0 && currentIngredient[currentIngredient.length - 1] !== ' ')) {
                currentIngredient = currentIngredient + ingredientsText[i];
            }
        }
    }
    if (currentIngredient.length > 0) {
        cleanIngredients.push(currentIngredient);
    }
    
    const instructionsText = req.body.instructions;
    const cleanInstructions = [];
    let currentInstruction = '';
    
    for (let i = 0; i < instructionsText.length; i++) {
        if (instructionsText[i] === '\n') {
            if (currentInstruction.length > 0) {
                cleanInstructions.push(currentInstruction);
            }
            currentInstruction = '';
        } else if (instructionsText[i] !== ' ' || currentInstruction.length > 0) {
            if (instructionsText[i] !== ' ' || (currentInstruction.length > 0 && currentInstruction[currentInstruction.length - 1] !== ' ')) {
                currentInstruction = currentInstruction + instructionsText[i];
            }
        }
    }
    if (currentInstruction.length > 0) {
        cleanInstructions.push(currentInstruction);
    }
    
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString();
    const day = today.getDate().toString();
    
    let paddedMonth = month;
    if (month.length === 1) {
        paddedMonth = '0' + month;
    }
    
    let paddedDay = day;
    if (day.length === 1) {
        paddedDay = '0' + day;
    }
    
    const currentDate = year + '-' + paddedMonth + '-' + paddedDay;
    
    const newRecipe = {
        recipeId: generateRecipeId(),
        title: req.body.title,
        chef: STATIC_USER_ID,
        ingredients: cleanIngredients,
        instructions: cleanInstructions,
        mealType: req.body.mealType,
        cuisineType: req.body.cuisineType,
        prepTime: req.body.prepTime * 1,
        difficulty: req.body.difficulty,
        servings: req.body.servings * 1,
        createdDate: currentDate
    };

    recipes.push(newRecipe);
    res.status(201).json({ success: true, message: "Recipe created successfully", recipe: newRecipe });
});

app.get('/recipe-delete-' + STATIC_USER_ID, function(req, res) {
    const { search } = req.query;
    
    let userRecipes = [];
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].chef === STATIC_USER_ID) {
            userRecipes.push(recipes[i]);
        }
    }
    
    if (search) {
        let filteredRecipes = [];
        for (let i = 0; i < userRecipes.length; i++) {
            let titleMatch = false;
            const title = userRecipes[i].title.toLowerCase();
            const searchLower = search.toLowerCase();
            
            for (let j = 0; j <= title.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (title[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    titleMatch = true;
                    break;
                }
            }
            
            if (titleMatch) {
                filteredRecipes.push(userRecipes[i]);
            }
        }
        userRecipes = filteredRecipes;
    }

    res.render('recipe-delete', { 
        recipes: userRecipes, 
        searchQuery: search || '',
        userId: STATIC_USER_ID
    });
});

app.get('/recipe-:recipeId-' + STATIC_USER_ID, function(req, res) {
    let recipe = null;
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].recipeId === req.params.recipeId) {
            recipe = recipes[i];
            break;
        }
    }
    
    if (!recipe) {
        return res.status(404).json({ success: false, message: "Recipe not found" });
    }
    
    res.render('recipe-detail', { recipe, userId: STATIC_USER_ID });
});

app.delete('/recipe-:recipeId-' + STATIC_USER_ID, function(req, res) {
    let recipeIndex = -1;
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].recipeId === req.params.recipeId) {
            recipeIndex = i;
            break;
        }
    }
    
    if (recipeIndex === -1) {
        return res.status(404).json({ success: false, message: "Recipe not found" });
    }

    const recipe = recipes[recipeIndex];
    
    const newRecipes = [];
    for (let i = 0; i < recipes.length; i++) {
        if (i !== recipeIndex) {
            newRecipes.push(recipes[i]);
        }
    }
    recipes = newRecipes;
    
    res.json({ success: true, message: "Recipe deleted successfully", deletedRecipe: recipe });
});

app.get('/inventory-' + STATIC_USER_ID, function(req, res) {
    const { category, location } = req.query;
    
    let userItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            userItems.push(userInventory[i]);
        }
    }

    if (category) {
        let filteredItems = [];
        for (let i = 0; i < userItems.length; i++) {
            if (userItems[i].category === category) {
                filteredItems.push(userItems[i]);
            }
        }
        userItems = filteredItems;
    }
    
    if (location) {
        let filteredItems = [];
        for (let i = 0; i < userItems.length; i++) {
            if (userItems[i].location === location) {
                filteredItems.push(userItems[i]);
            }
        }
        userItems = filteredItems;
    }

    const totalItems = userItems.length;
    
    let totalValue = 0;
    for (let i = 0; i < userItems.length; i++) {
        totalValue = totalValue + userItems[i].cost;
    }
    
    const categoryBreakdown = {};
    for (let i = 0; i < userItems.length; i++) {
        const category = userItems[i].category;
        if (categoryBreakdown[category]) {
            categoryBreakdown[category] = categoryBreakdown[category] + 1;
        } else {
            categoryBreakdown[category] = 1;
        }
    }
    
    const roundedValue = Math.round(totalValue * 100) / 100;

    res.render('inventory', { 
        inventory: userItems,
        userId: STATIC_USER_ID,
        analytics: { totalItems, totalValue: roundedValue, categoryBreakdown },
        filters: { category, location }
    });
});

app.get('/inventory-add-' + STATIC_USER_ID, function(req, res) {
    res.render('inventory-add', { userId: STATIC_USER_ID });
});

app.post('/inventory-add-' + STATIC_USER_ID, validateInventoryData, function(req, res) {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString();
    const day = today.getDate().toString();
    
    let paddedMonth = month;
    if (month.length === 1) {
        paddedMonth = '0' + month;
    }
    
    let paddedDay = day;
    if (day.length === 1) {
        paddedDay = '0' + day;
    }
    
    const currentDate = year + '-' + paddedMonth + '-' + paddedDay;
    
    const newInventoryItem = {
        inventoryId: generateInventoryId(),
        userId: STATIC_USER_ID,
        ingredientName: req.body.ingredientName,
        quantity: req.body.quantity * 1,
        unit: req.body.unit,
        category: req.body.category,
        purchaseDate: req.body.purchaseDate,
        expirationDate: req.body.expirationDate,
        location: req.body.location,
        cost: req.body.cost * 1,
        createdDate: currentDate
    };

    userInventory.push(newInventoryItem);
    res.status(201).json({ success: true, message: "Inventory item added successfully", inventoryItem: newInventoryItem });
});

app.delete('/inventory-:inventoryId-' + STATIC_USER_ID, function(req, res) {
    let itemIndex = -1;
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].inventoryId === req.params.inventoryId) {
            itemIndex = i;
            break;
        }
    }
    
    if (itemIndex === -1) {
        return res.status(404).json({ success: false, message: "Inventory item not found" });
    }

    const item = userInventory[itemIndex];
    
    const newInventory = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (i !== itemIndex) {
            newInventory.push(userInventory[i]);
        }
    }
    userInventory = newInventory;
    
    res.json({ success: true, message: "Inventory item removed successfully", deletedItem: item });
});

app.get('/stock-alerts-' + STATIC_USER_ID, function(req, res) {
    const userItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            userItems.push(userInventory[i]);
        }
    }
    
    const today = new Date();
    
    const expiringItems = [];
    for (let i = 0; i < userItems.length; i++) {
        const expDate = new Date(userItems[i].expirationDate);
        const daysToExpiry = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
        if (daysToExpiry <= 3 && daysToExpiry >= 0) {
            expiringItems.push(userItems[i]);
        }
    }

    const lowStockItems = [];
    for (let i = 0; i < userItems.length; i++) {
        if (userItems[i].quantity < 2) {
            lowStockItems.push(userItems[i]);
        }
    }

    res.json({
        success: true,
        alerts: {
            expiring: expiringItems,
            lowStock: lowStockItems,
            totalAlerts: expiringItems.length + lowStockItems.length
        }
    });
});

app.get('/recipe-inventory-integration-' + STATIC_USER_ID, function(req, res) {
    res.render('integration', { userId: STATIC_USER_ID });
});

app.get('/check-recipe-ingredients-:recipeId-' + STATIC_USER_ID, function(req, res) {
    let recipe = null;
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].recipeId === req.params.recipeId) {
            recipe = recipes[i];
            break;
        }
    }
    
    if (!recipe) {
        return res.status(404).json({ success: false, message: "Recipe not found" });
    }

    const userItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            userItems.push(userInventory[i]);
        }
    }
    
    const ingredientAnalysis = [];
    for (let i = 0; i < recipe.ingredients.length; i++) {
        const ingredient = recipe.ingredients[i];
        const matchingItems = [];
        
        for (let j = 0; j < userItems.length; j++) {
            const item = userItems[j];
            const ingredientLower = ingredient.toLowerCase();
            const itemNameLower = item.ingredientName.toLowerCase();
            
            let cleanIngredient = '';
            for (let k = 0; k < ingredientLower.length; k++) {
                const char = ingredientLower[k];
                if ((char >= 'a' && char <= 'z') || char === ' ') {
                    cleanIngredient = cleanIngredient + char;
                }
            }
            
            let isMatch = false;
            if (ingredientLower.length > 0 && itemNameLower.length > 0) {
                for (let k = 0; k <= ingredientLower.length - itemNameLower.length; k++) {
                    let match = true;
                    for (let l = 0; l < itemNameLower.length; l++) {
                        if (ingredientLower[k + l] !== itemNameLower[l]) {
                            match = false;
                            break;
                        }
                    }
                    if (match) {
                        isMatch = true;
                        break;
                    }
                }
                
                if (!isMatch) {
                    for (let k = 0; k <= itemNameLower.length - cleanIngredient.length; k++) {
                        let match = true;
                        for (let l = 0; l < cleanIngredient.length; l++) {
                            if (itemNameLower[k + l] !== cleanIngredient[l]) {
                                match = false;
                                break;
                            }
                        }
                        if (match) {
                            isMatch = true;
                            break;
                        }
                    }
                }
            }
            
            if (isMatch) {
                matchingItems.push({
                    ingredientName: item.ingredientName,
                    quantity: item.quantity,
                    unit: item.unit
                });
            }
        }
        
        ingredientAnalysis.push({
            ingredient: ingredient,
            available: matchingItems.length > 0,
            matchingItems: matchingItems
        });
    }

    let canMakeRecipe = true;
    for (let i = 0; i < ingredientAnalysis.length; i++) {
        if (!ingredientAnalysis[i].available) {
            canMakeRecipe = false;
            break;
        }
    }
    
    const missingIngredients = [];
    for (let i = 0; i < ingredientAnalysis.length; i++) {
        if (!ingredientAnalysis[i].available) {
            missingIngredients.push(ingredientAnalysis[i].ingredient);
        }
    }

    res.json({
        success: true,
        recipe: { recipeId: recipe.recipeId, title: recipe.title },
        canMakeRecipe: canMakeRecipe,
        ingredientAnalysis: ingredientAnalysis,
        missingIngredients: missingIngredients
    });
});

app.get('/inventory-delete-' + STATIC_USER_ID, function(req, res) {
    const { search } = req.query;
    
    let userItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            userItems.push(userInventory[i]);
        }
    }

    if (search) {
        let filteredItems = [];
        for (let i = 0; i < userItems.length; i++) {
            let nameMatch = false;
            const name = userItems[i].ingredientName.toLowerCase();
            const searchLower = search.toLowerCase();
            
            for (let j = 0; j <= name.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (name[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    nameMatch = true;
                    break;
                }
            }
            
            if (nameMatch) {
                filteredItems.push(userItems[i]);
            }
        }
        userItems = filteredItems;
    }

    res.render('inventory-delete', { 
        inventory: userItems,
        searchQuery: search || '',
        userId: STATIC_USER_ID
    });
});

app.get('/filter-recipes-page-' + STATIC_USER_ID, function(req, res) {
    res.render('filter-recipes', { userId: STATIC_USER_ID });
});

app.get('/filter-inventory-page-' + STATIC_USER_ID, function(req, res) {
    res.render('filter-inventory', { userId: STATIC_USER_ID });
});

app.get('/stock-alerts-page-' + STATIC_USER_ID, function(req, res) {
    res.render('stock-alerts', { userId: STATIC_USER_ID });
});

app.get('/integration-page-' + STATIC_USER_ID, function(req, res) {
    res.render('integration', { userId: STATIC_USER_ID });
});

app.get('/filter-recipes-' + STATIC_USER_ID, function(req, res) {
    const { difficulty, cuisine, meal, minTime, maxTime, search, cuisineType, mealType, minServings, maxServings } = req.query;
    
    let filteredRecipes = [];
    for (let i = 0; i < recipes.length; i++) {
        if (recipes[i].chef === STATIC_USER_ID) {
            filteredRecipes.push(recipes[i]);
        }
    }

    if (search) {
        let searchFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            let titleMatch = false;
            const title = filteredRecipes[i].title.toLowerCase();
            const searchLower = search.toLowerCase();
            
            for (let j = 0; j <= title.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (title[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    titleMatch = true;
                    break;
                }
            }
            
            let cuisineMatch = false;
            const cuisineText = filteredRecipes[i].cuisineType.toLowerCase();
            
            for (let j = 0; j <= cuisineText.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (cuisineText[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    cuisineMatch = true;
                    break;
                }
            }
            
            if (titleMatch || cuisineMatch) {
                searchFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = searchFiltered;
    }
    
    if (difficulty) {
        let difficultyFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            if (filteredRecipes[i].difficulty === difficulty) {
                difficultyFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = difficultyFiltered;
    }
    
    if (cuisine || cuisineType) {
        const searchCuisine = (cuisine || cuisineType).toLowerCase();
        let cuisineFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            const recipeCuisine = filteredRecipes[i].cuisineType.toLowerCase();
            
            let match = false;
            for (let j = 0; j <= recipeCuisine.length - searchCuisine.length; j++) {
                let found = true;
                for (let k = 0; k < searchCuisine.length; k++) {
                    if (recipeCuisine[j + k] !== searchCuisine[k]) {
                        found = false;
                        break;
                    }
                }
                if (found) {
                    match = true;
                    break;
                }
            }
            
            if (match) {
                cuisineFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = cuisineFiltered;
    }
    
    if (meal || mealType) {
        const targetMeal = meal || mealType;
        let mealFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            if (filteredRecipes[i].mealType === targetMeal) {
                mealFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = mealFiltered;
    }
    
    if (minTime) {
        const minTimeNum = minTime * 1;
        let timeFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            if (filteredRecipes[i].prepTime >= minTimeNum) {
                timeFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = timeFiltered;
    }
    
    if (maxTime) {
        const maxTimeNum = maxTime * 1;
        let timeFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            if (filteredRecipes[i].prepTime <= maxTimeNum) {
                timeFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = timeFiltered;
    }
    
    if (minServings) {
        const minServingsNum = minServings * 1;
        let servingsFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            if (filteredRecipes[i].servings >= minServingsNum) {
                servingsFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = servingsFiltered;
    }
    
    if (maxServings) {
        const maxServingsNum = maxServings * 1;
        let servingsFiltered = [];
        for (let i = 0; i < filteredRecipes.length; i++) {
            if (filteredRecipes[i].servings <= maxServingsNum) {
                servingsFiltered.push(filteredRecipes[i]);
            }
        }
        filteredRecipes = servingsFiltered;
    }

    res.json({ success: true, recipes: filteredRecipes, total: filteredRecipes.length });
});

app.get('/filter-inventory-' + STATIC_USER_ID, function(req, res) {
    const { category, location, minCost, maxCost, expiring, search, minQuantity, special } = req.query;
    
    let filteredItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            filteredItems.push(userInventory[i]);
        }
    }

    if (search) {
        let searchFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            let nameMatch = false;
            const name = filteredItems[i].ingredientName.toLowerCase();
            const searchLower = search.toLowerCase();
            
            for (let j = 0; j <= name.length - searchLower.length; j++) {
                let match = true;
                for (let k = 0; k < searchLower.length; k++) {
                    if (name[j + k] !== searchLower[k]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    nameMatch = true;
                    break;
                }
            }
            
            if (nameMatch) {
                searchFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = searchFiltered;
    }
    
    if (category) {
        let categoryFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].category === category) {
                categoryFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = categoryFiltered;
    }
    
    if (location) {
        let locationFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].location === location) {
                locationFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = locationFiltered;
    }
    
    if (minCost) {
        const minCostNum = minCost * 1;
        let costFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].cost >= minCostNum) {
                costFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = costFiltered;
    }
    
    if (maxCost) {
        const maxCostNum = maxCost * 1;
        let costFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].cost <= maxCostNum) {
                costFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = costFiltered;
    }
    
    if (minQuantity) {
        const minQuantityNum = minQuantity * 1;
        let quantityFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].quantity >= minQuantityNum) {
                quantityFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = quantityFiltered;
    }
    
    if (expiring === 'true' || special === 'expiring') {
        const today = new Date();
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(today.getDate() + 3);
        
        let expiringFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            const expDate = new Date(filteredItems[i].expirationDate);
            if (expDate <= threeDaysFromNow && expDate >= today) {
                expiringFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = expiringFiltered;
    }
    
    if (special === 'lowStock') {
        let lowStockFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].quantity < 2) {
                lowStockFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = lowStockFiltered;
    }
    
    if (special === 'highValue') {
        let highValueFiltered = [];
        for (let i = 0; i < filteredItems.length; i++) {
            if (filteredItems[i].cost > 10) {
                highValueFiltered.push(filteredItems[i]);
            }
        }
        filteredItems = highValueFiltered;
    }

    res.json({ success: true, inventory: filteredItems, total: filteredItems.length });
});

app.get('/stock-alerts-detailed-' + STATIC_USER_ID, function(req, res) {
    const userItems = [];
    for (let i = 0; i < userInventory.length; i++) {
        if (userInventory[i].userId === STATIC_USER_ID) {
            userItems.push(userInventory[i]);
        }
    }
    
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    
    const expiringItems = [];
    for (let i = 0; i < userItems.length; i++) {
        const expDate = new Date(userItems[i].expirationDate);
        if (expDate <= threeDaysFromNow && expDate >= today) {
            expiringItems.push(userItems[i]);
        }
    }

    const lowStockItems = [];
    for (let i = 0; i < userItems.length; i++) {
        if (userItems[i].quantity < 2) {
            lowStockItems.push(userItems[i]);
        }
    }

    res.json({
        success: true,
        expiring: expiringItems,
        lowStock: lowStockItems,
        allItems: userItems,
        totalAlerts: expiringItems.length + lowStockItems.length
    });
});

app.use(function(err, req, res, next) {
    console.error('Error:', err.stack);
    res.status(500).json({ success: false, message: "Something went wrong!" });
});

app.use(function(req, res) {
    res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, function() {
    console.log('Server running on http://localhost:' + PORT);
});