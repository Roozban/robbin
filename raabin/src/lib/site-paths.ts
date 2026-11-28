/**
 * Where Yaakhté lives on the combined GitHub Pages site.
 *
 * A plain `<a>` is used, not `next/link`: Next would prefix `basePath`
 * again and the address would be `/robbin/robbin/yakhte/`.
 *
 * Local `next dev` (no base path) points at `/yakhte/`, which is the path
 * on the assembled site. It 404s on the Raabin dev server alone.
 */
export function yakhteHref(query?: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/$/, "");
  const root = `${base}/yakhte/`;
  return query ? `${root}?${query}` : root;
}
