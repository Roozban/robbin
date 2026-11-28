/**
 * Editor URLs use a query string, not a path segment.
 *
 * Document ids are created in the browser (IndexedDB), so they cannot be
 * enumerated at build time. GitHub Pages only serves files the build wrote.
 * `/editor/?id=…` is one static file; a path like `/editor/<id>/` would 404
 * on refresh. Next prefixes this with `basePath` when the site is deployed.
 */
export function editorPath(id: string): string {
  return `/editor/?id=${encodeURIComponent(id)}`;
}

export function reviewPath(id: string): string {
  return `/review/?id=${encodeURIComponent(id)}`;
}
