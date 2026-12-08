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


const lang = html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i)?.[1];
if (!lang || !lang.toLowerCase().startsWith("es")) fail("index.html: falta declarar lang=es.");
else pass("El idioma principal está declarado como español.");

const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
const description = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i)?.[1];
const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];
const ogUrl = html.match(/<meta\s+property=["']og:url["']\s+content=["']([^"']+)["']/i)?.[1];
const requiredSocial = ["og:title", "og:description", "twitter:card", "twitter:title", "twitter:description"];
for (const name of requiredSocial) {
  const hasMeta = [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) =>
    new RegExp("(?:name|property)=['\"]" + name + "['\"]", "i").test(tag) &&
    /\bcontent=['"][^'"]+['"]/i.test(tag)
  );
  if (!hasMeta) fail("index.html: falta metadato social " + name + ".");
}
if (!title) fail("index.html: falta un título de página.");
if (!description || description.length < 50 || description.length > 180) fail("index.html: la descripción SEO falta o tiene una longitud inadecuada.");
if (!canonical || canonical !== ogUrl) fail("index.html: canonical y og:url deben coincidir.");
if ((html.match(/<h1\b/gi) || []).length !== 1) fail("index.html: debe existir exactamente un H1.");
const missingAlt = [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)];
if (missingAlt.length) fail("index.html: hay imágenes sin atributo alt.");
const jsonLd = html.match(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i)?.[1];
if (!jsonLd) fail("index.html: falta el bloque de datos estructurados JSON-LD.");
else {
  try {
    const structured = JSON.parse(jsonLd);
    if (structured["@type"] !== "WebSite" || structured.url !== canonical) fail("index.html: los datos estructurados no coinciden con la URL canónica.");
    else pass("Metadatos SEO y datos estructurados coherentes.");
  } catch {
    fail("index.html: el bloque JSON-LD no contiene JSON válido.");
  }
}
const robots = read("robots.txt");
const sitemap = read("sitemap.xml");
if (!canonical || !robots.includes("Sitemap: " + canonical)) fail("robots.txt: el sitemap no apunta a la URL canónica.");
if (!canonical || !sitemap.includes("<loc>" + canonical + "</loc>")) fail("sitemap.xml: falta la URL canónica.");
else pass("robots.txt y sitemap.xml apuntan a la URL canónica.");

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

    const firstRelease = roadmap.items.find((item) => item.id === "h07-vj01");
    const pantheonMode = roadmap.items.find((item) => item.id === "h09-pantheon");
    const firstReleaseText = firstRelease ? firstRelease.summary + " " + firstRelease.details.join(" ") : "";
    if (!firstRelease || !["Roguelite", "Coliseo"].every((mode) => firstReleaseText.includes(mode)) ||
        !/Panteón queda fuera de esta puerta/.test(firstReleaseText)) {
      fail("data/roadmap.json: VJ-01 debe exigir Roguelite y Coliseo y excluir Panteón de esta puerta.");
    } else {
      pass("VJ-01 conserva Roguelite y Coliseo como únicos modos obligatorios.");
    }
    if (!pantheonMode || pantheonMode.statusGroup !== "future" ||
        !/ampliación posterior/i.test(pantheonMode.title + " " + pantheonMode.summary)) {
      fail("data/roadmap.json: Panteón debe conservarse como ampliación posterior.");
    } else {
      pass("Panteón está reservado como ampliación posterior y no bloquea VJ-01.");
    }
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
