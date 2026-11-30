// Posts are stored as simple HTML in the existing `content` column, so older posts
// and the post page keep working. These helpers let the composer use plain text.

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** "Line one\nline two\n\nNew paragraph" -> "<p>Line one<br>line two</p><p>New paragraph</p>" */
export function textToHtml(text) {
  return text
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Reverse of textToHtml; also flattens older rich-text posts to readable plain text. */
export function htmlToText(html = "") {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  doc.querySelectorAll("p,div,h1,h2,h3,h4,li,blockquote").forEach((el) => el.append("\n\n"));
  return doc.body.textContent.replace(/\n{3,}/g, "\n\n").trim();
}

export const excerpt = (html, max = 160) => {
  const t = htmlToText(html).replace(/\s+/g, " ");
  return t.length > max ? `${t.slice(0, max).trimEnd()}…` : t;
};

/** First line of the thought, cut at a word boundary, used when no title is typed. */
export function titleFromText(text, max = 70) {
  const first = text.trim().split("\n")[0] || "";
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 20 ? cut.lastIndexOf(" ") : max)}…`;
}

/**
 * The slug is the post's database ID and its address (/post/<slug>).
 * Appwrite IDs are max 36 chars and must be unique, so we add a short random tail
 * instead of making the writer pick one.
 */
export function makeSlug(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
    .replace(/-+$/, "");
  return `${base || "post"}-${Math.random().toString(36).slice(2, 8)}`;
}
