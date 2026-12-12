// SENTINEL AI — browser demonstration only. All sensor readings are simulated.

const machines = [
  { name: "Machine 01", type: "01 / MOTOR UNIT", temperature: 62, vibration: 2.4, rpm: 1450 },
  { name: "Machine 02", type: "02 / PUMP UNIT", temperature: 78, vibration: 4.8, rpm: 1380 },
  { name: "Machine 03", type: "03 / MOTOR UNIT", temperature: 59, vibration: 2.1, rpm: 1460 }
];

const $ = (id) => document.getElementById(id);
const statusOf = (m) => m.temperature >= 80 || m.vibration >= 5 ? "HIGH RISK" : (m.temperature >= 70 || m.vibration >= 4 ? "WARNING" : "NORMAL");
let monitoringTimer = null;
let temperatureHistory = [];
let readingHistory = [];
let safetyAlerts = [];
let previousMachineStatus = {};

// Demo registration: this only reveals the dashboard; it does not create a secure account.
const registerForm = $("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("userName").value.trim();
    const email = $("userEmail").value.trim();
    const password = $("userPassword").value;
    if (!name || !email || password.length < 8) {
      if ($("authMessage")) $("authMessage").textContent = "Enter your name, a valid email, and a demo password of at least 8 characters.";
      return;
    }
    $("authScreen").style.display = "none";
    document.querySelector(".app")?.classList.add("show");
    const heading = document.querySelector(".welcome h2");
    if (heading) heading.textContent = `Welcome, ${name}`;
  });
}

function updateMachine() {
  const select = $("machineSelect");
  if (!select) return;
  const machine = machines[Number(select.value)];
  if (!machine) return;
  const status = statusOf(machine);
  if ($("machineName")) $("machineName").textContent = machine.name;
  if ($("machineType")) $("machineType").textContent = machine.type;
  if ($("temperature")) $("temperature").textContent = `${machine.temperature} °C`;
  if ($("vibration")) $("vibration").textContent = `${machine.vibration.toFixed(1)} mm/s`;
  if ($("machineRPM")) $("machineRPM").textContent = `${machine.rpm} RPM`;
  if ($("machineStatus")) {
    $("machineStatus").textContent = status;
    $("machineStatus").className = statusClass(status);
  }
  if ($("machineAnalysis")) $("machineAnalysis").textContent = analysisText(status);
}

function statusClass(status) {
  return status === "NORMAL" ? "normal" : status === "WARNING" ? "warning" : "danger";
}
function analysisText(status) {
  if (status === "HIGH RISK") return "The simulated readings crossed a demo alert threshold. Follow the site's approved safety process and arrange an authorized inspection.";
  if (status === "WARNING") return "The simulated readings entered the demo warning range. Continue observation and consider a scheduled inspection.";
  return "Readings are within the illustrative normal range for this demonstration.";
}
function randomizeMachine(machine) {
  machine.temperature = Math.floor(Math.random() * 41) + 50;
  machine.vibration = Number((Math.random() * 4.5 + 1).toFixed(1));
  machine.rpm = Math.floor(Math.random() * 301) + 1200;
}

$("machineSelect")?.addEventListener("change", updateMachine);
$("generateReading")?.addEventListener("click", () => {
  const machine = machines[Number($("machineSelect").value)];
  if (!machine) return;
  randomizeMachine(machine);
  updateMachine();
  processSafetyAlert(machine);
  updatePredictionIfSelected($("machineSelect").value);
  updateIntelligenceDashboard();
});

// Rule-based illustrative condition index. This is not a trained AI model or failure probability.
function calculateMachineRisk(machine) {
  const temperatureScore = Math.max(0, Math.min(100, ((machine.temperature - 50) / 40) * 100));
  const vibrationScore = Math.max(0, Math.min(100, ((machine.vibration - 1) / 5) * 100));
  return {
    score: Math.round(temperatureScore * 0.6 + vibrationScore * 0.4),
    temperatureScore: Math.round(temperatureScore),
    vibrationScore: Math.round(vibrationScore)
  };
}
function analyzeMachinePrediction() {
  const select = $("predictionMachine");
  if (!select) return;
  const machine = machines[Number(select.value)];
  if (!machine) return;
  const result = calculateMachineRisk(machine);
  const level = result.score >= 65 ? "HIGH RISK" : result.score >= 35 ? "MODERATE RISK" : "LOW RISK";
  const recommendation = result.score >= 65
    ? "Prioritize review by authorized maintenance personnel. Check the site's procedures and validated monitoring systems. This demo does not issue a shutdown or safety command."
    : result.score >= 35
      ? "Continue closer observation and arrange a routine inspection through the site's normal maintenance process."
      : "Continue routine monitoring and follow the established maintenance schedule.";
  if ($("riskScore")) $("riskScore").textContent = `${result.score}/100`;
  if ($("riskLevel")) {
    $("riskLevel").textContent = level;
    $("riskLevel").style.color = result.score >= 65 ? "#ff6262" : result.score >= 35 ? "#ffb547" : "#20d5a0";
  }
  if ($("predictionTemp")) $("predictionTemp").textContent = `${machine.temperature} °C`;
  if ($("predictionVibration")) $("predictionVibration").textContent = `${machine.vibration.toFixed(1)} mm/s`;
  if ($("riskExplanation")) $("riskExplanation").textContent = `Illustrative condition index: ${result.score}/100. Temperature contribution: ${result.temperatureScore}/100 (60% weighting); vibration contribution: ${result.vibrationScore}/100 (40% weighting). The weights and thresholds are demonstration assumptions, not validated industrial limits.`;
  if ($("maintenanceRecommendation")) $("maintenanceRecommendation").textContent = recommendation;
}
function updatePredictionIfSelected(index) {
  if ($("predictionMachine") && Number($("predictionMachine").value) === Number(index)) analyzeMachinePrediction();
}
$("analyzePrediction")?.addEventListener("click", analyzeMachinePrediction);
$("predictionMachine")?.addEventListener("change", analyzeMachinePrediction);

// Alerts are created only when a machine enters a new non-normal status.
function processSafetyAlert(machine) {
  const status = statusOf(machine);
  const previous = previousMachineStatus[machine.name];
  previousMachineStatus[machine.name] = status;
  if (status === "NORMAL" || previous === status) return;
  safetyAlerts.unshift({ machine: machine.name, status, temperature: machine.temperature, vibration: machine.vibration, time: new Date().toLocaleTimeString(), message: analysisText(status) });
  safetyAlerts = safetyAlerts.slice(0, 30);
  renderSafetyAlerts();
}
function renderSafetyAlerts() {
  const high = safetyAlerts.filter(a => a.status === "HIGH RISK").length;
  const warning = safetyAlerts.filter(a => a.status === "WARNING").length;
  if ($("totalAlerts")) $("totalAlerts").textContent = safetyAlerts.length;
  if ($("highRiskAlerts")) $("highRiskAlerts").textContent = high;
  if ($("warningAlerts")) $("warningAlerts").textContent = warning;
  if ($("activeAlertCount")) $("activeAlertCount").textContent = safetyAlerts.length;
  const list = $("alertList");
  if (!list) return;
  list.replaceChildren();
  if (!safetyAlerts.length) {
    const empty = document.createElement("p"); empty.className = "empty-alert"; empty.textContent = "No alerts generated yet."; list.appendChild(empty); return;
  }
  safetyAlerts.forEach(alert => {
    const card = document.createElement("article"); card.className = `safety-alert-card ${statusClass(alert.status)}`;
    const title = document.createElement("h4"); title.textContent = `${alert.machine} — ${alert.status}`;
    const detail = document.createElement("p"); detail.textContent = `Temperature: ${alert.temperature} °C | Vibration: ${alert.vibration.toFixed(1)} mm/s`;
    const message = document.createElement("p"); message.textContent = alert.message;
    const time = document.createElement("small"); time.textContent = `Detected at: ${alert.time}`;
    card.append(title, detail, message, time); list.appendChild(card);
  });
}

// Live monitoring simulation.
function displayLiveReadings() {
  const select = $("liveMachineSelect");
  if (!select) return;
  const index = Number(select.value);
  const machine = machines[index];
  if (!machine) return;
  const status = statusOf(machine);
  processSafetyAlert(machine);
  if ($("liveTemperature")) $("liveTemperature").textContent = `${machine.temperature} °C`;
  if ($("liveVibration")) $("liveVibration").textContent = `${machine.vibration.toFixed(1)} mm/s`;
  if ($("liveRPM")) $("liveRPM").textContent = `${machine.rpm} RPM`;
  if ($("liveHealth")) { $("liveHealth").textContent = status; $("liveHealth").style.color = status === "NORMAL" ? "#20d5a0" : status === "WARNING" ? "#ffb547" : "#ff6262"; }
  if ($("liveAnalysis")) $("liveAnalysis").textContent = analysisText(status);
  temperatureHistory.push(machine.temperature);
  if (temperatureHistory.length > 12) temperatureHistory.shift();
  const chart = $("temperatureHistory");
  if (chart) {
    chart.replaceChildren();
    temperatureHistory.forEach((value, i) => {
      const bar = document.createElement("span"); bar.className = "history-bar"; bar.style.height = `${Math.max(8, Math.min(100, value))}%`; bar.title = `${value} °C`; bar.setAttribute("aria-label", `Reading ${i + 1}: ${value} degrees`); chart.appendChild(bar);
    });
  }
  readingHistory.unshift({ time: new Date().toLocaleTimeString(), temperature: machine.temperature, vibration: machine.vibration, rpm: machine.rpm, status });
  readingHistory = readingHistory.slice(0, 8);
  const body = $("readingHistory");
  if (body) {
    body.replaceChildren();
    readingHistory.forEach(item => {
      const row = document.createElement("tr");
      [item.time, `${item.temperature} °C`, `${item.vibration.toFixed(1)} mm/s`, `${item.rpm} RPM`, item.status].forEach(value => { const cell = document.createElement("td"); cell.textContent = value; row.appendChild(cell); });
      body.appendChild(row);
    });
  }
  if ($("lastUpdated")) $("lastUpdated").textContent = `Updated: ${new Date().toLocaleTimeString()}`;
  if ($("machineSelect") && Number($("machineSelect").value) === index) updateMachine();
  updatePredictionIfSelected(index);
  updateIntelligenceDashboard();
}
function generateLiveReading() {
  const machine = machines[Number($("liveMachineSelect")?.value ?? 0)];
  if (!machine) return;
  randomizeMachine(machine);
  displayLiveReadings();
}
function startMonitoring() {
  if (monitoringTimer !== null) return;
  generateLiveReading();
  monitoringTimer = setInterval(generateLiveReading, 3000);
  if ($("monitorConnection")) $("monitorConnection").textContent = "DEMO MONITORING ACTIVE";
  document.querySelector(".live-dot")?.classList.add("active");
}
function stopMonitoring() {
  if (monitoringTimer !== null) clearInterval(monitoringTimer);
  monitoringTimer = null;
  if ($("monitorConnection")) $("monitorConnection").textContent = "SIMULATION PAUSED";
  document.querySelector(".live-dot")?.classList.remove("active");
}
$("startMonitor")?.addEventListener("click", startMonitoring);
$("stopMonitor")?.addEventListener("click", stopMonitoring);
$("generateLiveReading")?.addEventListener("click", generateLiveReading);
$("liveMachineSelect")?.addEventListener("change", () => { temperatureHistory = []; readingHistory = []; displayLiveReadings(); });

// System-wide analytics.
function updateIntelligenceDashboard() {
  const avgTemp = machines.reduce((sum, m) => sum + m.temperature, 0) / machines.length;
  const avgVibration = machines.reduce((sum, m) => sum + m.vibration, 0) / machines.length;
  if ($("totalMachinesAI")) $("totalMachinesAI").textContent = machines.length;
  if ($("overviewMachineCount")) $("overviewMachineCount").textContent = String(machines.length).padStart(2, "0");
  if ($("averageTemperature")) $("averageTemperature").textContent = `${avgTemp.toFixed(1)} °C`;
  if ($("averageVibration")) $("averageVibration").textContent = `${avgVibration.toFixed(2)} mm/s`;
  const comparison = $("machineComparison");
  if (comparison) {
    comparison.replaceChildren();
    machines.forEach(machine => {
      const item = document.createElement("article"); item.className = "machine-comparison-item";
      const title = document.createElement("h4"); title.textContent = machine.name;
      const status = document.createElement("span"); status.className = `status-pill ${statusClass(statusOf(machine))}`; status.textContent = statusOf(machine);
      const details = document.createElement("p"); details.textContent = `Temperature: ${machine.temperature} °C · Vibration: ${machine.vibration.toFixed(1)} mm/s · Speed: ${machine.rpm} RPM`;
      const risk = document.createElement("p"); risk.textContent = `Condition index: ${calculateMachineRisk(machine).score}/100`;
      item.append(title, status, details, risk); comparison.appendChild(item);
    });
  }
}
function generateAIReport() {
  const report = $("aiReport"); if (!report) return;
  report.replaceChildren();
  const highest = [...machines].sort((a, b) => calculateMachineRisk(b).score - calculateMachineRisk(a).score)[0];
  const avgTemp = (machines.reduce((s, m) => s + m.temperature, 0) / machines.length).toFixed(1);
  const avgVibration = (machines.reduce((s, m) => s + m.vibration, 0) / machines.length).toFixed(2);
  const heading = document.createElement("h4"); heading.textContent = "SENTINEL AI — Intelligence Summary";
  const list = document.createElement("ul");
  [`Machines analyzed: ${machines.length}`, `Average temperature: ${avgTemp} °C`, `Average vibration: ${avgVibration} mm/s`, `Highest condition index: ${highest.name} (${calculateMachineRisk(highest).score}/100)`, `Current alerts in session: ${safetyAlerts.length}`, "Suggested action: Review unusual readings using authorized site procedures."].forEach(text => { const li = document.createElement("li"); li.textContent = text; list.appendChild(li); });
  const note = document.createElement("p"); note.className = "disclaimer"; note.textContent = "This summary uses simulated sensor values and illustrative rule-based scoring. It is not a trained AI prediction or certified safety assessment.";
  report.append(heading, list, note);
}
$("generateAIReport")?.addEventListener("click", generateAIReport);

// Browser-native PDF export: user selects “Save as PDF” in the print dialog.
$("downloadPDFReport")?.addEventListener("click", () => {
  generateAIReport();
  const previousTitle = document.title;
  document.title = "SENTINEL-AI-Demonstration-Report";
  window.print();
  document.title = previousTitle;
});

// Sidebar active state and initial rendering.
document.querySelectorAll("nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelectorAll("nav a").forEach(item => item.classList.remove("active"));
  link.classList.add("active");
}));
updateMachine();
renderSafetyAlerts();
displayLiveReadings();
analyzeMachinePrediction();
updateIntelligenceDashboard();
console.log("SENTINEL AI demonstration loaded.");
