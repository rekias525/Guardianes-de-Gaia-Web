import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch({ headless: true });
const pageErrors = [];
const privateRequests = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("request", (request) => {
  if (/github\.com\/rekias525\/Guardianes-de-Gaia-2D|raw\.githubusercontent\.com\/rekias525\/Guardianes-de-Gaia-2D/i.test(request.url())) {
    privateRequests.push(request.url());
  }
});

async function auditAccessibility(label) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const serious = results.violations.filter((item) => ["critical", "serious"].includes(item.impact));
  console.log("Accessibility " + label + ": " + results.violations.length + " violation groups.");
  for (const violation of results.violations) {
    console.log(
      "  [" + violation.impact + "] " + violation.id + ": " +
      violation.help + " (" + violation.nodes.length + " elements)"
    );
  }
  assert.equal(
    serious.length,
    0,
    "Axe found serious or critical accessibility violations on " + label + ": " +
      serious.map((item) => item.id).join(", ")
  );
}

try {
  const response = await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "La portada debe responder HTTP 200.");

  await page.waitForSelector("#roadmap-catalog-grid .roadmap-catalog-card");
  await page.waitForSelector(".department-card");
  await page.waitForSelector("#encyclopedia-grid .encyclopedia-card");
  await page.waitForSelector("#news-feature .news-featured");
  await page.waitForSelector("#news-list .news-card");

  const seo = await page.evaluate(() => ({
    title: document.title,
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    openGraphUrl: document.querySelector('meta[property="og:url"]')?.content,
    description: document.querySelector('meta[name="description"]')?.content,
    structuredData: document.querySelector('script[type="application/ld+json"]')?.textContent,
    h1Count: document.querySelectorAll("h1").length,
    imagesWithoutAlt: document.querySelectorAll("img:not([alt])").length,
  }));
  assert.ok(seo.title, "La página debe tener título SEO.");
  assert.equal(seo.canonical, seo.openGraphUrl, "La URL canónica y og:url deben coincidir.");
  assert.ok(seo.description?.length >= 50, "La descripción SEO debe estar presente.");
  assert.equal(seo.h1Count, 1, "La página debe tener un único H1.");
  assert.equal(seo.imagesWithoutAlt, 0, "Todas las imágenes deben declarar alt.");
  assert.equal(JSON.parse(seo.structuredData).url, seo.canonical, "Los datos estructurados deben usar la URL canónica.");

  const initialCards = await page.locator("#roadmap-catalog-grid .roadmap-catalog-card").count();
  assert.equal(initialCards, 16, "El catálogo debe mostrar las 16 entradas.");
  const firstReleaseCard = page.locator("#roadmap-catalog-grid .roadmap-catalog-card").filter({ hasText: "Primera versión jugable · VJ-01" });
  assert.equal(await firstReleaseCard.count(), 1, "El catálogo debe mostrar la ficha de VJ-01.");
  assert.match(await firstReleaseCard.innerText(), /Roguelite y Coliseo como únicos modos obligatorios de VJ-01/, "VJ-01 debe exigir solo Roguelite y Coliseo.");
  assert.match(await firstReleaseCard.innerText(), /Panteón queda fuera de esta puerta/, "Panteón debe quedar fuera de la puerta VJ-01.");
  const pantheonCard = page.locator("#roadmap-catalog-grid .roadmap-catalog-card").filter({ hasText: "Panteón · ampliación posterior" });
  assert.equal(await pantheonCard.count(), 1, "Panteón debe conservarse como ampliación posterior.");
  assert.match(await pantheonCard.innerText(), /ampliación posterior/i, "La ficha de Panteón debe indicar su aplazamiento.");

  const departments = await page.locator(".department-card").count();
  assert.equal(departments, 8, "El panel debe mostrar los ocho departamentos.");

  const placeholders = await page.locator(".gallery-private-placeholder").count();
  assert.equal(placeholders, 13, "La galería debe mostrar 13 marcadores de material reservado.");

  const privateNotes = await page.locator(".gallery-source-note").count();
  assert.equal(privateNotes, 7, "La galería debe explicar los siete recursos/documentos reservados.");

  const privateDashboardLinks = await page.locator(".department-link").count();
  assert.equal(privateDashboardLinks, 0, "El panel no debe mostrar enlaces a entregas privadas.");

  const galleryNews = page.locator("#news-feature .news-featured");
  await assert.doesNotMatch(await galleryNews.innerText(), /atlas de Darien, comparativas de armas y vistas técnicas/i);
  const correctedGalleryStory = page.locator("#news-list").getByText(/La galería conserva las fichas y reserva los archivos internos/);
  assert.equal(await correctedGalleryStory.count(), 1, "El archivo de noticias debe explicar que los recursos internos están reservados.");

  await auditAccessibility("escritorio");

  await page.locator('[data-roadmap-filter="review"]').click();
  const reviewCards = await page.locator("#roadmap-catalog-grid .roadmap-catalog-card").count();
  assert.ok(reviewCards > 0, "El filtro En revisión debe mostrar resultados.");

  await page.locator("#roadmap-search").fill("M01");
  const searchCards = await page.locator("#roadmap-catalog-grid .roadmap-catalog-card").count();
  assert.ok(searchCards > 0, "La búsqueda M01 debe encontrar al menos una entrada.");

  await page.setViewportSize({ width: 390, height: 844 });
  const menuButton = page.locator(".menu-toggle");
  await menuButton.focus();
  await menuButton.press("Enter");
  assert.equal(await menuButton.getAttribute("aria-expanded"), "true");
  assert.equal(await menuButton.getAttribute("aria-label"), "Cerrar menú");
  await auditAccessibility("menú móvil abierto");
  await page.keyboard.press("Escape");
  assert.equal(await menuButton.getAttribute("aria-expanded"), "false");
  assert.equal(await menuButton.getAttribute("aria-label"), "Abrir menú");
  assert.equal(
    await menuButton.evaluate((element) => document.activeElement === element),
    true,
    "Al cerrar con Escape, el foco debe volver al botón del menú."
  );

  await menuButton.press("Enter");
  await page.locator('#nav a[href="#progreso"]').click();
  assert.equal(await menuButton.getAttribute("aria-expanded"), "false");
  assert.equal(await menuButton.getAttribute("aria-label"), "Abrir menú");

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#roadmap-catalog-grid .roadmap-catalog-card");
  await page.waitForSelector(".department-card");
  await page.waitForSelector("#encyclopedia-grid .encyclopedia-card");

  const mobile = await page.evaluate(() => ({
    width: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  assert.ok(
    mobile.documentWidth <= mobile.width,
    "La página móvil no debe tener desbordamiento horizontal: " +
      mobile.documentWidth + "px > " + mobile.width + "px."
  );

  await auditAccessibility("móvil");

  assert.deepEqual(privateRequests, [], "El navegador no debe solicitar recursos del repositorio privado.");
  assert.deepEqual(pageErrors, [], "La página no debe producir excepciones JavaScript.");

  console.log("Browser and accessibility tests passed.");
  console.log("Desktop: 16 roadmap cards, 8 departments, filters, search and encyclopedia OK.");
  console.log("Gallery: 13 reserved placeholders, 7 internal notes, no private dashboard links.");
  console.log("Mobile: 390x844 viewport, keyboard menu and no horizontal overflow.");
  console.log("Privacy: no private repository requests; no uncaught page errors.");
} finally {
  await browser.close();
}
