"use strict";

const Vehicle = {

    data: {

        name: "My Camper",

        registration: "",

        make: "",

        model: "",

        year: "",

        batteryAh: 110,

        systemVoltage: 12,

        chemistry: "AGM",

        solarWatts: 100,

        alternatorAmps: 30,

        chargerAmps: 20,

        inverterWatts: 600

    },

    show() {

        document.getElementById("content").innerHTML = `

<h2>Vehicle Setup</h2>

<h3>General</h3>

<label>Vehicle Name</label><br>
<input id="vehicleName" value="${this.data.name}"><br><br>

<label>Registration</label><br>
<input id="registration" value="${this.data.registration}"><br><br>

<label>Make</label><br>
<input id="make" value="${this.data.make || ""}"><br><br>

<label>Model</label><br>
<input id="model" value="${this.data.model || ""}"><br><br>

<label>Year</label><br>
<input id="year" type="number" value="${this.data.year || ""}"><br><br>

<hr>

<h3>Electrical</h3>

<label>Battery Capacity (Ah)</label><br>
<input id="batteryAh" type="number" value="${this.data.batteryAh}"><br><br>

<label>Battery Type</label><br>

<select id="chemistry">

<option ${this.data.chemistry=="AGM"?"selected":""}>AGM</option>

<option ${this.data.chemistry=="Gel"?"selected":""}>Gel</option>

<option ${this.data.chemistry=="Lead Acid"?"selected":""}>Lead Acid</option>

<option ${this.data.chemistry=="LiFePO4"?"selected":""}>LiFePO4</option>

</select>

<br><br>

<label>Solar Watts</label><br>
<input id="solarWatts" type="number" value="${this.data.solarWatts}"><br><br>

<label>Alternator (A)</label><br>
<input id="alternatorAmps" type="number" value="${this.data.alternatorAmps}"><br><br>

<label>Battery Charger (A)</label><br>
<input id="chargerAmps" type="number" value="${this.data.chargerAmps}"><br><br>

<label>Inverter (W)</label><br>
<input id="inverterWatts" type="number" value="${this.data.inverterWatts}"><br><br>

<button id="saveVehicle">
Save Vehicle
</button>

`;

        document
            .getElementById("saveVehicle")
            .onclick = () => this.save();

    },

    save() {

        this.data.name =
            document.getElementById("vehicleName").value;
        
        this.data.registration =
            document.getElementById("registration").value.toUpperCase();

        this.data.make =
            document.getElementById("make").value;

        this.data.model =
            document.getElementById("model").value;

        this.data.year =
            document.getElementById("year").value; 

        this.data.batteryAh =
            Number(document.getElementById("batteryAh").value);

        this.data.chemistry =
            document.getElementById("chemistry").value;

        this.data.solarWatts =
            Number(document.getElementById("solarWatts").value);

        this.data.alternatorAmps =
            Number(document.getElementById("alternatorAmps").value);

        this.data.chargerAmps =
            Number(document.getElementById("chargerAmps").value);

        this.data.inverterWatts =
            Number(document.getElementById("inverterWatts").value);

        localStorage.setItem(
            "camperpower.vehicle",
            JSON.stringify(this.data)
        );

        alert("Vehicle saved.");

    },

    load() {

        const saved =
            localStorage.getItem("camperpower.vehicle");

        if (saved)
            this.data = JSON.parse(saved);

    }

};