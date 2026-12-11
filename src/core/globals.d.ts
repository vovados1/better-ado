declare module "virtual:pages" {
  const pages: import("./page.ts").Page[];
  export default pages;
}

interface Window {
  navigation?: EventTarget;
}
