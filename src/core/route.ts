/** An Azure DevOps URL, split the same way for both host styles. */
export type Route = {
  org: string;
  /** null for organisation-level pages such as the project list. */
  project: string | null;
  /** Path segments after the project, e.g. ["_git", "repo", "pullrequests"]. */
  rest: string[];
  query: URLSearchParams;
};

/** Microsoft sites on visualstudio.com that are not organisations. */
const notOrganisations = ["code", "learn", "marketplace", "visualstudio", "www"];

function decode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseRoute(href: string): Route | null {
  const url = new URL(href);
  const segments = url.pathname.split("/").filter(Boolean).map(decode);

  let org: string | undefined;
  if (url.hostname === "dev.azure.com") {
    org = segments.shift();
  } else if (url.hostname.endsWith(".visualstudio.com")) {
    org = url.hostname.split(".")[0];
    if (!org || notOrganisations.includes(org)) return null;
    if (segments[0]?.toLowerCase() === "defaultcollection") segments.shift();
  }
  if (!org) return null;

  const project = segments[0]?.startsWith("_") ? null : (segments.shift() ?? null);
  return { org, project, rest: segments, query: url.searchParams };
}
