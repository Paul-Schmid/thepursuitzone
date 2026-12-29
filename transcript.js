const fs = require("fs");
const path = require("path");

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const toSeconds = (time) => time.split(":").reduce((total, part) => total * 60 + Number(part), 0);

// Reads transcripts/<episode>.txt and returns it as HTML, or "" if that episode has no transcript yet.
//   ## 15:52 Arrowtown and the bakery     a section heading and where it starts in the audio
//   Paul: What was the name of that town? a new speaker
//   Any other line                        the same person, new paragraph
module.exports = function transcript(episode, folder = path.join(__dirname, "transcripts")) {
  const file = path.join(folder, `${episode}.txt`);
  if (!episode || !fs.existsSync(file)) return "";
  const blocks = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return blocks
    .map((line) => {
      const heading = line.match(/^##\s+((?:\d+:)?\d+:\d\d)\s+(.+)$/);
      if (heading) {
        const [, time, title] = heading;
        return `<h2><button type="button" class="transcript-time" data-seconds="${toSeconds(time)}" aria-label="Play from ${time}, ${escapeHtml(title).replace(/"/g, "&quot;")}">${time}</button> ${escapeHtml(title)}</h2>`;
      }
      const speaker = line.match(/^([A-Z][\w.’'-]*(?: [A-Z][\w.’'-]*)?): (.+)$/);
      return speaker
        ? `<p><strong>${escapeHtml(speaker[1])}</strong> ${escapeHtml(speaker[2])}</p>`
        : `<p>${escapeHtml(line)}</p>`;
    })
    .join("\n");
};
