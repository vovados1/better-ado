import type { Page } from "../../core/page.ts";

/** Repos > Commits, and one commit: _git/{repo}/commits, commit/{sha} */
const page: Page = {
  id: "repos-commits",
  match: ({ rest }) => {
    const [git, , view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && (view === "commits" || view === "commit");
  },
};

export default page;
