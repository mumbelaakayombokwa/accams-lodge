# Acamm's Lodge & Gardens — Astro + Cloudflare Starter

## 1. Run Locally in VS Code
1. Unzip this folder and open it in VS Code (**File -> Open Folder**).
2. Open the terminal (`Ctrl + ~`).
3. Run `npm install` (wait for it to finish).
4. Run `npm run dev` and open `http://localhost:4321` in your browser.

## 2. Put It Online for Free on Cloudflare Pages
1. Upload this folder to a free **GitHub** repository.
2. Sign up at **dash.cloudflare.com** -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
3. Pick your GitHub repo and use these exact settings:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy** — your site + `/api/quote` API route will be live in ~1 minute!
