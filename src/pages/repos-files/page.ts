import type { Page } from "../../core/page.ts";

/** Repos > Files: /{project}/_git/{repo} */
const page: Page = {
  id: "repos-files",
  match: ({ rest }) => {
    const [git, repo, view] = rest.map((part) => part.toLowerCase());
    return git === "_git" && repo !== undefined && view === undefined;
  },
};

export default page;
