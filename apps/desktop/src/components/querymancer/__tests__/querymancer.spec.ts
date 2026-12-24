import { describe, expect, it } from "vitest";
import { createI18n } from "vue-i18n";
import { brandMessages } from "@/i18n";
import en from "@/i18n/locales/en";
import querymancer from "@/i18n/querymancer";
import { APP_THEME_PALETTES, normalizeAppThemePalette } from "@/lib/app/appTheme";
import { parseConnectionDeepLink } from "@/lib/connection/connectionDeepLink";
import { DATA_GRID_DARK_STRIPED_ROW_BG, resolveDataGridPaintTheme } from "@/lib/dataGrid/dataGridPaintTheme";

describe("Querymancer branding", () => {
  it("renames the app but not upstream products, paths or environment names", () => {
    expect(brandMessages({ a: ["Quit DBX", "DBX, ready"], b: { c: "Install the DBX MCP Server" } })).toEqual({ a: ["Quit Querymancer", "Querymancer, ready"], b: { c: "Install the DBX MCP Server" } });
    expect(brandMessages("replace only DBX.exe; set DBX_DATA_DIR; Import DBX Config; DBX/sync")).toBe("replace only DBX.exe; set DBX_DATA_DIR; Import DBX Config; DBX/sync");
    expect(brandMessages(en).updates.upToDate).toBe("Querymancer is up to date ({version}).");
  });

  it("has only texts the translation library can compile", () => {
    const { t } = createI18n({ legacy: false, locale: "en", messages: { en: querymancer as Record<string, never> } }).global;
    const keys = (value: unknown, path: string): string[] => (typeof value === "string" ? [path] : Object.entries(value as object).flatMap(([key, child]) => keys(child, path ? `${path}.${key}` : key)));
    for (const key of keys(querymancer, "")) expect(t(key)).not.toBe(key);
    expect(t("querymancer.home.urlPlaceholder")).toContain("@");
  });

  it("starts with the Querymancer palette and keeps a saved one", () => {
    expect(normalizeAppThemePalette(null)).toBe("querymancer");
    expect(normalizeAppThemePalette("cobalt")).toBe("cobalt");
    expect(APP_THEME_PALETTES[0].className).toBe("theme-querymancer");
  });

  it.each(["postgres", "mysql", "sqlite", "sqlserver", "mongodb", "redis"])("opens the connection form for the %s button on the home screen", (type) => {
    expect(parseConnectionDeepLink(`dbx://connection/new?type=${type}`)?.dbType).toBe(type);
  });

  it("lets a palette theme the dark grid without changing upstream's palettes", () => {
    const vars: Record<string, string> = { "--data-grid-row-muted-bg": "rgb(23, 42, 49)" };
    const paint = () => resolveDataGridPaintTheme({ getVar: (name) => vars[name] ?? "", isDark: true }).rowMuted;
    expect(paint()).toBe(DATA_GRID_DARK_STRIPED_ROW_BG);
    vars["--data-grid-themed"] = " 1";
    expect(paint()).toBe("rgb(23, 42, 49)");
  });
});
