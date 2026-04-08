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
        
        async function loadDashboard() {
            try {
                const profileRes = await fetch(`/api/profile/${userId}`);
                const profileData = await profileRes.json();
                
                const profileSummary = document.getElementById('profileSummary');
                if (profileData.profile && profileSummary) {
                    const profile = profileData.profile;
                    profileSummary.innerHTML = `
                        <p><strong>🏃 Workout:</strong> ${profile.workoutFrequency || 'Not set'}</p>
                        <p><strong>🥗 Diet:</strong> ${profile.dietaryPreferences?.join(', ') || 'Not set'}</p>
                        <p><strong>⚠️ Allergies:</strong> ${profile.allergies?.join(', ') || 'None'}</p>
                        <p><strong>📍 Location:</strong> ${profile.location || 'Not set'}</p>
                        <p><strong>💰 Daily Budget:</strong> ₹${profile.budget?.daily || 150}</p>
                    `;
                }
                
                const budget = profileData.profile?.budget?.daily || 150;
                const mealRes = await fetch('/api/generate-meal-plan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId, budget })
                });
                const mealData = await mealRes.json();
                
                const mealPlanElement = document.getElementById('mealPlan');
                if (mealData.success && mealPlanElement) {
                    const mealPlan = mealData.mealPlan;
                    
                    mealPlanElement.innerHTML = `
                        ${mealPlan.items.map(item => `
                            <div class="meal-item">
                                <span class="meal-name">${item.name}</span>
                                <span class="meal-price">₹${item.price}</span>
                            </div>
                        `).join('')}
                        <div class="nutrition-stats">
                            <div class="nutrition-stat">
                                <div class="value">${mealPlan.totalProtein}g</div>
                                <div class="label">Protein</div>
                            </div>
                            <div class="nutrition-stat">
                                <div class="value">${mealPlan.totalCalories}</div>
                                <div class="label">Calories</div>
                            </div>
                            <div class="nutrition-stat">
                                <div class="value">₹${mealPlan.totalCost}</div>
                                <div class="label">Total Cost</div>
                            </div>
                        </div>
                    `;
                }
            } catch (error) {
                console.error('Error loading dashboard:', error);
            }
        }
        
        loadDashboard();
        
        const regenerateBtn = document.getElementById('regenerateBtn');
        if (regenerateBtn) {
            regenerateBtn.addEventListener('click', loadDashboard);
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