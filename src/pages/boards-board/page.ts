import type { Page } from "../../core/page.ts";

/** Boards > Boards: _boards/board/t/{team}/{backlog level} */
const page: Page = {
  id: "boards-board",
  match: ({ rest }) => {
    const [boards, view] = rest.map((part) => part.toLowerCase());
    return boards === "_boards" && view === "board";
  },
};

export default page;
