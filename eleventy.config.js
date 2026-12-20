import MarkdownIt from "markdown-it";
const md = new MarkdownIt({ html: false, linkify: false });

export default function (config) {
  config.addPassthroughCopy({ "site/style.css": "style.css", "site/filter.js": "filter.js", [process.env.PHOTOS_DIR ?? "photos"]: "photos" });
  for (const dir of ["recipes", "photos", "lib"]) config.addWatchTarget(`./${dir}/`);
  config.addFilter("md", text => md.render(text));
  config.addFilter("host", url => new URL(url).hostname.replace(/^www\./, ""));
  config.addFilter("query", encodeURIComponent);
  return { dir: { input: "site", output: "_site" } };
}
