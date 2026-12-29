const fs = require("fs");
const path = require("path");

// Tag addresses from the original site, so /tag/se-asia/ and the rest keep working.
const originalTagSlugs = require("./_data/tagSlugs.json");
const tagSlug = (name) =>
  originalTagSlugs[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

module.exports = async function (eleventyConfig) {
  const { HtmlBasePlugin } = await import("@11ty/eleventy");

  // Makes links like /about/ work on the GitHub test address as well as the real domain.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("fonts");
  eleventyConfig.addPassthroughCopy("images");

  // The podcast feed that Apple Podcasts, Spotify and other apps read. See podcast/README.txt.
  eleventyConfig.addPassthroughCopy({ "podcast/podcast.xml": "podcast.xml" });

  // The address of an episode's MP3 on Cloudflare R2. The list is in _data/episodeAudio.json.
  const episodeAudio = require("./_data/episodeAudio.json");
  eleventyConfig.addFilter("audioUrl", (episode) => {
    if (!episodeAudio[episode]) throw new Error(`No audio file for episode "${episode}" in _data/episodeAudio.json`);
    return "https://audio.thepursuitzone.com/" + episodeAudio[episode];
  });

  // An episode's transcript as HTML, or "" if it has none. See transcript.js.
  eleventyConfig.addFilter("transcript", (episode) => require("./transcript.js")(episode));
  eleventyConfig.addWatchTarget("./transcripts/");

  // The podcast feed still uses the episode photos' old WordPress addresses, so publish
  // a copy of each one there too. The list is in _data/oldImages.json.
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    for (const [from, to] of Object.entries(require("./_data/oldImages.json"))) {
      const copy = path.join(dir.output, from);
      fs.mkdirSync(path.dirname(copy), { recursive: true });
      fs.copyFileSync(path.join(__dirname, to), copy);
    }
  });

  // For the copyright line. Updates whenever the site is rebuilt.
  eleventyConfig.addGlobalData("currentYear", () => new Date().getFullYear());

  // All posts, newest first.
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("posts/*.md").sort((a, b) => b.date - a.date)
  );

  // [{ year: 2023, count: 1 }, ...], newest first.
  eleventyConfig.addCollection("years", (api) => {
    const counts = new Map();
    for (const post of api.getFilteredByGlob("posts/*.md")) {
      const year = post.date.getUTCFullYear();
      counts.set(year, (counts.get(year) || 0) + 1);
    }
    return [...counts].map(([year, count]) => ({ year, count })).sort((a, b) => b.year - a.year);
  });

  // [{ name: "Cycling", slug: "cycling", count: 67 }, ...], alphabetical.
  eleventyConfig.addCollection("topics", (api) => {
    const counts = new Map();
    for (const post of api.getFilteredByGlob("posts/*.md")) {
      for (const tag of post.data.tags || []) counts.set(tag, (counts.get(tag) || 0) + 1);
    }
    return [...counts]
      .map(([name, count]) => ({ name, slug: tagSlug(name), count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  eleventyConfig.addFilter("tagSlug", tagSlug);
  eleventyConfig.addFilter("mostUsed", (topics, n) => [...topics].sort((a, b) => b.count - a.count).slice(0, n));
  eleventyConfig.addFilter("withTag", (posts, name) => posts.filter((post) => (post.data.tags || []).includes(name)));
  eleventyConfig.addFilter("fromYear", (posts, year) => posts.filter((post) => post.date.getUTCFullYear() === year));

  // For the episode table: "049-1", "005 Encore", "200 Bonus", and the title without its "TPZ049-1:" prefix.
  eleventyConfig.addFilter("episodesOnly", (posts) => posts.filter((post) => post.data.episode));
  eleventyConfig.addFilter("episodeLabel", (episode) => episode.replace(/e$/, " Encore").replace(/bonus$/, " Bonus"));
  eleventyConfig.addFilter("withoutPrefix", (title) => title.replace(/^TPZ\s*[\d-]+(\s+(Encore|Bonus))?\s*[:-]\s*/i, ""));
  eleventyConfig.addFilter("shortDate", (date) => new Date(date).toLocaleDateString("en-US", { timeZone: "UTC" }));

  // Old addresses that forward to a current page: _data/redirects.json, plus "oldUrls" in each post.
  eleventyConfig.addCollection("redirects", (api) => {
    const posts = api.getFilteredByGlob("posts/*.md");
    const live = new Set(posts.map((post) => post.url));
    const targets = new Map(Object.entries(require("./_data/redirects.json")));
    for (const post of posts) {
      for (const old of post.data.oldUrls || []) {
        if (!live.has(old) && !targets.has(old)) targets.set(old, post.url);
      }
    }
    return [...targets].map(([from, to]) => {
      // A relative address works on both the GitHub test address and the real domain.
      const depth = from.split("/").filter(Boolean).length;
      return { from, to, relative: "../".repeat(depth) + to.slice(1) };
    });
  });

  // For the RSS feed.
  eleventyConfig.addFilter("feedDate", (date) => new Date(date).toUTCString());
  eleventyConfig.addFilter("absoluteUrls", (html, siteUrl) =>
    String(html || "").replace(/(href|src)="\//g, `$1="${siteUrl}/`)
  );

  // Dates are stored as they appeared on the original site, so always read them as UTC.
  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  // The opening words of a write-up, always ending in "...".
  eleventyConfig.addFilter("excerpt", (html, length = 150) => {
    const text = String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/ ([,.;:!?)])/g, "$1").trim();
    if (!text) return "";
    const short = text.length > length ? text.slice(0, length).replace(/\s+\S*$/, "") : text;
    return short.replace(/[\s.,;:]+$/, "") + "...";
  });
  eleventyConfig.addFilter("limit", (list, n) => list.slice(0, n));

  return {
    // "/" on the real domain. The GitHub test address sets PATH_PREFIX to /thepursuitzone/.
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: false,
    dir: {
      input: ".",
      output: "_site"
    }
  };
};
