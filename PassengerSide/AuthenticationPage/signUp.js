const form = document.getElementById("form");
const firstName = document.getElementById("first-name");
const lastName = document.getElementById("last-name");
const email = document.getElementById("email");
const phoneNumber = document.getElementById("phone-number");
const password = document.getElementById("password");
const registerBtn = document.getElementById("registerBtn");

// Define the name of the page to redirect to after successful registration
const REDIRECT_PAGE = "/PassengerSide/LocationSelectionPage/locationSelection.html"; 

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  // 1. Validate Inputs
  const isValid = validateInputs();
  if (!isValid) return;

  // 2. Start Loading State
  startLoading();

  const userData = {
    Firstname: firstName.value.trim(),
    Lastname: lastName.value.trim(),
    Email: email.value.trim(),
    PhoneNumber: phoneNumber.value.trim(),
    Password: password.value.trim(),
    // Add a 'type' field to identify the user role if needed later
    UserType: "Passenger", 
  };

  // Simulate a network delay (optional, but good for UX transition)
  await new Promise(resolve => setTimeout(resolve, 1500)); 

  // --- LOCALSTORAGE REGISTRATION LOGIC ---
  try {
    // 3. Check for Existing Account by Email (basic check)
    // Get existing passenger accounts or initialize an empty array
    const existingPassengers = JSON.parse(localStorage.getItem("passengers")) || [];
    
    // Check if an account with this email already exists
    const accountExists = existingPassengers.some(
      (passenger) => passenger.Email === userData.Email
    );

    if (accountExists) {
      // 4. Handle Existing Account
      alert("Account already exists. Please log in instead.");
      // Optional: Redirect to login page
      // window.location.href = "/Authentication/login.html"; 
    } else {
      // 5. Register New Account
      existingPassengers.push(userData);
      localStorage.setItem("passengers", JSON.stringify(existingPassengers));
      
      // OPTIONAL: Store the current registered user's details as 'loggedInUser'
      // This helps with immediate redirection to the next page as a logged-in user
      localStorage.setItem("loggedInUser", JSON.stringify(userData));

      // 6. Success and Redirect
      alert("Registration Successful! Redirecting to location selection.");
      window.location.href = REDIRECT_PAGE;
    }
  } catch (error) {
    console.error("Local storage operation failed:", error);
    alert("An error occurred during local registration. Please try again.");
  }

  // 7. Stop Loading State
  stopLoading();
});

// --- UPDATED REGULAR EXPRESSIONS ---

// Phone number must be exactly 11 digits (no country code or special chars allowed here)
const phonePattern = /^\d{11}$/; 

// Password: Must contain at least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+])[A-Za-z\d!@#$%^&*()_+]{8,}$/;


function validateInputs() {
  let isValid = true;

  const firstNameValue = firstName.value.trim();
  const lastNameValue = lastName.value.trim();
  const emailValue = email.value.trim();
  const phoneValue = phoneNumber.value.trim();
  const passwordValue = password.value.trim();

  // First Name Validation
  if (firstNameValue === "") {
    setError(firstName, "First name is required");
    isValid = false;
  } else setSuccess(firstName);

  // Last Name Validation
  if (lastNameValue === "") {
    setError(lastName, "Last name is required");
    isValid = false;
  } else setSuccess(lastName);

  // Email Validation
  if (emailValue === "") {
    setError(email, "Email cannot be empty");
    isValid = false;
  } else if (!/^[\w._%+-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(emailValue)) {
    setError(email, "Enter a valid email");
    isValid = false;
  } else setSuccess(email);

  // 1. UPDATED: Phone Number Validation (must be exactly 11 digits)
  if (phoneValue === "") {
    setError(phoneNumber, "Phone number cannot be empty");
    isValid = false;
  } else if (!phonePattern.test(phoneValue)) {
    setError(phoneNumber, "Enter a valid 11-digit phone number (e.g., 8012345678)");
    isValid = false;
  } else setSuccess(phoneNumber);

  // 2. UPDATED: Password Validation (strong policy)
  if (passwordValue.length < 8) {
    setError(password, "Password must be at least 8 characters");
    isValid = false;
  } else if (!passwordPattern.test(passwordValue)) {
    setError(password, "Password must contain: 1 uppercase, 1 lowercase, 1 number, and 1 special character (!@#$ etc.)");
    isValid = false;
  } else setSuccess(password);

  return isValid;
}

function setError(element, message) {
  // Find the closest parent field container to apply error styling and message
  const field = element.closest(".field1, .field2, .field3, .field4");
  const errorDisplay = field.querySelector(".error");
  errorDisplay.innerText = message;
  field.classList.add("error");
  field.classList.remove("success");

  // Handle phone number input's special container (.field4B)
  if (element === phoneNumber) {
    const field4B = element.closest(".field4B");
    if (field4B) {
      field4B.classList.add("error");
      field4B.classList.remove("success");
    }
  }
}

function setSuccess(element) {
  // Find the closest parent field container to apply success styling
  const field = element.closest(".field1, .field2, .field3, .field4");
  const errorDisplay = field.querySelector(".error");
  errorDisplay.innerText = "";
  field.classList.add("success");
  field.classList.remove("error");

  // Handle phone number input's special container (.field4B)
  if (element === phoneNumber) {
    const field4B = element.closest(".field4B");
    if (field4B) {
      field4B.classList.add("success");
      field4B.classList.remove("error");
    }
  }
}

// Loader Functions
function startLoading() {
  registerBtn.classList.add("loading");
  registerBtn.disabled = true;
}

function stopLoading() {
  registerBtn.classList.remove("loading");
  registerBtn.disabled = false;
}