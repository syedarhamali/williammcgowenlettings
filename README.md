# William McGowan Lettings — website

| Path | What it is |
| --- | --- |
| [`mcgowans-app/`](mcgowans-app/) | **The website.** It has a Next.js frontend with an admin panel, and a Node.js + MongoDB backend. Setup instructions are in [mcgowans-app/README.md](mcgowans-app/README.md). |
| `index.html`, `about.html`, `rentals.html`, `property.html`, `contact.html`, `assets/` | The original static prototype. |
| `mcgowans-site/` | A copy of that prototype, as it was used to build the app. |
| `mcgowans-prototype.html`, `mcgowans-v2.html`, `mcgowans-v3-hotel.html` | Earlier single-page design explorations. |

## Quick start

```bash
cd mcgowans-app
npm run install:all
cp backend/.env.example backend/.env   # then fill in the values
npm run setup && npm run dev
```
