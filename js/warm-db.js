/**
 * BinPulse — U.S. EPA WARM v16 Material Recovery, Contamination Trap & Carbon Factor Catalog.
 * Emission factors represent net metric tons CO2e avoided per short ton recycled/composted vs landfilled,
 * expressed equivalently as kg CO2e avoided per kg diverted (U.S. EPA WARM v16 public documentation).
 */

export const BIN_STREAMS = {
  recycle: {
    id: "recycle",
    label: "Curbside Recycle",
    short: "Recycle",
    color: "#1D4ED8",
    guidance: "Clean, empty, and dry containers or clean fiber only."
  },
  compost: {
    id: "compost",
    label: "Organics / Compost",
    short: "Compost",
    color: "#2F6F4E",
    guidance: "Food scraps, coffee grounds, and uncoated food-soiled paper."
  },
  dropoff: {
    id: "dropoff",
    label: "Retail Film / Special Drop-Off",
    short: "Drop-Off",
    color: "#C26D0A",
    guidance: "Never place in curbside bins—jams MRF rotating screens. Return to grocery film drop-off."
  },
  ewaste: {
    id: "ewaste",
    label: "E-Waste / Hazardous Drop-Off",
    short: "E-Waste",
    color: "#B91C1C",
    guidance: "Fire or heavy-metal hazard in standard trucks/MRFs. Take to certified e-waste / HHW depot."
  },
  landfill: {
    id: "landfill",
    label: "Landfill / Residual Trash",
    short: "Landfill",
    color: "#475569",
    guidance: "Non-recyclable multi-layer or heavily contaminated residual material."
  }
};

export const WASTE_CATALOG = [
  { id: "aluminum_can", name: "Aluminum Beverage Can", aliases: ["soda can", "coke can", "beer can", "tin"], bin: "recycle", avgKg: 0.015, co2PerKg: 9.13, prep: "Empty completely; rinsing lightly prevents sticky odors. Do not crush if single-stream optical sorting is used.", trap: false, epaRef: "EPA WARM v16 — Aluminum Cans" },
  { id: "corrugated_cardboard", name: "Clean Corrugated Cardboard Box", aliases: ["amazon box", "shipping box", "cardboard"], bin: "recycle", avgKg: 0.45, co2PerKg: 3.14, prep: "Flatten completely and remove plastic air pillows and packing tape blobs.", trap: false, epaRef: "EPA WARM v16 — Corrugated Containers" },
  { id: "greasy_pizza_box", name: "Greasy / Cheese-Soiled Pizza Box", aliases: ["pizza box", "oily cardboard", "greasy box"], bin: "compost", avgKg: 0.32, co2PerKg: 0.68, prep: "Tear off clean lid for recycling; place grease-soaked bottom in organics/compost (or trash if no compost).", trap: true, trapWarning: "Wish-cycling trap: grease ruins paper pulp fibers and contaminates clean cardboard bales.", epaRef: "EPA WARM v16 — Food-Soiled Paper" },
  { id: "pet_bottle", name: "PET Plastic Bottle (#1)", aliases: ["water bottle", "plastic bottle", "soda bottle", "pet"], bin: "recycle", avgKg: 0.025, co2PerKg: 1.04, prep: "Empty liquid, replace cap tightly so small caps aren't lost through MRF screens.", trap: false, epaRef: "EPA WARM v16 — PET (#1)" },
  { id: "hdpe_jug", name: "HDPE Milk / Detergent Jug (#2)", aliases: ["milk jug", "detergent bottle", "hdpe"], bin: "recycle", avgKg: 0.062, co2PerKg: 0.78, prep: "Empty and quick-rinse; leave cap screwed on.", trap: false, epaRef: "EPA WARM v16 — HDPE (#2)" },
  { id: "plastic_grocery_bag", name: "Plastic Grocery Bag / Film Wrap", aliases: ["plastic bag", "shopping bag", "film", "bubble wrap", "poly mailer", "shrink wrap"], bin: "dropoff", avgKg: 0.008, co2PerKg: 0.92, prep: "Keep clean and dry; take to retail Store Drop-Off bin.", trap: true, trapWarning: "Top MRF Jammer: plastic film tangles around optical disc screens, forcing costly facility shutdowns and load rejection.", epaRef: "How2Recycle / EPA LDPE Film Guidance" },
  { id: "coffee_cup_paper", name: "Disposable Paper Coffee Cup (PE-Lined)", aliases: ["coffee cup", "starbucks cup", "paper cup", "to-go cup"], bin: "landfill", avgKg: 0.018, co2PerKg: 0.0, prep: "Remove recyclable cardboard sleeve; most paper coffee cups have a bonded polyethylene waterproof liner that fails standard repulping.", trap: true, trapWarning: "Wish-cycling trap: bonded plastic liner causes paper mills to reject bales. Switch to a reusable tumbler.", epaRef: "Municipal MRF Contamination Audit" },
  { id: "glass_bottle", name: "Clear / Amber Glass Bottle or Jar", aliases: ["glass jar", "wine bottle", "glass bottle"], bin: "recycle", avgKg: 0.34, co2PerKg: 0.28, prep: "Empty and rinse; remove metal lid and recycle separately.", trap: false, epaRef: "EPA WARM v16 — Glass" },
  { id: "steel_tin_can", name: "Steel / Tin Food Can", aliases: ["soup can", "bean can", "steel can", "tuna can"], bin: "recycle", avgKg: 0.045, co2PerKg: 1.83, prep: "Rinse food residue thoroughly; paper label can stay on.", trap: false, epaRef: "EPA WARM v16 — Steel Cans" },
  { id: "office_paper", name: "Clean Office Paper / Printer Sheets", aliases: ["paper", "notebook", "flyers", "junk mail", "newspaper"], bin: "recycle", avgKg: 0.25, co2PerKg: 2.86, prep: "Keep dry; staples are fine, remove plastic binders.", trap: false, epaRef: "EPA WARM v16 — Office Paper" },
  { id: "food_scraps", name: "Food Scraps / Produce Peels", aliases: ["food waste", "leftovers", "banana peel", "coffee grounds", "scraps"], bin: "compost", avgKg: 0.50, co2PerKg: 0.65, prep: "Place in organics/compost bin to prevent anaerobic landfill methane (28x more potent than CO2 over 100 years).", trap: true, trapWarning: "High Contamination Hazard if placed in recycling: wet food ruins dry paper and causes entire bin loads to be landfilled.", epaRef: "EPA WARM v16 — Food Waste Composting vs Landfill" },
  { id: "lithium_battery", name: "Lithium-Ion Battery / Power Bank / Vape", aliases: ["battery", "lithium", "power bank", "vape", "phone battery"], bin: "ewaste", avgKg: 0.09, co2PerKg: 4.80, prep: "Tape terminals with clear tape and drop at certified e-waste / battery retailer bin.", trap: true, trapWarning: "CRITICAL FIRE HAZARD: Punctured lithium batteries cause thousands of garbage truck and MRF fires annually. Never bin curbside.", epaRef: "EPA Lithium Battery Recycling Advisory" },
  { id: "laptop_charger_cables", name: "USB Cables / Chargers / Small Electronics", aliases: ["usb cable", "charger", "headphones", "earbuds", "mouse", "keyboard", "electronics"], bin: "ewaste", avgKg: 0.18, co2PerKg: 3.95, prep: "Bundle cords and take to campus/retail e-waste recycling drop-off.", trap: true, trapWarning: "MRF Tangler & Heavy Metals: cords wrap around sorting shafts and contain recoverable copper/gold.", epaRef: "EPA WARM v16 — Mixed Electronics" },
  { id: "styrofoam_clamshell", name: "Expanded Polystyrene (Styrofoam #6)", aliases: ["styrofoam", "foam cup", "takeout foam", "packing peanuts"], bin: "landfill", avgKg: 0.022, co2PerKg: 0.0, prep: "Not accepted in 95%+ of curbside programs; breaks into micro-beads that contaminate sorting streams.", trap: true, trapWarning: "Wish-cycling trap: polystyrene #6 shatters on MRF belts and contaminates clean plastic/paper bales.", epaRef: "MRF Operational Exclusion Standard" },
  { id: "chip_bag_foil", name: "Foil-Lined Snack / Chip Bag", aliases: ["chip bag", "snack wrapper", "candy wrapper", "granola wrapper"], bin: "landfill", avgKg: 0.012, co2PerKg: 0.0, prep: "Multi-material metallized film cannot be separated by standard recyclers.", trap: true, trapWarning: "Multi-layer metallized film triggers optical sorter misreads.", epaRef: "Packaging Material Stream Guide" },
  { id: "compostable_pla_cup", name: "Bioplastic PLA 'Compostable' Cup (#7)", aliases: ["pla cup", "compostable cup", "bioplastic"], bin: "compost", avgKg: 0.016, co2PerKg: 0.42, prep: "Only industrial composting facilities reach 60°C needed to break down PLA; never put in plastic recycling (#1/#2).", trap: true, trapWarning: "Critical Plastic Contaminant: PLA melts at lower temps than PET, ruining entire recycled PET resin batches.", epaRef: "EPA & BPI Compostable Plastics Guidance" },
  { id: "milk_carton_tetra", name: "Aseptic Drink Carton / Tetra Pak", aliases: ["milk carton", "juice box", "oat milk carton", "tetra pak"], bin: "recycle", avgKg: 0.035, co2PerKg: 1.15, prep: "Empty completely, push straw inside or discard, verify local carton acceptance.", trap: false, epaRef: "Carton Council / EPA Fiber Composite" },
  { id: "textile_cotton_shirt", name: "Clean Unwanted Clothing / Textiles", aliases: ["shirt", "jeans", "clothes", "fabric", "shoes", "textile"], bin: "dropoff", avgKg: 0.40, co2PerKg: 2.38, prep: "Donate wearable items or use textile recycling drop-off; never put fabrics in curbside recycling.", trap: true, trapWarning: "MRF Tangler: textiles jam conveyors immediately.", epaRef: "EPA WARM v16 — Textiles" }
];

/**
 * Search/classify an everyday item description via fuzzy token & alias matching.
 */
export function classifyWasteItem(query) {
  const clean = String(query || "").trim().toLowerCase();
  if (!clean) return [];
  const tokens = clean.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);

  const scored = WASTE_CATALOG.map((item) => {
    let score = 0;
    const hay = `${item.name} ${item.aliases.join(" ")}`.toLowerCase();
    if (hay.includes(clean)) score += 100;
    for (const a of item.aliases) {
      if (a === clean) score += 120;
      else if (clean.includes(a) || a.includes(clean)) score += 60;
    }
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 20;
    }
    return { item, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 6).map((x) => x.item);
}
