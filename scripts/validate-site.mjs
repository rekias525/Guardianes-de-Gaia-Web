import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const pass = (message) => console.log("✓ " + message);
const fail = (message) => errors.push(message);
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const parseJson = (file) => {
  try {
    return JSON.parse(read(file));
  } catch (error) {
    fail(file + ": JSON inválido (" + error.message + ")");
    return null;
  }
};

const publicFiles = [
  "index.html",
  "styles.css",
  "script.js",
  "README.md",
  "data/progress.json",
  "data/devlog.json",
  "data/news.json",
  "data/roadmap.json",
  "data/encyclopedia.json",
];

const privatePattern = /https?:\/\/(?:raw\.githubusercontent\.com|github\.com)\/rekias525\/Guardianes-de-Gaia-2D\//i;
const privatePullRequestPattern = /\bPR\s*#?\s*\d+\b|\/pull\/\d+/i;
for (const file of publicFiles) {
  const content = read(file);
  if (privatePattern.test(content)) {
    fail(file + ": contiene un enlace directo al repositorio privado del videojuego");
  }
  if (privatePullRequestPattern.test(content)) {
    fail(file + ": contiene un identificador de PR interna del videojuego");
  }
}
if (!errors.length) pass("Los archivos públicos no contienen enlaces ni referencias a PR privadas.");

const html = read("index.html");
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicateIds.length) fail("index.html: IDs duplicados: " + [...new Set(duplicateIds)].join(", "));
else pass("Los IDs HTML son únicos.");

const anchors = [...html.matchAll(/\bhref=["']#([^"']+)["']/g)].map((match) => match[1]);
const missingAnchors = [...new Set(anchors.filter((anchor) => !ids.includes(anchor)))];
if (missingAnchors.length) fail("index.html: anclas internas sin destino: " + missingAnchors.join(", "));
else pass("Todas las anclas internas tienen destino.");

const localRefs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((value) => !/^(?:#|https?:\/\/|mailto:|tel:|data:|javascript:)/i.test(value));
for (const reference of localRefs) {
  const localPath = reference.split(/[?#]/, 1)[0];
  if (localPath && !fs.existsSync(path.join(root, decodeURIComponent(localPath)))) {
    fail("index.html: recurso local inexistente: " + reference);
  }
}
if (!errors.some((error) => error.includes("recurso local inexistente"))) {
  pass("Los recursos locales referenciados por HTML existen.");
}

const progress = parseJson("data/progress.json");
const devlog = parseJson("data/devlog.json");
const news = parseJson("data/news.json");
const roadmap = parseJson("data/roadmap.json");
parseJson("data/encyclopedia.json");

if (progress && !Array.isArray(progress.departments)) fail("data/progress.json: falta departments[].");
if (devlog && !Array.isArray(devlog.entries)) fail("data/devlog.json: falta entries[].");
if (news) {
  if (!Array.isArray(news.items)) fail("data/news.json: falta items[].");
  else {
    const newsIds = news.items.map((item) => item.id).filter(Boolean);
    if (new Set(newsIds).size !== newsIds.length) fail("data/news.json: IDs de noticias duplicados.");
    else pass("Las noticias tienen IDs únicos.");
  }
}

if (roadmap) {
  if (!Array.isArray(roadmap.items) || !roadmap.items.length) {
    fail("data/roadmap.json: el catálogo está vacío o no contiene items[].");
  } else {
    const itemIds = roadmap.items.map((item) => item.id).filter(Boolean);
    if (new Set(itemIds).size !== itemIds.length) fail("data/roadmap.json: IDs duplicados.");
    else pass("El catálogo contiene " + roadmap.items.length + " entradas con IDs únicos.");

    const validStates = new Set(["active", "review", "planned", "future"]);
    const invalid = roadmap.items.filter((item) => !validStates.has(item.statusGroup));
    if (invalid.length) fail("data/roadmap.json: estados inválidos en " + invalid.map((item) => item.id).join(", "));
    else pass("Todos los estados del catálogo son válidos.");

    const requiredFilters = ["all", "active", "review", "planned", "future"];
    const filterIds = new Set((roadmap.filters || []).map((filter) => filter.id));
    const missingFilters = requiredFilters.filter((id) => !filterIds.has(id));
    if (missingFilters.length) fail("data/roadmap.json: faltan filtros " + missingFilters.join(", "));
    else pass("Todos los filtros del catálogo están declarados.");
  }
}

const js = read("script.js");
if (!js.includes('new URL("data/progress.json",document.baseURI)') &&
    !js.includes('new URL("data/progress.json", document.baseURI)')) {
  fail("script.js: no se encontró la carga del panel de progreso.");
}
if (!js.includes('new URL("data/roadmap.json",document.baseURI)') &&
    !js.includes('new URL("data/roadmap.json", document.baseURI)')) {
  fail("script.js: no se encontró la carga del catálogo de implementaciones.");
}
if (!js.includes("loadRoadmapCatalog();")) fail("script.js: no se inicializa el catálogo.");
else pass("Los paneles de progreso y hoja de ruta están conectados.");

if (errors.length) {
  console.error("\nValidación fallida:");
  for (const error of errors) console.error("- " + error);
  process.exitCode = 1;
} else {
  console.log("\nValidación completada sin errores.");
}
