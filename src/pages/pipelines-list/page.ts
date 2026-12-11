import type { Page } from "../../core/page.ts";

/** Pipelines: _build, with its Recent, All and Runs tabs. Not one pipeline's or one run's pages. */
const page: Page = {
  id: "pipelines-list",
  match: ({ rest, query }) =>
    rest.length === 1 && rest[0]?.toLowerCase() === "_build" && !query.has("definitionId"),
};

export default page;
