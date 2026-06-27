/******************************************************************************
 *
 * CamperPower Pro
 * vehicle.js
 *
 ******************************************************************************/

"use strict";

const Vehicle = {

    defaults: {

    name: "My Camper",

    make: "",

    model: "",

    year: "",

    batteryAh: 110,

    batteryVoltage: 12,

    chemistry: "agm",

    batteryCount: 1,

    solarWatts: 100,

    solarController: "PWM",

    alternatorAmps: 30,

    chargerAmps: 20,

    inverterWatts: 600,

    fridge: "",

    notes: ""

},

    data: {},

    load() {

        const saved =
            localStorage.getItem("CamperPowerVehicle");

        if (saved) {

            this.data = JSON.parse(saved);

        }
        else {

            this.data = structuredClone(this.defaults);

            this.save();

        }

    },

    save() {

        localStorage.setItem(

            "CamperPowerVehicle",

            JSON.stringify(this.data)

        );

    },
    updateFromRuntimeForm() {

    const get = id => document.getElementById(id);

    if (!get("batteryAh"))
        return;

    this.data.name =
        get("vehicleName").value;

    this.data.batteryAh =
        Number(get("batteryAh").value);

    this.data.batteryVoltage =
        Number(get("batteryVoltage").value);

    this.data.chemistry =
        get("batteryChemistry").value;

    this.data.solarWatts =
        Number(get("solarWatts").value);

    this.data.alternatorAmps =
        Number(get("alternatorAmps").value);

    this.data.chargerAmps =
        Number(get("chargerAmps").value);

    this.save();

}
    reset() {

        this.data = structuredClone(this.defaults);

        this.save();

    }

};