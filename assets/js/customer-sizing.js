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
  if (saveRecords()) alert("System sizing saved on this device.");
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

  const result = {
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

  records.loads.unshift(result);
  if (!saveRecords()) return;

  const output = $("lpLoadResult");
  if (output) {
    output.innerHTML = `
      <h3>Appliance Load Profile Result</h3>
      <p>Daily Energy: <b>${dailyKwh.toFixed(2)} kWh/day</b></p>
      <p>Monthly Energy: <b>${monthlyKwh.toFixed(2)} kWh/month</b></p>
      <p>Estimated Monthly Cost: <b>${peso(result.monthlyCost)}</b></p>
      <p>Peak Connected Load: <b>${peakWatts.toLocaleString()} W</b></p>
      <p>Indicative PV Array: <b>${pvKw.toFixed(2)} kWp</b></p>
      <p>Solar Panels: <b>${panels} × ${panelW} W</b></p>
      <p><small>Estimate only. Actual consumption and simultaneous loads must be verified.</small></p>
    `;
  }
}

 function saveLoadProfile() {
  const result = records.loads[0];
  if (!result) {
    alert("Calculate the appliance load profile first.");
    return;
  }
  if (saveRecords()) alert("Load profile saved on this device.");
}

function transferLoadToSizing() {
  const result = records.loads[0];
  if (!result) {
    alert("Calculate the load profile first.");
    return;
  }

  const dailyField = $("csDailyKwh");
  const peakField = $("csPeakLoad");

  if (dailyField) dailyField.value = result.dailyKwh.toFixed(2);
  if (peakField) peakField.value = (result.peakWatts / 1000).toFixed(2);

  alert("Load profile transferred to System Sizing.");
}

function printEngineeringReport(type) {
  const result = type === "load"
    ? records.loads[0]
    : records.systems[0];

  if (!result) {
    alert("Calculate a result before printing.");
    return;
  }

  const title = type === "load"
    ? "Appliance & Load Profile Report"
    : "Customer System Sizing Report";

  const details = type === "load"
    ? `
      <p>Daily Energy: ${result.dailyKwh.toFixed(2)} kWh</p>
      <p>Monthly Energy: ${result.monthlyKwh.toFixed(2)} kWh</p>
      <p>Monthly Cost: ${peso(result.monthlyCost)}</p>
      <p>Peak Connected Load: ${result.peakWatts} W</p>
      <p>PV Array: ${result.pvKw.toFixed(2)} kWp</p>
      <p>Panels: ${result.panels} × ${result.panelW} W</p>
      <h3>Appliances</h3>
      <ul>${result.appliances.map(a =>
        `<li>${esc(a.name)} — ${a.qty} × ${a.watts} W, ${a.hours} hours/day</li>`
      ).join("")}</ul>
    `
    : `
      <p>System Type: ${esc(result.mode)}</p>
      <p>Daily Energy: ${result.dailyKwh} kWh</p>
      <p>PV Array: ${result.arrayKw.toFixed(2)} kWp</p>
      <p>Panels: ${result.panelCount} × ${result.panelW} W</p>
      <p>Indicative Inverter: ${result.inverterKw.toFixed(2)} kW</p>
      <p>Battery: ${result.batteryKwh.toFixed(2)} kWh</p>
      <p>Battery Capacity: ${result.batteryAh.toFixed(1)} Ah</p>
    `;

  const win = window.open("", "_blank");
  if (!win) {
    alert("Allow pop-ups to print this report.");
    return;
  }

  win.document.write(`
    <!doctype html>
    <html><head><title>${title}</title>
    <style>
      body{font-family:Arial,sans-serif;padding:28px;color:#222}
      h1{font-size:22px}p{margin:10px 0}
      @media print{button{display:none}}
    </style></head><body>
    <h1>LiRod SolarPower Pro</h1>
    <h2>${title}</h2>
    <p>Customer: ${esc(result.customer)}</p>
    function initializeCustomerEngineering() {
    <p>Location: ${esc(result.location)}</p>
    ${details}
    <p><small>Preliminary engineering estimate. Verify all site and equipment details before installation.</small></p>
    <button onclick="window.print()">Print / Save PDF</button>
    </body></html>
  `);
  win.document.close();
}
const QUICK_APPLIANCES = {
  led: {name:"LED Bulb", watts:10, hours:6, days:30},
  fluorescent: {name:"Fluorescent Lamp", watts:40, hours:6, days:30},
  fan: {name:"Electric Fan", watts:60, hours:8, days:30},
  aircooler: {name:"Air Cooler", watts:100, hours:6, days:30},
  tv: {name:"LED Television", watts:100, hours:5, days:30},
  sound: {name:"Sound System", watts:100, hours:3, days:30},
  fridge: {name:"Refrigerator", watts:150, hours:10, days:30},
  rice: {name:"Rice Cooker", watts:700, hours:1, days:30},
  microwave: {name:"Microwave", watts:1200, hours:0.5, days:30},
  kettle: {name:"Electric Kettle", watts:1500, hours:0.25, days:30},
  induction: {name:"Induction Cooker", watts:1800, hours:1, days:30},
  washer: {name:"Washing Machine", watts:500, hours:1, days:12},
  iron: {name:"Electric Iron", watts:1000, hours:0.5, days:8},
  pump: {name:"Water Pump", watts:750, hours:1, days:30},
  heater: {name:"Water Heater", watts:1500, hours:0.5, days:30},
  ac: {name:"Air Conditioner", watts:1000, hours:8, days:30},
  laptop: {name:"Laptop", watts:65, hours:6, days:30},
  desktop: {name:"Desktop Computer", watts:200, hours:6, days:30},
  wifi: {name:"Wi-Fi Router", watts:12, hours:24, days:30},
  charger: {name:"Phone Charger", watts:10, hours:3, days:30}
};

function addQuickAppliance() {
  const select = $("lpQuickAppliance");
  const preset = QUICK_APPLIANCES[select.value];

  if (!preset) {
    alert("Please select an appliance first.");
    return;
  }

  addApplianceRow({...preset, qty:1, priority:"essential"});
  select.value = "";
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

initializeCustomerEngineering();

})();

 
