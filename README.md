# Will You Be My Forever? — For Madam Ji ❤️

A dreamy, midnight-themed interactive romantic proposal website built with lightweight, zero-dependency HTML, CSS, and JavaScript — optimized for smooth performance on Android mobile browsers and effortless deployment on GitHub Pages.

## Project Structure

```text
madam-ji-forever/
├── index.html              # Full 6-chapter interactive experience
├── css/
│   └── styles.css          # Midnight theme, glassmorphism, 3D envelope & animations
├── js/
│   ├── config.js           # Easy customization for photos, captions, and custom MP3
│   ├── audio.js            # Built-in dreamy Web Audio piano + optional MP3 support
│   ├── canvas.js           # Twinkling stars, floating hearts, rose petals & celebration
│   └── app.js              # Interactive story flow, promises, typewriter & responses
└── assets/
    ├── photos/             # Replace SVG placeholders with your real photos here
    └── music/              # Optional custom MP3 folder
```

## Personalizing Your Photos & Music

### 1. Add Your Personal Photos
1. Copy your photos into `assets/photos/` (for example: `memory-1.jpg`, `memory-2.jpg`, `memory-3.jpg`, `memory-4.jpg`).
   - Tip: Compress large phone photos (e.g. ~800–1200px wide JPG/WebP) so the site loads quickly on mobile data.
2. Open [`js/config.js`](js/config.js) and update each entry inside `memories`:
   ```js
   {
     src: "assets/photos/memory-1.jpg",
     fallbackSrc: "assets/photos/memory-1.svg",
     date: "October 2025",
     caption: "Your favourite smile",
     note: "A sweet personal note shown when she taps this polaroid."
   }
   ```

### 2. Background Music (Muted by Default)
- Music starts **muted/off** by default and plays smoothly when she taps the music pill (`Music: Off`) or the prompt in the final proposal scene.
- Out of the box, it plays a built-in dreamy midnight piano melody (no broken external links).
- To use your own MP3 instead, put `our-song.mp3` inside `assets/music/` and set `customMusicUrl: "assets/music/our-song.mp3"` in [`js/config.js`](js/config.js).

## Preview Locally

You can open `index.html` directly, or serve it with a local static server:

```bash
# Using Python 3
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser (or use DevTools mobile device mode to preview Android screens).

## Deploy to GitHub Pages (Free & Fast)

1. Create a new repository on [GitHub](https://github.com/new) (for example, `for-madam-ji` — you can make it Public so GitHub Pages is free).
2. Upload or push all files inside `madam-ji-forever/` to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Add romantic proposal website for Madam Ji"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes and GitHub will show your live link:
   `https://<your-username>.github.io/<your-repo>/`
7. Open that link on your Android phone to test the animations, polaroids, envelope, promises, and music toggle before sharing it with her!
