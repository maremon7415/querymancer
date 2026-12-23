import { expect, it } from "vitest";
import { documentStorePreviewText, formatDocumentStoreIdLabel } from "@/lib/app/documentJsonValues";

it("shows documents by their fields and their plain id", () => {
  const doc = { _id: { $oid: "6b2b" }, name: "Rahim", spent: { $numberDecimal: "12.50" }, tags: ["a"], extra: 1 };
  expect(documentStorePreviewText(doc, "mongodb")).toBe('name: Rahim, spent: 12.50, tags: ["a"]');
  expect(formatDocumentStoreIdLabel(doc._id, "mongodb")).toBe("6b2b");
  expect(formatDocumentStoreIdLabel({ $a: "x", b: 1 }, "mongodb")).toBe('{"$a":"x","b":1}');
});
