const input = document.querySelector("#logInput");
const analyzeBtn = document.querySelector("#analyzeBtn");
const clearBtn = document.querySelector("#clearBtn");
const loadSampleBtn = document.querySelector("#loadSample");
const summary = document.querySelector("#summary");
const environment = document.querySelector("#environment");
const categories = document.querySelector("#categories");
const suspicious = document.querySelector("#suspicious");
const steps = document.querySelector("#steps");

const sampleLog = `[12May2026 02:14:21.112] [main/INFO] [net.minecraft.client.Minecraft/]: Setting user: Player
[12May2026 02:14:21.500] [main/INFO] [mixin/]: SpongePowered MIXIN Subsystem Version=0.8.5 Source=file:/mods/mixin.jar Service=ModLauncher Env=CLIENT
[12May2026 02:14:22.100] [main/INFO] [ModLauncher/]: ModLauncher running: args [--version, 1.20.1, --launchTarget, forgeclient]
[12May2026 02:14:22.230] [main/INFO] [ModLauncher/]: ModLauncher 10.0.9 starting: java version 17.0.8 by Eclipse Adoptium
[12May2026 02:14:23.410] [main/ERROR] [ne.mi.fm.ModDiscoverer/SCAN]: Missing or unsupported mandatory dependencies:
    Mod ID: architectury, Requested by: fancywidgets, Expected range: [9.1.0,)
[12May2026 02:14:24.040] [main/FATAL] [mixin/]: Mixin apply failed fancywidgets.mixins.json:ScreenMixin -> net.minecraft.client.gui.screens.Screen
java.lang.NoClassDefFoundError: dev/architectury/event/EventResult
Caused by: java.lang.ClassNotFoundException: dev.architectury.event.EventResult
`;

const categoryRules = [
  {
    label: "Missing dependency",
    score: 0,
    patterns: [/missing/i, /mandatory dependencies/i, /requires/i, /NoClassDefFoundError/i, /ClassNotFoundException/i],
    step: "Check the suspect mod page for required dependencies and install the matching loader/Minecraft version."
  },
  {
    label: "Wrong loader family",
    score: 0,
    patterns: [/fabric.*forge/i, /forge.*fabric/i, /neoforge.*fabric/i, /wrong loader/i, /unsupported loader/i, /expected.*loader/i],
    step: "Confirm every mod targets one loader family: Forge, Fabric, or NeoForge."
  },
  {
    label: "Wrong Minecraft or mod version",
    score: 0,
    patterns: [/wrong minecraft version/i, /for minecraft \d+\.\d+/i, /expected.*minecraft/i, /mod file.*minecraft/i, /version range/i],
    step: "Replace suspect mods with builds for the exact Minecraft version and loader version of the instance."
  },
  {
    label: "Mixin error",
    score: 0,
    patterns: [/mixin apply failed/i, /critical injection failure/i, /injection failed/i, /\.mixins\.json/i, /MixinTransformerError/i],
    step: "Temporarily remove or update the mod named near the Mixin failure and test a relaunch."
  },
  {
    label: "Out of memory",
    score: 0,
    patterns: [/OutOfMemoryError/i, /unable to allocate/i, /GC overhead/i, /Java heap space/i, /Direct buffer memory/i, /not enough memory/i],
    step: "Increase RAM allocation moderately, close heavy background apps, and retry with the same mod set."
  },
  {
    label: "Java mismatch",
    score: 0,
    patterns: [/UnsupportedClassVersionError/i, /class file version/i, /requires Java/i, /java\.lang\.ClassFormatError/i],
    step: "Set the launcher to the Java major version required by the Minecraft and loader version."
  },
  {
    label: "Native crash",
    score: 0,
    patterns: [/EXCEPTION_ACCESS_VIOLATION/i, /hs_err_pid/i, /problematic frame/i, /exit code: -?1073741819/i, /native crash/i],
    step: "Check GPU drivers, overlays, shaders, and native libraries before changing unrelated mods."
  },
  {
    label: "Config parse error",
    score: 0,
    patterns: [/failed to load config/i, /toml/i, /json parse/i, /malformed/i, /syntax error/i],
    step: "Move the suspect config file out of the config folder and let the mod regenerate it."
  },
  {
    label: "Duplicate mod",
    score: 0,
    patterns: [/duplicate mod/i, /duplicate mods/i, /duplicates detected/i, /found duplicate/i],
    step: "Search the mods folder for duplicate jars and keep only one version of each mod."
  }
];

function firstMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1] || match[0];
  }
  return "Not detected";
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function addListItems(parent, items) {
  parent.innerHTML = "";
  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = "Nothing obvious detected in this quick pass.";
    parent.appendChild(li);
    return;
  }
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    parent.appendChild(li);
  });
}

function setEnvironment(env) {
  environment.innerHTML = "";
  Object.entries(env).forEach(([key, value]) => {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = key;
    dd.textContent = value;
    environment.append(dt, dd);
  });
}

function collectSuspiciousLines(lines) {
  const needles = [
    "fatal",
    "error",
    "exception",
    "caused by:",
    "mixin apply failed",
    "noclassdeffounderror",
    "classnotfoundexception",
    "missing or unsupported mandatory dependencies",
    "outofmemoryerror",
    "duplicate mod",
    "wrong minecraft version",
    "unsupportedclassversionerror",
    "exception_access_violation",
    "mod loading error",
    "failed to load config",
    "requires version",
    "incorrect key",
    "found duplicate"
  ];
  return lines
    .filter((line) => needles.some((needle) => line.toLowerCase().includes(needle)))
    .slice(0, 8)
    .map((line) => line.trim().replace(/\s+/g, " "));
}

function detectCategories(text) {
  const scored = categoryRules
    .map((rule) => ({
      label: rule.label,
      score: rule.patterns.reduce((total, pattern) => total + (pattern.test(text) ? 1 : 0), 0),
      step: rule.step
    }))
    .filter((rule) => rule.score > 0)
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));

  const found = scored.map((rule) => rule.label);
  const recommendedSteps = scored.map((rule) => rule.step);

  const fallbackSteps = [
    "Find the first fatal/error block and identify the mod or class named closest to it.",
    "Check that Minecraft version, loader version, and mod versions all match.",
    "Test by removing recently added mods first, keeping a backup of the original folder."
  ];

  for (const step of fallbackSteps) {
    if (recommendedSteps.length >= 3) break;
    recommendedSteps.push(step);
  }

  return { found: unique(found), recommendedSteps: unique(recommendedSteps).slice(0, 3) };
}

function detectSuspiciousIdentifiers(text) {
  const ids = [];
  const patterns = [
    /Mod ID:\s*([a-z0-9_\-.]+)/gi,
    /Requested by:\s*([a-z0-9_\-.]+)/gi,
    /([a-z0-9_\-.]+)\.mixins\.json/gi,
    /mods\/([a-z0-9_\-.]+)\.jar/gi,
    /modid[:=]\s*([a-z0-9_\-.]+)/gi,
    /Caused by:\s+([a-z0-9_.$]+(?:Exception|Error))/gi,
    /(net\.[a-z0-9_.$]+|com\.[a-z0-9_.$]+|org\.[a-z0-9_.$]+|dev\.[a-z0-9_.$]+)/gi
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      ids.push(match[1]);
    }
  }
  return unique(ids.map((id) => id.replace(/[;,)]$/, ""))).slice(0, 10);
}

function confidenceFor(categoriesFound, suspiciousLines) {
  if (categoriesFound.length >= 2 || suspiciousLines.length >= 4) return "Medium-high quick triage confidence";
  if (categoriesFound.length === 1 || suspiciousLines.length >= 1) return "Medium quick triage confidence";
  return "Low confidence: log may need human review";
}

function analyze() {
  const text = input.value.trim();
  if (!text) {
    summary.textContent = "Paste a log and click Analyze.";
    summary.className = "summary empty";
    setEnvironment({});
    addListItems(categories, []);
    addListItems(suspicious, []);
    addListItems(steps, []);
    return;
  }

  const lines = text.split(/\r?\n/);
  const env = {
    "Minecraft version": firstMatch(text, [
      /--version[, ]+([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
      /Minecraft Version:\s*([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
      /minecraft\s*([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i
    ]),
    "Loader": firstMatch(text, [
      /(NeoForge)/i,
      /(Fabric Loader)/i,
      /(Forge)/i,
      /(ModLauncher)/i
    ]),
    "Java version": firstMatch(text, [
      /java version\s+([0-9._]+)/i,
      /Java:\s*([0-9._]+)/i,
      /JRE version:\s*([0-9._]+)/i
    ]),
    "Memory hint": firstMatch(text, [
      /-Xmx([0-9]+[gGmM])/,
      /Memory:\s*([0-9]+.*?MB)/i,
      /(OutOfMemoryError)/i
    ])
  };

  const { found, recommendedSteps } = detectCategories(text);
  const suspiciousLines = collectSuspiciousLines(lines);
  const modIds = detectSuspiciousIdentifiers(text);
  const categoryOutput = [...found];
  if (modIds.length) categoryOutput.push(`Suspect mod IDs/classes: ${modIds.join(", ")}`);

  const confidence = confidenceFor(found, suspiciousLines);
  summary.textContent = `${confidence}. ${found.length ? `Likely category: ${found.join(", ")}.` : "No single obvious category was detected."}`;
  summary.className = "summary";

  setEnvironment(env);
  addListItems(categories, categoryOutput);
  addListItems(suspicious, suspiciousLines);
  addListItems(steps, recommendedSteps);
}

analyzeBtn.addEventListener("click", analyze);
clearBtn.addEventListener("click", () => {
  input.value = "";
  analyze();
});
loadSampleBtn.addEventListener("click", () => {
  input.value = sampleLog;
  analyze();
});

if (new URLSearchParams(window.location.search).get("sample") === "1") {
  input.value = sampleLog;
}

analyze();
