/* LiRod SolarPower Pro
   Customer System Sizing & Load Profile Tools */

(() => {
"use strict";

const $ = id => document.getElementById(id);
const num = id => Number($(id)?.value || 0);

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));

const peso = value =>
  "₱" + (Number(value) || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const STORAGE_KEY =
  "lirodSolarPowerPro.customerEngineering.v1";

let records = {
  loads: [],
  systems: []
};

 let editingLoadIndex = null;  

try {
  records = {
    ...records,
    ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
  };
} catch (error) {
  console.warn("Customer engineering storage unavailable.", error);
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    alert("Unable to save customer records on this device.");
    return false;
  }
}

function calculateSystemSizing() {
  const dailyKwh = num("csDailyKwh");
  const peakLoad = num("csPeakLoad");
  const psh = num("csPsh") || 4.5;
  const pr = (num("csPR") || 75) / 100;
  const panelW = num("csPanelW") || 620;
  const dcAc = num("csDcAc") || 1.2;
  const autonomy = num("csAutonomy") || 1;
  const voltage = num("csBatteryVoltage") || 51.2;
  const dod = (num("csDoD") || 80) / 100;
  const efficiency = (num("csBatteryEfficiency") || 90) / 100;
  const mode = $("csSystemType")?.value || "hybrid";

  if (dailyKwh <= 0 || psh <= 0 || pr <= 0 || panelW <= 0) {
    alert("Enter valid daily energy, sunlight hours, efficiency and panel wattage.");
    return;
  }

  const arrayKw = dailyKwh / (psh * pr);
  const panelCount = Math.ceil(arrayKw * 1000 / panelW);
  const actualArrayKw = panelCount * panelW / 1000;
  const inverterKw = Math.max(peakLoad, actualArrayKw / dcAc);

  const batteryKwh = mode === "grid-tied"
    ? 0
    : dailyKwh * autonomy / (dod * efficiency);

  const batteryAh = batteryKwh * 1000 / voltage;

  const result = {
    date: new Date().toISOString(),
    customer: $("csCustomer")?.value || "",
    location: $("csLocation")?.value || "",
    mode,
    dailyKwh,
    peakLoad,
    psh,
    pr: pr * 100,
    panelW,
    arrayKw: actualArrayKw,
    panelCount,
    inverterKw,
    batteryKwh,
    batteryAh
  };

  records.systems.unshift(result);
  if (!saveRecords()) return;

  const output = $("csSizingResult");
  if (output) {
    output.innerHTML = `
      <h3>System Sizing Result</h3>
      <p>PV Array: <b>${actualArrayKw.toFixed(2)} kWp</b></p>
      <p>Solar Panels: <b>${panelCount} × ${panelW} W</b></p>
      <p>Indicative Inverter: <b>${inverterKw.toFixed(2)} kW</b></p>
      <p>Battery Capacity: <b>${batteryKwh.toFixed(2)} kWh</b></p>
      <p>Battery Capacity: <b>${batteryAh.toFixed(1)} Ah at ${voltage} V</b></p>
      <p><small>Preliminary sizing only. Verify equipment specifications and site conditions.</small></p>
    `;
  }
}

function saveSystemSizing() {
  const result = records.systems[0];

  if (!result) {
    alert("Calculate system sizing first.");
    return;
  }

  if (saveRecords()) {
    renderSavedSystemSizings();
    alert("System sizing saved on this device.");
  }
}
   function renderSavedSystemSizings() {
  const container = $("csSavedSystems");
  if (!container) return;

  if (!records.systems.length) {
    container.innerHTML = "<p>No saved system sizing records yet.</p>";
    return;
  }

  container.innerHTML = records.systems.map((item, index) => `
    <div class="result" style="margin:12px 0">
      <b>${esc(item.customer || "Unnamed Customer")}</b>
      <p>${esc(item.location || "No location")}</p>
      <p>${Number(item.dailyKwh || 0).toFixed(2)} kWh/day</p>
      <p>PV Array: ${Number(item.arrayKw || 0).toFixed(2)} kWp</p>
      <p>Panels: ${Number(item.panelCount || 0)} × ${Number(item.panelW || 0)} W</p>
      <button type="button" class="secondary" data-view-system="${index}">
        View / Reopen
      </button>
      <button type="button" class="secondary" data-delete-system="${index}">
        Delete
      </button>
    </div>
  `).join("");

  container.querySelectorAll("[data-view-system]").forEach(button => {
    button.addEventListener("click", () => {
      const item = records.systems[Number(button.dataset.viewSystem)];
      if (!item) return;

      $("csCustomer").value = item.customer || "";
      $("csLocation").value = item.location || "";
      $("csSystemType").value = item.mode || "hybrid";
      $("csDailyKwh").value = item.dailyKwh || "";
      $("csPeakLoad").value = item.peakLoad || "";
      $("csPsh").value = item.psh || 4.5;
      $("csPR").value = item.pr || 75;
      $("csPanelW").value = item.panelW || 620;

      document.querySelectorAll(".view").forEach(view => {
        view.classList.toggle("active", view.id === "view-system-sizing");
      });

      window.scrollTo({top: 0, behavior: "smooth"});
    });
  });

  container.querySelectorAll("[data-delete-system]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.deleteSystem);
      if (!confirm("Delete this saved system sizing record?")) return;

      records.systems.splice(index, 1);
      if (saveRecords()) renderSavedSystemSizings();
    });
  });
}
 function renderSavedSystemSizings() {
  const container = $("csSavedSystems");
  if (!container) return;

  if (!records.systems.length) {
    container.innerHTML = "<p>No saved system sizing records yet.</p>";
    return;
  }

  container.innerHTML = records.systems.map((item, index) => `
    <div class="result" style="margin:12px 0">
      <b>${esc(item.customer || "Unnamed Customer")}</b>
      <p>${esc(item.location || "No location")}</p>
      <p>${Number(item.dailyKwh || 0).toFixed(2)} kWh/day</p>
      <p>PV Array: ${Number(item.arrayKw || 0).toFixed(2)} kWp</p>
      <p>Panels: ${Number(item.panelCount || 0)} × ${Number(item.panelW || 0)} W</p>
      <button type="button" class="secondary" data-delete-system="${index}">
        Delete
      </button>
    </div>
  `).join("");

  container.querySelectorAll("[data-delete-system]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.deleteSystem);
      if (!confirm("Delete this saved system sizing record?")) return;

      records.systems.splice(index, 1);
      if (saveRecords()) renderSavedSystemSizings();
    });
  });
}
   
 function addApplianceRow(data = {}) {
  const body = $("lpApplianceRows");
  if (!body) return;

  const row = document.createElement("tr");
  row.innerHTML = `
    <td><input value="${esc(data.name || "")}" placeholder="Appliance"></td>
    <td><input type="number" min="0" value="${data.qty || 1}"></td>
    <td><input type="number" min="0" value="${data.watts || 0}"></td>
    <td><input type="number" min="0" step="0.1" value="${data.hours || 0}"></td>
    <td><input type="number" min="0" max="31" value="${data.days || 30}"></td>
    <td>
      <select>
        <option value="essential">Essential</option>
        <option value="important">Important</option>
        <option value="optional">Optional</option>
      </select>
    </td>
    <td><button type="button" class="lpRemoveRow">Remove</button></td>
  `;

  row.querySelector("select").value = data.priority || "essential";
  row.querySelector(".lpRemoveRow").addEventListener("click", () => row.remove());
  body.appendChild(row);
}

function calculateLoadProfile() {
  const body = $("lpApplianceRows");
  if (!body || !body.children.length) {
    alert("Add at least one appliance.");
    return;
  }

  let dailyKwh = 0;
let peakWatts = 0;
const appliances = [];

const priorityMonthlyKwh = {
  essential: 0,
  important: 0,
  optional: 0
};

  [...body.querySelectorAll("tr")].forEach(row => {
    const fields = row.querySelectorAll("input");
    const name = fields[0].value || "Appliance";
    const qty = Number(fields[1].value) || 0;
    const watts = Number(fields[2].value) || 0;
    const hours = Number(fields[3].value) || 0;
    const days = Number(fields[4].value) || 0;
    const priority = row.querySelector("select").value;

    const monthlyKwh = qty * watts * hours * days / 1000;
    dailyKwh += monthlyKwh / 30;
     const priorityKey = String(priority || "essential").toLowerCase();

if (priorityMonthlyKwh[priorityKey] !== undefined) {
  priorityMonthlyKwh[priorityKey] += monthlyKwh;
}
    peakWatts += qty * watts;

    appliances.push({
      name, qty, watts, hours, days, priority, monthlyKwh
    });
  });

  const psh = num("lpPsh") || 4.5;
  const pr = (num("lpPR") || 75) / 100;
  const panelW = num("lpPanelW") || 620;
  const rate = num("lpRate") || 12;
  const offset = (num("lpOffset") || 100) / 100;

  const pvKw = dailyKwh * offset / (psh * pr);
  const panels = Math.ceil(pvKw * 1000 / panelW);
  const monthlyKwh = dailyKwh * 30;
const essentialKwh = priorityMonthlyKwh.essential;
const importantKwh = priorityMonthlyKwh.important;
const optionalKwh = priorityMonthlyKwh.optional;
  const result = { essentialKwh,
importantKwh,
optionalKwh,
    date: new Date().toISOString(),
    customer: $("lpCustomer")?.value || "",
    location: $("lpLocation")?.value || "",
    appliances,
    dailyKwh,
    monthlyKwh,
    peakWatts,
    monthlyCost: monthlyKwh * rate,
    pvKw,
    panels,
    panelW
  };

  if (
  editingLoadIndex !== null &&
  records.loads[editingLoadIndex]
) {
  records.loads[editingLoadIndex] = result;
  editingLoadIndex = null;
} else {
  records.loads.unshift(result);
}
  if (!saveRecords()) return;

  const output = $("lpLoadResult");
  if (output) {
    output.innerHTML = `
      <h3>Appliance Load Profile Result</h3>
      <p>Daily Energy: <b>${dailyKwh.toFixed(2)} kWh/day</b></p>
      <p>Monthly Energy: <b>${monthlyKwh.toFixed(2)} kWh/month</b></p>
      <p>Essential Loads: <b>${essentialKwh.toFixed(2)} kWh/month</b></p>
<p>Important Loads: <b>${importantKwh.toFixed(2)} kWh/month</b></p>
<p>Optional Loads: <b>${optionalKwh.toFixed(2)} kWh/month</b></p>
      <p>Estimated Monthly Cost: <b>${peso(result.monthlyCost)}</b></p>
      <p>Peak Connected Load: <b>${peakWatts.toLocaleString()} W</b></p>
      <p>Indicative PV Array: <b>${pvKw.toFixed(2)} kWp</b></p>
      <p>Solar Panels: <b>${panels} × ${panelW} W</b></p>
      <p><small>Estimate only. Actual consumption and simultaneous loads must be verified.</small></p>
    `;
  }
}

function renderSavedLoadProfiles() {
  const container = $("lpSavedProfiles");
  if (!container) return;

  if (!records.loads.length) {
    container.innerHTML = "<p>No saved load profiles yet.</p>";
    return;
  }

  container.innerHTML = records.loads.map((item, index) => `
    <div class="result" style="margin:12px 0">
      <b>${esc(item.customer || "Unnamed Customer")}</b>
      <p>${esc(item.location || "No location")}</p>
      <p>${Number(item.dailyKwh || 0).toFixed(2)} kWh/day ·
         ${Number(item.monthlyKwh || 0).toFixed(2)} kWh/month</p>
      <button type="button" class="secondary" data-load-profile="${index}">View Profile</button>
      <button type="button" class="secondary" data-edit-load="${index}">Edit</button>
      <button type="button" class="secondary" data-delete-load="${index}">Delete</button>
    </div>
  `).join("");

  container.querySelectorAll("[data-load-profile]").forEach(button => {
  button.addEventListener("click", () => {
    const item = records.loads[Number(button.dataset.loadProfile)];
    if (!item) return;

    const applianceRows = (item.appliances || []).map(a => `
      <tr>
        <td>${esc(a.name || "Appliance")}</td>
        <td>${Number(a.qty || 1)}</td>
        <td>${Number(a.watts || 0)} W</td>
        <td>${Number(a.hours || 0)} hrs</td>
        <td>${Number(a.days || 30)} days</td>
        <td>${esc(a.priority || "essential")}</td>
      </tr>
    `).join("");

    $("lpLoadResult").innerHTML = `
      <h3>Saved Appliance Load Profile</h3>
      <p>Customer: <b>${esc(item.customer || "Unnamed Customer")}</b></p>
      <p>Location: <b>${esc(item.location || "Not provided")}</b></p>
      <p>Daily Energy: <b>${Number(item.dailyKwh || 0).toFixed(2)} kWh/day</b></p>
      <p>Monthly Energy: <b>${Number(item.monthlyKwh || 0).toFixed(2)} kWh/month</b></p>
      <h4>Saved Appliances</h4>
      <div style="overflow-x:auto">
        <table>
          <thead>
            <tr>
              <th>Appliance</th>
              <th>Qty</th>
              <th>Watts</th>
              <th>Hours/day</th>
              <th>Days/month</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>${applianceRows || "<tr><td colspan='6'>No appliance details saved.</td></tr>"}</tbody>
        </table>
      </div>
    `;
  });
});

    container.querySelectorAll("[data-edit-load]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.editLoad);
      const item = records.loads[index];

      if (!item) return; editingLoadIndex = index;

      const body = $("lpApplianceRows");
      if (!body) {
        alert("Load Profile editor was not found.");
        return;
      }

      $("lpCustomer").value = item.customer || "";
      $("lpLocation").value = item.location || "";

      body.innerHTML = "";

      (item.appliances || []).forEach(appliance => {
        addApplianceRow(appliance);
      });

      const loadView = document.querySelector(
        '[data-view="load-profile"]'
      );

      if (loadView) loadView.click();

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  container.querySelectorAll("[data-delete-load]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.deleteLoad);
      if (!confirm("Delete this saved load profile?")) return;

      records.loads.splice(index, 1);
      if (saveRecords()) renderSavedLoadProfiles();
    });
  });
}
   
 
function saveLoadProfile() {
  const result = editingLoadIndex !== null
    ? records.loads[editingLoadIndex]
    : records.loads[0];

  if (!result) {
    alert("Calculate the appliance load profile first.");
    return;
  }

  const customer = prompt(
    "Enter customer name:",
    result.customer || ""
  );

  if (customer === null || !customer.trim()) {
    alert("Customer name is required.");
    return;
  }

  const location = prompt(
    "Enter installation location:",
    result.location || ""
  );

  if (location === null || !location.trim()) {
    alert("Installation location is required.");
    return;
  }

  result.customer = customer.trim();
  result.location = location.trim();

  if (saveRecords()) {
    editingLoadIndex = null;
    renderSavedLoadProfiles();
    alert("Load profile saved successfully.");
  }
}


function transferLoadToSizing() {
  const result = records.loads[0];

  if (!result) {
    alert("Calculate the load profile first.");
    return;
  }

  const customerField = $("csCustomer");
  const locationField = $("csLocation");
  const dailyField = $("csDailyKwh");
  const peakField = $("csPeakLoad");

  if (customerField) customerField.value = result.customer || "";
  if (locationField) locationField.value = result.location || "";
  if (dailyField) dailyField.value = result.dailyKwh.toFixed(2);
  if (peakField) peakField.value = (result.peakWatts / 1000).toFixed(2);

document.querySelectorAll(".view").forEach(view => {
  view.classList.toggle(
    "active",
    view.id === "view-system-sizing"
  );
});

document.querySelectorAll(".nav-item").forEach(button => {
  button.classList.toggle(
    "active",
    button.dataset.view === "system-sizing"
  );
});

const sidebar = document.getElementById("sidebar");
if (sidebar) sidebar.classList.remove("open");

window.scrollTo({ top: 0, behavior: "smooth" });
   
  alert("Customer details and load profile transferred to System Sizing.");
}


function printEngineeringReport(type) {
  const system = records.systems[0];
  const load = records.loads[0];

  if (!system && !load) {
    alert("Calculate the load profile or system sizing first.");
    return;
  }

  const customer = esc(
    system?.customer || load?.customer || "Not provided"
  );
  const location = esc(
    system?.location || load?.location || "Not provided"
  );

  const logoUrl = new URL("lirod-logo.png", window.location.href).href;

  const applianceRows = load?.appliances?.map(a => `
    <tr>
      <td>${esc(a.name)}</td>
      <td>${a.qty}</td>
      <td>${a.watts} W</td>
      <td>${a.hours}</td>
      <td>${a.days}</td>
      <td>${a.monthlyKwh.toFixed(2)} kWh</td>
    </tr>
  `).join("") || "";

  const report = `
    <section>
      <h2>1. Customer & Site Information</h2>
      <p><b>Customer:</b> ${customer}</p>
      <p><b>Installation Location:</b> ${location}</p>
      <p><b>Report Date:</b> ${new Date().toLocaleDateString("en-PH")}</p>
    </section>

    ${load ? `
      <section>
        <h2>2. Appliance Load Profile</h2>
        <p>Daily Energy: <b>${load.dailyKwh.toFixed(2)} kWh/day</b></p>
        <p>Monthly Energy: <b>${load.monthlyKwh.toFixed(2)} kWh/month</b></p>
        <p>Estimated Monthly Cost: <b>${peso(load.monthlyCost)}</b></p>
        <p>Peak Connected Load: <b>${load.peakWatts.toLocaleString()} W</b></p>
        <h3>Appliance Schedule</h3>
        <table>
          <thead>
            <tr>
              <th>Appliance</th><th>Qty</th><th>Watts</th>
              <th>Hours/day</th><th>Days/month</th><th>Energy/month</th>
            </tr>
          </thead>
          <tbody>${applianceRows}</tbody>
        </table>
      </section>
    ` : ""}

    ${system ? `
      <section>
        <h2>3. PV System Sizing</h2>
        <p>System Type: <b>${esc(system.mode)}</b></p>
        <p>Daily Energy Requirement: <b>${system.dailyKwh.toFixed(2)} kWh/day</b></p>
        <p>Peak Load: <b>${system.peakLoad.toFixed(2)} kW</b></p>
        <p>Peak Sun Hours: <b>${system.psh}</b></p>
        <p>Performance Ratio: <b>${system.pr}%</b></p>
        <p>PV Array: <b>${system.arrayKw.toFixed(2)} kWp</b></p>
        <p>Solar Panels: <b>${system.panelCount} × ${system.panelW} W</b></p>
        <p>Indicative Inverter: <b>${system.inverterKw.toFixed(2)} kW</b></p>
        <p>Battery Capacity: <b>${system.batteryKwh.toFixed(2)} kWh</b></p>
        <p>Battery Bank: <b>${system.batteryAh.toFixed(1)} Ah at 51.2 V</b></p>
      </section>
    ` : ""}

    <section>
      <h2>4. Engineering Notes & Assumptions</h2>
      <ul>
        <li>Results are preliminary planning estimates.</li>
        <li>Confirm actual appliance nameplates and operating schedules.</li>
        <li>Verify inverter continuous and surge ratings.</li>
        <li>Verify battery usable capacity, BMS limits and autonomy.</li>
        <li>Check PV module Voc, Vmp, Isc and string limits against inverter specifications.</li>
        <li>Complete protection, grounding, cable and structural calculations before installation.</li>
        <li>Confirm applicable Philippine electrical and utility requirements.</li>
      </ul>
    </section>
  `;

  const win = window.open("", "_blank");
  if (!win) {
    alert("Allow pop-ups to print this report.");
    return;
  }

  win.document.write(`
    <!doctype html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>LiRod Professional System Sizing Report</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #20343a;
          margin: 28px;
          line-height: 1.5;
        }
        header {
          display: flex;
          align-items: center;
          gap: 18px;
          border-bottom: 3px solid #174f45;
          padding-bottom: 16px;
        }
        header img { width: 90px; height: auto; }
        h1 { font-size: 22px; margin: 0; }
        h2 {
          color: #174f45;
          font-size: 17px;
          border-bottom: 1px solid #cbd8d3;
          padding-bottom: 6px;
        }
        section { margin-top: 24px; }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
        }
        th, td {
          border: 1px solid #ccd6d2;
          padding: 7px;
          text-align: left;
        }
        th { background: #eaf2ed; }
        .note {
          margin-top: 28px;
          padding: 12px;
          background: #eef4ef;
          font-size: 11px;
        }
        @media print {
          body { margin: 15mm; }
          button { display: none; }
          section {
  break-inside: auto;
  page-break-inside: auto;
}

h2 {
  break-after: avoid;
  page-break-after: avoid;
}

tr {
  break-inside: avoid;
  page-break-inside: avoid;
}
        }
      </style>
    </head>
    <body>
      <header>
        <img src="${logoUrl}" alt="LiRod Logo">
        <div>
          <h1>LiRod SolarPower Pro</h1>
          <p>Professional PV System Sizing Report</p>
        </div>
      </header>

      ${report}

      <div class="note">
        Prepared using LiRod SolarPower Pro APP-002.
        This report is not a substitute for a verified electrical
        design, site inspection or professional approval.
      </div>

      <p><button onclick="window.print()">Print / Save as PDF</button></p>
    </body>
    </html>
  `);

  win.document.close();
}

   const QUICK_APPLIANCES = {
  led: {name:"LED Bulb",watts:10,hours:6,days:30},
  fluorescent: {name:"Fluorescent Lamp",watts:40,hours:6,days:30},
  fan: {name:"Electric Fan",watts:60,hours:8,days:30},
  aircooler: {name:"Air Cooler",watts:100,hours:6,days:30},
  tv: {name:"LED Television",watts:100,hours:5,days:30},
  sound: {name:"Sound System",watts:100,hours:3,days:30},
  fridge: {name:"Refrigerator",watts:150,hours:10,days:30},
  rice: {name:"Rice Cooker",watts:700,hours:1,days:30},
  microwave: {name:"Microwave",watts:1200,hours:0.5,days:30},
  kettle: {name:"Electric Kettle",watts:1500,hours:0.25,days:30},
  induction: {name:"Induction Cooker",watts:1800,hours:1,days:30},
  washer: {name:"Washing Machine",watts:500,hours:1,days:12},
  iron: {name:"Electric Iron",watts:1000,hours:0.5,days:8},
  pump: {name:"Water Pump",watts:750,hours:1,days:30},
  heater: {name:"Water Heater",watts:1500,hours:0.5,days:30},
  ac: {name:"Air Conditioner",watts:1000,hours:8,days:30},
  laptop: {name:"Laptop",watts:65,hours:6,days:30},
  desktop: {name:"Desktop Computer",watts:200,hours:6,days:30},
  wifi: {name:"Wi-Fi Router",watts:12,hours:24,days:30},
  charger: {name:"Phone Charger",watts:10,hours:3,days:30}
};

function addQuickAppliance() {
  const selector = $("lpQuickAppliance");
  const preset = QUICK_APPLIANCES[selector?.value];

  if (!preset) {
    alert("Please select an appliance first.");
    return;
  }

  addApplianceRow({
    ...preset,
    qty: 1,
    priority: "essential"
  });

  selector.value = "";
}
function initializeCustomerEngineering() {
  const bind = (id, event, callback) => {
    const element = $(id);
    if (element) element.addEventListener(event, callback);
  };

  bind("csCalculate", "click", calculateSystemSizing);
  bind("csSave", "click", saveSystemSizing);
  bind("csPrint", "click", () => printEngineeringReport("system"));

  bind("lpAddAppliance", "click", () => addApplianceRow());
  bind("lpCalculate", "click", calculateLoadProfile);
  bind("lpSave", "click", saveLoadProfile);
  bind("lpTransfer", "click", transferLoadToSizing);
  bind("lpPrint", "click", () => printEngineeringReport("load"));
bind("lpQuickAdd", "click", addQuickAppliance);
  if ($("lpApplianceRows") && !$("lpApplianceRows").children.length) {
    [
      {name:"LED Lights",qty:8,watts:10,hours:6,days:30},
      {name:"Electric Fan",qty:2,watts:60,hours:8,days:30},
      {name:"Refrigerator",qty:1,watts:150,hours:10,days:30},
      {name:"Television",qty:1,watts:100,hours:5,days:30}
    ].forEach(addApplianceRow);
  }
}

renderSavedLoadProfiles();
renderSavedSystemSizings();
initializeCustomerEngineering();
   
})();

 
