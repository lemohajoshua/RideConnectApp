const driverContainer = document.getElementById("driverContainer");
const confirmBtn = document.getElementById("confirmBtn");

let selectedDriver = null; // store currently selected driver

// --- Load Drivers from Local Storage ---

function loadDriversFromLocalStorage() {
    // 1. Retrieve the registered drivers array from localStorage
    const storedDrivers = JSON.parse(localStorage.getItem("drivers")) || [];
    
    // Filter out any entries that might not be complete or are missing required fields
    const availableDrivers = storedDrivers.filter(driver => 
        driver.UserType === "Driver" && driver.Firstname && driver.VehicleMake
    );

    if (!availableDrivers.length) {
        driverContainer.innerHTML = "<p>No registered drivers found in local storage.</p>";
        return;
    }

    displayDrivers(availableDrivers);
}

// --- Display the Drivers in the Page (Adapted for Local Storage Data) ---

function displayDrivers(drivers) {
    driverContainer.innerHTML = ""; // clear existing content

    drivers.forEach((driver, index) => {
        // Use the data properties stored in localStorage
        const fullName = `${driver.Firstname} ${driver.Lastname}`;
        const carDetails = {
            vehicleMake: driver.VehicleMake,
            vehicleModel: driver.VehicleModel,
            productionYear: driver.ProductionYear,
            carColor: driver.CarColor,
            carPlateNumber: driver.CarPlateNumber,
        };

        const card = document.createElement("div");
        card.classList.add("driver-card");

        // Use the index as a basic unique ID since we don't have API IDs
        card.dataset.driverIndex = index;

         card.innerHTML = `
             <div class="first-section">
                 <div>
                   <img src="/asset/driver.jpg" alt="driver picture" class="driver-card-img" loading="lazy"/>
                     </div>
                         <div class="driver-details">
                             <h5>${fullName || "Unnamed Driver"}</h5>
                               <div class="car-details">
                        <p>${carDetails.vehicleMake || "Unknown"} (${carDetails.productionYear || "N/A"}), ${carDetails.carColor || "N/A"}</p>
                        <p>Plate: ${carDetails.carPlateNumber || "N/A"}</p>
                    </div>
                </div>
            </div>

            <div class="second-section">
                <div class="decision-btn">
                    <button class="decline-btn">Decline</button>
                    <button class="dec-btn">Accept</button>
                </div>
            </div>
        `;

        // 🔹 Attach the full driver data to the card element
        card.dataset.driver = JSON.stringify(driver);

        driverContainer.appendChild(card);
    });

    setupButtonListeners();
}

// --- Handle Accept / Decline Buttons ---
function setupButtonListeners() {
    const cards = document.querySelectorAll(".driver-card");

    cards.forEach((card) => {
        const acceptBtn = card.querySelector(".dec-btn");
        const declineBtn = card.querySelector(".decline-btn");

        // accept driver
        acceptBtn.addEventListener("click", () => {
            // Remove 'active' class from all other accept buttons
            document
                .querySelectorAll(".dec-btn")
                .forEach((btn) => btn.classList.remove("active"));
            
            acceptBtn.classList.add("active");

            // ✅ Get the actual driver data stored in the card
            const driver = JSON.parse(card.dataset.driver);

            // Map the localStorage data to the 'selectedDriver' format
            selectedDriver = {
                // We use the email as a unique ID replacement since there's no API 'id'
                id: driver.Email, 
                name: `${driver.Firstname} ${driver.Lastname}` || "Unnamed Driver",
                car: `${driver.VehicleMake || "Unknown"} (${driver.ProductionYear || "N/A"}), ${driver.CarColor || "N/A"}`,
                plate: driver.CarPlateNumber || "N/A",
                image: "/asset/driver.jpg",
            };

            // ✅ Save to localStorage
            localStorage.setItem("selectedDriver", JSON.stringify(selectedDriver));
            console.log("✅ Driver selected:", selectedDriver);
        });

        // decline driver
        declineBtn.addEventListener("click", () => {
            card.style.display = "none";
        });
    });
}

// --- Confirm Selection (API call MUST be disabled) ---
confirmBtn.addEventListener("click", async () => {
    startLoading();

    // Simulate a network delay for a better UX experience
    await new Promise(resolve => setTimeout(resolve, 1500)); 

    if (!selectedDriver) {
        alert("Please select a driver first!");
        stopLoading();
        return;
    }

    const rideSelection = JSON.parse(localStorage.getItem("rideSelection"));
    if (!rideSelection) {
        alert("Pickup or destination missing. Please go back and select again.");
        stopLoading();
        return;
    }

    // 🛑 Since we are NOT using a backend API, we bypass the fetch call. 🛑
    // Instead, we store the combined ride and driver data as 'bookedRide' in localStorage.

    const bookedRide = {
        driver: selectedDriver,
        pickup: rideSelection.pickup,
        destination: rideSelection.destination,
        price: "2000", // Fixed price as per your original data
        status: "Booked",
        timestamp: new Date().toISOString(),
    };

    localStorage.setItem("bookedRide", JSON.stringify(bookedRide));

    console.log("Booking simulated and saved to localStorage:", bookedRide);
    alert("Ride booked successfully!");
    
    stopLoading(); 
    window.location.href = "/PassengerSide/DriverAssigned/driverAssigned.html";
});

// --- Run on Page Load ---
// 💡 IMPORTANT: We call the new local storage function
loadDriversFromLocalStorage();

// --- Loader Functions ---
function startLoading() {
    confirmBtn.classList.add("loading");
    confirmBtn.disabled = true;
}

function stopLoading() {
    confirmBtn.classList.remove("loading");
    confirmBtn.disabled = false;
}