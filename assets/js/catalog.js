
(() => {
  "use strict";

  window.LiRodPVCatalog = [
    {id:"pv-module",category:"Solar panels",name:"Solar PV Module",description:"Enter brand, model, wattage and electrical specifications.",unit:"pcs"},
    {id:"hybrid-inverter",category:"Inverters",name:"Hybrid Inverter",description:"Enter brand, model, AC rating and MPPT specifications.",unit:"unit"},
    {id:"grid-inverter",category:"Inverters",name:"Grid-tie Inverter",description:"Enter brand, model and AC rating.",unit:"unit"},
    {id:"battery",category:"Battery storage",name:"Battery Storage",description:"Enter chemistry, voltage, capacity and BMS details.",unit:"unit"},
    {id:"mounting",category:"Mounting systems",name:"PV Mounting Structure",description:"Roof-specific rails, clamps, feet and hardware.",unit:"set"},
    {id:"dc-protection",category:"Protection devices",name:"DC Protection Devices",description:"Specify DC isolator, breaker, fuse and SPD ratings.",unit:"lot"},
    {id:"ac-protection",category:"Protection devices",name:"AC Protection Devices",description:"Specify AC breakers, isolator and SPD ratings.",unit:"lot"},
    {id:"dc-cable",category:"Cables and wiring",name:"PV DC Cable",description:"Specify conductor size and measured route length.",unit:"meter"},
    {id:"ac-cable",category:"Cables and wiring",name:"AC Cable",description:"Specify conductor size and measured route length.",unit:"meter"},
    {id:"grounding",category:"Grounding and accessories",name:"Grounding and Accessories",description:"Grounding conductor, lugs, connectors and labels.",unit:"lot"},
    {id:"mc4",category:"Grounding and accessories",name:"PV Connectors",description:"Compatible PV connectors; verify manufacturer compatibility.",unit:"pair"},
    {id:"conduit",category:"Cables and wiring",name:"Conduit / Cable Tray",description:"Specify type, diameter and measured route length.",unit:"meter"},
    {id:"labor",category:"Installation services",name:"Installation Labor",description:"Installation, testing and commissioning labor.",unit:"lot"},
    {id:"transport",category:"Installation services",name:"Transportation",description:"Delivery and site transportation allowance.",unit:"trip"}
  ];
})();
