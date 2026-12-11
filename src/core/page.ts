import type { Route } from "./route.ts";

/**
 * Default export of every src/pages/<id>/page.ts. `id` must equal the folder name.
 * The build discovers these files, so adding a page edits nothing else.
 */
export type Page = {
  id: string;
  match: (route: Route) => boolean;
};
