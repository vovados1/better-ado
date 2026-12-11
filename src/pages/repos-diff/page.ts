import type { Page } from "../../core/page.ts";

/** Branch compare: _git/{repo}/branchCompare */
const page: Page = {
  id: "repos-diff",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && view === "branchcompare";
  },
};

export default page;
