import { describe, expect, it } from "vitest";
import { Route as Root } from "../routes/index";
import { Route as Methods } from "../routes/methods-reader";
import { Route as Assay } from "../routes/assay-lab";

describe("Editorial document redirects", () => {
  it("redirects the framework root to the actual Methods Reader document", () => {
    const beforeLoad = Root.options.beforeLoad;
    expect(beforeLoad).toBeDefined();
    // The root hook takes no arguments and performs no reads.
    expect(() => Reflect.apply(beforeLoad!, undefined, [])).toThrow();
    try {
      Reflect.apply(beforeLoad!, undefined, []);
    } catch (redirect) {
      expect(redirect).toMatchObject({ options: { href: "/methods-reader/index.html", reloadDocument: true, replace: true } });
    }
  });

  it.each([
    [Methods, "/methods-reader/index.html"],
    [Assay, "/assay-lab/index.html"],
  ])("preserves the anchor and search when redirecting an article alias", (route, href) => {
    const beforeLoad = route.options.beforeLoad;
    expect(beforeLoad).toBeDefined();
    expect(() => Reflect.apply(beforeLoad!, undefined, [{ location: { searchStr: "?read=1", hash: "part-2" } }])).toThrow();
    try {
      Reflect.apply(beforeLoad!, undefined, [{ location: { searchStr: "?read=1", hash: "part-2" } }]);
    } catch (redirect) {
      expect(redirect).toMatchObject({ options: { href: `${href}?read=1#part-2`, reloadDocument: true, replace: true } });
    }
  });
});