// BMI Calculator JavaScript
class BMICalculator {
    constructor() {
        this.form = document.getElementById('bmiForm');
        this.resultsSection = document.getElementById('results');
        this.bmiValueElement = document.getElementById('bmiValue');
        this.bmiCategoryElement = document.getElementById('bmiCategory');
        this.tipContentElement = document.getElementById('tipContent');
        this.resetBtn = document.getElementById('resetBtn');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
        this.resetBtn.addEventListener('click', this.resetForm.bind(this));
        
        // Add input validation listeners
        const inputs = this.form.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.addEventListener('input', this.validateInput.bind(this));
        });
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const formData = this.getFormData();
        if (!this.validateFormData(formData)) {
            return;
        }

        const bmi = this.calculateBMI(formData.height, formData.weight, formData.heightUnit, formData.weightUnit);
        const category = this.getBMICategory(bmi);
        
        this.displayResults(bmi, category, formData);
        this.showHealthTips(category, formData);
        this.highlightCategoryChart(category);
    }

    getFormData() {
        return {
            height: parseFloat(document.getElementById('height').value),
            weight: parseFloat(document.getElementById('weight').value),
            heightUnit: document.getElementById('heightUnit').value,
            weightUnit: document.getElementById('weightUnit').value,
            age: document.getElementById('age').value ? parseInt(document.getElementById('age').value) : null,
            gender: document.querySelector('input[name="gender"]:checked')?.value || null
        };
    }

    validateFormData(data) {
        if (!data.height || !data.weight) {
            this.showError('Please enter both height and weight');
            return false;
        }

        if (data.height <= 0 || data.weight <= 0) {
            this.showError('Height and weight must be positive numbers');
            return false;
        }

        // Reasonable bounds checking
        const heightInCm = this.convertToCm(data.height, data.heightUnit);
        const weightInKg = this.convertToKg(data.weight, data.weightUnit);

        if (heightInCm < 50 || heightInCm > 300) {
            this.showError('Please enter a realistic height (50-300 cm)');
            return false;
        }

        if (weightInKg < 10 || weightInKg > 500) {
            this.showError('Please enter a realistic weight (10-500 kg)');
            return false;
        }

        return true;
    }

    validateInput(e) {
        const input = e.target;
        const value = parseFloat(input.value);
        
        // Remove any previous error styling
        input.classList.remove('error');
        
        if (input.value && (isNaN(value) || value <= 0)) {
            input.classList.add('error');
        }
    }

    calculateBMI(height, weight, heightUnit, weightUnit) {
        // Convert to metric units
        const heightInM = this.convertToMeters(height, heightUnit);
        const weightInKg = this.convertToKg(weight, weightUnit);
        
        // BMI = weight (kg) / height (m)²
        const bmi = weightInKg / (heightInM * heightInM);
        return Math.round(bmi * 10) / 10; // Round to 1 decimal place
    }

    convertToMeters(height, unit) {
        switch (unit) {
            case 'cm':
                return height / 100;
            case 'ft':
                return height * 0.3048;
            case 'in':
                return height * 0.0254;
            default:
                return height / 100; // default to cm
        }
    }

    convertToCm(height, unit) {
        switch (unit) {
            case 'cm':
                return height;
            case 'ft':
                return height * 30.48;
            case 'in':
                return height * 2.54;
            default:
                return height;
        }
    }

    convertToKg(weight, unit) {
        switch (unit) {
            case 'kg':
                return weight;
            case 'lbs':
                return weight * 0.453592;
            default:
                return weight; // default to kg
        }
    }

    getBMICategory(bmi) {
        if (bmi < 18.5) {
            return {
                name: 'Underweight',
                class: 'underweight',
                range: '< 18.5'
            };
        } else if (bmi >= 18.5 && bmi < 25) {
            return {
                name: 'Normal Weight',
                class: 'normal',
                range: '18.5 - 24.9'
            };
        } else if (bmi >= 25 && bmi < 30) {
            return {
                name: 'Overweight',
                class: 'overweight',
                range: '25 - 29.9'
            };
        } else {
            return {
                name: 'Obese',
                class: 'obese',
                range: '≥ 30'
            };
        }
    }

    displayResults(bmi, category, formData) {
        // Animate the button
        const submitBtn = document.querySelector('.calculate-btn');
        submitBtn.classList.add('loading');
        
        setTimeout(() => {
            submitBtn.classList.remove('loading');
            
            // Display BMI value
            this.bmiValueElement.textContent = bmi;
            
            // Display category
            this.bmiCategoryElement.textContent = category.name;
            this.bmiCategoryElement.className = `bmi-category ${category.class}`;
            
            // Show results section
            this.resultsSection.classList.remove('hidden');
            
            // Smooth scroll to results
            this.resultsSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'nearest'
            });
        }, 800);
    }

    showHealthTips(category, formData) {
        const tips = this.getHealthTips(category, formData);
        this.tipContentElement.innerHTML = tips;
    }

    getHealthTips(category, formData) {
        const tips = {
            underweight: {
                general: "Being underweight may indicate malnutrition or underlying health issues. Focus on healthy weight gain through:",
                specific: [
                    "Eat nutrient-dense foods with healthy fats",
                    "Include protein in every meal",
                    "Try strength training exercises",
                    "Consider consulting a nutritionist",
                    "Eat more frequently throughout the day"
                ]
            },
            normal: {
                general: "Congratulations! You're in the healthy weight range. Maintain your current lifestyle with:",
                specific: [
                    "Continue regular physical activity",
                    "Maintain a balanced, nutritious diet",
                    "Stay hydrated and get adequate sleep",
                    "Monitor your weight periodically",
                    "Keep up the great work!"
                ]
            },
            overweight: {
                general: "You're slightly above the normal weight range. Small lifestyle changes can help:",
                specific: [
                    "Aim for 150 minutes of moderate exercise weekly",
                    "Focus on portion control",
                    "Choose whole foods over processed ones",
                    "Stay consistent with healthy habits",
                    "Consider consulting a healthcare provider"
                ]
            },
            obese: {
                general: "Your BMI indicates obesity, which may increase health risks. Consider these steps:",
                specific: [
                    "Consult with healthcare professionals",
                    "Create a structured meal plan",
                    "Start with low-impact exercises",
                    "Set realistic, gradual goals",
                    "Consider joining a support group"
                ]
            }
        };

        const categoryTips = tips[category.class];
        let specificTips = categoryTips.specific;

        // Add age-specific tips
        if (formData.age) {
            if (formData.age >= 65) {
                specificTips = [...specificTips, "Focus on maintaining muscle mass", "Consider balance and flexibility exercises"];
            } else if (formData.age < 25) {
                specificTips = [...specificTips, "Establish healthy habits early", "Focus on overall wellness, not just weight"];
            }
        }

        // Add gender-specific tips
        if (formData.gender === 'female' && category.class === 'normal') {
            specificTips = [...specificTips, "Consider calcium and iron-rich foods"];
        }

        const tipsHtml = `
            <p><strong>${categoryTips.general}</strong></p>
            <ul style="margin-top: 15px; padding-left: 20px;">
                ${specificTips.map(tip => `<li style="margin-bottom: 8px;">${tip}</li>`).join('')}
            </ul>
            <p style="margin-top: 15px; font-style: italic; color: #2f855a;">
                <i class="fas fa-info-circle"></i> Remember: BMI is a general indicator. Always consult healthcare professionals for personalized advice.
            </p>
        `;

        return tipsHtml;
    }

    highlightCategoryChart(category) {
        // Remove previous highlights
        document.querySelectorAll('.category').forEach(cat => {
            cat.classList.remove('active');
        });
        
        // Highlight current category
        const currentCategory = document.querySelector(`.category.${category.class}`);
        if (currentCategory) {
            setTimeout(() => {
                currentCategory.classList.add('active');
            }, 1000);
        }
    }

    resetForm() {
        // Clear form
        this.form.reset();
        
        // Hide results
        this.resultsSection.classList.add('hidden');
        
        // Remove any error styling
        document.querySelectorAll('input').forEach(input => {
            input.classList.remove('error');
        });
        
        // Remove category highlights
        document.querySelectorAll('.category').forEach(cat => {
            cat.classList.remove('active');
        });
        
        // Scroll back to form
        this.form.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // Focus first input
        document.getElementById('height').focus();
    }

    showError(message) {
        // Create error message element if it doesn't exist
        let errorElement = document.getElementById('errorMessage');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = 'errorMessage';
            errorElement.style.cssText = `
                background: #fed7d7;
                color: #c53030;
                padding: 15px;
                border-radius: 10px;
                margin: 15px 0;
                border: 1px solid #feb2b2;
                font-weight: 500;
            `;
            this.form.insertBefore(errorElement, this.form.firstChild);
        }
        
        errorElement.textContent = message;
        
        // Remove error after 5 seconds
        setTimeout(() => {
            if (errorElement.parentNode) {
                errorElement.parentNode.removeChild(errorElement);
            }
        }, 5000);
        
        // Scroll to error
        errorElement.scrollIntoView({ 
            behavior: 'smooth',
            block: 'nearest'
        });
    }
}

// Utility Functions
function addInputAnimations() {
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentNode.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentNode.style.transform = 'scale(1)';
        });
    });
}

function addTooltips() {
    // Add tooltips for better UX
    const heightInput = document.getElementById('height');
    const weightInput = document.getElementById('weight');
    
    heightInput.setAttribute('title', 'Enter your height (e.g., 175 for cm, 5.8 for feet)');
    weightInput.setAttribute('title', 'Enter your weight (e.g., 70 for kg, 154 for lbs)');
}

function initializeApp() {
    // Initialize the BMI Calculator
    const calculator = new BMICalculator();
    
    // Add extra animations and features
    addInputAnimations();
    addTooltips();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.ctrlKey) {
            document.querySelector('.calculate-btn').click();
        }
        if (e.key === 'Escape') {
            const resetBtn = document.getElementById('resetBtn');
            if (resetBtn && !document.getElementById('results').classList.contains('hidden')) {
                resetBtn.click();
            }
        }
    });
    
    // Focus first input on load
    document.getElementById('height').focus();
    
    console.log('BMI Calculator initialized successfully! 🎉');
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Add some extra styling for error states
const errorStyles = `
    .error {
        border-color: #e53e3e !important;
        background-color: #fed7d7 !important;
    }
    .error:focus {
        box-shadow: 0 0 0 3px rgba(229, 62, 62, 0.1) !important;
    }
`;

// Inject error styles
const styleSheet = document.createElement('style');
styleSheet.textContent = errorStyles;
document.head.appendChild(styleSheet);

