import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const pageErrors = [];
const privateRequests = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("request", (request) => {
  if (/github\.com\/rekias525\/Guardianes-de-Gaia-2D|raw\.githubusercontent\.com\/rekias525\/Guardianes-de-Gaia-2D/i.test(request.url())) {
    privateRequests.push(request.url());
  }
});

try {
  const response = await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "La portada debe responder HTTP 200.");

  await page.waitForSelector("#roadmap-catalog-grid .roadmap-catalog-card");
  await page.waitForSelector(".department-card");

  const initialCards = await page.locator("#roadmap-catalog-grid .roadmap-catalog-card").count();
  assert.equal(initialCards, 16, "El catálogo debe mostrar las 16 entradas.");

  const departments = await page.locator(".department-card").count();
  assert.equal(departments, 8, "El panel debe mostrar los ocho departamentos.");

  const placeholders = await page.locator(".gallery-private-placeholder").count();
  assert.equal(placeholders, 13, "La galería debe mostrar 13 marcadores de material reservado.");

  const privateNotes = await page.locator(".gallery-source-note").count();
  assert.equal(privateNotes, 7, "La galería debe explicar los siete recursos/documentos reservados.");

  const privateDashboardLinks = await page.locator(".department-link").count();
  assert.equal(privateDashboardLinks, 0, "El panel no debe mostrar enlaces a entregas privadas.");

  await page.locator('[data-roadmap-filter="review"]').click();
  const reviewCards = await page.locator("#roadmap-catalog-grid .roadmap-catalog-card").count();
  assert.ok(reviewCards > 0, "El filtro En revisión debe mostrar resultados.");

  await page.locator("#roadmap-search").fill("M01");
  const searchCards = await page.locator("#roadmap-catalog-grid .roadmap-catalog-card").count();
  assert.ok(searchCards > 0, "La búsqueda M01 debe encontrar al menos una entrada.");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("#roadmap-catalog-grid .roadmap-catalog-card");
  await page.waitForSelector(".department-card");

  const mobile = await page.evaluate(() => ({
    width: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  assert.ok(
    mobile.documentWidth <= mobile.width,
    "La página móvil no debe tener desbordamiento horizontal: " +
      mobile.documentWidth + "px > " + mobile.width + "px."
  );

  assert.deepEqual(privateRequests, [], "El navegador no debe solicitar recursos del repositorio privado.");
  assert.deepEqual(pageErrors, [], "La página no debe producir excepciones JavaScript.");

  console.log("Browser smoke test passed.");
  console.log("Desktop: 16 roadmap cards, 8 departments, filters and search OK.");
  console.log("Gallery: 13 reserved placeholders, 7 internal notes, no private dashboard links.");
  console.log("Mobile: 390x844 viewport without horizontal overflow.");
  console.log("Privacy: no private repository requests; no uncaught page errors.");
} finally {
  await browser.close();
}
