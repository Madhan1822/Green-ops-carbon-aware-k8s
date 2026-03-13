require("dotenv").config();
const axios = require("axios");
const { execSync } = require("child_process");
const fs = require("fs");

const API_KEY = process.env.API_KEY;
const DEPLOYMENT = "green-app";
const NAMESPACE = "default";

// Regions to evaluate
const REGIONS = ["IN", "SG", "DE", "US-CAL"];

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

function saveState(data) {
  fs.writeFileSync("/data/state.json", JSON.stringify(data, null, 2));
}

// Fetch carbon intensity for a region
async function getCarbonIntensity(region) {
  try {
    const response = await axios.get(
      `https://api.electricitymap.org/v3/carbon-intensity/latest?zone=${region}`,
      {
        headers: { "auth-token": API_KEY },
      }
    );
    return response.data.carbonIntensity;
  } catch (err) {
    log(`Error fetching ${region}: ${err.response?.status || err.message}`);
    return null; // Ignore failed regions
  }
}

// Get current REGION env from deployment
function getCurrentRegion() {
  try {
    const output = execSync(
      `kubectl get deployment ${DEPLOYMENT} -n ${NAMESPACE} -o jsonpath="{.spec.template.spec.containers[0].env[?(@.name=='REGION')].value}"`
    ).toString().replace(/"/g, "").trim();

    return output || null;
  } catch (err) {
    log("Error reading current deployment region.");
    return null;
  }
}

// Update deployment REGION env
function updateRegion(newRegion) {
  try {
    execSync(
      `kubectl set env deployment/${DEPLOYMENT} REGION=${newRegion} -n ${NAMESPACE}`
    );
    log(`Migration complete. REGION updated to ${newRegion}`);
  } catch (err) {
    log("Error updating deployment region.");
  }
}

async function runArbitrator() {
  log("Checking carbon intensity across regions...");

  const results = {};

  for (const region of REGIONS) {
    const intensity = await getCarbonIntensity(region);
    if (intensity !== null) {
      results[region] = intensity;
      log(`${region}: ${intensity} gCO2/kWh`);
    }
  }

  if (Object.keys(results).length === 0) {
    log("No valid carbon data retrieved.");
    return;
  }

  const cleanestRegion = Object.keys(results).reduce((a, b) =>
    results[a] < results[b] ? a : b
  );

  const cleanestValue = results[cleanestRegion];

  log(`🌱 Cleanest region: ${cleanestRegion} (${cleanestValue} gCO2/kWh)`);

  const currentRegion = getCurrentRegion();
  log(`Current deployment region: ${currentRegion || "Not set"}`);

  // ✅ Save state PROPERLY
  saveState({
    timestamp: new Date().toISOString(),
    results,
    cleanestRegion,
    cleanestValue,
    currentRegion,
  });

  if (currentRegion === cleanestRegion) {
    log("Already running in cleanest region. No migration needed.");
    return;
  }

  log(`Migrating workload to ${cleanestRegion}...`);
  updateRegion(cleanestRegion);
}

runArbitrator();