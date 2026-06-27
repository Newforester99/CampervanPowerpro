/******************************************************************************
 *
 * CamperPower Pro
 * app.js
 *
 ******************************************************************************/

"use strict";

window.addEventListener("load", () => {

    console.log("CamperPower Pro started");

    // Load saved vehicle
    //if (typeof Vehicle !== "undefined") {
   //     Vehicle.load();
    //}

    // Hide loading screen
    const loading = document.getElementById("loadingScreen");
    if (loading) {
        loading.style.display = "none";
    }

    // Show application
    const app = document.getElementById("app");
    if (app) {
        app.style.display = "block";
    }

    // Initialise header
    updateHeader();

    // Sidebar buttons
    document.querySelectorAll(".menuButton").forEach(button => {

        button.addEventListener("click", () => {

            const page = button.dataset.page;

            switch (page) {

                case "dashboard":
                    showDashboard();
                    break;

                case "runtime":
                    RuntimeCalculator.show();
                    break;

                case "vehicle":
                    Vehicle.show();
                    break;

                default:
                    alert(page + " is not built yet.");
            }

        });

    });

    // Quick launch buttons
    document.querySelectorAll(".quickButton").forEach(button => {

        button.addEventListener("click", () => {

            const page = button.dataset.page;

            if (page === "runtime") {

                RuntimeCalculator.show();

            }

        });

    });

});

function showDashboard() {

    location.reload();

}

function updateHeader(result = null) {

    if (typeof Vehicle === "undefined")
        return;

    document.getElementById("headerBattery").textContent =
        Vehicle.data.batteryAh + "Ah " +
        Vehicle.data.chemistry.toUpperCase();

    document.getElementById("headerSolar").textContent =
        Vehicle.data.solarWatts + "W";

    if (result) {

        document.getElementById("headerRuntime").textContent =
            result.runtimeDays + " Days";

    }
    else {

        document.getElementById("headerRuntime").textContent = "--";

    }

}