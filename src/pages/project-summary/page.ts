import type { Page } from "../../core/page.ts";

/** Overview > Summary: /{org}/{project} */
const page: Page = {
  id: "project-summary",
  match: (route) => route.project !== null && route.rest.length === 0,
};

export default page;
