# Abhi Kunwar Portfolio — Vite + React

## 🚀 Setup (Sirf 4 commands)

```bash
# 1. Is folder mein jao
cd abhi-portfolio

# 2. Dependencies install karo
npm install

# 3. Dev server start karo
npm run dev

# 4. Browser mein khulega: http://localhost:5173
```

## 📁 Apni files yahan copy karo (public/ folder mein)

```
public/
├── hero.jpg          ← tumhara hero image
├── name.png          ← tumhara name image  
├── bottom.png        ← tumhara bottom mask
├── favicon.png
├── Abhi_Kunwar_Resume.pdf
├── lottie/
│   ├── Abhi.json
│   ├── Cinema.json
│   ├── Music.json
│   ├── Workout.json
│   ├── Travel.json
│   ├── Developer.json
│   ├── Stress Management.json
│   ├── Warrior.json
│   └── heror.json
└── images/
    ├── profile.gif
    ├── photo-gallery.png
    └── portfolio.png
```

## 🏗️ Build for deployment

```bash
npm run build
# dist/ folder ban jaayega — yahi Vercel/Netlify pe upload karo
```

## ✅ Components List

| Component | File | Status |
|-----------|------|--------|
| Preloader | Preloader.jsx | ✅ Matrix rain, greetings, scramble — exact same |
| Navbar | Navbar.jsx | ✅ Hamburger, smooth scroll, hide on scroll |
| Hero | Hero.jsx | ✅ Canvas effect, typing text, social links |
| About | About.jsx | ✅ Framer Motion fade-up, Lottie |
| Skills | Skills.jsx | ✅ Infinite scroll track, hover effects |
| Projects | Projects.jsx | ✅ Filter + AnimatePresence transitions |
| Interests | Interests.jsx | ✅ Staggered cards, Lottie |
| Contact | Contact.jsx | ✅ EmailJS integrated |
| Footer | Footer.jsx | ✅ Auto year |
| CustomCursor | CustomCursor.jsx | ✅ Physics-based ring |
