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
