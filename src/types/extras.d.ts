// The ready-made scripts and blocks from the repo's partner-code/ folder, built in by esbuild.config.mjs.
declare module "virtual:partner-extras" {
  /** path is relative to the Partner folder, e.g. "partner-snippets/hello.js" */
  const files: { path: string; content: string }[];
  export default files;
}
