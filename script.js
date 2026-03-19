const puppeteer = require("puppeteer");
const cheerio = require("cheerio");

const allowedLanguages = new Set([
  "English",
  "Simplified Chinese",
  "French",
  "German",
  "Italian",
  "Japanese",
  "Korean",
  "Brazilian Portuguese",
  "Russian",
  "Spanish"
]);

function normalizeImageUrl(url) {
  if (!url) {
    return null;
  }

  if (url.startsWith("//")) {
    return `https:${url}`;
  }

  return url;
}

function getImageFromElement(element) {
  return (
    normalizeImageUrl(element.attr("data-src")) ||
    normalizeImageUrl(element.attr("src")) ||
    normalizeImageUrl(
      element
        .attr("srcset")
        ?.split(",")[0]
        ?.trim()
        ?.split(" ")[0]
    )
  );
}

function buildGalleryUrl(baseUrl) {
  return `${baseUrl.replace("_(PvZ2)", "")}/Gallery`;
}

function getGalleryImages($) {
  const images = [];

  $(".wikia-gallery-item").each((_, el) => {
    const item = $(el);
    const itemText = item.text().trim();

    if (!itemText.includes("Seed Packet")) {
      return;
    }

    const image = getImageFromElement(
      item.find(".gallery-image-wrapper a img, .gallery-image-wrapper img").first()
    );

    if (image && !images.includes(image)) {
      images.push(image);
    }
  });

  return images;
}

async function scrape(baseUrl) {
  const browser = await puppeteer.launch({
    headless: "new"
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
  );

  await page.goto(baseUrl, {
    waitUntil: "domcontentloaded"
  });

  const html = await page.content();
  const $ = cheerio.load(html);
  const names = [];
  const thumbnail = getImageFromElement(
    $("figure.pi-item.pi-image img").first()
  );

  $("table.wikitable tbody tr").each((_, el) => {
    const tds = $(el).find("td");

    if (tds.length >= 2) {
      const language = $(tds[0])
        .clone()
        .find("img")
        .remove()
        .end()
        .text()
        .trim();

      const name = $(tds[1]).text().trim();

      if (allowedLanguages.has(language) && name) {
        names.push({ language, name });
      }
    }
  });

  const galleryUrl = buildGalleryUrl(baseUrl);

  await page.goto(galleryUrl, {
    waitUntil: "domcontentloaded"
  });

  await page.waitForFunction(() => document.body.innerHTML.length > 0, {
    timeout: 10000
  });

  const galleryHtml = await page.content();
  const gallery$ = cheerio.load(galleryHtml);
  const galleryImages = getGalleryImages(gallery$);

  await browser.close();

  return {
    names,
  };
}

const baseUrl = "https://plantsvszombies.fandom.com/wiki/Bonk_Choy_(PvZ2)";

scrape(baseUrl)
  .then((data) => {
    console.log(JSON.stringify(data, null, 2));
  })
  .catch(console.error);
