import type { Page } from "../../core/page.ts";

/** One pull request: _git/{repo}/pullrequest/{id}, every tab */
const page: Page = {
  id: "repos-pr",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && view === "pullrequest";
  },
};

export default page;
