import { describe, it, expect, vi, beforeAll } from "vitest";

vi.mock("obsidian", () => {
  class Plugin {}
  class PluginSettingTab {}
  class Setting {}
  class Modal {}
  class MarkdownView {}
  class Notice {}
  class FuzzySuggestModal {}
  const debounce = (fn) => fn;
  class MarkdownRenderer {}
  class Menu {}
  const setIcon = () => {};
  class Component {}
  class TFile {}
  const Platform = {};
  const requestUrl = async () => ({});
  return {
    Plugin,
    PluginSettingTab,
    Setting,
    Modal,
    MarkdownView,
    Notice,
    FuzzySuggestModal,
    debounce,
    MarkdownRenderer,
    Menu,
    setIcon,
    Component,
    TFile,
    Platform,
    requestUrl,
  };
});


let AlwaysColorText;

beforeAll(async () => {
  if (typeof globalThis.window === "undefined") {
    globalThis.window = { moment: { locale: () => "en" } };
  } else if (!globalThis.window.moment) {
    globalThis.window.moment = { locale: () => "en" };
  }
  ({ default: AlwaysColorText } = await import("../AlwaysColorText.js"));
});

function makeFake() {
  const fake = { settings: {}, _bloomFilter: null };
  for (const k of ["createFastTester", "containsNonRomanCharacters"]) {
    fake[k] = AlwaysColorText.prototype[k].bind(fake);
  }
  return fake;
}

describe("createFastTester with regex patterns containing CJK (#60)", () => {
  const pattern = "(额外)?治疗";
  const text = "aaa额外治疗aaa治疗aaa";

  it("does not require the regex source to appear literally in the text", () => {
    const fastTest = makeFake().createFastTester(pattern, true, false);
    expect(fastTest(text)).toBe(true);
    expect(fastTest("治疗")).toBe(true);
  });

  it("still rejects text that does not contain a literal CJK pattern", () => {
    const fastTest = makeFake().createFastTester("治疗", false, false);
    expect(fastTest(text)).toBe(true);
    expect(fastTest("nothing here")).toBe(false);
  });
});
