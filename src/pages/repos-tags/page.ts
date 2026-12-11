import type { Page } from "../../core/page.ts";

/** Repos > Tags: _git/{repo}/tags */
const page: Page = {
  id: "repos-tags",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && view === "tags";
  },
};

export default page;
