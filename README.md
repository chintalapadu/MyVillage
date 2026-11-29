# చింతలపాడు · Chintalapadu Village Portal

A fast, secure, bilingual (తెలుగు / English) static website for **Chintalapadu village (PIN 521183)**, Chandarlapadu Mandal, NTR District, Andhra Pradesh.

- **No build step**: plain HTML, CSS and vanilla JavaScript. The page is about 40 KB before photos, so it loads quickly on 2G/3G.
- **Instant language toggle**: switching languages doesn't reload the page. The choice is remembered in `localStorage`, and Telugu is the default.
- **Admin dashboard**: [Pages CMS](https://pagescms.org) gives simple forms with paired English and Telugu fields for every item.
- **Secure by design**: the public site is read-only, admins are invite-only through GitHub login, text is escaped on render, and a strict Content-Security-Policy is applied.

---

## Folder structure

```text
├── index.html            Single-page layout (all 6 sections)
├── css/styles.css        Mobile-first styles, Noto Sans Telugu + Inter, print rules
├── js/sanitizer.js       escapeHTML / safeText / safeUrl helpers (XSS protection)
├── js/app.js             Loads JSON, renders with textContent only, language toggle
├── data/site-info.json   Village, History, Demographics & Voters, Location, Facilities
├── data/updates.json     Latest Updates (newest first)
├── data/events.json      Festivals, Gram Sabha and other events
├── public/images/        Photos (admins upload new photos here through the CMS)
├── .pages.yml            Pages CMS form configuration
├── _headers              Security headers (Cloudflare Pages / Netlify)
└── vercel.json           Security headers (Vercel)
```

To preview locally:

```powershell
npx serve .
```

Then open http://localhost:3000. Opening `index.html` directly won't work, because the browser blocks `fetch()` on `file://` URLs.

---

## 1. GitHub repository and Pages CMS

1. The repository is `github.com/chintalapadu/MyVillage`. All content lives in the `data/*.json` files.
2. Go to **https://app.pagescms.org** and click **Sign in with GitHub**.
3. Click **Install the GitHub App**, choose **Only select repositories**, and pick `MyVillage`.
4. Open the repository in Pages CMS. You'll see **Latest Updates**, **Events** and **Village Info** in the sidebar, because Pages CMS reads `.pages.yml` automatically.
5. Every **Save** in Pages CMS creates a Git commit. The hosting service sees the commit and republishes the site in about a minute.

## 2. Invite admins and lock down permissions

**Who can edit:** only people who are collaborators on the GitHub repo. Nobody else can log in to Pages CMS for this repo.

1. Each admin creates a free GitHub account at https://github.com/signup. A phone and an email address are enough.
2. In the repo, go to **Settings → Collaborators → Add people**, enter the admin's GitHub username, and click **Add**. On a personal account, collaborators get *write* access. The admin accepts the email invite.
3. Protect the main branch: go to **Settings → Branches → Add branch ruleset** for `main`.
   - Turn on **Block force pushes** and **Restrict deletions**. This keeps history safe, so any bad edit can be reverted.
   - Optional, for stricter moderation: tick **Require a pull request before merging**. Admins then edit in Pages CMS on a separate `drafts` branch, and the owner approves each change.
4. Turn on **2-factor authentication** for the owner account (Settings → Password and authentication).
5. To remove an admin, go to **Settings → Collaborators → Remove**. Access stops immediately.
6. To undo a bad edit, open the repo's **Commits** page, open the commit, and use **Revert**. You can also ask the owner to do it.

**Protections built into the code:**

| Risk | Protection |
|---|---|
| Strangers editing the site | No forms, logins or write endpoints on the public site. Only GitHub collaborators can commit. |
| Script injection (XSS) | All content is inserted with `textContent` and never `innerHTML`. `safeUrl()` only allows `https://` links and local `/public/...` images. The CMS blocks `<` and `>` in titles. |
| Injected third-party scripts | The CSP allows scripts only from the site itself (`script-src 'self'`). There are no inline scripts and no `eval`. |
| Clickjacking | `X-Frame-Options: DENY` and `frame-ancestors 'none'` |
| Abusive words | Every edit is a signed commit with the author's name, so it's visible in history and can be reverted with one click. Turn on PR review (step 3) if you want approval before anything goes live. |

## 3. Free deployment (choose one)

| | **Cloudflare Pages** (recommended) | **Netlify** | **Vercel** |
|---|---|---|---|
| Free bandwidth | Unlimited | 100 GB/month | 100 GB/month |
| India CDN locations | Many (Mumbai, Chennai, Hyderabad, Delhi…) | Fewer | Good |
| Build needed | None | None | None |
| Security headers | `_headers` file | `_headers` file | `vercel.json` |
| Commercial use on free tier | Allowed | Allowed | Hobby plan is non-commercial only |
| Custom domain + free SSL | Yes | Yes | Yes |

### Cloudflare Pages
1. Go to https://dash.cloudflare.com, sign up for free, then **Workers & Pages → Create → Pages → Connect to Git**.
2. Authorize GitHub and select `MyVillage`.
3. Set **Framework preset** to *None*, leave **Build command** empty, and set **Build output directory** to `/`.
4. Click **Save and Deploy**. The site goes live at `myvillage.pages.dev` (or the project name you choose).

### Netlify
1. Go to https://app.netlify.com, then **Add new site → Import an existing project → GitHub**, and pick the repo.
2. Leave the build command empty and set the publish directory to `.`, then **Deploy**.

### Vercel
1. Go to https://vercel.com/new and import the GitHub repo.
2. Set **Framework Preset** to *Other* and leave the build command empty, then **Deploy**.

### Custom domain (`chintalapadu.in` / `.org`)
1. Buy the domain from any registrar (for example GoDaddy, Hostinger or Namecheap). A `.in` domain costs about ₹500–800 per year.
2. In your host, add the domain:
   - Cloudflare: **Custom domains → Set up a domain**
   - Netlify: **Domain management → Add domain**
   - Vercel: **Settings → Domains**
3. Do what the host asks:
   - **Easiest (Cloudflare):** change the domain's nameservers at the registrar to the two Cloudflare nameservers shown.
   - **Otherwise:** add a `CNAME` record from `www` to your `*.pages.dev`, `*.netlify.app` or `cname.vercel-dns.com` address, and the A or ALIAS record the host gives for the bare domain.
4. HTTPS certificates are issued automatically. DNS can take anywhere from a few minutes to 24 hours.

---

## 4. Admin manual: 3 easy steps (works on a phone)

### English
1. **Log in:** Open **app.pagescms.org** → tap **Sign in with GitHub** → open **MyVillage**.
2. **Choose and add:** Tap **Latest Updates** (or **Events** / **Village Info**). Tap **+ Add an entry**, or tap an existing item to edit it. Fill in the **Date**, pick a **Category**, then type the **Title and Description in English AND Telugu**. To add a picture, tap **Photo** and upload from your gallery. Keep photos small, under 1 MB.
3. **Save:** Tap **Save**. The website updates in about 1–2 minutes. To delete an item, use the 🗑 icon next to it and then **Save**.

> Tip: Type Telugu with the Gboard keyboard (add the Telugu language). Don't paste text from WhatsApp that has links or strange symbols.

### తెలుగు
1. **లాగిన్ అవ్వండి:** **app.pagescms.org** తెరవండి → **Sign in with GitHub** నొక్కండి → **MyVillage** ఎంచుకోండి.
2. **ఎంచుకుని, జోడించండి:** **Latest Updates / తాజా సమాచారం** (లేదా **Events / కార్యక్రమాలు**, **Village Info / గ్రామ సమాచారం**) నొక్కండి. కొత్తది జోడించడానికి **+ Add an entry** నొక్కండి, లేదా సవరించడానికి ఉన్న అంశాన్ని నొక్కండి. **తేదీ**, **విభాగం** ఎంచుకుని, **శీర్షిక & వివరణను ఇంగ్లీష్ మరియు తెలుగు రెండింటిలో** టైప్ చేయండి. ఫోటో కోసం **Photo / ఫోటో** నొక్కి గ్యాలరీ నుండి అప్‌లోడ్ చేయండి (1 MB లోపు).
3. **సేవ్ చేయండి:** **Save** నొక్కండి. 1–2 నిమిషాల్లో వెబ్‌సైట్‌లో కనిపిస్తుంది. తొలగించాలంటే 🗑 గుర్తు నొక్కి **Save** చేయండి.

> సూచన: తెలుగు టైప్ చేయడానికి Gboard కీబోర్డ్‌లో తెలుగు భాషను జోడించండి.

---

## Content notes
- Demographic figures come from Census 2011. The **voter** fields are empty on purpose. Fill them in from the latest electoral roll under **Village Info → Size, Population & Voters → Voters**.
- The seed updates and the Jatara dates are **samples or tentative**. Admins should confirm or replace them.
- The Hospital and Gram Panchayat Office cards link to Google Maps but have no photo yet. Upload your own photos through the CMS. Don't copy photos from Google Maps, because those belong to the people who uploaded them.
