import type { Page } from "../../core/page.ts";

/** Repos > Branches: _git/{repo}/branches */
const page: Page = {
  id: "repos-branches",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && view === "branches";
  },
};

export default page;
