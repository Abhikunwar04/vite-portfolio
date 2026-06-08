import { useEffect, useRef, useState } from 'react'

const IS_MOBILE = () =>
  window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0

const PHRASES = ['IT Learner', 'Frontend Developer', 'Creative Builder', 'UI/UX Enthusiast']

export default function Hero() {
  const canvasRef   = useRef(null)
  const particleRef = useRef(null)
  const [typedText, setTypedText] = useState('IT Learner')
  const [isMobile,  setIsMobile]  = useState(false)

  /* ── Typing Effect ── */
  useEffect(() => {
    let pi = 0, ci = 0, deleting = false, timer
    const delay = setTimeout(() => {
      function type() {
        const cur = PHRASES[pi]
        if (!deleting) {
          setTypedText(cur.slice(0, ci + 1)); ci++
          if (ci === cur.length) { deleting = true; timer = setTimeout(type, 1800); return }
        } else {
          setTypedText(cur.slice(0, ci - 1)); ci--
          if (ci === 0) { deleting = false; pi = (pi + 1) % PHRASES.length }
        }
        timer = setTimeout(type, deleting ? 45 : 80)
      }
      type()
    }, 500)
    return () => { clearTimeout(delay); clearTimeout(timer) }
  }, [])

  /* ── Particle canvas ── */
  useEffect(() => {
    const mobile = IS_MOBILE()
    setIsMobile(mobile)
    if (mobile) return

    const pc = particleRef.current
    if (!pc) return
    const ctx = pc.getContext('2d')
    let W, H, particles = [], rafId

    function resize() {
      W = pc.width  = window.innerWidth
      H = pc.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    for (let i = 0; i < 55; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.4 + 0.3,
        dx: (Math.random() - 0.5) * 0.35,
        dy: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.4 + 0.1,
        color: ['#00e5ff', '#a855f7', '#34d399'][Math.floor(Math.random() * 3)],
      })
    }

    function draw() {
      ctx.clearRect(0, 0, W, H)
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha; ctx.fill(); ctx.globalAlpha = 1
      })
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const d  = Math.sqrt(dx * dx + dy * dy)
          if (d < 100) {
            ctx.beginPath(); ctx.strokeStyle = '#00e5ff'
            ctx.globalAlpha = (1 - d / 100) * 0.07; ctx.lineWidth = 0.5
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke(); ctx.globalAlpha = 1
          }
        }
      }
      rafId = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', resize) }
  }, [])

  /* ── Main Hero Canvas ── */
  useEffect(() => {
    const mobile = IS_MOBILE()
    const canvas = canvasRef.current
    if (!canvas || mobile) return

    const ctx     = canvas.getContext('2d')
    const hero    = new Image()
    const nameImg = new Image()
    const bottom  = new Image()
    hero.src    = '/hero.jpg'
    nameImg.src = '/name.png'
    bottom.src  = '/bottom.png'

    let loaded = 0, canvasReady = false
    const checkLoaded = () => { loaded++; if (loaded >= 3) canvasReady = true }
    hero.onload = nameImg.onload = bottom.onload = checkLoaded
    hero.onerror = nameImg.onerror = bottom.onerror = checkLoaded
    setTimeout(() => { canvasReady = true }, 1000)

    const clamp   = (v, a, b) => Math.max(a, Math.min(b, v))
    const easeOut = t => 1 - Math.pow(1 - t, 3)

    let smoothP = 0, rawP = 0, lastTime = 0
    const BASE_LERP = 0.08
    let mc = null, mctx = null

    function ensureMask(W, H, dpr) {
      const nW = Math.ceil(W * dpr), nH = Math.ceil(H * dpr)
      if (!mc || mc.width !== nW || mc.height !== nH) {
        mc = document.createElement('canvas')
        mc.width = nW; mc.height = nH; mctx = mc.getContext('2d')
      }
    }

    let nameEntryDone = false, nameEntryProgress = 0, nameEntryStart = null
    let nameEntryReady = false, revealDone = false, boomStartTime = null, prevRawEntry = 0
    const NAME_ENTRY_DURATION = 1800

    function doResize() {
      const dpr = window.devicePixelRatio || 1
      canvas.width  = window.innerWidth  * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width  = window.innerWidth  + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      mc = null
    }
    window.addEventListener('resize', doResize, { passive: true })
    doResize()

    function getScrollP() {
      const el = document.getElementById('heroScroll')
      if (!el) return 0
      const rect  = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      return total <= 0 ? 0 : clamp(-rect.top / total, 0, 1)
    }

    function updateHeroText(p) {
      const wrapper = document.getElementById('hero-wrapper')
      if (!wrapper) return

      if (p > 0.7) {
        wrapper.style.opacity       = '1'
        wrapper.style.visibility    = 'visible'
        wrapper.style.pointerEvents = 'auto'
        canvas.style.filter = 'blur(6px) brightness(0.45) saturate(0.8)'

        const lottieRight = document.querySelector('.hero-lottie-right')
        if (lottieRight) lottieRight.style.opacity = '1'

        // Show profile gif ring
        const profileRing = document.getElementById('hero-profile-ring')
        if (profileRing) profileRing.style.opacity = '1'
      } else {
        wrapper.style.opacity       = '0'
        wrapper.style.visibility    = 'hidden'
        wrapper.style.pointerEvents = 'none'
        canvas.style.filter = 'none'

        const lottieRight = document.querySelector('.hero-lottie-right')
        if (lottieRight) lottieRight.style.opacity = '0'

        const profileRing = document.getElementById('hero-profile-ring')
        if (profileRing) profileRing.style.opacity = '0'
      }
    }

    function draw(now) {
      if (!canvasReady) return
      const W = window.innerWidth, H = window.innerHeight
      const p   = smoothP * 1.3
      const dpr = window.devicePixelRatio || 1
      ctx.clearRect(0, 0, W, H)

      const imgAR = (hero.naturalWidth || W) / (hero.naturalHeight || H)
      let imgW = W, imgH = W / imgAR
      if (imgH < H) { imgH = H; imgW = imgH * imgAR }

      const zoom    = 1.35 + (1.00 - 1.35) * easeOut(p)
      const scaledW = imgW * zoom, scaledH = imgH * zoom
      const baseX   = (W - scaledW) * 0.5
      const baseY   = (H - scaledH) * 0.45

      if (!nameEntryDone) {
        if (!nameEntryReady) { nameEntryProgress = 0 }
        else {
          const safeNow = now || performance.now()
          if (!nameEntryStart) { nameEntryProgress = 0; return }
          nameEntryProgress = Math.min((safeNow - nameEntryStart) / NAME_ENTRY_DURATION, 1)
          if (nameEntryProgress >= 1) nameEntryDone = true
        }
      }

      const rawEntry   = nameEntryProgress
      const BOOM_POINT = 0.72

      if (!revealDone && prevRawEntry < BOOM_POINT && rawEntry >= BOOM_POINT) {
        revealDone    = true
        boomStartTime = now
        const bar  = document.getElementById('top-bar')
        const hint = document.querySelector('.scroll-hint')
        if (bar)  bar.classList.add('revealed')
        if (hint) { hint.style.opacity = '1'; hint.style.transition = 'opacity 0.8s ease' }
      }

      const heroShiftY = p * scaledH * 0.06
      if (nameEntryDone) {
        ctx.drawImage(hero, baseX, baseY - heroShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revE  = easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1))
        const hs    = 0.3 + revE * 0.7
        const dW = scaledW * hs, dH = scaledH * hs
        const dX = W/2 - dW/2 + (baseX - W/2 + scaledW/2) * revE
        const dY = H/2 - dH/2 + (baseY - H/2 + scaledH/2) * revE
        ctx.save(); ctx.globalAlpha = revE
        ctx.drawImage(hero, dX, dY, dW, dH); ctx.restore()
      }

      const nameW   = W
      const nameH   = nameW * ((nameImg.naturalHeight || 200) / (nameImg.naturalWidth || W))
      const bounceT = rawEntry < 0.72
        ? easeOut(rawEntry / 0.72)
        : 1 + Math.sin((rawEntry - 0.72) / 0.28 * Math.PI) * 0.05 * (1 - rawEntry)

      const scrollOffY = p * H * 0.35
      const entryStartY = -nameH * 1.5
      const entryEndY   = H * 0.50 - nameH / 2
      const textY       = nameEntryDone
        ? entryEndY + scrollOffY
        : entryStartY + (entryEndY - entryStartY) * bounceT
      const nameAlpha   = nameEntryDone
        ? clamp(1 - (p - 0.5) / 0.4, 0, 1)
        : clamp(rawEntry / 0.25, 0, 1)
      const settleP   = clamp((rawEntry - 0.72) / 0.28, 0, 1)
      const waveScale = nameEntryDone ? 1 : rawEntry > 0.72 ? 1 + Math.sin(settleP * Math.PI) * 0.35 : 1

      ensureMask(W, H, dpr)
      mctx.clearRect(0, 0, mc.width, mc.height)
      mctx.save(); mctx.scale(dpr, dpr)
      mctx.globalAlpha = nameAlpha
      mctx.globalCompositeOperation = 'source-over'
      mctx.save()
      mctx.translate((W - nameW) / 2 + nameW / 2, textY + nameH / 2)
      mctx.scale(waveScale, waveScale)
      mctx.translate(-nameW / 2, -nameH / 2)
      mctx.drawImage(nameImg, 0, 0, nameW, nameH)
      mctx.restore()

      if (nameEntryDone) {
        const bShiftY = p * scaledH * 0.12
        mctx.globalCompositeOperation = 'destination-out'; mctx.globalAlpha = 1
        mctx.drawImage(bottom, baseX, baseY - bShiftY, scaledW, scaledH)
        mctx.restore()
        ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)
        ctx.drawImage(bottom, baseX, baseY - bShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revE = easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1))
        mctx.globalCompositeOperation = 'destination-out'; mctx.globalAlpha = revE
        mctx.drawImage(bottom, baseX, baseY, scaledW, scaledH)
        mctx.restore()
        ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)
        ctx.save(); ctx.globalAlpha = revE
        ctx.drawImage(bottom, baseX, baseY, scaledW, scaledH); ctx.restore()
      } else {
        mctx.restore()
        ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)
      }

      // Boom shock rings
      if (revealDone && boomStartTime && !nameEntryDone) {
        const shockT  = clamp((performance.now() - boomStartTime) / 900, 0, 1)
        const cx = W / 2, cy = textY + nameH / 2
        ;[0, 0.1, 0.2, 0.32, 0.45].forEach((delay, i) => {
          const t = clamp((shockT - delay) / (1 - delay + 0.01), 0, 1)
          if (t <= 0) return
          const radius = easeOut(t) * W * (0.55 + i * 0.15)
          const alpha  = Math.pow(1 - t, 1.5) * (0.7 - i * 0.1)
          if (alpha <= 0) return
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2)
          ctx.strokeStyle = i % 2 === 0 ? `rgba(0,229,255,${alpha})` : `rgba(168,85,247,${alpha * 0.7})`
          ctx.lineWidth = Math.max(0.5, 4 - i * 0.6)
          ctx.shadowColor = i % 2 === 0 ? '#00e5ff' : '#a855f7'
          ctx.shadowBlur = 40; ctx.stroke(); ctx.restore()
        })
        if (shockT < 0.25) {
          const fa = Math.sin(shockT / 0.25 * Math.PI) * 0.28
          const grd = ctx.createRadialGradient(W/2, textY + nameH/2, 0, W/2, textY + nameH/2, W * 0.5)
          grd.addColorStop(0, `rgba(0,229,255,${fa})`)
          grd.addColorStop(0.5, `rgba(168,85,247,${fa * 0.5})`)
          grd.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.save(); ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H); ctx.restore()
        }
        if (shockT < 0.4) {
          const la = (1 - shockT / 0.4) * 0.4
          for (let li = 0; li < 8; li++) {
            const ly = cy + (li - 4) * (nameH * 0.3)
            const lw = easeOut(shockT) * W * (0.4 + li * 0.05)
            ctx.save(); ctx.beginPath()
            ctx.moveTo(W/2 - lw/2, ly); ctx.lineTo(W/2 + lw/2, ly)
            ctx.strokeStyle = li % 2 === 0 ? `rgba(0,229,255,${la * (1 - li * 0.08)})` : `rgba(168,85,247,${la * (1 - li * 0.06)})`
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

      // Chromatic aberration
      if (nameEntryDone && p < 0.3) {
        const ca = (1 - p / 0.3) * 0.025
        ctx.save(); ctx.globalCompositeOperation = 'screen'
        ctx.fillStyle = `rgba(255,0,0,${ca})`; ctx.fillRect(-2, 0, W, H)
        ctx.fillStyle = `rgba(0,0,255,${ca})`; ctx.fillRect(2, 0, W, H)
        ctx.restore()
      }

      updateHeroText(p)
      prevRawEntry = rawEntry
    }

    function tick(now) {
      if (document.hidden) { requestAnimationFrame(tick); return }
      if (!nameEntryReady || !nameEntryStart) { lastTime = 0; requestAnimationFrame(tick); return }
      const dt = lastTime ? Math.min(now - lastTime, 33) : 16.67
      lastTime = now
      rawP = getScrollP()
      const alpha = 1 - Math.pow(1 - BASE_LERP, dt / 16.67)
      smoothP += (rawP - smoothP) * alpha
      draw(now)
      requestAnimationFrame(tick)
    }

    requestAnimationFrame(firstNow => {
      nameEntryStart = firstNow
      nameEntryReady = true
      requestAnimationFrame(tick)
    })

    return () => { window.removeEventListener('resize', doResize) }
  }, [])

  return (
    <div id="heroScroll" className={`relative w-full ${isMobile ? 'h-[100dvh]' : 'h-[120vh]'}`}>

      {/* Particle canvas */}
      {!isMobile && (
        <canvas ref={particleRef}
          className="fixed top-0 left-0 w-screen h-screen pointer-events-none z-[1]"
          style={{ mixBlendMode: 'screen' }} />
      )}

      {/* Hero canvas */}
      <canvas ref={canvasRef} id="heroCanvas" aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[2]"
        style={{ willChange: 'transform', transition: 'filter 0.5s ease' }} />

      {/* Mobile bg */}
      {isMobile && (
        <div className="absolute inset-0 z-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse 110% 65% at 25% 30%, rgba(0,220,255,0.18) 0%, transparent 60%), radial-gradient(ellipse 80% 70% at 75% 70%, rgba(168,85,247,0.15) 0%, transparent 60%)` }} />
      )}

      <div id="scrollSpacer" className="h-[20vh] pointer-events-none" />

      {/* ── HERO TEXT WRAPPER ── */}
      <div
        id="hero-wrapper"
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10
                   w-[95vw] max-w-[1100px] flex items-center justify-center"
        style={isMobile
          ? { opacity: 1, visibility: 'visible', pointerEvents: 'auto' }
          : { opacity: 0, visibility: 'hidden', pointerEvents: 'none', transition: 'opacity 0.4s ease, visibility 0.4s ease' }
        }
      >
        {/* ── LEFT: Lottie decoration (desktop only) ── */}
        <div className="hidden lg:block absolute left-[-60px] top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ width: '160px', height: '160px' }}>
          <lottie-player
            src="/lottie/heror.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{ width: '160px', height: '160px' }}
          />
        </div>

        <div className="text-center w-[700px] max-w-[90vw]" id="hero-text" role="banner">

          {/* ── Profile GIF ring ── */}
          <div className="flex justify-center mb-5">
            <div
              id="hero-profile-ring"
              className="relative"
              style={{ opacity: 0, transition: 'opacity 0.5s ease' }}
            >
              {/* Spinning gradient ring */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  padding: '3px',
                  background: 'conic-gradient(from 0deg, #00e5ff, #a855f7, #34d399, #00e5ff)',
                  borderRadius: '50%',
                  animation: 'spin 4s linear infinite',
                  WebkitMaskImage: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
                  maskImage: 'radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 3px))',
                }}
              />
              {/* Glow ring */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  boxShadow: '0 0 20px rgba(0,229,255,0.5), 0 0 40px rgba(168,85,247,0.3)',
                  borderRadius: '50%',
                  animation: 'glowPulse 2.5s ease-in-out infinite',
                }}
              />
              {/* Actual GIF */}
              <div
                className="relative overflow-hidden rounded-full"
                style={{
                  width: '100px',
                  height: '100px',
                  border: '3px solid transparent',
                  background: 'linear-gradient(#04040e, #04040e) padding-box, conic-gradient(from 0deg, #00e5ff, #a855f7, #34d399, #00e5ff) border-box',
                }}
              >
                <img
                  src="/images/profile.gif"
                  alt="Abhi Kunwar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                  onError={e => {
                    e.target.style.display = 'none'
                    e.target.parentElement.innerHTML =
                      '<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.8rem;color:#fff;border-radius:50%">AK</div>'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Available badge */}
          <div className="inline-flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full
                          border border-white/10 bg-white/5 backdrop-blur-sm
                          font-mono text-[0.62rem] tracking-[0.2em] text-white/50 uppercase"
            style={{ animation: 'fadeInDown 0.6s ease both' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
            Available for work
          </div>

          {/* Heading */}
          <h1
            className="font-['Barlow_Condensed'] font-black leading-[1.05] tracking-[0.04em] mb-4 break-words"
            style={{
              fontSize: 'clamp(2rem,5vw,4.2rem)',
              background: 'linear-gradient(135deg,#ffffff 0%,#a0e9ff 40%,#c4b5fd 70%,#ffffff 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(0,229,255,0.35))',
              animation: 'heroTitleIn 0.8s ease both',
            }}
          >
            Hi, I'm Abhi Kunwar
          </h1>

          {/* Typing */}
          <p className="font-light tracking-[0.2em] uppercase text-cyan-400/85 min-h-[2em] mb-7 typed-cursor"
            style={{ fontSize: 'clamp(0.9rem,2.2vw,1.25rem)' }}>
            {typedText}
          </p>

          {/* CTA */}
          <div className="flex gap-3 justify-center flex-wrap mb-7">
            <a href="#projects"
              className="group relative overflow-hidden px-7 py-3 rounded-full text-sm font-semibold
                         tracking-[0.06em] text-white border border-cyan-400/40 bg-cyan-400/10
                         transition-all duration-300 hover:bg-cyan-400/20 hover:border-cyan-400
                         hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(0,229,255,0.3)]">
              <span className="relative z-10">See My Work</span>
              <span className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
            </a>
            <a href="#contact"
              className="group relative overflow-hidden px-7 py-3 rounded-full text-sm font-semibold
                         tracking-[0.06em] text-white border border-white/25 bg-transparent
                         transition-all duration-300 hover:border-white/60 hover:-translate-y-1
                         hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              <span className="relative z-10">Get in Touch</span>
              <span className="absolute inset-0 bg-white/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
            </a>
          </div>

          {/* Socials */}
          <div className="flex justify-center gap-3 flex-wrap">
            {[
              { href: 'photo/index.html',                         icon: 'fas fa-image',        color: '#00e5ff', label: 'Photofolio' },
              { href: 'https://www.instagram.com/_abhi__kunwar_', icon: 'fab fa-instagram',    color: '#E4405F', label: 'Instagram'  },
              { href: 'https://wa.me/919410332773',                icon: 'fab fa-whatsapp',     color: '#25D366', label: 'WhatsApp'   },
              { href: 'https://www.linkedin.com/in/abhi-kunwar',  icon: 'fab fa-linkedin',     color: '#0077B5', label: 'LinkedIn'   },
              { href: 'https://github.com/Abhikunwar04',          icon: 'fab fa-github',       color: '#c9c9c9', label: 'GitHub'     },
            ].map(({ href, icon, color, label }) => (
              <a key={label} href={href}
                className="w-11 h-11 rounded-full flex items-center justify-center text-white text-lg
                           backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:scale-110"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)' }}
                title={label} aria-label={label}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener' : undefined}
                onMouseEnter={e => {
                  e.currentTarget.style.background  = color
                  e.currentTarget.style.borderColor = color
                  e.currentTarget.style.boxShadow   = `0 8px 24px ${color}55`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background  = 'rgba(255,255,255,0.05)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)'
                  e.currentTarget.style.boxShadow   = ''
                }}
              >
                <i className={icon} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Lottie decoration (desktop only) ── */}
        <div className="hidden lg:block absolute right-[-60px] top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ width: '160px', height: '160px' }}>
          <lottie-player
            src="/lottie/heror.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{ width: '160px', height: '160px', transform: 'scaleX(-1)' }}
          />
        </div>
      </div>

      {/* ── OLD standalone lottie-right (kept for JS opacity control compatibility) ── */}
      <div className="hero-lottie-right fixed top-0 right-[-24px] w-[220px] h-[220px] z-[11] pointer-events-none max-md:hidden"
        style={{ opacity: 0, transition: 'opacity 0.4s ease' }}>
        <lottie-player src="/lottie/heror.json" background="transparent" speed="1" loop autoplay />
      </div>

      {/* Scroll hint */}
      <div className="scroll-hint fixed bottom-10 left-1/2 -translate-x-1/2 z-[15]
                      flex flex-col items-center gap-2 pointer-events-none"
        style={{ opacity: 0 }}>
        <span className="font-mono text-[0.62rem] tracking-[0.28em] text-white/45 uppercase">Scroll</span>
        <div className="flex flex-col items-center gap-1">
          {[0, 150, 300].map(d => (
            <i key={d} className="fas fa-chevron-down text-cyan-400/70 text-sm"
              style={{ animation: `arrowBounce 1.5s ease-in-out ${d}ms infinite` }} />
          ))}
        </div>
      </div>

      {/* Glitch divider */}
      <div className="absolute bottom-[-30px] left-0 w-full h-[60px] z-[25] pointer-events-none overflow-hidden">
        <div className="gb gb1" /><div className="gb gb2" /><div className="gb gb3" />
        <div className="gb gb4" /><div className="gb gb5" />
      </div>

      {/* Keyframes for profile ring */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(0,229,255,0.5), 0 0 40px rgba(168,85,247,0.3); }
          50%       { box-shadow: 0 0 30px rgba(0,229,255,0.8), 0 0 60px rgba(168,85,247,0.5); }
        }
      `}</style>
    </div>
  )
}