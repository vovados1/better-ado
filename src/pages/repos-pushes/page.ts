import type { Page } from "../../core/page.ts";

/** Repos > Pushes: _git/{repo}/pushes */
const page: Page = {
  id: "repos-pushes",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && view === "pushes";
  },
};

export default page;
