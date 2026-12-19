/**
 * Generates public/sample-lease.pdf, the document behind "Try with a sample
 * PDF". Run by hand after editing the text below; the output is committed.
 *
 *   node scripts/make-sample-pdf.mjs
 *
 * Keep every page well above PAGE_TEXT_CHAR_MIN (lib/pdf/ocrLimits.ts) so the
 * demo never triggers OCR, and keep SAMPLE_QUERY in src/app/page.tsx present
 * on several pages. ASCII only: the text goes into the PDF unencoded.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Each page: [heading, ...paragraphs].
const pages = [
  [
    "Sample Residential Lease Agreement",
    "This is a fictional document made for trying out PDFSearch. The people, addresses and amounts are invented, and it is not a legal template.",
    "1. Parties. This agreement is between Example Properties (the Landlord) and Jordan Sample (the Tenant) for the apartment at 12 Example Street, Unit 4.",
    "2. Term. The lease begins on January 1 and runs for twelve months. After that it continues month to month until either party gives notice.",
    "3. Rent. The monthly rent is $1,450, due on the first day of each month. Rent received after the fifth day carries a late fee of $50.",
    "4. Security deposit. The Tenant pays a security deposit of $1,450 before moving in. The deposit is held in a separate account and is not a prepayment of rent.",
  ],
  [
    "Use of the Apartment",
    "5. Utilities. The Tenant pays for electricity and internet. The Landlord pays for water, heating and waste collection.",
    "6. Pets. One cat or small dog is allowed with written permission. An additional pet deposit of $200 applies and is refundable.",
    "7. Maintenance. The Tenant keeps the apartment clean and reports leaks or faults promptly. The Landlord completes urgent repairs within 48 hours.",
    "8. Access. The Landlord may enter for repairs or inspection after giving at least 24 hours of written notice, except in an emergency.",
  ],
  [
    "Ending the Lease",
    "9. Notice. Either party may end a month to month tenancy with 60 days of written notice.",
    "10. Return of the deposit. The Landlord returns the deposit within 30 days of the Tenant moving out, less the cost of any damage beyond normal wear and tear.",
    "11. Deductions. Any amount kept from the deposit is listed in writing, with receipts for repairs over $100.",
    "12. Subletting. The Tenant may not sublet the apartment without the written consent of the Landlord.",
  ],
];

const WRAP = 82; // characters per line at 11pt Helvetica inside the margins
const wrap = (text) => {
  const lines = [""];
  for (const word of text.split(" ")) {
    const last = lines.length - 1;
    if (lines[last] && lines[last].length + word.length + 1 > WRAP) lines.push(word);
    else lines[last] += (lines[last] ? " " : "") + word;
  }
  return lines;
};
const esc = (s) => s.replace(/[\\()]/g, "\\$&");

const contentFor = ([heading, ...paragraphs], i) => {
  const out = [];
  let y = 720;
  const put = (font, size, text) =>
    out.push(`BT /${font} ${size} Tf 72 ${y} Td (${esc(text)}) Tj ET`);
  put("F2", 18, heading);
  y -= 36;
  for (const p of paragraphs) {
    for (const line of wrap(p)) {
      put("F1", 11, line);
      y -= 17;
    }
    y -= 12;
  }
  y = 48;
  put("F1", 9, `Page ${i + 1} of ${pages.length}`);
  return out.join("\n");
};

// Objects 1-5 are fixed; each page then adds a page object and its content.
const pageId = (i) => 6 + i * 2;
const objects = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(" ")}] >>`,
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  "<< /Title (Sample Residential Lease Agreement) /Author (PDFSearch) >>",
];
pages.forEach((page, i) => {
  const content = contentFor(page, i);
  objects.push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${pageId(i) + 1} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  );
});

let pdf = "%PDF-1.4\n";
const offsets = objects.map((body, i) => {
  const at = pdf.length;
  pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  return at;
});
const xref = pdf.length;
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

writeFileSync(fileURLToPath(new URL("../public/sample-lease.pdf", import.meta.url)), pdf, "latin1");
