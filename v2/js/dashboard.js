"use strict";

const Dashboard = {

    show() {

        const v = Vehicle.data;

        document.getElementById("content").innerHTML = `

<div class="dashboard">

<h2>${v.name}</h2>

<p>
<strong>${v.registration || ""}</strong>
</p>

<p>
${v.year || ""} ${v.make || ""} ${v.model || ""}
</p>

<hr>

<div class="card">

<h3>Electrical System</h3>

<table class="dashboard">

<tr>
<td>Battery</td>
<td>${v.batteryAh}Ah ${v.chemistry}</td>
</tr>

<tr>
<td>Solar</td>
<td>${v.solarWatts}W</td>
</tr>

<tr>
<td>Alternator</td>
<td>${v.alternatorAmps}A</td>
</tr>

<tr>
<td>Battery Charger</td>
<td>${v.chargerAmps}A</td>
</tr>

<tr>
<td>Inverter</td>
<td>${v.inverterWatts}W</td>
</tr>

</table>

</div>

<div class="card">

<h3>Quick Actions</h3>

<button id="goVehicle">
Vehicle Setup
</button>

<button id="goRuntime">
Battery Runtime
</button>

</div>

</div>

`;

        document.getElementById("goVehicle").onclick = () => {

            Vehicle.show();

        };

        document.getElementById("goRuntime").onclick = () => {

            Runtime.show();

        };

    }

};