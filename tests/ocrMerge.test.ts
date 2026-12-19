import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeOcrLines } from "../src/lib/pdf/ocrMerge.ts";

test("a misread never removes the embedded text", () => {
  // The regression: a short digital page was OCR'd and the garbled reading
  // replaced the real line, so searching for "file" found nothing.
  assert.deepEqual(mergeOcrLines(["Dummy PDF file"], ["Durnrny POF fi1e"]), [
    "Dummy PDF file",
    "Durnrny POF fi1e",
  ]);
});

test("an OCR line repeating the text layer is dropped, so matches count once", () => {
  assert.deepEqual(
    mergeOcrLines(["Page 1 of 40"], ["PAGE 1  of 40", "Lease agreement"]),
    ["Page 1 of 40", "Lease agreement"]
  );
});

test("a pure scan gets exactly the OCR lines, repeats included", () => {
  assert.deepEqual(mergeOcrLines([], ["Total", "Total"]), ["Total", "Total"]);
});

test("empty OCR output leaves the text layer alone", () => {
  assert.deepEqual(mergeOcrLines(["Exhibit A"], []), ["Exhibit A"]);
});

test("inputs are not mutated — cached line arrays are shared", () => {
  const text = ["Exhibit A"];
  const ocr = ["Signed"];
  mergeOcrLines(text, ocr);
  assert.deepEqual(text, ["Exhibit A"]);
  assert.deepEqual(ocr, ["Signed"]);
});
