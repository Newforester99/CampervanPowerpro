/******************************************************************************
 *
 * CamperPower Pro
 * runtime.js
 *
 * Battery Runtime Calculator
 *
 ******************************************************************************/

"use strict";

const RuntimeCalculator = {

    show() {

        document.getElementById("content").innerHTML = `

<div class="card">

<h2>Battery Runtime Calculator</h2>

<p>
Estimate how long your leisure battery will power your Camper/Motorhome.
</p>

<div class="dashboardGrid">

<div>
<h3>Vehicle</h3>

<label>Vehicle Name</label>

<input
    id="vehicleName"
    type="text"
    value="${Vehicle.data.name}">

<h3>Battery</h3>

<label>Capacity (Ah)</label>
<input id="batteryAh" type="number" value="${Vehicle.batteryAh}">

<label>Voltage</label>
<select id="batteryVoltage">
<option value="12">12V</option>
<option value="24">24V</option>
</select>

<label>Chemistry</label>
<select id="batteryChemistry">
<option value="lead">Lead Acid</option>
<option value="agm" selected>AGM</option>
<option value="gel">Gel</option>
<option value="lifepo4">LiFePO4</option>
</select>

<label>Battery Age (Years)</label>
<input id="batteryAge" type="number" value="1">

<label>Temperature (C)</label>
<input id="temperature" type="number" value="20">

</div>

<div>

<h3>Charging</h3>

<label>Solar (W)</label>
<input id="solarWatts" type="number" value="100">

<label>Sun Hours</label>
<input id="sunHours" type="number" value="5">

<label>Alternator (A)</label>
<input id="alternatorAmps" type="number" value="30">

<label>Driving Hours</label>
<input id="driveHours" type="number" value="1">

<label>Mains Charger (A)</label>
<input id="chargerAmps" type="number" value="0">

<label>Charge Hours</label>
<input id="chargeHours" type="number" value="0">

</div>

</div>

<hr>

<h3>Appliances</h3>

<table class="summaryTable">

<thead>

<tr>

<th>Name</th>
<th>Watts</th>
<th>Hours</th>
<th>Duty %</th>
<th>Qty</th>
<th></th>

</tr>

</thead>

<tbody id="applianceTable">

</tbody>

</table>

<br>

<select id="librarySelect">

</select>

<button id="libraryButton">

Add Appliance

</button>

<button id="calculateRuntime">

Calculate Runtime

</button>
<button id="saveVehicle">?? Save Vehicle</button>

<hr>

<div id="runtimeResults">

</div>

</div>

`;

        this.addAppliance(
            "Compressor Fridge",
            45,
            24,
            35,
            1
        );

        this.addAppliance(
            "LED Lights",
            12,
            5,
            100,
            1
        );

        this.addAppliance(
            "Water Pump",
            60,
            0.25,
            100,
            1
        );

        this.populateLibrary();

            document
              .getElementById("libraryButton")
              .onclick = () => {

        const selected =
            document.getElementById("librarySelect").value;

        const appliance =
            ApplianceLibrary.find(a => a.name === selected);

        if (!appliance)
            return;

        this.addAppliance(

            appliance.name,

            appliance.watts,

            appliance.hours,

            appliance.duty,

            1

        );

    };

        document
            .getElementById("calculateRuntime")
            .onclick = () => {

                this.calculate();

            };
            
     document
    .getElementById("saveVehicle")
    .onclick = () => {

        // Save all form values into Vehicle.data

        Vehicle.data.name =
            document.getElementById("vehicleName").value;

        Vehicle.data.batteryAh =
            Number(document.getElementById("batteryAh").value);

        Vehicle.data.batteryVoltage =
            Number(document.getElementById("batteryVoltage").value);

        Vehicle.data.chemistry =
            document.getElementById("batteryChemistry").value;

        Vehicle.data.solarWatts =
            Number(document.getElementById("solarWatts").value);

        Vehicle.data.alternatorAmps =
            Number(document.getElementById("alternatorAmps").value);

        Vehicle.data.chargerAmps =
            Number(document.getElementById("chargerAmps").value);

        // Write the updated object to localStorage
        Vehicle.save();

        // Refresh the header with the new values
        updateHeader();

        alert("Vehicle saved successfully.");

    };       

    },
    populateLibrary() {

    const select =
        document.getElementById("librarySelect");

    select.innerHTML = "";

    ApplianceLibrary.forEach(item => {

        const option =
            document.createElement("option");

        option.value = item.name;

        option.textContent =
            item.category + " - " + item.name;

        select.appendChild(option);

    });

},
        addAppliance(
        name = "",
        watts = 0,
        hours = 1,
        duty = 100,
        quantity = 1
    ) {

        const tbody = document.getElementById("applianceTable");

        const row = document.createElement("tr");

        row.innerHTML = `

<td>
<input class="appName" type="text" value="${name}">
</td>

<td>
<input class="appWatts" type="number" value="${watts}">
</td>

<td>
<input class="appHours" type="number" step="0.25" value="${hours}">
</td>

<td>
<input class="appDuty" type="number" min="0" max="100" value="${duty}">
</td>

<td>
<input class="appQty" type="number" min="1" value="${quantity}">
</td>

<td>
<button class="deleteRow">x</button>
</td>

`;

        tbody.appendChild(row);

        row.querySelector(".deleteRow").onclick = function () {

            row.remove();

        };

    },

    readAppliances() {

        const appliances = [];

        document.querySelectorAll("#applianceTable tr").forEach(row => {

            appliances.push({

                name: row.querySelector(".appName").value,

                watts: Number(row.querySelector(".appWatts").value),

                hours: Number(row.querySelector(".appHours").value),

                duty: Number(row.querySelector(".appDuty").value),

                quantity: Number(row.querySelector(".appQty").value)

            });

        });

        return appliances;

    },

    calculate() {
    	
    	  Vehicle.updateFromRuntimeForm();

        const options = {

            ah: Number(document.getElementById("batteryAh").value),

            volts: Number(document.getElementById("batteryVoltage").value),

            chemistry: document.getElementById("batteryChemistry").value,

            age: Number(document.getElementById("batteryAge").value),

            temperature: Number(document.getElementById("temperature").value),

            solarWatts: Number(document.getElementById("solarWatts").value),

            sunHours: Number(document.getElementById("sunHours").value),

            alternatorAmps: Number(document.getElementById("alternatorAmps").value),

            driveHours: Number(document.getElementById("driveHours").value),

            chargerAmps: Number(document.getElementById("chargerAmps").value),

            chargeHours: Number(document.getElementById("chargeHours").value),

            appliances: this.readAppliances()

        };

        console.log("Runtime options:", options);

        const result = Calculations.calculateRuntime(options);

        console.log("Runtime result:", result);

        this.showResults(result);
        updateHeader(result);

    },
    
        showResults(result) {

        const recommendedBattery =
            Calculations.recommendedBattery(
                result.dailyUsageWh,
                Number(document.getElementById("batteryVoltage").value),
                document.getElementById("batteryChemistry").value
            );

        const recommendedSolar =
            Calculations.recommendedSolar(
                result.dailyUsageWh
            );

        let html = `

<div class="card">

<h2>Results</h2>

<table class="summaryTable">

<tr>
<td>Usable Battery Energy</td>
<td>${result.usableWh} Wh</td>
</tr>

<tr>
<td>Daily Consumption</td>
<td>${result.dailyUsageWh} Wh</td>
</tr>

<tr>
<td>Solar Production</td>
<td>${result.solarWh} Wh</td>
</tr>

<tr>
<td>Alternator Charging</td>
<td>${result.alternatorWh} Wh</td>
</tr>

<tr>
<td>Mains Charging</td>
<td>${result.chargerWh} Wh</td>
</tr>

<tr>
<td>Net Daily Usage</td>
<td>${result.netDailyWh} Wh</td>
</tr>

<tr>
<td>Estimated Runtime</td>
<td>${result.runtimeDays} Days (${result.runtimeHours} Hours)</td>
</tr>

<tr>
<td>Estimated Battery Voltage</td>
<td>${result.estimatedVoltage} V</td>
</tr>

<tr>
<td>Recommended Battery</td>
<td>${recommendedBattery} Ah</td>
</tr>

<tr>
<td>Recommended Solar</td>
<td>${recommendedSolar} W</td>
</tr>

</table>

`;

        if (result.warning) {

            html += `

<div class="warning">

<strong>Warning:</strong>

${result.warning}

</div>

`;

        }

        html += `

</div>

`;

        document.getElementById("runtimeResults").innerHTML = html;
        updateHeader(result);

    }

};