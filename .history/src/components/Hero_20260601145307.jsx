import { useEffect, useRef, useState } from 'react'

const IS_MOBILE = () =>
  window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0

const PHRASES = ['IT Learner', 'Frontend Developer', 'Creative Builder', 'UI/UX Enthusiast']

export default function Hero() {
  const canvasRef    = useRef(null)
  const particleRef  = useRef(null)
  const [typedText, setTypedText]       = useState('IT Learner')
  const [heroVisible, setHeroVisible]   = useState(false)
  const [isMobile, setIsMobile]         = useState(false)

  /* ── Typing Effect ── */
  useEffect(() => {
    let pi = 0, ci = 0, deleting = false, timer
    const startDelay = setTimeout(() => {
      function type() {
        const current = PHRASES[pi]
        if (!deleting) {
          setTypedText(current.slice(0, ci + 1))
          ci++
          if (ci === current.length) { deleting = true; timer = setTimeout(type, 1800); return }
        } else {
          setTypedText(current.slice(0, ci - 1))
          ci--
          if (ci === 0) { deleting = false; pi = (pi + 1) % PHRASES.length }
        }
        timer = setTimeout(type, deleting ? 45 : 80)
      }
      type()
    }, 500)
    return () => { clearTimeout(startDelay); clearTimeout(timer) }
  }, [])

  /* ── Particle Canvas (desktop only) ── */
  useEffect(() => {
    const mobile = IS_MOBILE()
    setIsMobile(mobile)
    if (mobile) { setHeroVisible(true); return }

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

    // Create floating particles
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.5 + 0.3,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.5 + 0.1,
        color: ['#00e5ff','#a855f7','#34d399'][Math.floor(Math.random() * 3)]
      })
    }

    function drawParticles() {
      ctx.clearRect(0, 0, W, H)
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.alpha
        ctx.fill()
        ctx.globalAlpha = 1
      })
      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 100) {
            ctx.beginPath()
            ctx.strokeStyle = '#00e5ff'
            ctx.globalAlpha = (1 - dist / 100) * 0.08
            ctx.lineWidth = 0.5
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
            ctx.globalAlpha = 1
          }
        }
      }
      rafId = requestAnimationFrame(drawParticles)
    }
    drawParticles()
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  /* ── Main Canvas Hero (desktop only) ── */
  useEffect(() => {
    const mobile = IS_MOBILE()
    const canvas = canvasRef.current
    if (!canvas || mobile) return

    const ctx    = canvas.getContext('2d')
    const hero   = new Image()
    const nameImg= new Image()
    const bottom = new Image()
    hero.src     = '/hero.jpg'
    nameImg.src  = '/name.png'
    bottom.src   = '/bottom.png'

    let loadedCount = 0, canvasReady = false
    function checkLoaded() { loadedCount++; if (loadedCount >= 3) canvasReady = true }
    hero.onload = nameImg.onload = bottom.onload = checkLoaded
    hero.onerror = nameImg.onerror = bottom.onerror = checkLoaded
    setTimeout(() => { if (!canvasReady) canvasReady = true }, 800)

    const clamp     = (v, a, b) => Math.max(a, Math.min(b, v))
    const easeOut   = t => 1 - Math.pow(1 - t, 3)

    const BASE_LERP = 0.08
    let smoothP = 0, rawP = 0, lastTime = 0

    let mc = null, mctx = null
    function ensureMaskCanvas(W, H, dpr) {
      const nW = Math.ceil(W * dpr), nH = Math.ceil(H * dpr)
      if (!mc || mc.width !== nW || mc.height !== nH) {
        mc = document.createElement('canvas')
        mc.width = nW; mc.height = nH
        mctx = mc.getContext('2d')
      }
    }

    let nameEntryDone = false, nameEntryProgress = 0, nameEntryStart = null
    let nameEntryReady = false, revealDone = false, boomStartTime = null, prevRawEntry = 0
    const NAME_ENTRY_DURATION = 1800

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
      const heroText        = document.getElementById('hero-text')
      const heroCanvas      = canvas
      const heroRightLottie = document.querySelector('.hero-lottie-right')
      if (!heroText) return
      if (p > 0.7) {
        heroText.style.opacity       = 1
        heroText.style.pointerEvents = 'auto'
        heroText.style.visibility    = 'visible'
        heroText.style.zIndex        = '10'
        heroCanvas.style.filter      = 'blur(6px) brightness(0.45) saturate(0.8)'
        if (heroRightLottie) heroRightLottie.style.opacity = 1
        setHeroVisible(true)
      } else {
        heroText.style.opacity       = 0
        heroText.style.pointerEvents = 'none'
        heroText.style.visibility    = 'hidden'
        heroText.style.zIndex        = '-1'
        heroCanvas.style.filter      = 'none'
        if (heroRightLottie) heroRightLottie.style.opacity = 0
      }
    }

    function canvasDraw(now) {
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

      // Hero image draw
      const heroShiftY = p * scaledH * 0.06
      if (nameEntryDone) {
        ctx.drawImage(hero, baseX, baseY - heroShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revealT  = clamp((rawEntry - 0.72) / 0.28, 0, 1)
        const revealE  = easeOut(revealT)
        const heroScale = 0.3 + revealE * 0.7
        const drawW = scaledW * heroScale, drawH = scaledH * heroScale
        const drawX = W/2 - drawW/2 + (baseX - W/2 + scaledW/2) * revealE
        const drawY = H/2 - drawH/2 + (baseY - H/2 + scaledH/2) * revealE
        ctx.save(); ctx.globalAlpha = revealE
        ctx.drawImage(hero, drawX, drawY, drawW, drawH)
        ctx.restore()
      }

      // Name animation
      const nameW  = W
      const nameH  = nameW * ((nameImg.naturalHeight || 200) / (nameImg.naturalWidth || W))
      const bounceT = rawEntry < 0.72
        ? easeOut(rawEntry / 0.72)
        : 1 + Math.sin((rawEntry - 0.72) / 0.28 * Math.PI) * 0.05 * (1 - rawEntry)

      const scrollOffsetY  = p * H * 0.35
      const entryStartY    = -nameH * 1.5
      const entryEndY      = H * 0.50 - nameH / 2
      const settledY       = entryEndY + scrollOffsetY
      const textY          = nameEntryDone ? settledY : entryStartY + (entryEndY - entryStartY) * bounceT
      const nameAlpha      = nameEntryDone ? clamp(1 - (p - 0.5) / 0.4, 0, 1) : clamp(rawEntry / 0.25, 0, 1)
      const settleProgress = clamp((rawEntry - 0.72) / 0.28, 0, 1)
      const boomPunch      = Math.sin(settleProgress * Math.PI)
      const waveScale      = nameEntryDone ? 1 : rawEntry > 0.72 ? 1 + boomPunch * 0.35 : 1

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

      // ── BOOM shock rings ──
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
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(0,229,255,${alpha})`
            : `rgba(168,85,247,${alpha * 0.7})`
          ctx.lineWidth    = Math.max(0.5, 4 - i * 0.6)
          ctx.shadowColor  = i % 2 === 0 ? '#00e5ff' : '#a855f7'
          ctx.shadowBlur   = 40
          ctx.stroke(); ctx.restore()
        })
        // Flash overlay
        if (shockT < 0.25) {
          const flashAlpha = Math.sin(shockT / 0.25 * Math.PI) * 0.3
          ctx.save()
          const grd = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, W * 0.5)
          grd.addColorStop(0, `rgba(0,229,255,${flashAlpha})`)
          grd.addColorStop(0.5, `rgba(168,85,247,${flashAlpha * 0.5})`)
          grd.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H); ctx.restore()
        }
        // Energy lines
        if (shockT < 0.4) {
          const lineAlpha = (1 - shockT / 0.4) * 0.4
          for (let li = 0; li < 8; li++) {
            const lineY = centerY + (li - 4) * (nameH * 0.3)
            const lineW = easeOut(shockT) * W * (0.4 + li * 0.05)
            ctx.save(); ctx.beginPath()
            ctx.moveTo(centerX - lineW / 2, lineY)
            ctx.lineTo(centerX + lineW / 2, lineY)
            ctx.strokeStyle = li % 2 === 0
              ? `rgba(0,229,255,${lineAlpha * (1 - li * 0.08)})`
              : `rgba(168,85,247,${lineAlpha * (1 - li * 0.06)})`
            ctx.lineWidth  = 1; ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 10
            ctx.stroke(); ctx.restore()
          }
        }
      }

      // ── Vignette ──
      const vBot = ctx.createLinearGradient(0, H * 0.5, 0, H)
      vBot.addColorStop(0,   'rgba(0,0,0,0)')
      vBot.addColorStop(0.5, 'rgba(0,0,0,0.2)')
      vBot.addColorStop(0.8, 'rgba(0,0,0,0.65)')
      vBot.addColorStop(1.0, 'rgba(0,0,0,0.97)')
      ctx.fillStyle = vBot; ctx.fillRect(0, 0, W, H)

      const vL = ctx.createLinearGradient(0, 0, W * 0.22, 0)
      vL.addColorStop(0, 'rgba(0,0,0,0.5)'); vL.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = vL; ctx.fillRect(0, 0, W, H)

      // ── Chromatic aberration overlay (subtle) ──
      if (nameEntryDone && p < 0.3) {
        const caAlpha = (1 - p / 0.3) * 0.03
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.fillStyle = `rgba(255,0,0,${caAlpha})`
        ctx.fillRect(-2, 0, W, H)
        ctx.fillStyle = `rgba(0,0,255,${caAlpha})`
        ctx.fillRect(2, 0, W, H)
        ctx.restore()
      }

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

      if (smoothP > 0.98) {
        const heroText = document.getElementById('hero-text')
        const main     = document.getElementById('mainContent')
        if (heroText) heroText.classList.add('settled')
        if (main)     main.classList.add('settled')
      }

      canvasDraw(now)
      requestAnimationFrame(canvasTick)
    }

    requestAnimationFrame(firstNow => {
      nameEntryStart = firstNow
      nameEntryReady = true
      requestAnimationFrame(canvasTick)
    })

    return () => { window.removeEventListener('resize', canvasResize) }
  }, [])

  return (
    <div id="heroScroll" className={`relative w-full ${isMobile ? 'h-[100dvh]' : 'h-[120vh]'}`}>

      {/* ── Particle canvas (behind hero) ── */}
      {!isMobile && (
        <canvas
          ref={particleRef}
          className="fixed top-0 left-0 w-screen h-screen pointer-events-none z-[1]"
          style={{ mixBlendMode: 'screen' }}
        />
      )}

      {/* ── Main hero canvas ── */}
      <canvas
        ref={canvasRef}
        id="heroCanvas"
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[2]"
        style={{ width: '100vw', height: '100dvh', display: 'block', willChange: 'transform', transition: 'filter 0.4s ease' }}
      />

      {/* Mobile gradient bg */}
      {isMobile && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 110% 65% at 25% 30%, rgba(0,220,255,0.18) 0%, transparent 60%),
                radial-gradient(ellipse 80% 70% at 75% 70%, rgba(168,85,247,0.15) 0%, transparent 60%),
                radial-gradient(ellipse 60% 50% at 50% 95%, rgba(0,255,150,0.08) 0%, transparent 50%)
              `
            }}
          />
        </div>
      )}

      <div id="scrollSpacer" className="h-[20vh] pointer-events-none" />

      {/* ── Hero text overlay ── */}
      <div
        className={[
          'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10',
          'w-[95vw] max-w-[1100px] flex items-center justify-center',
          isMobile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        id="hero"
        style={isMobile ? {} : { visibility: 'hidden', transition: 'opacity 0.4s ease' }}
      >
        <div
          className="text-center w-[700px] max-w-[90vw] z-[2] pointer-events-none"
          id="hero-text"
          role="banner"
        >
          {/* Greeting tag */}
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full
                          border border-white/10 bg-white/5 backdrop-blur-sm
                          text-[0.65rem] font-mono tracking-[0.2em] text-white/50 uppercase
                          animate-[fadeInDown_0.6s_ease_both]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
            Available for work
          </div>

          {/* Main heading */}
          <h1
            className="font-['Barlow_Condensed'] font-black text-[clamp(2rem,5vw,4.2rem)]
                       leading-[1.05] tracking-[0.04em] mb-3 whitespace-normal break-words"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #a0e9ff 40%, #c4b5fd 70%, #ffffff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(0,229,255,0.35))',
              animation: 'heroTitleIn 0.8s ease both',
            }}
          >
            Hi, I'm Abhi Kunwar
          </h1>

          {/* Typing text */}
          <p
            className="text-[clamp(0.9rem,2.2vw,1.25rem)] font-light tracking-[0.2em]
                       uppercase text-cyan-400/85 min-h-[2em] mb-7 typed-cursor"
          >
            {typedText}
          </p>

          {/* CTA buttons */}
          <div className="flex gap-3 justify-center flex-wrap mb-7">
            <a
              href="#projects"
              className="group relative overflow-hidden px-7 py-3 rounded-full
                         text-sm font-semibold tracking-[0.06em] text-white
                         border border-cyan-400/40 bg-cyan-400/10
                         transition-all duration-300
                         hover:bg-cyan-400/20 hover:border-cyan-400 hover:-translate-y-1
                         hover:shadow-[0_0_25px_rgba(0,229,255,0.3)]"
            >
              <span className="relative z-10">See My Work</span>
              <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300" />
            </a>
            <a
              href="#contact"
              className="group relative overflow-hidden px-7 py-3 rounded-full
                         text-sm font-semibold tracking-[0.06em] text-white
                         border border-white/25 bg-transparent
                         transition-all duration-300
                         hover:border-white/60 hover:-translate-y-1
                         hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              <span className="relative z-10">Get in Touch</span>
              <span className="absolute inset-0 bg-white/5 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300" />
            </a>
          </div>

          {/* Social icons */}
          <div className="flex justify-center gap-3">
            {[
              { href: 'photo/index.html',                          icon: 'fa-image',    color: '#00e5ff', label: 'Photofolio'  },
              { href: 'https://www.instagram.com/_abhi__kunwar_',  icon: 'fa-instagram',color: '#E4405F', label: 'Instagram'   },
              { href: 'https://wa.me/919410332773',                 icon: 'fa-whatsapp', color: '#25D366', label: 'WhatsApp'    },
              { href: 'https://www.linkedin.com/in/abhi-kunwar',   icon: 'fa-linkedin', color: '#0077B5', label: 'LinkedIn'    },
              { href: 'https://github.com/Abhikunwar04',           icon: 'fa-github',   color: '#c9c9c9', label: 'GitHub'      },
            ].map(({ href, icon, color, label }) => (
              <a
                key={label}
                href={href}
                className="w-11 h-11 rounded-full flex items-center justify-center
                           bg-white/8 border border-white/12 text-white text-lg
                           backdrop-blur-sm transition-all duration-300
                           hover:-translate-y-1 hover:scale-110"
                style={{ '--clr': color }}
                title={label} aria-label={label}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener' : undefined}
                onMouseEnter={e => {
                  e.currentTarget.style.background = color
                  e.currentTarget.style.borderColor = color
                  e.currentTarget.style.boxShadow  = `0 8px 24px ${color}55`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background  = ''
                  e.currentTarget.style.borderColor = ''
                  e.currentTarget.style.boxShadow   = ''
                }}
              >
                <i className={`fa${icon === 'fa-image' ? 's' : 'b'} ${icon}`} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Lottie right ── */}
      <div
        className="hero-lottie-right fixed top-0 right-[-24px] w-[220px] h-[220px] z-[11] pointer-events-none"
        style={{ opacity: 0, transition: 'opacity 0.4s ease' }}
      >
        <lottie-player src="/lottie/heror.json" background="transparent" speed="1" loop autoplay />
      </div>

      {/* ── Scroll hint ── */}
      <div
        className="scroll-hint fixed bottom-10 left-1/2 -translate-x-1/2 z-[15]
                   flex flex-col items-center gap-2 pointer-events-none"
        style={{ opacity: 0 }}
      >
        <span className="font-mono text-[0.62rem] tracking-[0.28em] text-white/45 uppercase">Scroll</span>
        <div className="flex flex-col items-center gap-1">
          {[0, 150, 300].map(delay => (
            <i
              key={delay}
              className="fas fa-chevron-down text-cyan-400/70 text-sm"
              style={{ animation: `arrowBounce 1.5s ease-in-out ${delay}ms infinite` }}
            />
          ))}
        </div>
      </div>

      {/* ── Glitch divider ── */}
      <div className="absolute bottom-[-30px] left-0 w-full h-[60px] z-[25] pointer-events-none overflow-hidden">
        <div className="gb gb1" />
        <div className="gb gb2" />
        <div className="gb gb3" />
        <div className="gb gb4" />
        <div className="gb gb5" />
      </div>
    </div>
  )
}