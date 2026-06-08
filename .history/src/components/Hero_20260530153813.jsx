import { useEffect, useRef, useState } from 'react'

/* ─── Exact hero canvas logic from original script.js ─── */

const IS_MOBILE = () => window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0

export default function Hero() {
  const canvasRef  = useRef(null)
  const [typedText, setTypedText] = useState('IT Learner')
  const [heroVisible, setHeroVisible] = useState(false)

  /* ── Typing Effect ── */
  useEffect(() => {
    const phrases = ['IT Learner', 'Frontend Developer', 'Creative Builder', 'UI/UX Enthusiast']
    let pi = 0, ci = 0, deleting = false
    let timer

    // Start typing after hero is revealed
    const startDelay = setTimeout(() => {
      function type() {
        const current = phrases[pi]
        if (!deleting) {
          setTypedText(current.slice(0, ci + 1))
          ci++
          if (ci === current.length) { deleting = true; timer = setTimeout(type, 1800); return }
        } else {
          setTypedText(current.slice(0, ci - 1))
          ci--
          if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length }
        }
        timer = setTimeout(type, deleting ? 45 : 80)
      }
      type()
    }, 500)

    return () => { clearTimeout(startDelay); clearTimeout(timer) }
  }, [])

  /* ── Canvas Hero (desktop only) ── */
  useEffect(() => {
    const mobile = IS_MOBILE()
    const canvas = canvasRef.current
    if (!canvas) return

    if (mobile) {
      // Mobile: show hero directly
      setHeroVisible(true)
      return
    }

    const ctx   = canvas.getContext('2d')
    const hero  = new Image()
    const nameImg = new Image()
    const bottom  = new Image()

    hero.src    = '/hero.jpg'
    nameImg.src = '/name.png'
    bottom.src  = '/bottom.png'

    let loadedCount   = 0
    let canvasReady   = false
    function checkLoaded() { loadedCount++; if (loadedCount >= 3) canvasReady = true }
    hero.onload    = checkLoaded
    nameImg.onload = checkLoaded
    bottom.onload  = checkLoaded
    hero.onerror   = nameImg.onerror = bottom.onerror = checkLoaded
    setTimeout(() => { if (!canvasReady) canvasReady = true }, 800)

    const clamp     = (v, a, b) => Math.max(a, Math.min(b, v))
    const easeOut   = t => 1 - Math.pow(1 - t, 3)
    const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

    const BASE_LERP   = 0.08
    let smoothP       = 0
    let rawP          = 0
    let lastTime      = 0

    let mc = null, mctx = null
    function ensureMaskCanvas(W, H, dpr) {
      const nW = Math.ceil(W * dpr), nH = Math.ceil(H * dpr)
      if (!mc || mc.width !== nW || mc.height !== nH) {
        mc = document.createElement('canvas'); mc.width = nW; mc.height = nH; mctx = mc.getContext('2d')
      }
    }

    let nameEntryDone = false, nameEntryProgress = 0, nameEntryStart = null
    let nameEntryReady = false, revealDone = false, boomStartTime = null, prevRawEntry = 0
    const NAME_ENTRY_DURATION = 1800
    let heroTextSettled = false, mainSettled = false

    function canvasResize() {
      const dpr = window.devicePixelRatio || 1
      canvas.width        = window.innerWidth  * dpr
      canvas.height       = window.innerHeight * dpr
      canvas.style.width  = window.innerWidth  + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      mc = null
    }
    window.addEventListener('resize', canvasResize, { passive: true })
    canvasResize()

    function getScrollProgress() {
      const heroScroll = document.getElementById('heroScroll')
      if (!heroScroll) return 0
      const rect  = heroScroll.getBoundingClientRect()
      const total = heroScroll.offsetHeight - window.innerHeight
      return total <= 0 ? 0 : clamp(-rect.top / total, 0, 1)
    }

    function updateHeroText(p) {
      const heroText      = document.getElementById('hero-text')
      const heroCanvas    = canvas
      const heroRightLottie = document.querySelector('.hero-lottie-right')
      if (!heroText) return
      if (p > 0.7) {
        heroText.style.opacity        = 1
        heroText.style.pointerEvents  = 'auto'
        heroText.style.visibility     = 'visible'
        heroText.style.zIndex         = '10'
        heroCanvas.style.filter       = 'blur(6px) brightness(0.5)'
        if (heroRightLottie) heroRightLottie.style.opacity = 1
        setHeroVisible(true)
      } else {
        heroText.style.opacity        = 0
        heroText.style.pointerEvents  = 'none'
        heroText.style.visibility     = 'hidden'
        heroText.style.zIndex         = '-1'
        heroCanvas.style.filter       = 'none'
        if (heroRightLottie) heroRightLottie.style.opacity = 0
      }
    }

    function canvasDraw(now) {
      if (!canvasReady) return
      const W = window.innerWidth, H = window.innerHeight
      const p = smoothP * 1.3
      const dpr = window.devicePixelRatio || 1
      ctx.clearRect(0, 0, W, H)

      const imgAR = (hero.naturalWidth || W) / (hero.naturalHeight || H)
      let imgW = W, imgH = W / imgAR
      if (imgH < H) { imgH = H; imgW = imgH * imgAR }

      const zoom = 1.35 + (1.00 - 1.35) * easeOut(p)
      const scaledW = imgW * zoom, scaledH = imgH * zoom
      const baseX = (W - scaledW) * 0.5, baseY = (H - scaledH) * 0.45

      // nameEntry progress
      if (!nameEntryDone) {
        if (!nameEntryReady) { nameEntryProgress = 0 }
        else {
          const safeNow = now || performance.now()
          if (!nameEntryStart) { nameEntryProgress = 0; return }
          nameEntryProgress = Math.min((safeNow - nameEntryStart) / NAME_ENTRY_DURATION, 1)
          if (nameEntryProgress >= 1) nameEntryDone = true
        }
      }

      const rawEntry  = nameEntryProgress
      const BOOM_POINT = 0.72
      if (!revealDone && prevRawEntry < BOOM_POINT && rawEntry >= BOOM_POINT) {
        revealDone    = true
        boomStartTime = now
        // reveal navbar
        const bar  = document.getElementById('top-bar')
        const hint = document.querySelector('.scroll-hint')
        if (bar)  bar.classList.add('revealed')
        if (hint) { hint.style.opacity = '1'; hint.style.transition = 'opacity 0.8s ease' }
      }

      // Hero image draw
      const heroShiftY = p * scaledH * 0.06
      if (nameEntryDone) {
        ctx.drawImage(hero, baseX, baseY - heroShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revealT = clamp((rawEntry - 0.72) / 0.28, 0, 1)
        const revealE = easeOut(revealT)
        const heroScale = 0.3 + revealE * 0.7
        const drawW = scaledW * heroScale, drawH = scaledH * heroScale
        const drawX = W/2 - drawW/2 + (baseX - W/2 + scaledW/2) * revealE
        const drawY = H/2 - drawH/2 + (baseY - H/2 + scaledH/2) * revealE
        ctx.save(); ctx.globalAlpha = revealE
        ctx.drawImage(hero, drawX, drawY, drawW, drawH)
        ctx.restore()
      }

      // Name animation
      const nameW = W
      const nameH = nameW * ((nameImg.naturalHeight || 200) / (nameImg.naturalWidth || W))
      const bounceT = rawEntry < 0.72
        ? easeOut(rawEntry / 0.72)
        : 1 + Math.sin((rawEntry - 0.72) / 0.28 * Math.PI) * 0.05 * (1 - rawEntry)

      const scrollOffsetY = p * H * 0.35
      const entryStartY   = -nameH * 1.5
      const entryEndY     = H * 0.50 - nameH / 2
      const settledY      = entryEndY + scrollOffsetY
      const textY         = nameEntryDone ? settledY : entryStartY + (entryEndY - entryStartY) * bounceT
      const nameAlpha     = nameEntryDone ? clamp(1 - (p - 0.5) / 0.4, 0, 1) : clamp(rawEntry / 0.25, 0, 1)
      const settleProgress = clamp((rawEntry - 0.72) / 0.28, 0, 1)
      const boomPunch = Math.sin(settleProgress * Math.PI)
      const waveScale = nameEntryDone ? 1 : rawEntry > 0.72 ? 1 + boomPunch * 0.35 : 1

      ensureMaskCanvas(W, H, dpr)
      mctx.clearRect(0, 0, mc.width, mc.height)
      mctx.save(); mctx.scale(dpr, dpr)
      mctx.globalAlpha = nameAlpha
      mctx.globalCompositeOperation = 'source-over'
      mctx.save()
      mctx.translate((W - nameW) / 2 + nameW / 2, textY + nameH / 2)
      mctx.scale(waveScale, waveScale)
      mctx.translate(-(nameW / 2), -(nameH / 2))
      mctx.drawImage(nameImg, 0, 0, nameW, nameH)
      mctx.restore()

      if (nameEntryDone) {
        const bottomShiftY = p * scaledH * 0.12
        mctx.globalCompositeOperation = 'destination-out'; mctx.globalAlpha = 1
        mctx.drawImage(bottom, baseX, baseY - bottomShiftY, scaledW, scaledH)
        mctx.restore()
        ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)
        ctx.drawImage(bottom, baseX, baseY - bottomShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revealE = easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1))
        mctx.globalCompositeOperation = 'destination-out'; mctx.globalAlpha = revealE
        mctx.drawImage(bottom, baseX, baseY, scaledW, scaledH)
        mctx.restore()
        ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)
        ctx.save(); ctx.globalAlpha = revealE
        ctx.drawImage(bottom, baseX, baseY, scaledW, scaledH)
        ctx.restore()
      } else {
        mctx.restore()
        ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)
      }

      // Boom shock rings
      if (revealDone && boomStartTime && !nameEntryDone) {
        const shockT  = clamp((performance.now() - boomStartTime) / 900, 0, 1)
        const centerX = W / 2, centerY = textY + nameH / 2
        ;[0, 0.1, 0.2, 0.32, 0.45].forEach((delay, i) => {
          const t = clamp((shockT - delay) / (1 - delay + 0.01), 0, 1)
          if (t <= 0) return
          const radius = easeOut(t) * W * (0.55 + i * 0.15)
          const alpha  = Math.pow(1 - t, 1.5) * (0.7 - i * 0.1)
          if (alpha <= 0) return
          ctx.save(); ctx.beginPath(); ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
          ctx.strokeStyle = i % 2 === 0 ? `rgba(0,229,255,${alpha})` : `rgba(255,255,255,${alpha * 0.6})`
          ctx.lineWidth = Math.max(0.5, 4 - i * 0.6)
          ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 40
          ctx.stroke(); ctx.restore()
        })
        if (shockT < 0.25) {
          const flashAlpha = Math.sin(shockT / 0.25 * Math.PI) * 0.35
          ctx.save(); ctx.fillStyle = `rgba(0,229,255,${flashAlpha})`; ctx.fillRect(0, 0, W, H); ctx.restore()
        }
        if (shockT < 0.4) {
          const lineAlpha = (1 - shockT / 0.4) * 0.4
          for (let li = 0; li < 8; li++) {
            const lineY = centerY + (li - 4) * (nameH * 0.3)
            const lineW = easeOut(shockT) * W * (0.4 + li * 0.05)
            ctx.save(); ctx.beginPath()
            ctx.moveTo(centerX - lineW / 2, lineY); ctx.lineTo(centerX + lineW / 2, lineY)
            ctx.strokeStyle = `rgba(0,229,255,${lineAlpha * (1 - li * 0.08)})`
            ctx.lineWidth = 1; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 10
            ctx.stroke(); ctx.restore()
          }
        }
      }

      // Vignettes
      const vBot = ctx.createLinearGradient(0, H * 0.5, 0, H)
      vBot.addColorStop(0, 'rgba(0,0,0,0)'); vBot.addColorStop(0.5, 'rgba(0,0,0,0.2)')
      vBot.addColorStop(0.8, 'rgba(0,0,0,0.65)'); vBot.addColorStop(1.0, 'rgba(0,0,0,0.97)')
      ctx.fillStyle = vBot; ctx.fillRect(0, 0, W, H)

      const vL = ctx.createLinearGradient(0, 0, W * 0.22, 0)
      vL.addColorStop(0, 'rgba(0,0,0,0.5)'); vL.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = vL; ctx.fillRect(0, 0, W, H)

      updateHeroText(p)
      prevRawEntry = rawEntry
    }

    function canvasTick(now) {
      if (document.hidden) { requestAnimationFrame(canvasTick); return }
      if (!nameEntryReady || !nameEntryStart) { lastTime = 0; requestAnimationFrame(canvasTick); return }
      const dt    = lastTime ? Math.min(now - lastTime, 2 * 16.67) : 16.67
      lastTime    = now
      rawP        = getScrollProgress()
      const alpha = 1 - Math.pow(1 - BASE_LERP, dt / 16.67)
      smoothP    += (rawP - smoothP) * alpha

      if (smoothP > 0.98 && !heroTextSettled) {
        heroTextSettled = true; mainSettled = true
        const heroText = document.getElementById('hero-text')
        const main     = document.getElementById('mainContent')
        if (heroText) heroText.classList.add('settled')
        if (main)     main.classList.add('settled')
      }

      canvasDraw(now)
      requestAnimationFrame(canvasTick)
    }

    // Start canvas after a brief delay
    requestAnimationFrame((firstNow) => {
      nameEntryStart = firstNow
      nameEntryReady = true
      requestAnimationFrame(canvasTick)
    })

    return () => { window.removeEventListener('resize', canvasResize) }
  }, [])

  return (
    <div id="heroScroll">
      <canvas ref={canvasRef} id="heroCanvas" aria-hidden="true" />
      <div id="scrollSpacer" aria-hidden="true" />

      <div
        className="hero-wrapper"
        id="hero"
        style={{ opacity: IS_MOBILE() ? 1 : 0, visibility: IS_MOBILE() ? 'visible' : 'hidden' }}
      >
        <div className="hero-text" id="hero-text" role="banner">
          <h1>Hi, I'm Abhi Kunwar</h1>
          <p>{typedText}</p>
          <div className="cta-group">
            <a href="#projects" className="cta-btn">See My Work</a>
            <a href="#contact" className="cta-btn ghost">Get in Touch</a>
          </div>
          <div className="social-icons">
            <a href="photo/index.html" className="social-link" style={{ '--clr': '#00e5ff' }} title="Photofolio" aria-label="Photofolio">
              <i className="fas fa-image" />
            </a>
            <a href="https://www.instagram.com/_abhi__kunwar_" className="social-link" style={{ '--clr': '#E4405F' }} title="Instagram" aria-label="Instagram" target="_blank" rel="noopener">
              <i className="fab fa-instagram" />
            </a>
            <a href="https://wa.me/919410332773" className="social-link" style={{ '--clr': '#25D366' }} title="WhatsApp" aria-label="WhatsApp" target="_blank" rel="noopener">
              <i className="fab fa-whatsapp" />
            </a>
            <a href="https://www.linkedin.com/in/abhi-kunwar" className="social-link" style={{ '--clr': '#0077B5' }} title="LinkedIn" aria-label="LinkedIn" target="_blank" rel="noopener">
              <i className="fab fa-linkedin" />
            </a>
            <a href="https://github.com/Abhikunwar04" className="social-link" style={{ '--clr': '#c9c9c9' }} title="GitHub" aria-label="GitHub" target="_blank" rel="noopener">
              <i className="fab fa-github" />
            </a>
          </div>
        </div>
      </div>

      {/* Lottie right side */}
      <div className="hero-lottie-right" style={{ opacity: 0 }}>
        <lottie-player src="/lottie/heror.json" background="transparent" speed="1" loop autoplay />
      </div>

      {/* Scroll hint */}
      <div className="scroll-hint" style={{ opacity: 0 }}>
        <span>SCROLL</span>
        <div className="scroll-arrow">
          <i className="fas fa-chevron-down" />
          <i className="fas fa-chevron-down" />
          <i className="fas fa-chevron-down" />
        </div>
      </div>

      <div className="glitch-divider">
        <div className="gb gb1" /><div className="gb gb2" /><div className="gb gb3" />
        <div className="gb gb4" /><div className="gb gb5" />
      </div>
    </div>
  )
}
