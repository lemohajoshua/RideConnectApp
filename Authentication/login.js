const form = document.getElementById("form");
const phoneNumber = document.getElementById("phonenumber");
const password = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const errorMsg = document.getElementById("errorMsg"); // General error message container

// --- REDIRECTION PATHS ---
const PASSENGER_REDIRECT = "../PassengerSide/LocationSelectionPage/locationSelection.html";
const DRIVER_REDIRECT = "../DriverSide/DriverDashboard/driverDashboard.html";

// --- DUMMY DRIVER DATA (For testing driver role/redirection) ---
const DUMMY_DRIVER = {
    // Phone number should be 11 digits (matching sign up)
    PhoneNumber: "8000000000", 
    Password: "DriverPassword123!", 
    UserType: "Driver",
    Firstname: "Test",
    Lastname: "Driver",
};

// --- VALIDATION PATTERNS (Updated to match sign-up for 11 digits) ---
const phonePattern = /^\d{11}$/; 

// --- FORM SUBMISSION LOGIC ---

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Clear previous error messages
    errorMsg.innerHTML = "";
    
    const isValid = validateInputs();
    if (!isValid) return;

    startLoading(); 

    const inputPhoneNumber = phoneNumber.value.trim().replace(/[ \-\(\)]/g, "");
    const inputPassword = password.value.trim();

    // Simulate a network delay (for UX)
    await new Promise(resolve => setTimeout(resolve, 1000)); 

    // 1. Get all stored users
    const storedPassengers = JSON.parse(localStorage.getItem("passengers")) || [];
    const storedDrivers = JSON.parse(localStorage.getItem("drivers")) || []; // ADDED: Check registered drivers

    let authenticatedUser = null;

    // 2. Check for Dummy Driver Match (hardcoded)
    if (
        inputPhoneNumber === DUMMY_DRIVER.PhoneNumber &&
        inputPassword === DUMMY_DRIVER.Password
    ) {
        authenticatedUser = DUMMY_DRIVER;
    } 
    
    // 3. Check for Registered Driver Match
    if (!authenticatedUser) {
        authenticatedUser = storedDrivers.find(user => 
            user.PhoneNumber === inputPhoneNumber &&
            user.Password === inputPassword
        );
    }
    
    // 4. Check for Passenger Match
    if (!authenticatedUser) {
        authenticatedUser = storedPassengers.find(user => 
            user.PhoneNumber === inputPhoneNumber &&
            user.Password === inputPassword
        );
    }

    stopLoading(); 

    // 5. Handle Authentication Result
    if (authenticatedUser) {
        // Successful Login
        
        // Save the currently logged-in user details to local storage
        localStorage.setItem("loggedInUser", JSON.stringify(authenticatedUser));

        // Determine redirection based on role
        if (authenticatedUser.UserType === "Driver") {
            console.log("Login Successful! Redirecting to Driver Dashboard.");
            window.location.href = DRIVER_REDIRECT;
        } else {
            // Must be a Passenger
            console.log("Login Successful! Redirecting to Location Selection.");
            window.location.href = PASSENGER_REDIRECT;
        }

    } else {
        // Failed Login
        errorMsg.innerHTML = "Invalid phone number or password. Please try again.";
        password.value = ""; 
    }
});

// --- VALIDATION FUNCTIONS (Rest of the functions remain the same) ---

const validateInputs = function () {
    let isValid = true;

    // Clear field-specific error messages at the start of validation
    setSuccess(phoneNumber); // Use setSuccess to clear errors/styles
    setSuccess(password);
    errorMsg.innerHTML = ""; // Clear global message

    const rawPhoneNumberValue = phoneNumber.value.trim();
    // Clean input phone number to check against the 11-digit pattern
    const cleanPhoneNumberValue = rawPhoneNumberValue.replace(/[ \-\(\)\+]/g, ""); 
    const passwordValue = password.value.trim();

    // Phone number validation (must be exactly 11 digits)
    if (rawPhoneNumberValue === "") {
        setError(phoneNumber, "Phone number cannot be empty");
        isValid = false;
    } else if (!phonePattern.test(cleanPhoneNumberValue)) {
        setError(
            phoneNumber,
            "Enter a valid 11-digit number (digits only)."
        );
        isValid = false;
    }

    // Password validation (must not be empty, must be at least 8 chars)
    if (passwordValue === "") {
        setError(password, "Password cannot be empty");
        isValid = false;
    } else if (passwordValue.length < 8) {
        setError(password, "Password must be at least 8 characters");
        isValid = false;
    }

    return isValid;
};

// error for the input fields
const setError = function (element, message) {
    const field = element.parentElement;
    const errorDisplay = field.querySelector(".error-message");

    errorDisplay.innerText = message;
    // Assuming the parent element is the container that needs the error class
    field.parentElement.classList.add("error");
    field.parentElement.classList.remove("success");

    // Timeout for clearing field errors (optional, but in original code)
    setTimeout(function () {
        errorDisplay.innerText = "";
    }, 5000); 
};

// success for input fields
const setSuccess = function (element) {
    const field = element.parentElement;
    const errorDisplay = field.querySelector(".error-message");

    if (errorDisplay) {
        errorDisplay.innerText = "";
    }

    // Assuming the parent element is the container that needs the success class
    field.parentElement.classList.add("success");
    field.parentElement.classList.remove("error");
};

//loader functions
function startLoading() {
    loginBtn.classList.add("loading");
    loginBtn.disabled = true;
}

function stopLoading() {
    loginBtn.classList.remove("loading");
    loginBtn.disabled = false;
}