// Chart.js och Bootstrap laddas via CDN i index.html; inget byggsteg behövs.
const NORMAL_MIN = 65;
const NORMAL_MAX = 90;
const SUSTAINED_MINUTES = 5;
const MAX_ADJACENT_GAP_MINUTES = 5;
const DEMO_GROUP_ID = "grupp-a";
const DAY_PERIODS = [
  { name: "Förmiddag", subjects: ["Svenska", "Socialkunskap"], color: "#e8f0e9" },
  { name: "Lunch", subjects: ["Naturkunskap", "Bild"], color: "#e8eef1" },
  { name: "Eftermiddag", subjects: ["Matematik", "Engelska"], color: "#f3eddf" }
];
const SUBJECTS = DAY_PERIODS.flatMap((period) => period.subjects);
const DEFAULT_SUPPORT_ACTIONS = ["Lugnt ljud / hörlurar", "Kort paus", "Dela upp instruktionen", "Förtydliga instruktionen"];
const SUPPORT_ARCHIVE_KEY = "calmwave-support-archive-v1";
const SUPPORT_ACTIONS_KEY = "calmwave-support-actions-v1";
const CHAPTERS = [
  { name: "Genomgång", duration: "10 min", detail: "Läraren går igenom dagens text." },
  { name: "Tyst läsning", duration: "20 min", detail: "Tyst läsning; pulsen steg i det här exemplet." },
  { name: "Skrivuppgift", duration: "10 min", detail: "Skrivuppgift; lugnt ljud provades som stöd." }
];
const state = {
  payloads: [],
  selectedSubject: "Svenska",
  dayChartOrder: "ranked",
  selectedStudentId: "elev-1",
  studentViewStudentId: "elev-1",
  parentStudentId: "elev-1",
  selectedChapter: 1,
  simulationTimer: null,
  simulationIndex: 0,
  groupCounts: [],
  parentTotals: { "Förmiddag": 0, "Eftermiddag": 0 },
  supportNotes: [],
  customActions: [],
  archivePersistenceAvailable: true,
  simulationSamples: []
};
const chartInstances = {};
let studentMeasurements = [];

// Steg 1: hämta canvasen från HTML med id, precis som man söker efter en rityta.
function getCanvasContext(id) {
  const canvas = document.getElementById(id);
  if (!canvas) throw new Error(`Canvas med id "${id}" saknas i index.html.`);
  return canvas.getContext("2d");
}

function formatClockTime(timestamp) {
  const value = String(timestamp);
  const match = value.match(/(?:T)?(\d{1,2}):(\d{2})/);
  if (match) return `${match[1].padStart(2, "0")}:${match[2]}`;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value.slice(0, 5)
    : new Intl.DateTimeFormat("sv-SE", { hour: "2-digit", minute: "2-digit" }).format(parsed);
}

function getMinutesFromTimestamp(timestamp) {
  const value = String(timestamp);
  const match = value.match(/(?:T)?(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (match) return Number(match[1]) * 60 + Number(match[2]) + Number(match[3] ?? 0) / 60;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getHours() * 60 + parsed.getMinutes();
}

function getNormalMinimum(reading) {
  return reading.normalMin !== null && reading.normalMin !== undefined && reading.normalMin !== "" && Number.isFinite(Number(reading.normalMin))
    ? Number(reading.normalMin)
    : NORMAL_MIN;
}

function getNormalMaximum(reading) {
  return reading.normalMax !== null && reading.normalMax !== undefined && reading.normalMax !== "" && Number.isFinite(Number(reading.normalMax))
    ? Number(reading.normalMax)
    : NORMAL_MAX;
}

function isOutsidePersonalRange(reading) {
  return reading.bpm < getNormalMinimum(reading) || reading.bpm > getNormalMaximum(reading);
}

function getStudentIds() {
  return [...new Set(state.payloads
    .filter((reading) => (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID)
    .map((reading) => reading.studentId))].sort();
}

function getStudentLabel(studentId) {
  const number = Number(String(studentId).match(/\d+$/)?.[0]);
  return Number.isFinite(number) ? `Elev ${number}` : "Elev";
}

function getOutsideIntervals(readings) {
  const uniqueReadings = new Map();
  readings.forEach((reading) => uniqueReadings.set(`${reading.studentId}:${reading.subject}:${reading.timestamp}`, reading));
  const ordered = [...uniqueReadings.values()].sort((a, b) => (getMinutesFromTimestamp(a.timestamp) ?? 0) - (getMinutesFromTimestamp(b.timestamp) ?? 0));
  const intervals = [];
  for (let index = 0; index < ordered.length - 1; index += 1) {
    const current = ordered[index];
    const next = ordered[index + 1];
    const start = getMinutesFromTimestamp(current.timestamp);
    const end = getMinutesFromTimestamp(next.timestamp);
    const minutes = end === null || start === null ? 0 : end - start;
    // Räkna bara tiden mellan två intilliggande avvikande mätningar; ett ensamt toppvärde blir ingen gruppsignal.
    if (!isOutsidePersonalRange(current) || !isOutsidePersonalRange(next) || minutes <= 0 || minutes > MAX_ADJACENT_GAP_MINUTES) continue;
    intervals.push({
      studentId: current.studentId,
      subject: current.subject,
      minutes,
      period: getSubjectPeriod(current.subject)
    });
  }
  return intervals;
}

function getStudentOutsideMinutes(studentId, subject) {
  const readings = state.payloads.filter((reading) =>
    (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID && reading.studentId === studentId && reading.subject === subject
  );
  return getOutsideIntervals(readings).reduce((total, interval) => total + interval.minutes, 0);
}

function getGroupSummary() {
  // Varje elev jämförs med sin egen baslinje innan ämnets gruppantal räknas fram.
  const students = getStudentIds();
  const intervals = students.flatMap((studentId) =>
    SUBJECTS.flatMap((subject) => getOutsideIntervals(
      state.payloads.filter((reading) =>
        (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID && reading.studentId === studentId && reading.subject === subject
      )
    ))
  );
  const counts = SUBJECTS.map((subject) => students.filter((studentId) =>
    intervals.filter((interval) => interval.studentId === studentId && interval.subject === subject)
      .reduce((total, interval) => total + interval.minutes, 0) >= SUSTAINED_MINUTES
  ).length);
  return { students, counts };
}

function getParentOutsideMinutes() {
  const parentReadings = state.payloads.filter((reading) =>
    (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID && reading.studentId === state.parentStudentId
  );
  const intervals = SUBJECTS.flatMap((subject) =>
    getOutsideIntervals(parentReadings.filter((reading) => reading.subject === subject))
  );
  return {
    "Förmiddag": intervals.filter((interval) => interval.period === "Förmiddag").reduce((total, interval) => total + interval.minutes, 0),
    "Eftermiddag": intervals.filter((interval) => interval.period === "Eftermiddag").reduce((total, interval) => total + interval.minutes, 0)
  };
}

function getStudentReadings(studentId, subject = null) {
  return state.payloads
    .filter((reading) =>
      (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID &&
      reading.studentId === studentId &&
      (!subject || reading.subject === subject)
    )
    .sort((a, b) => (getMinutesFromTimestamp(a.timestamp) ?? 0) - (getMinutesFromTimestamp(b.timestamp) ?? 0));
}

function getSelectedStudentReadings() {
  return getStudentReadings(state.selectedStudentId, state.selectedSubject);
}

function getSubjectPeriod(subject) {
  return DAY_PERIODS.find((period) => period.subjects.includes(subject))?.name ?? "Okänd period";
}

function getDayChartSubjects() {
  if (state.dayChartOrder === "time") return [...SUBJECTS];
  // Reverse-axeln visar första raden längst ned; stigande dataordning ger högsta stapeln överst.
  return [...SUBJECTS].sort((a, b) => {
    const countDifference = state.groupCounts[SUBJECTS.indexOf(a)] - state.groupCounts[SUBJECTS.indexOf(b)];
    return countDifference || SUBJECTS.indexOf(b) - SUBJECTS.indexOf(a);
  });
}

function getDayBarColors() {
  const total = getStudentIds().length;
  return getDayChartSubjects().map((subject) => {
    const count = state.groupCounts[SUBJECTS.indexOf(subject)];
    if (count === 0 || total === 0) return "#b9c9cc";
    const share = count / total;
    if (share >= 0.75) return "#c97763";
    if (share >= 0.5) return "#d0a04f";
    return "#789c81";
  });
}

function getDayBarBorders() {
  return getDayChartSubjects().map((subject) => subject === state.selectedSubject ? "#315f63" : "rgba(49, 95, 99, 0)");
}

function makeSharedOptions(yTitle, hideAxes = false) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 250 },
    interaction: { intersect: false, mode: "index" },
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: "#20343c", padding: 10, titleFont: { size: 12 }, bodyFont: { size: 12 } }
    },
    scales: {
      x: { display: !hideAxes, grid: { display: false }, border: { display: false }, ticks: { color: "#71817e", font: { size: 11 }, maxRotation: 0 } },
      y: { display: !hideAxes, beginAtZero: false, title: { display: Boolean(yTitle), text: yTitle, color: "#71817e", font: { size: 11 } }, grid: { color: "rgba(110, 125, 128, 0.12)" }, border: { display: false }, ticks: { color: "#71817e", font: { size: 10 } } }
    }
  };
}

function createDayChart() {
  // Egna små Chart.js-plugins färgar lektionsperioderna och skriver värdet vid varje stapel.
  const periodBands = {
    id: "dayPeriodBands",
    beforeDatasetsDraw(chart) {
      const meta = chart.getDatasetMeta(0);
      if (!meta.data.length) return;
      const step = chart.chartArea.height / meta.data.length;
      const periodColors = Object.fromEntries(DAY_PERIODS.map((period) => [period.name, period.color]));
      const groups = [];
      chart.data.labels.forEach((subject, index) => {
        const rankedPeriodIndex = Math.floor(index / (chart.data.labels.length / DAY_PERIODS.length));
        const period = state.dayChartOrder === "ranked"
          ? DAY_PERIODS[rankedPeriodIndex]?.name
          : getSubjectPeriod(subject);
        const previous = groups.at(-1);
        if (previous?.period === period) previous.end = index;
        else groups.push({ period, start: index, end: index });
      });
      const { ctx, chartArea } = chart;
      ctx.save();
      groups.forEach((group) => {
        const first = meta.data[group.start].getProps(["y"], true).y;
        const last = meta.data[group.end].getProps(["y"], true).y;
        const top = Math.min(first, last) - step / 2;
        ctx.fillStyle = periodColors[group.period];
        ctx.fillRect(chartArea.left, top, chartArea.width, step * (group.end - group.start + 1));
      });
      ctx.restore();
    }
  };
  const valueLabels = {
    id: "groupValueLabels",
    afterDatasetsDraw(chart) {
      const meta = chart.getDatasetMeta(0);
      const total = getStudentIds().length;
      const { ctx, chartArea } = chart;
      ctx.save();
      ctx.fillStyle = "#526461";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textBaseline = "middle";
      chart.data.datasets[0].data.forEach((value, index) => {
        const point = meta.data[index].getProps(["x", "y"], true);
        const text = `${value} av ${total}`;
        const x = Math.min(point.x + 8, chartArea.right - ctx.measureText(text).width);
        ctx.fillText(text, x, point.y);
      });
      ctx.restore();
    }
  };

  // Steg 2: new Chart(ctx, { type, data, options }) kopplar data till canvasen.
  chartInstances.day = new Chart(getCanvasContext("day-chart"), {
    type: "bar",
    data: {
      labels: getDayChartSubjects(),
      datasets: [{
        label: "Elever med minst fem minuters avvikelse",
        data: getDayChartSubjects().map((subject) => state.groupCounts[SUBJECTS.indexOf(subject)]),
        backgroundColor: getDayBarColors(),
        borderColor: getDayBarBorders(),
        borderWidth: getDayChartSubjects().map((subject) => subject === state.selectedSubject ? 2 : 0),
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 26,
        barPercentage: 0.72,
        categoryPercentage: 0.84
      }]
    },
    plugins: [periodBands, valueLabels],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: "y",
      layout: { padding: { right: 68, top: 4, bottom: 4 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.raw} av ${getStudentIds().length} elever · ${getSubjectPeriod(context.label)} · minst ${SUSTAINED_MINUTES} min utanför egen baslinje`
          }
        }
      },
      scales: {
        x: {
          min: 0,
          max: Math.max(2, getStudentIds().length + 1),
          title: { display: true, text: "Antal elever (minst 5 min utanför egen baslinje)", color: "#71817e", font: { size: 10 } },
          ticks: { stepSize: 1, precision: 0, color: "#71817e", font: { size: 10 } },
          grid: { color: "rgba(110, 125, 128, 0.12)" },
          border: { display: false }
        },
        y: {
          reverse: true,
          grid: { display: false },
          border: { display: false },
          ticks: { color: "#435752", font: { size: 11, weight: "600" }, padding: 8 }
        }
      },
      onClick: (_event, elements, chart) => {
        if (elements.length > 0) selectSubject(chart.data.labels[elements[0].index]);
      }
    }
  });
}

function createLessonChart() {
  const readings = getSelectedStudentReadings();
  const labels = readings.map((item) => formatClockTime(item.timestamp));
  const shared = makeSharedOptions("Puls (bpm)");
  // Gränserna bildar en diskret grön zon bakom elevens puls, utan en extra legendrad.
  chartInstances.lesson = new Chart(getCanvasContext("lesson-chart"), {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "Nedre gräns", data: readings.map(getNormalMinimum), borderColor: "rgba(113, 163, 128, 0.22)", borderWidth: 1, pointRadius: 0 },
        { label: "Övre gräns", data: readings.map(getNormalMaximum), borderColor: "rgba(113, 163, 128, 0.36)", backgroundColor: "rgba(139, 188, 151, 0.14)", borderWidth: 1, pointRadius: 0, fill: "-1" },
        { label: "Puls", data: readings.map((item) => item.bpm), borderColor: "#537f83", backgroundColor: "rgba(83, 127, 131, 0.08)", borderWidth: 2.5, pointRadius: 3, pointHoverRadius: 5, pointBackgroundColor: readings.map((item) => isOutsidePersonalRange(item) ? "#c97763" : "#537f83"), tension: 0.32 }
      ]
    },
    options: { ...shared, scales: { ...shared.scales, y: { ...shared.scales.y, min: 50, max: 125, ticks: { ...shared.scales.y.ticks, stepSize: 15 } } } }
  });
}

function createStudentChart() {
  studentMeasurements = getStudentReadings(state.studentViewStudentId).slice(-12).map((item) => item.bpm);
  chartInstances.student = new Chart(getCanvasContext("student-chart"), {
    type: "line",
    data: { labels: studentMeasurements.map(() => ""), datasets: [{ label: "Pulsvåg", data: studentMeasurements, borderColor: "#75a58a", backgroundColor: "rgba(133, 186, 152, 0.14)", borderWidth: 3, pointRadius: 0, tension: 0.48, fill: true }] },
    options: { ...makeSharedOptions("", true), scales: { x: { display: false }, y: { display: false, min: 55, max: 120 } } }
  });
}

function createParentChart() {
  const shared = makeSharedOptions("Minuter");
  chartInstances.parent = new Chart(getCanvasContext("parent-chart"), {
    type: "bar",
    data: { labels: Object.keys(state.parentTotals), datasets: [{ label: "Minuter utanför elevens personliga baslinje", data: Object.values(state.parentTotals), backgroundColor: ["#b8c9c4", "#91b5a0"], borderRadius: 8, borderSkipped: false, maxBarThickness: 100 }] },
    options: { ...shared, scales: { ...shared.scales, y: { ...shared.scales.y, beginAtZero: true } } }
  });
}

function drawStudentPicker() {
  const container = document.getElementById("student-picker");
  container.replaceChildren();
  getStudentIds().forEach((studentId) => {
    const minutes = getStudentOutsideMinutes(studentId, state.selectedSubject);
    const hasReadings = state.payloads.some((reading) =>
      (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID && reading.studentId === studentId && reading.subject === state.selectedSubject
    );
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.studentId = studentId;
    button.className = `student-option${studentId === state.selectedStudentId ? " is-active" : ""}${minutes >= SUSTAINED_MINUTES ? " has-signal" : ""}`;
    button.setAttribute("aria-pressed", String(studentId === state.selectedStudentId));
    const name = document.createElement("span");
    name.textContent = getStudentLabel(studentId);
    const status = document.createElement("small");
    status.textContent = !hasReadings ? "saknar mätning" : minutes >= SUSTAINED_MINUTES ? `${Math.round(minutes)} min utanför` : "ingen 5 min signal";
    button.append(name, status);
    button.addEventListener("click", () => selectStudent(studentId));
    container.append(button);
  });
  document.getElementById("group-label").textContent = `Grupp A · ${getStudentIds().length} elever`;
  document.getElementById("lesson-group-count").textContent =
    `${state.groupCounts[SUBJECTS.indexOf(state.selectedSubject)]} av ${getStudentIds().length} elever · minst ${SUSTAINED_MINUTES} min`;
  document.getElementById("selected-student-name").textContent = getStudentLabel(state.selectedStudentId);
}

function updateSelectedStudentCharts() {
  const readings = getSelectedStudentReadings();
  const lesson = chartInstances.lesson;
  lesson.data.labels = readings.map((reading) => formatClockTime(reading.timestamp));
  lesson.data.datasets[0].data = readings.map(getNormalMinimum);
  lesson.data.datasets[1].data = readings.map(getNormalMaximum);
  lesson.data.datasets[2].data = readings.map((reading) => reading.bpm);
  lesson.data.datasets[2].pointBackgroundColor = readings.map((reading) => isOutsidePersonalRange(reading) ? "#c97763" : "#537f83");
  lesson.update();
}

function updateStudentViewChart() {
  studentMeasurements = getStudentReadings(state.studentViewStudentId).slice(-12).map((reading) => reading.bpm);
  chartInstances.student.data.labels = studentMeasurements.map(() => "");
  chartInstances.student.data.datasets[0].data = [...studentMeasurements];
  chartInstances.student.update();
}

function drawChapters() {
  const container = document.getElementById("activity-chapters");
  container.replaceChildren();
  const readings = getSelectedStudentReadings();
  const activities = state.selectedSubject === "Svenska"
    ? CHAPTERS
    : [...new Set(readings.map((reading) => reading.activity))].map((name) => ({ name, duration: "aktivitet", detail: `${name} förekom under lektionen.` }));
  activities.forEach((chapter, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chapter-button${index === state.selectedChapter ? " is-active" : ""}`;
    button.setAttribute("aria-pressed", String(index === state.selectedChapter));
    const title = document.createElement("strong");
    title.textContent = chapter.name;
    const duration = document.createElement("span");
    duration.textContent = chapter.duration;
    button.append(title, duration);
    button.addEventListener("click", () => {
      state.selectedChapter = index;
      document.getElementById("teacher-note").textContent = `${chapter.detail} Lägg till lärarens observation och följ upp med eleven.`;
      drawChapters();
    });
    container.append(button);
  });
}

function selectSubject(subject) {
  if (!SUBJECTS.includes(subject)) return;
  state.selectedSubject = subject;
  if (!state.payloads.some((reading) =>
    (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID && reading.studentId === state.selectedStudentId && reading.subject === subject
  )) {
    state.selectedStudentId = state.payloads.find((reading) =>
      (reading.groupId ?? DEMO_GROUP_ID) === DEMO_GROUP_ID && reading.subject === subject
    )?.studentId ?? state.selectedStudentId;
  }
  state.selectedChapter = 0;
  document.getElementById("selected-subject").textContent = subject;
  document.getElementById("activity-chapters").setAttribute("aria-label", `Aktiviteter under ${subject}`);
  updateOverviewChart();
  updateSelectedStudentCharts();
  updateRawPayload(getSelectedStudentReadings().at(-1));
  drawChapters();
  renderSupportArchive();
  updateInterpretation();
  announce(`${subject} vald.`);
}

function selectStudent(studentId) {
  if (!getStudentIds().includes(studentId)) return;
  state.selectedStudentId = studentId;
  state.selectedChapter = 0;
  updateSelectedStudentCharts();
  updateRawPayload(getSelectedStudentReadings().at(-1));
  drawStudentPicker();
  drawChapters();
  renderSupportArchive();
  updateInterpretation();
  announce(`${getStudentLabel(studentId)} vald.`);
}

function updateRawPayload(payload) {
  if (!payload) {
    document.getElementById("raw-payload").textContent = "Ingen sensordata för den valda eleven och lektionen.";
    document.getElementById("schedule-time").textContent = "–";
    document.getElementById("schedule-activity").textContent = "–";
    return;
  }
  const sensorData = { bpm: payload.bpm, timestamp: payload.timestamp };
  document.getElementById("raw-payload").textContent = JSON.stringify(sensorData, null, 2);
  document.getElementById("schedule-time").textContent = formatClockTime(payload.timestamp);
  document.getElementById("schedule-activity").textContent = payload.activity ?? "Okänd aktivitet";
}

function updateOverviewChart() {
  const summary = getGroupSummary();
  state.groupCounts = summary.counts;
  state.parentTotals = getParentOutsideMinutes();
  const dayChart = chartInstances.day;
  const subjects = getDayChartSubjects();
  dayChart.data.labels = subjects;
  dayChart.data.datasets[0].data = subjects.map((subject) => summary.counts[SUBJECTS.indexOf(subject)]);
  dayChart.data.datasets[0].backgroundColor = getDayBarColors();
  dayChart.data.datasets[0].borderColor = getDayBarBorders();
  dayChart.data.datasets[0].borderWidth = subjects.map((subject) => subject === state.selectedSubject ? 2 : 0);
  dayChart.options.scales.x.max = Math.max(2, summary.students.length + 1);
  dayChart.update();
  chartInstances.parent.data.datasets[0].data = Object.values(state.parentTotals);
  chartInstances.parent.update();
  drawStudentPicker();
}

function readStoredArray(key) {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Arkivformatet är inte en lista.");
    return parsed;
  } catch (error) {
    state.archivePersistenceAvailable = false;
    console.error(`Kunde inte läsa CalmWave-arkivet (${key}):`, error);
    return [];
  }
}

function loadLocalArchive() {
  state.supportNotes = readStoredArray(SUPPORT_ARCHIVE_KEY);
  state.customActions = readStoredArray(SUPPORT_ACTIONS_KEY)
    .filter((action) => typeof action === "string" && action.trim());
  document.getElementById("archive-storage-status").textContent = state.archivePersistenceAvailable
    ? "Demodata sparas i den här webbläsaren. Använd inte riktiga elevuppgifter här."
    : "Lokalt arkiv kunde inte läsas. Nya noteringar finns bara kvar tills sidan stängs.";
  updateSupportActionOptions();
}

function updateSupportActionOptions() {
  const options = document.getElementById("support-action-options");
  options.replaceChildren();
  [...new Set([...DEFAULT_SUPPORT_ACTIONS, ...state.customActions])].forEach((action) => {
    const option = document.createElement("option");
    option.value = action;
    options.append(option);
  });
}

function persistLocalArchive() {
  if (!state.archivePersistenceAvailable) return false;
  try {
    window.localStorage.setItem(SUPPORT_ACTIONS_KEY, JSON.stringify(state.customActions));
    window.localStorage.setItem(SUPPORT_ARCHIVE_KEY, JSON.stringify(state.supportNotes));
    return true;
  } catch (error) {
    state.archivePersistenceAvailable = false;
    document.getElementById("archive-storage-status").textContent =
      "Webbläsaren kunde inte spara arkivet. Noteringen finns bara kvar tills sidan stängs.";
    console.error("Kunde inte spara CalmWave-arkivet:", error);
    return false;
  }
}

function formatSavedAt(timestamp) {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? String(timestamp)
    : new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function renderSupportArchive() {
  const archive = document.getElementById("support-archive");
  const notes = state.supportNotes
    .filter((note) => note.studentId === state.selectedStudentId && note.subject === state.selectedSubject)
    .sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
  document.getElementById("archive-count").textContent = `${notes.length} sparade`;
  archive.replaceChildren();
  if (notes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "archive-empty";
    empty.textContent = "Inga noteringar för den här eleven och lektionen ännu.";
    archive.append(empty);
    return;
  }
  notes.forEach((note) => {
    const entry = document.createElement("article");
    entry.className = "archive-entry";
    const heading = document.createElement("div");
    heading.className = "archive-entry-heading";
    const status = document.createElement("strong");
    status.textContent = "Signal uppmärksammad";
    const savedTime = document.createElement("time");
    savedTime.dateTime = note.savedAt;
    savedTime.textContent = formatSavedAt(note.savedAt);
    heading.append(status, savedTime);

    const context = document.createElement("p");
    const bpm = Number.isFinite(note.bpm) ? ` · ${note.bpm} bpm` : "";
    context.textContent = `${note.activity || "Aktivitet saknas"} · ${note.signalTimestamp ? formatClockTime(note.signalTimestamp) : "tid saknas"}${bpm}`;
    const action = document.createElement("p");
    action.textContent = `Stödinsats: ${note.action}`;
    entry.append(heading, context, action);
    if (note.observation) {
      const observation = document.createElement("p");
      observation.textContent = `Observation: ${note.observation}`;
      entry.append(observation);
    }
    archive.append(entry);
  });
}

function getSelectedActivityLabel() {
  const readings = getSelectedStudentReadings();
  const activities = state.selectedSubject === "Svenska"
    ? CHAPTERS.map((chapter) => chapter.name)
    : [...new Set(readings.map((reading) => reading.activity))];
  return activities[state.selectedChapter] ?? readings.at(-1)?.activity ?? "Okänd aktivitet";
}

function updateInterpretation() {
  const readings = getSelectedStudentReadings();
  const outsideReadings = readings.filter(isOutsidePersonalRange);
  const duration = getStudentOutsideMinutes(state.selectedStudentId, state.selectedSubject);
  const notes = state.supportNotes
    .filter((note) => note.studentId === state.selectedStudentId && note.subject === state.selectedSubject)
    .sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
  const details = [];
  if (outsideReadings.length) {
    const activities = [...new Set(outsideReadings.map((reading) => reading.activity))].join(", ");
    details.push(`${getStudentLabel(state.selectedStudentId)} hade mätvärden utanför sitt personliga spann i ${activities} (${Math.round(duration)} minuter sammanlagt i registrerade avvikelseintervall).`);
  } else {
    details.push(`Inga mätvärden för ${getStudentLabel(state.selectedStudentId)} låg utanför det personliga spannet i det här ämnet.`);
  }
  const comparison = readings.find((reading) => reading.supportBpm !== null && reading.supportBpm !== undefined);
  if (comparison) details.push(`Mockdata innehåller ett stödjämförelsevärde vid ${formatClockTime(comparison.timestamp)}; det visar inte i sig att stödet orsakade en förändring.`);
  const activityCounts = new Map();
  notes.forEach((note) => activityCounts.set(note.activity, (activityCounts.get(note.activity) ?? 0) + 1));
  const repeatedActivities = [...activityCounts.entries()].filter(([, count]) => count >= 2);
  if (repeatedActivities.length) {
    const repeatedText = repeatedActivities.map(([activity, count]) => `${activity} (${count} gånger)`).join(", ");
    details.push(`Mönster att följa: samma aktivitet finns i flera sparade noteringar – ${repeatedText}. Överväg att förbereda stöd före aktiviteten och stäm av med eleven; det är en observation, inte en prognos.`);
  }
  if (notes[0]) {
    details.push(`Senast uppmärksammade stödinsats: ${notes[0].action} vid ${notes[0].activity}.`);
  } else {
    details.push("Sätt kurvan i sammanhang med elevens upplevelse och lärarens observation.");
  }
  document.getElementById("teacher-note").textContent = details.join(" ");
}

function saveSupportNote(event) {
  event.preventDefault();
  const action = document.getElementById("support-action").value;
  const observation = document.getElementById("teacher-observation").value.trim();
  const acknowledged = document.getElementById("signal-noticed").checked;
  if (!acknowledged || !action.trim()) {
    document.getElementById("support-feedback").textContent = "Bekräfta att signalen uppmärksammats och ange en stödinsats.";
    return;
  }

  const readings = getSelectedStudentReadings();
  const signalReading = [...readings].reverse().find(isOutsidePersonalRange) ?? readings.at(-1);
  const note = {
    studentId: state.selectedStudentId,
    subject: state.selectedSubject,
    activity: getSelectedActivityLabel(),
    signalTimestamp: signalReading?.timestamp ?? null,
    bpm: signalReading?.bpm ?? null,
    action: action.trim(),
    observation,
    savedAt: new Date().toISOString()
  };
  state.supportNotes.push(note);
  if (!DEFAULT_SUPPORT_ACTIONS.includes(note.action) && !state.customActions.includes(note.action)) {
    state.customActions.push(note.action);
    updateSupportActionOptions();
  }
  const persisted = persistLocalArchive();
  renderSupportArchive();
  document.getElementById("support-feedback").textContent = persisted
    ? `Notering arkiverad för ${getStudentLabel(state.selectedStudentId)} · ${state.selectedSubject}.`
    : "Noteringen sparas bara under den här sessionen.";
  document.getElementById("support-form").reset();
  updateInterpretation();
}

// Ingångspunkten för en riktig MQTT- eller Node-RED-sensor senare.
function handleIncomingSensorPayload(payload) {
  const parsedBpm = Number(payload?.bpm);
  if (!payload || typeof payload !== "object" || payload.bpm === null || payload.bpm === "" || !Number.isFinite(parsedBpm)) {
    const message = "Sensordata kunde inte läsas: payload måste innehålla ett numeriskt bpm-värde.";
    console.error(message, payload);
    announce(message);
    return false;
  }
  const bpm = parsedBpm;
  const hasSupportValue = payload.supportBpm !== null && payload.supportBpm !== undefined && payload.supportBpm !== "";
  const safePayload = {
    groupId: String(payload.groupId ?? DEMO_GROUP_ID),
    studentId: String(payload.studentId ?? "elev-1"),
    bpm,
    subject: String(payload.subject ?? state.selectedSubject),
    activity: String(payload.activity ?? "Okänd aktivitet"),
    timestamp: String(payload.timestamp ?? new Date().toLocaleTimeString("sv-SE")),
    normalMin: getNormalMinimum(payload),
    normalMax: getNormalMaximum(payload),
    supportBpm: hasSupportValue && Number.isFinite(Number(payload.supportBpm)) ? Number(payload.supportBpm) : null
  };
  state.payloads.push(safePayload);
  updateOverviewChart();
  if (safePayload.groupId === DEMO_GROUP_ID) {
    if (safePayload.subject === state.selectedSubject && safePayload.studentId === state.selectedStudentId) {
      updateRawPayload(safePayload);
      updateSelectedStudentCharts();
      drawChapters();
      updateInterpretation();
    }
    if (safePayload.studentId === state.studentViewStudentId) updateStudentViewChart();
  }
  return true;
}

// Gör funktionen enkel att anropa från en framtida adapter eller webbläsarkonsol.
window.handleIncomingSensorPayload = handleIncomingSensorPayload;

/*
  KOPPLA IN SENSORN HÄR SENARE:
  Prenumerera på MQTT via mqtt.js och brokerns WebSocket-adress (ws:// eller wss://),
  eller öppna en WebSocket till Node-RED och anropa handleIncomingSensorPayload(data).
  Webbläsare ansluter med WebSockets – inte rå TCP. Öppna inte publik, okrypterad
  ws:// från en HTTPS-sida; använd då broker/Node-RED med wss://.
*/

function announce(message) {
  document.getElementById("app-status").textContent = message;
}

function resizeVisibleCharts() {
  requestAnimationFrame(() => {
    const role = document.querySelector(".role-button.is-active")?.dataset.role ?? "teacher";
    const visibleCharts = role === "teacher" ? ["day", "lesson"] : role === "student" ? ["student"] : ["parent"];
    visibleCharts.forEach((name) => {
      if (!chartInstances[name]) return;
      chartInstances[name].resize();
      chartInstances[name].update("none");
    });
  });
}

function setRole(role) {
  document.querySelectorAll(".role-button").forEach((button) => {
    const active = button.dataset.role === role;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll(".role-view").forEach((view) => view.classList.add("d-none"));
  const activeView = document.getElementById(`${role}-view`);
  if (activeView) {
    activeView.classList.remove("d-none");
    resizeVisibleCharts();
  }
  announce(`${role === "teacher" ? "Lärar" : role === "student" ? "Elev" : "Vårdnadshavar"}vyn visas.`);
}

function setSimulationButton(running) {
  const button = document.getElementById("simulation-toggle");
  button.textContent = running ? "Stoppa live-simulering" : "Starta live-simulering";
  button.setAttribute("aria-pressed", String(running));
}

function setDayChartOrder(order) {
  if (order !== "ranked" && order !== "time") return;
  state.dayChartOrder = order;
  document.querySelectorAll("[data-chart-order]").forEach((button) => {
    const active = button.dataset.chartOrder === order;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  updateOverviewChart();
  announce(order === "ranked"
    ? "Lektioner rangordnade efter antal elever. Varje rad behåller sin periodfärg."
    : "Lektioner visas i schemats tidsordning med sammanhängande periodblock.");
}

function toggleSimulation() {
  if (state.simulationTimer) {
    window.clearInterval(state.simulationTimer);
    state.simulationTimer = null;
    setSimulationButton(false);
    announce("Live-simuleringen är stoppad.");
    return;
  }
  state.simulationTimer = window.setInterval(() => {
    const sample = state.simulationSamples[state.simulationIndex % state.simulationSamples.length];
    state.simulationIndex += 1;
    // Samplets skoltid behålls så vårdnadshavarens för-/eftermiddagsöversikt blir begriplig.
    handleIncomingSensorPayload(sample);
  }, 2000);
  setSimulationButton(true);
  announce("Live-simuleringen startade. Ny sensordata kommer varannan sekund.");
}

function bindControls() {
  document.querySelectorAll(".role-button").forEach((button) => button.addEventListener("click", () => setRole(button.dataset.role)));
  document.querySelectorAll("[data-chart-order]").forEach((button) => {
    button.addEventListener("click", () => setDayChartOrder(button.dataset.chartOrder));
  });
  document.getElementById("simulation-toggle").addEventListener("click", toggleSimulation);
  document.getElementById("support-form").addEventListener("submit", saveSupportNote);
  document.querySelectorAll("[data-student-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const messages = {
        audio: "Lugnt ljud är markerat som något att prova. Säg gärna till läraren om du vill ha hjälp.",
        break: "Pausförfrågan noterad. Berätta gärna för läraren att du vill ta en paus.",
        puzzle: "Prova att hitta fem saker omkring dig som har samma färg."
      };
      document.getElementById("student-action-message").textContent = messages[button.dataset.studentAction];
      announce(messages[button.dataset.studentAction]);
    });
  });
}

function showLoadError(error) {
  const errorBox = document.getElementById("load-error");
  errorBox.textContent = `CalmWave kunde inte läsa data/mock-sensor.json. Starta sidan med VS Code Live Server och kontrollera att filen finns. (${error.message})`;
  errorBox.classList.remove("d-none");
  console.error("Kunde inte läsa mock-sensordata:", error);
}

function initialize(payloads) {
  if (!Array.isArray(payloads) || payloads.length === 0) throw new Error("Mockfilen måste innehålla minst en mätning.");
  state.payloads = payloads;
  state.simulationSamples = payloads;
  if (!state.payloads.some((reading) => reading.studentId === state.selectedStudentId)) {
    state.selectedStudentId = getStudentIds()[0];
    state.parentStudentId = state.selectedStudentId;
    state.studentViewStudentId = state.selectedStudentId;
  }
  loadLocalArchive();
  state.groupCounts = getGroupSummary().counts;
  state.parentTotals = getParentOutsideMinutes();
  createDayChart();
  createLessonChart();
  createStudentChart();
  createParentChart();
  drawStudentPicker();
  drawChapters();
  updateRawPayload(getSelectedStudentReadings().at(-1));
  renderSupportArchive();
  updateInterpretation();
  document.getElementById("simulation-toggle").disabled = false;
  bindControls();
  resizeVisibleCharts();
}

fetch("data/mock-sensor.json")
  .then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(initialize)
  .catch(showLoadError);
