# Raabin and Yaakhté

Two static apps in one repository.

- **Raabin** (`raabin/`) publishes medical microscopy datasets.
- **Yaakhté** (`yakhte/`) is the browser-only annotation tool.

Local development stays at `/`. Each app is `npm install` and `npm run dev` inside its folder. Do not set `NEXT_PUBLIC_BASE_PATH` for that.

## GitHub Pages / گیت‌هاب پیجز

The public site is one GitHub Pages project:

- Raabin: https://roozban.github.io/robbin/
- Yaakhté: https://roozban.github.io/robbin/yakhte/

سایت عمومی یک پروژه‌ی گیت‌هاب پیجز است:

- رابین: https://roozban.github.io/robbin/
- یاخته: https://roozban.github.io/robbin/yakhte/

`.github/workflows/pages.yml` builds both apps on every push to `main` (and when someone runs the workflow by hand). Raabin is exported with `NEXT_PUBLIC_BASE_PATH=/robbin`. Yaakhté is exported with `NEXT_PUBLIC_BASE_PATH=/robbin/yakhte`. The workflow puts Raabin at the root of the artifact and Yaakhté in `yakhte/`, then deploys that folder.

با هر پوش به `main`، ورک‌فلو هر دو برنامه را می‌سازد. رابین با پیشوند `/robbin` و یاخته با پیشوند `/robbin/yakhte` صادر می‌شوند. خروجی رابین ریشه‌ی سایت است و یاخته زیر `yakhte/` قرار می‌گیرد.

### One-time setup / راه‌اندازی یک‌بار

The repository owner does this in GitHub. The workflow cannot turn Pages on by itself.

1. Make the repository public (GitHub Pages on the free plan deploys public repositories).
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.

مالک مخزن این دو کار را در گیت‌هاب انجام می‌دهد. خود ورک‌فلو نمی‌تواند پیجز را روشن کند.

1. مخزن را عمومی کنید (طرح رایگان پیجز فقط مخزن عمومی را منتشر می‌کند).
2. Settings → Pages → Build and deployment → Source را روی **GitHub Actions** بگذارید.

The first successful run on `main` publishes the site. Later pushes to `main` update it.

### Notes / نکته‌ها

- Amounts, people, and dataset statistics in Raabin are sample data for a design preview. Nothing is paid and nothing is stored on a server.
- Yaakhté keeps annotations in this browser only (IndexedDB). On GitHub Pages that storage belongs to the `roozban.github.io` origin.
- An open document is `/yakhte/editor/?id=…`, not a path segment. GitHub Pages can only serve files the build created, and document ids are chosen in the browser.
- Raabin’s “Yaakhté” links go to `/yakhte/` on the assembled site. They are not part of the Raabin dev server.

رقم‌ها و افراد در رابین داده‌ی نمونه‌اند. حاشیه‌نگاری یاخته فقط در همین مرورگر می‌ماند. نشانی یک سند باز `editor/?id=…` است، چون شناسه‌ها هنگام ساخت سایت معلوم نیستند.
