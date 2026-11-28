// Génère les PDF du cahier des charges à partir de docs/ar/src
// Usage : cd docs/ar && npm install && npm run build          -> version complète (docs/cahier-des-charges-ar.pdf)
//                                   npm run build:simple   -> version non technique (docs/cahier-des-charges-ar-simple.pdf)
// Chrome requis (variable CHROME_PATH pour un autre chemin). Python + pypdf requis pour le sommaire et la fusion.
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const VARIANTS = {
  full: {
    sections: "sections", cover: "cover.html", out: "out", pdf: "cahier-des-charges-ar.pdf",
    label: "دفتر التحملات — منصة الدكتور الشاهد البوشيخي · الإصدار 0.2",
    title: "دفتر التحملات — منصة الدكتور الشاهد البوشيخي",
  },
  simple: {
    sections: "sections-simple", cover: "cover-simple.html", out: "out-simple", pdf: "cahier-des-charges-ar-simple.pdf",
    label: "دفتر التحملات، النسخة المبسطة — منصة الدكتور الشاهد البوشيخي · الإصدار 0.2",
    title: "دفتر التحملات، النسخة المبسطة — منصة الدكتور الشاهد البوشيخي",
  },
};
const variant = VARIANTS[process.argv[2] || "full"];
if (!variant) throw new Error(`Variante inconnue : ${process.argv[2]} (full ou simple)`);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");
const out = path.join(root, variant.out);
const final = path.resolve(root, "..", variant.pdf);
fs.mkdirSync(out, { recursive: true });

// 1) Assembler les sections dans le gabarit
const tpl = fs.readFileSync(path.join(src, "body.html"), "utf8");
const sectionsDir = path.join(src, variant.sections);
const sections = fs.readdirSync(sectionsDir).filter((f) => f.endsWith(".html")).sort()
  .map((f) => fs.readFileSync(path.join(sectionsDir, f), "utf8"));
const bodyFile = path.join(src, `_body.${variant.out}.built.html`);
fs.writeFileSync(bodyFile, tpl.replace("<!--SECTIONS-->", sections.join("\n")));

const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const launch = () => puppeteer.launch({
  executablePath: chrome, headless: true,
  args: ["--allow-file-access-from-files", "--disable-gpu", "--disable-dev-shm-usage", "--disable-extensions"],
});

const footer = `
<div style="width:100%;padding:0 17mm;font-family:'Segoe UI',Tahoma,sans-serif;font-size:7.5px;color:#858177;direction:rtl;display:flex;justify-content:space-between;align-items:center;">
  <span>${variant.label}</span>
  <span style="font-weight:600;color:#4f4c45;direction:ltr"><span class="pageNumber"></span> / <span class="totalPages"></span></span>
</div>`;

const bodyOpts = {
  format: "A4", printBackground: true, preferCSSPageSize: false,
  margin: { top: "17mm", bottom: "19mm", left: "17mm", right: "17mm" },
  displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: footer,
  tagged: process.env.PDF_OUTLINE === "1", outline: process.env.PDF_OUTLINE === "1",
};

// Chaque rendu dans un navigateur neuf, avec nouvelles tentatives (Chrome headless plante parfois sur les gros documents)
async function render(file, opts, toc, attempts = 3) {
  for (let i = 1; ; i++) {
    let browser;
    try {
      browser = await launch();
      const page = await browser.newPage();
      await page.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" });
      await page.evaluate(async () => { await document.fonts.ready; });
      if (toc) {
        await page.evaluate((map) => {
          for (const el of document.querySelectorAll(".tp[data-for]")) el.textContent = map[el.dataset.for] ?? "";
        }, toc);
      }
      return await page.pdf({ ...opts, timeout: 180000 });
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`Rendu échoué (${err.message}), nouvelle tentative ${i + 1}/${attempts}…`);
    } finally {
      await browser?.close().catch(() => {});
    }
  }
}

const py = process.env.PYTHON || "python";
const helper = path.join(root, "build", "pdf_tools.py");

// 2) Couverture (pleine page, sans pied de page)
fs.writeFileSync(path.join(out, "cover.pdf"),
  await render(path.join(src, variant.cover), { format: "A4", printBackground: true, preferCSSPageSize: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } }));

// 3) Passe 1 : repérer la page de chaque chapitre (marqueurs invisibles QQS##QQ)
fs.writeFileSync(path.join(out, "pass1.pdf"), await render(bodyFile, bodyOpts));
const toc = JSON.parse(execFileSync(py, [helper, "toc", path.join(out, "pass1.pdf")], { encoding: "utf8" }));
console.log("Sommaire :", JSON.stringify(toc));

// 4) Passe 2 : numéros de page injectés dans le sommaire
fs.writeFileSync(path.join(out, "body.pdf"), await render(bodyFile, bodyOpts, toc));

// 5) Fusion couverture + corps, métadonnées
execFileSync(py, [helper, "merge", path.join(out, "cover.pdf"), path.join(out, "body.pdf"), final, variant.title], { stdio: "inherit" });
console.log("PDF généré :", final);
