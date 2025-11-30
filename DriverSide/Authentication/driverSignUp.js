// Get form and all input fields directly
const form = document.getElementById("form");
const firstName = document.getElementById("firstname");
const lastName = document.getElementById("lastname");
const email = document.getElementById("email");
const password = document.getElementById("password");
const phonenumber = document.getElementById("phonenumber");
// Keeping original IDs as requested, but noting their purpose for clarity
const driverLicense = document.getElementById("text"); // Driver's License Number
const vehicle = document.getElementById("vehicle");
const model = document.getElementById("model");
const year = document.getElementById("year");
const color = document.getElementById("color");
const licensePlate = document.getElementById("license"); // Vehicle License Plate
const errorMsg = document.getElementsByClassName("error"); // Collection of all error spans
const registerBtn = document.getElementById("registerBtn");

// --- CONSTANTS ---
const REDIRECT_PAGE = "/DriverSide/DriverDashboard/driverDashboard.html"; // Redirect to login after registration

// Validation Patterns
// Exactly 11 digits
const phonePattern = /^\d{11}$/; 
// Must contain: 1 uppercase, 1 lowercase, 1 number, 1 special char, 8+ length
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+])[A-Za-z\d!@#$%^&*()_+]{8,}$/;


// --- ERROR DISPLAY FUNCTION (Using the existing span elements) ---

/**
 * Displays an error message in the corresponding <span> element next to the input.
 * @param {HTMLElement} element - The input element that failed validation.
 * @param {string} message - The error message to display.
 */
function setError(element, message) {
    // Find the immediate next sibling which is the error span
    const errorDisplay = element.nextElementSibling;
    
    // Check if the element is inside a parent container that needs an error class
    const fieldContainer = element.closest('.personal-details div, .vehicle-details div');

    if (errorDisplay) {
        errorDisplay.innerText = message;
        // Apply visual feedback if the fieldContainer logic is supported by CSS
        if (fieldContainer) {
             fieldContainer.classList.add('error-state'); 
             fieldContainer.classList.remove('success-state');
        }
    }
}

/**
 * Clears the error message and sets a success state (clears error span).
 * @param {HTMLElement} element - The input element.
 */
function setSuccess(element) {
    const errorDisplay = element.nextElementSibling;
    const fieldContainer = element.closest('.personal-details div, .vehicle-details div');

    if (errorDisplay) {
        errorDisplay.innerText = '';
    }
    
    if (fieldContainer) {
        fieldContainer.classList.remove('error-state');
        fieldContainer.classList.add('success-state');
    }
}


// --- VALIDATION CORE FUNCTION ---

function validateAllFields() {
    let isValid = true;
    
    // Clear all existing error messages/classes before validating
    document.querySelectorAll('.personal-details div, .vehicle-details div').forEach(field => {
        field.classList.remove('error-state', 'success-state');
        const errorSpan = field.querySelector('.error');
        if (errorSpan) errorSpan.innerText = '';
    });

    const elements = [
        firstName, lastName, email, phonenumber, password, driverLicense, 
        vehicle, model, year, color, licensePlate
    ];
    
    elements.forEach((field) => {
        const value = field.value.trim();
        const label = field.previousElementSibling.innerText;

        if (field.classList.contains('validated') && field.nextElementSibling.innerText !== '') {
            // Skip fields that already have an error set
            isValid = false;
            return;
        }

        // 1. Check for blank fields
        if (value === '') {
            setError(field, `${label} cannot be blank.`);
            isValid = false;
            return;
        }
        
        // 2. Specific Complex Validations
        if (field === email) {
            if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(value)) {
                setError(field, "Enter a valid email address.");
                isValid = false;
            } else setSuccess(field);
        } else if (field === phonenumber) {
            const cleanValue = value.replace(/[ \-\(\)\+]/g, ''); 
            if (!phonePattern.test(cleanValue)) {
                setError(field, "Phone number must be exactly 11 digits (digits only).");
                isValid = false;
            } else setSuccess(field);
        } else if (field === password) {
            if (value.length < 8) {
                setError(field, "Password must be at least 8 characters.");
                isValid = false;
            } else if (!passwordPattern.test(value)) {
                setError(field, "Password needs 1 upper, 1 lower, 1 number, and 1 special char.");
                isValid = false;
            } else setSuccess(field);
        } else if (field === year) {
            const currentYear = new Date().getFullYear();
            if (isNaN(value) || value.length !== 4 || parseInt(value) > currentYear || parseInt(value) < 1900) {
                 setError(field, `Enter a valid 4-digit year (max: ${currentYear}).`);
                 isValid = false;
            } else setSuccess(field);
        } 
        // 3. General Success for other fields
        else {
            setSuccess(field);
        }
    });

    return isValid;
}


// --- FORM SUBMIT HANDLER (Local Storage Implementation) ---

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (!validateAllFields()) {
        console.log("Validation failed. Submission blocked.");
        return; 
    }

    startLoading(); 
    
    // Simulate a network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500)); 

    const userData = {
        Firstname: firstName.value.trim(),
        Lastname: lastName.value.trim(),
        Email: email.value.trim(),
        PhoneNumber: phonenumber.value.trim().replace(/[ \-\(\)\+]/g, ""), 
        Password: password.value.trim(),
        UserType: "Driver", 
        DriversLicenseNumber: driverLicense.value.trim(), 
        VehicleMake: vehicle.value.trim(),
        VehicleModel: model.value.trim(),
        ProductionYear: year.value.trim(),
        CarColor: color.value.trim(),
        CarPlateNumber: licensePlate.value.trim(),
    };
    
    try {
        // 1. Get existing driver accounts
        const existingDrivers = JSON.parse(localStorage.getItem("drivers")) || [];
        
        // 2. Check for Existing Account by Email or Phone
        const accountExists = existingDrivers.some(
            (driver) => driver.Email === userData.Email || driver.PhoneNumber === userData.PhoneNumber
        );

        if (accountExists) {
            alert("Registration Failed: An account with this email or phone number already exists. Please log in.");
        } else {
            // 3. Register New Account
            existingDrivers.push(userData);
            localStorage.setItem("drivers", JSON.stringify(existingDrivers));
            
            // 4. Success and Redirect
            alert("Registration Successful! Redirecting to login...");
            
            // Delay redirection slightly 
            setTimeout(() => {
                window.location.href = REDIRECT_PAGE;
            }, 500); 
        }
    } catch (error) {
        console.error("Local storage operation failed:", error);
        alert("An error occurred during local registration. Please try again.");
    }

    stopLoading(); 
});


// --- LOADER FUNCTIONS ---
function startLoading() {
    registerBtn.classList.add("loading");
    registerBtn.disabled = true;
}

function stopLoading() {
    registerBtn.classList.remove("loading");
    registerBtn.disabled = false;
}