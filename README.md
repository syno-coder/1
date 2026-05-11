# 🎨 Azeel Studio
### Create thumbnails & reels fast — pro results.

A complete, production-grade browser-based creator studio. No downloads. No backend. No frameworks. Pure HTML + CSS + Vanilla JS.

---

## ✨ Features

| Feature | Status |
|---|---|
| Canvas workspace (zoom, pan, pinch) | ✅ |
| Upload images (drag & drop) | ✅ |
| Add text with full styling | ✅ |
| Text effects (glow, shadow, gradient, stroke) | ✅ |
| Shapes (rect, circle, triangle, arrow) | ✅ |
| Sticker / emoji library | ✅ |
| Layer system (reorder, lock, hide, rename) | ✅ |
| Image adjustments (brightness, contrast, saturation, blur, vignette) | ✅ |
| Alignment tools | ✅ |
| Undo / Redo (50 states) | ✅ |
| Export PNG / JPG / WebP at 1×, 2×, custom | ✅ |
| Copy to clipboard | ✅ |
| 12 built-in templates | ✅ |
| Autosave to localStorage | ✅ |
| Import / Export project (.azeel.json) | ✅ |
| Keyboard shortcuts | ✅ |
| Mobile / Android touch gestures | ✅ |
| PWA (install + offline) | ✅ |
| Dark premium UI | ✅ |
| Background remove (API placeholder) | ✅ |

---

## 🚀 Quick Start

### Option 1 — Open directly (simplest)
```bash
# Just open index.html in Chrome or Edge
# No server needed for the landing page

# For the editor (ES Modules need a server):
npx serve .
# or
python3 -m http.server 8080
# Then open: http://localhost:8080
```

### Option 2 — VS Code Live Server
1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` → **Open with Live Server**
3. Done — editor works at `http://127.0.0.1:5500`

### Option 3 — Any static server
```bash
# Node.js (npx, no install)
npx serve .

# Python 3
python3 -m http.server 8080

# PHP
php -S localhost:8080
```

---

## 📁 Folder Structure

```
azeel-studio/
├── index.html              # Landing page
├── editor.html             # Canvas editor
├── manifest.json           # PWA manifest
├── service-worker.js       # Offline cache
│
├── css/
│   └── style.css           # Full design system
│
├── js/
│   ├── app.js              # Landing page JS
│   └── editor/
│       ├── init.js         # Editor bootstrap (entry point)
│       ├── state.js        # Global state store
│       ├── history.js      # Undo/redo system
│       ├── canvasEngine.js # Core canvas rendering & interaction
│       ├── tools.js        # Sidebar tool panels
│       ├── propertiesPanel.js  # Right properties panel
│       ├── layersPanel.js  # Layers management
│       ├── exportEngine.js # PNG/JPG/WebP export
│       ├── templates.js    # 12 built-in templates
│       ├── storage.js      # Autosave + project files
│       ├── gestures.js     # Touch / pinch zoom
│       └── utils.js        # Helpers (toast, debounce, etc.)
│
└── assets/
    └── icons/
        ├── favicon.svg
        ├── icon-192.svg
        └── icon-512.svg
```

---

## ⌨️ Keyboard Shortcuts

| Action | Shortcut |
|---|---|
| Undo | `Ctrl/Cmd + Z` |
| Redo | `Ctrl/Cmd + Y` or `Ctrl/Cmd + Shift + Z` |
| Duplicate | `Ctrl/Cmd + D` |
| Export | `Ctrl/Cmd + S` |
| Delete selected | `Delete` / `Backspace` |
| Select all | `Ctrl/Cmd + A` |
| Add text | `T` |
| Nudge (1px) | `Arrow keys` |
| Nudge (10px) | `Shift + Arrow` |
| Zoom in | `Ctrl/Cmd + =` |
| Zoom out | `Ctrl/Cmd + −` |
| Fit to screen | `Ctrl/Cmd + 0` |
| Bring forward | `]` |
| Send backward | `[` |
| Deselect / Close modal | `Escape` |

---

## 🌐 Deploy to GitHub Pages

### Step 1 — Create GitHub repo
```bash
git init
git add .
git commit -m "Initial commit — Azeel Studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/azeel-studio.git
git push -u origin main
```

### Step 2 — Enable GitHub Pages
1. Go to your repo → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main`, Folder: `/ (root)`
4. Click **Save**
5. Your site is live at: `https://YOUR_USERNAME.github.io/azeel-studio/`

### Step 3 — Custom domain (optional)
1. Add a `CNAME` file in the root containing your domain:
   ```
   studio.yourdomain.com
   ```
2. Point your DNS CNAME record to `YOUR_USERNAME.github.io`

---

## ☁️ Deploy to Netlify (recommended — faster CDN)

### Option A — Drag & Drop
1. Go to [app.netlify.com](https://app.netlify.com)
2. Drag the entire `azeel-studio/` folder onto the Netlify deploy area
3. Done — instant live URL

### Option B — CLI
```bash
npm install -g netlify-cli
netlify deploy --prod --dir .
```

### Option C — Vercel
```bash
npm install -g vercel
vercel --prod
```

---

## 🤖 API Integration

### Background Removal (remove.bg)

1. Sign up at [remove.bg/api](https://www.remove.bg/api) — 50 free calls/month
2. Get your API key
3. Open `js/editor/state.js`, find line ~18:
   ```js
   BG_REMOVE_API_KEY: '',          // ← paste your key here
   BG_REMOVE_PROVIDER: 'removebg', // 'removebg' | 'clipdrop'
   ```
4. In `js/editor/tools.js`, the `openBgRemoveModal()` function
   is the integration point — replace the modal with an actual API call:

```js
// Example integration inside tools.js:
async function removeBackground(imageDataURL) {
  const blob = dataURLtoBlob(imageDataURL);
  const formData = new FormData();
  formData.append('image_file', blob, 'image.png');
  formData.append('size', 'auto');

  const response = await fetch('https://api.remove.bg/v1.0/removebg', {
    method: 'POST',
    headers: { 'X-Api-Key': STATE.BG_REMOVE_API_KEY },
    body: formData,
  });

  if (!response.ok) throw new Error('API error');
  const resultBlob = await response.blob();
  return URL.createObjectURL(resultBlob);
}
```

### ClipDrop Alternative
```js
// ClipDrop remove-background endpoint:
const response = await fetch('https://clipdrop-api.co/remove-background/v1', {
  method: 'POST',
  headers: { 'x-api-key': STATE.BG_REMOVE_API_KEY },
  body: formData,
});
```

---

## 📱 PWA Installation

### Desktop Chrome
1. Visit the site
2. Click the install icon (⊕) in the address bar
3. Click "Install"

### Android Chrome
1. Visit the site
2. Tap the three-dot menu → "Add to Home screen"
3. Tap "Install"

### iOS Safari
1. Visit the site
2. Tap Share → "Add to Home Screen"
3. Tap "Add"

---

## 🔧 Customisation

### Change brand colors
Edit CSS variables in `css/style.css`:
```css
:root {
  --cyan:   #22D3EE;   /* accent cyan */
  --purple: #A78BFA;   /* accent purple */
  --bg:     #0B0F19;   /* main background */
}
```

### Add more templates
Open `js/editor/templates.js` and add to the `TEMPLATES` array:
```js
{
  id: 13, name: 'My Template', cat: 'gaming',
  canvasW: 1280, canvasH: 720,
  objects: [
    { type: 'shape', shape: 'rect', x:0, y:0, w:1280, h:720, color:'#000', name:'BG' },
    { type: 'text', text:'TITLE', x:640, y:300, w:800, h:120,
      style:{ fontSize:100, fontFamily:'Syne', fontWeight:'800',
              color:'#fff', align:'center' }, name:'Title' },
  ]
}
```

### Add custom fonts
1. Add font link to `<head>` of both HTML files
2. Add the font name to the `FONTS` array in `js/editor/propertiesPanel.js`

---

## 🐛 Troubleshooting

| Problem | Solution |
|---|---|
| Editor doesn't load | Must be served via HTTP, not `file://`. Use `npx serve .` |
| Images not exporting | Canvas tainted by CORS. Use local uploads only, or configure CORS on your image server |
| PWA not installing | Must be served over HTTPS (GitHub Pages / Netlify do this automatically) |
| Fonts not loading | Check internet connection; fonts load from Google Fonts CDN |
| Autosave full | Large base64 images fill localStorage. Export your project to save it as a file |

---

## 📄 License

MIT License — free to use, modify, and deploy for personal and commercial projects.

---

## 🙏 Credits

Built with ❤️ by **Azeel Technologies**  
Website: [azeeltechnologies.com](https://azeeltechnologies.com)  
Email: hello@azeeltechnologies.com

---

*Azeel Studio — Create thumbnails & reels fast — pro results.*
