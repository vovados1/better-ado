import type { Page } from "../../core/page.ts";

/** Repos > Pull requests: _git/{repo}/pullrequests */
const page: Page = {
  id: "repos-pr-list",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && view === "pullrequests";
  },
};

export default page;
