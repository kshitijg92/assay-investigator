import { describe, expect, it } from "vitest";
import { Route as Root } from "../routes/index";
import { Route as IndexHtml } from "../routes/index[.]html";
import { Route as Methods } from "../routes/methods-reader";
import { Route as Assay } from "../routes/assay-lab";
import { Route as Notebook } from "../routes/notebook";
import { Route as Play } from "../routes/play";
import { Route as Films } from "../routes/films";
import { Route as Footnote } from "../routes/the-footnote";
import { Route as MissingPage } from "../routes/the-missing-page";
import { Route as InkSamples } from "../routes/ink-samples";
import { Route as Comic } from "../routes/comic";
import { Route as ComicV2 } from "../routes/comic-v2";
import { Route as LabComic } from "../routes/lab-comic";

describe("Editorial document redirects", () => {
  it.each([
    [Root, "/home.html"],
    [IndexHtml, "/home.html"],
    [Methods, "/methods-reader/index.html"],
    [Assay, "/assay-lab/index.html"],
    [Notebook, "/notebook/index.html"],
    [Play, "/play/index.html"],
    [Films, "/films/index.html"],
    [Footnote, "/the-footnote/index.html"],
    [MissingPage, "/the-missing-page/index.html"],
    [InkSamples, "/ink-samples/index.html"],
    [Comic, "/the-footnote/index.html"],
    [ComicV2, "/the-footnote/index.html"],
    [LabComic, "/the-missing-page/index.html"],
  ])("redirects to the static document, keeping the anchor and search", (route, href) => {
    const beforeLoad = route.options.beforeLoad;
    expect(beforeLoad).toBeDefined();
    const args = [{ location: { searchStr: "?read=1", hash: "part-2" } }];
    expect(() => Reflect.apply(beforeLoad!, undefined, args)).toThrow();
    try {
      Reflect.apply(beforeLoad!, undefined, args);
    } catch (redirect) {
      expect(redirect).toMatchObject({ options: { href: `${href}?read=1#part-2`, reloadDocument: true, replace: true } });
    }
  });

  it("redirects the bare root to the shared home", () => {
    const beforeLoad = Root.options.beforeLoad;
    try {
      Reflect.apply(beforeLoad!, undefined, [{ location: { searchStr: "", hash: "" } }]);
      expect.unreachable();
    } catch (redirect) {
      expect(redirect).toMatchObject({ options: { href: "/home.html", reloadDocument: true, replace: true } });
    }
  });
});
