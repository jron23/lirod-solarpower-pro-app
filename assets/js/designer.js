
(() => {
  "use strict";

  const STORAGE_KEY = "lirodSolarPowerPro.designs.v1";
  const section = document.getElementById("view-designer");

  if (!section) return;

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[c]));

  let designs = [];

  try {
    designs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(designs)) designs = [];
  } catch {
    designs = [];
  }

  section.innerHTML = `
    <div class="page-heading">
      <div>
        <p class="eyebrow">SYSTEM ENGINEERING · APP-002</p>
        <h1>PV System Designer</h1>
        <p class="muted">Preliminary residential and commercial PV sizing.</p>
      </div>
    </div>

    <div class="panel">
      <h2>Project information</h2>
      <label>Design / Customer name
        <input id="designName" maxlength="80" placeholder="Customer or project name">
      </label>
      <label>Installation location
        <input id="designLocation" placeholder="e.g. Lemery, Batangas">
      </label>
    </div>

    <div class="panel">
      <h2>PV array sizing</h2>
      <div class="fields">
        <label>Daily energy consumption (kWh/day)
          <input id="designDaily" type="number" min="0.1" step="0.1" value="15">
        </label>
        <label>Peak sun hours (hours/day)
          <input id="designSun" type="number" min="0.1" step="0.1" value="4.5">
        </label>
        <label>System derating factor
          <input id="designDerating" type="number" min="0.5" max="1" step="0.01" value="0.8">
        </label>
        <label>Solar panel rating (watts)
          <input id="designWatts" type="number" min="1" step="1" value="550">
        </label>
      </div>

      <button class="primary" id="designCalculate" type="button">
        Calculate PV System
      </button>

      <div class="result" id="designResult" aria-live="polite">
        <small>PRELIMINARY DESIGN RESULT</small>
        <strong>— kWp</strong>
        <p>Enter your project values and calculate.</p>
      </div>

      <button class="primary" id="designSave" type="button" disabled>
        Save PV Design
      </button>

      <p class="note">
        Preliminary energy-based estimate only. This is not a final
        electrical design. Verify module Voc, Vmp, Isc, inverter
        MPPT limits, string configuration, battery requirements,
        protection devices, cable sizing, roof conditions, and
        applicable Philippine electrical requirements before installation.
      </p>
    </div>

    <div class="section-title">
      <div>
        <h2>Saved PV designs</h2>
        <p class="muted">Stored locally on this device.</p>
      </div>
    </div>
    <div class="records" id="savedDesigns">
      <p class="empty">No saved designs yet.</p>
    </div>
  `;

  let currentDesign = null;

  const get = id => document.getElementById(id);

  function calculate() {
    const daily = Number(get("designDaily").value);
    const sun = Number(get("designSun").value);
    const derating = Number(get("designDerating").value);
    const watts = Number(get("designWatts").value);

    if (
      !(daily > 0 && sun > 0 &&
      derating >= 0.5 && derating <= 1 && watts > 0)
    ) {
      alert("Please enter valid values. Derating must be between 0.50 and 1.00.");
      return;
    }

    const requiredKwp = daily / (sun * derating);
    const panelCount = Math.ceil(requiredKwp * 1000 / watts);
    const installedKwp = panelCount * watts / 1000;

    currentDesign = {
      name: get("designName").value.trim(),
      location: get("designLocation").value.trim(),
      daily,
      sun,
      derating,
      watts,
      requiredKwp,
      panelCount,
      installedKwp
    };

    get("designResult").innerHTML = `
      <small>PRELIMINARY PV ARRAY RESULT</small>
      <strong>${requiredKwp.toFixed(2)} kWp required</strong>
      <p>
        Recommended module count: <b>${panelCount} panels</b><br>
        Panel rating: ${watts} W<br>
        Estimated installed capacity: <b>${installedKwp.toFixed(2)} kWp</b>
      </p>
    `;

    get("designSave").disabled = false;
  }

  function renderSaved() {
    const container = get("savedDesigns");

    if (!designs.length) {
      container.innerHTML = '<p class="empty">No saved designs yet.</p>';
      return;
    }

    container.innerHTML = designs.map(item => `
      <div class="project-row">
        <div>
          <strong>${escapeHTML(item.name || "Untitled design")}</strong>
          <br>
          <small>${escapeHTML(item.location || "Location not set")}</small>
        </div>
        <small>${Number(item.installedKwp).toFixed(2)} kWp · ${item.panelCount} panels</small>
        <button class="delete" type="button" data-remove="${escapeHTML(item.id)}">
          Delete
        </button>
      </div>
    `).join("");

    container.querySelectorAll("[data-remove]").forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this saved PV design?")) return;

        designs = designs.filter(item => item.id !== button.dataset.remove);

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
          renderSaved();
        } catch {
          alert("Unable to update local storage.");
        }
      });
    });
  }

  get("designCalculate").addEventListener("click", calculate);

  get("designSave").addEventListener("click", () => {
    if (!currentDesign) return;

    currentDesign.id = String(Date.now());
    currentDesign.created = new Date().toISOString();

    designs.unshift(currentDesign);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
      currentDesign = null;
      get("designSave").disabled = true;
      renderSaved();
      alert("PV design saved on this device.");
    } catch {
      designs.shift();
      alert("Unable to save. Check available browser storage.");
    }
  });

  renderSaved();
})();
