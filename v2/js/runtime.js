/******************************************************************************
 *
 * CamperPower Pro
 * runtime.js
 *
 * Battery Runtime Calculator
 *
 ******************************************************************************/

"use strict";

const Runtime = {

    show() {

        const v = Vehicle.data;

        document.getElementById("content").innerHTML = `

<div class="page">

<h2>Battery Runtime Calculator</h2>

<div class="card">

<h3>Vehicle</h3>

<table class="dashboard">

<tr>
<td>Vehicle</td>
<td>${v.name}</td>
</tr>

<tr>
<td>Registration</td>
<td>${v.registration || ""}</td>
</tr>

<tr>
<td>Battery</td>
<td>${v.batteryAh}Ah ${v.chemistry}</td>
</tr>

<tr>
<td>Solar</td>
<td>${v.solarWatts}W</td>
</tr>

</table>

</div>

<div class="card">

<h3>Appliances</h3>

<table
id="runtimeTable"
class="runtimeTable">

<thead>

<tr>

<th>Category</th>

<th>Appliance</th>

<th>Qty</th>

<th>Watts</th>

<th>Hours</th>

<th>Duty %</th>

<th>Wh/day</th>

<th></th>

</tr>

</thead>

<tbody
id="runtimeBody">

</tbody>

</table>

<br>

<button id="addAppliance">

+ Add Appliance

</button>

</div>

<div class="card">

<h3>Results</h3>

<table class="dashboard">

<tr>

<td>Total Daily Consumption</td>

<td id="dailyWh">

0 Wh

</td>

</tr>

<tr>

<td>Usable Battery Energy</td>

<td id="usableWh">

0 Wh

</td>

</tr>

<tr>

<td>Estimated Runtime</td>

<td id="runtimeDays">

0 Days

</td>

</tr>

</table>

</div>

</div>

`;

        document
            .getElementById("addAppliance")
            .onclick = () => {

                this.addAppliance();

            };

        // Start with one appliance row

        this.addAppliance();

    },

    addAppliance() {

        const body =
            document.getElementById("runtimeBody");

        const row =
            document.createElement("tr");

        row.className = "runtimeRow";

        row.innerHTML = `

<td>

<select class="category">

</select>

</td>

<td>

<select class="appliance">

</select>

</td>

<td>

<input
class="qty"
type="number"
value="1"
min="1">

</td>

<td>

<input
class="watts"
type="number">

</td>

<td>

<input
class="hours"
type="number"
step="0.1">

</td>

<td>

<input
class="duty"
type="number">

</td>

<td class="rowWh">

0

</td>

<td>

<button class="delete">

❌

</button>

</td>

`;

        body.appendChild(row);

        this.populateCategories(row);
        this.updateRow(row);

    },
    populateCategories(row) {

        const categorySelect =
            row.querySelector(".category");

        categorySelect.innerHTML = "";

        const categories = [
            ...new Set(
                ApplianceLibrary.map(a => a.category)
            )
        ].sort();

        categories.forEach(category => {

            const option =
                document.createElement("option");

            option.value = category;
            option.textContent = category;

            categorySelect.appendChild(option);

        });

        this.populateAppliances(row);

        categorySelect.onchange = () => {

            this.populateAppliances(row);

        };

    },

    populateAppliances(row) {

        const category =
            row.querySelector(".category").value;

        const applianceSelect =
            row.querySelector(".appliance");

        applianceSelect.innerHTML = "";

        const list =
            ApplianceLibrary.filter(a =>
                a.category === category
            );

        list.forEach(item => {

            const option =
                document.createElement("option");

            option.value = item.id;
            option.textContent = item.name;

            applianceSelect.appendChild(option);

        });

        this.fillDefaults(row);

        applianceSelect.onchange = () => {

            this.fillDefaults(row);

        };

    },

    fillDefaults(row) {

        const applianceId =
            Number(
                row.querySelector(".appliance").value
            );

        const appliance =
            ApplianceLibrary.find(a =>
                a.id === applianceId
            );

        if (!appliance)
            return;

        row.querySelector(".qty").value =
            appliance.quantity;

        row.querySelector(".watts").value =
            appliance.watts;

        row.querySelector(".hours").value =
            appliance.hours;

        row.querySelector(".duty").value =
            appliance.duty;

        row.querySelector(".delete").onclick = () => {

            row.remove();

            this.updateTotals();

        };

        row.querySelector(".qty").oninput = () =>
            this.updateRow(row);

        row.querySelector(".watts").oninput = () =>
            this.updateRow(row);

        row.querySelector(".hours").oninput = () =>
            this.updateRow(row);

        row.querySelector(".duty").oninput = () =>
            this.updateRow(row);

        this.updateRow(row);

    },

    updateRow(row) {

        const qty =
            Number(
                row.querySelector(".qty").value
            ) || 0;

        const watts =
            Number(
                row.querySelector(".watts").value
            ) || 0;

        const hours =
            Number(
                row.querySelector(".hours").value
            ) || 0;

        const duty =
            Number(
                row.querySelector(".duty").value
            ) || 0;

        const wh =
            qty *
            watts *
            hours *
            (duty / 100);

        row.querySelector(".rowWh").textContent =
            wh.toFixed(1);

        this.updateTotals();

    },
  updateTotals() {

    const appliances = this.getSelectedAppliances();

    const result = Calculations.calculateRuntime({

        ah: Vehicle.data.batteryAh,

        volts: Vehicle.data.systemVoltage || 12,

        chemistry: Vehicle.data.chemistry,

        age: Vehicle.data.batteryAge || 0,

        temperature: 20,

        appliances: appliances,

        solarWatts: Vehicle.data.solarWatts,

        sunHours: 5,

        alternatorAmps: Vehicle.data.alternatorAmps,

        driveHours: 0,

        chargerAmps: Vehicle.data.chargerAmps,

        chargeHours: 0

    });

    document.getElementById("dailyWh").textContent =
        result.dailyUsageWh.toFixed(0) + " Wh";

    document.getElementById("usableWh").textContent =
        result.usableWh.toFixed(0) + " Wh";

    document.getElementById("solarWh").textContent =
        result.solarWh.toFixed(0) + " Wh";

    document.getElementById("netWh").textContent =
        result.netDailyWh.toFixed(0) + " Wh";

    document.getElementById("runtimeDays").textContent =
        result.runtimeDays.toFixed(2) + " Days";

},


    calculateUsableBatteryWh() {

        const v = Vehicle.data;

        let usableFraction = 0.5;

        switch (v.chemistry.toUpperCase()) {

            case "AGM":
                usableFraction = 0.50;
                break;

            case "GEL":
                usableFraction = 0.60;
                break;

            case "LEAD ACID":
                usableFraction = 0.50;
                break;

            case "LIFEPO4":
                usableFraction = 0.95;
                break;

        }

        return (
            v.batteryAh *
            v.systemVoltage *
            usableFraction
        );

    },

    getSelectedAppliances() {

        const appliances = [];

        document
            .querySelectorAll(".runtimeRow")
            .forEach(row => {

                appliances.push({

                    category:
                        row.querySelector(".category").value,

                    appliance:
                        row.querySelector(".appliance").selectedOptions[0].text,

                    quantity:
                        Number(row.querySelector(".qty").value),

                    watts:
                        Number(row.querySelector(".watts").value),

                    hours:
                        Number(row.querySelector(".hours").value),

                    duty:
                        Number(row.querySelector(".duty").value)

                });

            });

        return appliances;

    },
        clear() {

        const body =
            document.getElementById("runtimeBody");

        if (!body)
            return;

        body.innerHTML = "";

        this.addAppliance();

        this.updateTotals();

    },

    saveSession() {

        const data = {

            appliances: this.getSelectedAppliances()

        };

        localStorage.setItem(
            "camperpower.runtime",
            JSON.stringify(data)
        );

    },

    loadSession() {

        const saved =
            localStorage.getItem(
                "camperpower.runtime"
            );

        if (!saved)
            return;

        const data =
            JSON.parse(saved);

        const body =
            document.getElementById("runtimeBody");

        body.innerHTML = "";

        data.appliances.forEach(item => {

            this.addAppliance();

            const rows =
                document.querySelectorAll(".runtimeRow");

            const row =
                rows[rows.length - 1];

            row.querySelector(".category").value =
                item.category;

            this.populateAppliances(row);

            const appliance =
                ApplianceLibrary.find(a =>
                    a.name === item.appliance
                );

            if (appliance) {
                row.querySelector(".appliance").value =
                    appliance.id;
            }

            row.querySelector(".qty").value =
                item.quantity;

            row.querySelector(".watts").value =
                item.watts;

            row.querySelector(".hours").value =
                item.hours;

            row.querySelector(".duty").value =
                item.duty;

            this.updateRow(row);

        });

    }

};
