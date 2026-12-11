import type { Page } from "../../core/page.ts";

/**
 * Boards > a work item on its own page: _workitems/edit/{id} and _workitems/create/{type}.
 * The dialog opened from other views keeps their page id; page.css reaches it by its root class.
 */
const page: Page = {
  id: "boards-work-item",
  match: ({ rest }) => {
    const [items, view, item] = rest.map((part) => part.toLowerCase());
    return items === "_workitems" && (view === "edit" || view === "create") && item !== undefined;
  },
};

export default page;
