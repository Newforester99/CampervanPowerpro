"use strict";

const App = {

    init() {

        document
            .getElementById("btnDashboard")
            .onclick = () => this.showDashboard();

        document
            .getElementById("btnVehicle")
            .onclick = () => this.showVehicle();

        document
            .getElementById("btnRuntime")
            .onclick = () => this.showRuntime();
        Vehicle.load();
        Dashboard.show();

    },

    showDashboard() {

    Dashboard.show();

},

    showVehicle() {

    Vehicle.show();

    },

    showRuntime() {

    Runtime.show();

    },

};

window.onload = () => App.init();