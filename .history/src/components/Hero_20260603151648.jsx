import { useEffect, useRef, useState } from 'react'

const IS_MOBILE = () =>
  window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0

const PHRASES = ['IT Learner', 'Frontend Developer', 'Creative Builder', 'UI/UX Enthusiast']

export default function Hero() {
  const canvasRef   = useRef(null)
  const particleRef = useRef(null)
  const [typedText, setTypedText] = useState('IT Learner')
  const [glitching, setGlitching] = useState(false)
  const [isMobile,  setIsMobile]  = useState(false)

  /* ── Glitch typing effect ── */
  useEffect(() => {
    let pi = 0, ci = 0, deleting = false, timer
    const GLITCH_CHARS = '!<>-_\\/[]{}—=+*^?#'

    const delay = setTimeout(() => {
      function glitchReveal(target, cb) {
        let iter = 0
        const iv = setInterval(() => {
          setGlitching(true)
          setTypedText(
            target.split('').map((ch, idx) => {
              if (idx < iter) return ch
              return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
            }).join('')
          )
          if (iter >= target.length) {
            clearInterval(iv)
            setTypedText(target)
            setGlitching(false)
            cb && cb()
          }
          iter += 1.2
        }, 35)
      }

      function type() {
        const cur = PHRASES[pi]
        if (!deleting) {
          setTypedText(cur.slice(0, ci + 1)); ci++
          if (ci === cur.length) {
            deleting = true
            timer = setTimeout(() => {
              setGlitching(true)
              setTimeout(() => { setGlitching(false); timer = setTimeout(type, 80) }, 600)
            }, 1400)
            return
          }
        } else {
          setTypedText(cur.slice(0, ci - 1)); ci--
          if (ci === 0) {
            deleting = false
            pi = (pi + 1) % PHRASES.length
            timer = setTimeout(() => {
              glitchReveal(PHRASES[pi], () => {
                ci = PHRASES[pi].length
                deleting = true
                timer = setTimeout(type, 1800)
              })
            }, 200)
            return
          }
        }
        timer = setTimeout(type, deleting ? 40 : 75)
      }
      type()
    }, 800)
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

    function resize() { W = pc.width = window.innerWidth; H = pc.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.5 + 0.3,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.4 + 0.08,
        color: ['#00e5ff','#a855f7','#34d399','#ffffff'][Math.floor(Math.random() * 4)],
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
          const d  = Math.sqrt(dx*dx + dy*dy)
          if (d < 110) {
            ctx.beginPath(); ctx.strokeStyle = '#00e5ff'
            ctx.globalAlpha = (1 - d/110) * 0.06; ctx.lineWidth = 0.5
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

  /* ── Main Hero Canvas — name.png cinematic settle ── */
  useEffect(() => {
    const mobile = IS_MOBILE()
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx  = canvas.getContext('2d')
    const hero = new Image()
    const nameImg = new Image()
    const bottom  = new Image()
    hero.src    = '/hero.jpg'
    nameImg.src = '/name.png'
    bottom.src  = '/bottom.png'

    let loadedCount = 0
    let canvasReady = false
    const onLoad = () => { loadedCount++; if (loadedCount >= 3) canvasReady = true }
    hero.onload = nameImg.onload = bottom.onload = onLoad
    hero.onerror = nameImg.onerror = bottom.onerror = onLoad
    setTimeout(() => { canvasReady = true }, 1200)

    const clamp    = (v, a, b) => Math.max(a, Math.min(b, v))
    const easeOut  = t => 1 - Math.pow(1 - t, 3)
    const easeOut5 = t => 1 - Math.pow(1 - t, 5)
    const easeInOut = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2

    let smoothP = 0, rawP = 0, lastTime = 0
    const BASE_LERP = 0.07

    // Entry animation state
    let entryStart = null, entryDone = false
    const ENTRY_DUR = 2000  // 2s entry anim

    // Mask canvas for bottom.png compositing
    let mc = null, mctx = null
    function ensureMask(W, H, dpr) {
      const nW = Math.ceil(W * dpr), nH = Math.ceil(H * dpr)
      if (!mc || mc.width !== nW || mc.height !== nH) {
        mc = document.createElement('canvas')
        mc.width = nW; mc.height = nH
        mctx = mc.getContext('2d')
      }
    }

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

    function updateHeroUI(p) {
      const wrapper = document.getElementById('hero-wrapper')
      if (!wrapper) return
      if (p > 0.7) {
        wrapper.style.opacity = '1'
        wrapper.style.visibility = 'visible'
        wrapper.style.pointerEvents = 'auto'
        canvas.style.filter = 'blur(5px) brightness(0.42) saturate(0.75)'
        const lr = document.querySelector('.hero-lottie-right')
        const bl = document.querySelector('.hero-brand-left')
        if (lr) lr.style.opacity = '1'
        if (bl) bl.style.opacity = '1'
      } else {
        wrapper.style.opacity = '0'
        wrapper.style.visibility = 'hidden'
        wrapper.style.pointerEvents = 'none'
        canvas.style.filter = 'none'
        const lr = document.querySelector('.hero-lottie-right')
        const bl = document.querySelector('.hero-brand-left')
        if (lr) lr.style.opacity = '0'
        if (bl) bl.style.opacity = '0'
      }
    }

    // Reveal topbar / scroll hint once
    let revealFired = false
    function maybeReveal(entryProg) {
      if (revealFired || entryProg < 0.72) return
      revealFired = true
      const bar  = document.getElementById('top-bar')
      const hint = document.querySelector('.scroll-hint')
      if (bar)  bar.classList.add('revealed')
      if (hint) { hint.style.opacity = '1'; hint.style.transition = 'opacity 0.8s ease' }
    }

    function draw(now) {
      if (!canvasReady) return
      const W = window.innerWidth, H = window.innerHeight
      const dpr = window.devicePixelRatio || 1

      // Entry progress (0→1 over ENTRY_DUR ms)
      const ep = entryDone ? 1 : entryStart
        ? Math.min((now - entryStart) / ENTRY_DUR, 1)
        : 0
      if (ep >= 1 && !entryDone) entryDone = true
      maybeReveal(ep)

      // Scroll progress (clamped)
      const p = clamp(smoothP * 1.3, 0, 1)

      ctx.clearRect(0, 0, W, H)

      // ── Hero image ──
      const imgAR   = (hero.naturalWidth || W) / (hero.naturalHeight || H)
      let imgW = W, imgH = W / imgAR
      if (imgH < H) { imgH = H; imgW = imgH * imgAR }

      const zoom    = 1.35 + (1.0 - 1.35) * easeOut(p)
      const scaledW = imgW * zoom
      const scaledH = imgH * zoom
      const baseX   = (W - scaledW) * 0.5
      const baseY   = (H - scaledH) * 0.45

      // Hero image: zoom in from center during entry
      const heroEntryScale = entryDone ? 1 : 0.85 + easeOut5(ep) * 0.15
      const hsW = scaledW * heroEntryScale
      const hsH = scaledH * heroEntryScale
      const hsX = (W - hsW) * 0.5
      const hsY = (H - hsH) * 0.45
      const heroShiftY = p * scaledH * 0.06

      ctx.save()
      ctx.globalAlpha = entryDone ? 1 : easeOut(ep)
      ctx.drawImage(hero, hsX, hsY - heroShiftY, hsW, hsH)
      ctx.restore()

      // ── name.png dimensions ──
      const nameNatW = nameImg.naturalWidth  || W
      const nameNatH = nameImg.naturalHeight || 200
      const nameAR   = nameNatH / nameNatW

      // ── CINEMATIC NAME.PNG SETTLE ANIMATION ──
      // Three phases:
      // Phase 1 (ep 0→0.72): Entry — drops from above into center, fullscreen width
      // Phase 2 (ep 0.72→1): Boom settle — scale burst then rests at full width center
      // Phase 3 (p 0.3→0.85): Scroll settle — cinematic shrink+move to h1 position

      const nameFullW = mobile ? W * 0.9 : W * 0.85
      const nameFullH = nameFullW * nameAR

      // ── Phase 1 & 2: entry animation ──
      if (ep < 1 || p < 0.35) {
        const entryBounce = ep < 0.72
          ? easeOut5(ep / 0.72)
          : 1 + Math.sin(((ep - 0.72) / 0.28) * Math.PI) * 0.06 * (1 - (ep - 0.72) / 0.28)

        const entryStartY = -nameFullH * 2    // starts above screen
        const entryEndY   = H * 0.5 - nameFullH * 0.5  // centered vertically
        const nameY       = entryDone
          ? entryEndY + p * H * 0.35   // scroll drift
          : entryStartY + (entryEndY - entryStartY) * entryBounce

        // Boom scale on first settle
        const boomScale = entryDone ? 1 : ep > 0.72
          ? 1 + Math.sin(((ep - 0.72) / 0.28) * Math.PI) * 0.18
          : 1

        // Alpha: fade in during entry, fade out as scroll begins
        const nameBgAlpha = entryDone
          ? clamp(1 - (p - 0.3) / 0.35, 0, 1)
          : clamp(ep / 0.2, 0, 1)

        if (nameBgAlpha > 0.01) {
          const drawW = nameFullW * boomScale
          const drawH = nameFullH * boomScale
          const drawX = (W - drawW) * 0.5
          const drawY = nameY - (drawH - nameFullH) * 0.5  // keep centered during boom

          ensureMask(W, H, dpr)
          mctx.clearRect(0, 0, mc.width, mc.height)
          mctx.save(); mctx.scale(dpr, dpr)
          mctx.globalAlpha = nameBgAlpha
          mctx.drawImage(nameImg, drawX, drawY, drawW, drawH)

          // Bottom mask compositing
          if (ep > 0.72) {
            const revE = easeOut(clamp((ep - 0.72) / 0.28, 0, 1))
            const bShiftY = entryDone ? heroShiftY : 0
            mctx.globalCompositeOperation = 'destination-out'
            mctx.globalAlpha = revE
            mctx.drawImage(bottom, hsX, hsY - bShiftY, hsW, hsH)
          }
          mctx.restore()

          ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)

          if (ep > 0.72) {
            const revE = easeOut(clamp((ep - 0.72) / 0.28, 0, 1))
            const bShiftY = entryDone ? heroShiftY : 0
            ctx.save(); ctx.globalAlpha = revE
            ctx.drawImage(bottom, hsX, hsY - bShiftY, hsW, hsH)
            ctx.restore()
          }
        }
      }

      // ── Phase 3: CINEMATIC SCROLL SETTLE ──
      // name.png shrinks and moves from fullscreen-center down to h1 text position
      if (entryDone && p > 0.28 && p < 1.0) {
        const settleRaw = clamp((p - 0.28) / 0.58, 0, 1)
        const eT = easeInOut(settleRaw)

        // Start position: large, centered
        const startW = mobile ? W * 0.88 : W * 0.80
        const startH = startW * nameAR
        const startX = (W - startW) * 0.5
        const startY = H * 0.10

        // End position: aligned precisely to where h1 "Hi, I'm Abhi Kunwar" text sits
        // On mobile the layout is centered, on desktop it's left-aligned
        const endW = mobile ? W * 0.72 : W * 0.40
        const endH = endW * nameAR
        const endX = mobile ? (W - endW) * 0.5 : W * 0.035
        // Match h1 vertical position (approx top ~30% from top in centered layout)
        const endY = mobile ? H * 0.30 : H * 0.26

        const curW = startW + (endW - startW) * eT
        const curH = startH + (endH - startH) * eT
        const curX = startX + (endX - startX) * eT
        const curY = startY + (endY - startY) * eT

        // Alpha arc: fade in → full → fade out as it fully settles
        let alpha
        if (settleRaw < 0.12) {
          alpha = settleRaw / 0.12          // fast fade in
        } else if (settleRaw > 0.72) {
          alpha = 1 - (settleRaw - 0.72) / 0.28  // fade out when settled
        } else {
          alpha = 1
        }

        // Depth-of-field blur: blurred at start (bg), sharp when settled at text
        const blurPx = (1 - eT) * 4

        if (alpha > 0.01) {
          ctx.save()
          ctx.globalAlpha = alpha * 0.90

          // Cinematic glow that fades as it settles
          const glowIntensity = (1 - eT) * 40
          if (glowIntensity > 1) {
            ctx.shadowColor = 'rgba(0,229,255,0.5)'
            ctx.shadowBlur  = glowIntensity
          }

          // CSS filter blur via canvas filter (supported in most browsers)
          if (blurPx > 0.5 && ctx.filter !== undefined) {
            ctx.filter = `blur(${blurPx.toFixed(1)}px)`
          }

          ctx.drawImage(nameImg, curX, curY, curW, curH)
          ctx.restore()
        }
      }

      // ── bottom.png (main) for settled state ──
      if (entryDone) {
        const bShiftY = p * scaledH * 0.12
        ctx.drawImage(bottom, baseX, baseY - bShiftY, scaledW, scaledH)
      }

      // ── Vignettes ──
      const vBot = ctx.createLinearGradient(0, H * 0.5, 0, H)
      vBot.addColorStop(0, 'rgba(0,0,0,0)')
      vBot.addColorStop(0.5, 'rgba(0,0,0,0.2)')
      vBot.addColorStop(0.8, 'rgba(0,0,0,0.65)')
      vBot.addColorStop(1.0, 'rgba(0,0,0,0.97)')
      ctx.fillStyle = vBot; ctx.fillRect(0, 0, W, H)

      const vL = ctx.createLinearGradient(0, 0, W * 0.22, 0)
      vL.addColorStop(0, 'rgba(0,0,0,0.5)')
      vL.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = vL; ctx.fillRect(0, 0, W, H)

      // Subtle chromatic aberration at start
      if (entryDone && p < 0.2) {
        const ca = (1 - p / 0.2) * 0.018
        ctx.save(); ctx.globalCompositeOperation = 'screen'
        ctx.fillStyle = `rgba(255,0,0,${ca})`; ctx.fillRect(-2, 0, W, H)
        ctx.fillStyle = `rgba(0,0,255,${ca})`; ctx.fillRect(2, 0, W, H)
        ctx.restore()
      }

      updateHeroUI(p)
    }

    function tick(now) {
      if (document.hidden) { requestAnimationFrame(tick); return }

      // Start entry timer on first tick
      if (!entryStart) entryStart = now

      const dt = lastTime ? Math.min(now - lastTime, 33) : 16.67
      lastTime = now
      rawP = getScrollP()
      const alpha = 1 - Math.pow(1 - BASE_LERP, dt / 16.67)
      smoothP += (rawP - smoothP) * alpha
      draw(now)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)

    return () => { window.removeEventListener('resize', doResize) }
  }, [])

  return (
    <div id="heroScroll" style={{ position:'relative', width:'100%', height: isMobile ? '100dvh' : '120vh' }}>

      {/* Particle canvas */}
      {!isMobile && (
        <canvas ref={particleRef}
          style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', pointerEvents:'none', zIndex:1, mixBlendMode:'screen' }} />
      )}

      {/* Hero main canvas */}
      <canvas ref={canvasRef} id="heroCanvas" aria-hidden="true"
        style={{ position:'fixed', top:0, left:0, pointerEvents:'none', zIndex:2, willChange:'transform', transition:'filter 0.5s ease' }} />

      {/* Mobile bg gradient */}
      {isMobile && (
        <div style={{
          position:'absolute', inset:0, zIndex:0, pointerEvents:'none',
          background:'radial-gradient(ellipse 110% 65% at 25% 30%,rgba(0,220,255,0.18) 0%,transparent 60%), radial-gradient(ellipse 80% 70% at 75% 70%,rgba(168,85,247,0.15) 0%,transparent 60%)',
        }} />
      )}

      <div id="scrollSpacer" style={{ height:'20vh', pointerEvents:'none' }} />

      {/* ── HERO TEXT WRAPPER ── */}
      <div
        id="hero-wrapper"
        style={{
          position:'fixed', top:'50%', left:'50%',
          transform:'translate(-50%,-50%)',
          zIndex:10,
          width:'95vw', maxWidth:'1100px',
          display:'flex', alignItems:'center', justifyContent:'center',
          ...(isMobile
            ? { opacity:1, visibility:'visible', pointerEvents:'auto' }
            : { opacity:0, visibility:'hidden', pointerEvents:'none', transition:'opacity 0.4s ease, visibility 0.4s ease' }
          )
        }}
      >
        <div style={{ textAlign:'center', width:'700px', maxWidth:'90vw' }} id="hero-text" role="banner">

          {/* Badge */}
          <div style={{
            display:'inline-flex', alignItems:'center', gap:'8px',
            marginBottom:'20px', padding:'6px 16px',
            borderRadius:'50px', border:'1px solid rgba(255,255,255,0.10)',
            background:'rgba(255,255,255,0.05)', backdropFilter:'blur(8px)',
            fontFamily:"'Share Tech Mono',monospace",
            fontSize:'0.62rem', letterSpacing:'0.2em',
            color:'rgba(255,255,255,0.5)', textTransform:'uppercase',
            animation:'fadeInDown 0.6s ease both',
          }}>
            <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#34d399', boxShadow:'0 0 8px #34d399', animation:'pulse 2s infinite' }} />
            Let's Connect
          </div>

          {/* H1 — name.png settles HERE */}
          <h1 style={{
            fontFamily:"'Barlow Condensed',sans-serif",
            fontWeight:900,
            lineHeight:1.05,
            letterSpacing:'0.04em',
            marginBottom:'16px',
            fontSize:'clamp(2rem,5vw,4.2rem)',
            background:'linear-gradient(135deg,#ffffff 0%,#a0e9ff 40%,#c4b5fd 70%,#ffffff 100%)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
            filter:'drop-shadow(0 0 30px rgba(0,229,255,0.35))',
            animation:'heroTitleIn 0.8s ease both',
          }}>
            Hi, I'm Abhi Kunwar
          </h1>

          {/* Typing text */}
          <p style={{
            fontWeight:300,
            letterSpacing:'0.2em',
            textTransform:'uppercase',
            color: glitching ? '#a855f7' : 'rgba(0,229,255,0.85)',
            minHeight:'2em',
            marginBottom:'28px',
            fontSize:'clamp(0.9rem,2.2vw,1.25rem)',
            fontFamily: glitching ? "'Share Tech Mono',monospace" : 'inherit',
            transition:'color 0.15s ease',
            filter: glitching ? 'drop-shadow(0 0 8px rgba(168,85,247,0.8))' : 'none',
          }}>
            {typedText}<span style={{ borderRight:'2px solid rgba(0,229,255,0.7)', animation:'blink 1s step-end infinite', marginLeft:'2px' }} />
          </p>

          {/* CTAs */}
          <div style={{ display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap', marginBottom:'28px' }}>
            {[
              { href:'#projects', label:'See My Work',  bg:'rgba(0,229,255,0.1)', border:'rgba(0,229,255,0.4)', hoverBg:'rgba(0,229,255,0.2)', hoverBorder:'#00e5ff', glow:'rgba(0,229,255,0.3)' },
              { href:'#contact',  label:'Get in Touch', bg:'transparent',          border:'rgba(255,255,255,0.25)', hoverBg:'rgba(255,255,255,0.05)', hoverBorder:'rgba(255,255,255,0.6)', glow:'rgba(255,255,255,0.1)' },
            ].map(({ href, label, bg, border, hoverBg, hoverBorder, glow }) => (
              <a key={label} href={href}
                style={{
                  padding:'12px 28px', borderRadius:'50px',
                  fontSize:'0.85rem', fontWeight:600, letterSpacing:'0.06em',
                  color:'#fff', border:`1px solid ${border}`,
                  background:bg, textDecoration:'none',
                  transition:'all 0.3s ease',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background  = hoverBg
                  e.currentTarget.style.borderColor = hoverBorder
                  e.currentTarget.style.transform   = 'translateY(-3px)'
                  e.currentTarget.style.boxShadow   = `0 8px 25px ${glow}`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background  = bg
                  e.currentTarget.style.borderColor = border
                  e.currentTarget.style.transform   = ''
                  e.currentTarget.style.boxShadow   = ''
                }}
              >{label}</a>
            ))}
          </div>

          {/* Socials */}
          <div style={{ display:'flex', justifyContent:'center', gap:'10px', flexWrap:'wrap' }}>
            {[
              { href:'photo/index.html',                         icon:'fas fa-image',     color:'#00e5ff', label:'Photofolio' },
              { href:'https://www.instagram.com/_abhi__kunwar_', icon:'fab fa-instagram', color:'#E4405F', label:'Instagram'  },
              { href:'https://wa.me/919410332773',                icon:'fab fa-whatsapp',  color:'#25D366', label:'WhatsApp'   },
              { href:'https://www.linkedin.com/in/abhi-kunwar',  icon:'fab fa-linkedin',  color:'#0077B5', label:'LinkedIn'   },
              { href:'https://github.com/Abhikunwar04',          icon:'fab fa-github',    color:'#c9c9c9', label:'GitHub'     },
            ].map(({ href, icon, color, label }) => (
              <a key={label} href={href}
                style={{
                  width:'44px', height:'44px', borderRadius:'50%',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'1.1rem', color:'#fff',
                  background:'rgba(255,255,255,0.06)',
                  border:'1px solid rgba(255,255,255,0.12)',
                  backdropFilter:'blur(8px)',
                  textDecoration:'none',
                  transition:'all 0.3s ease',
                }}
                title={label} aria-label={label}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener' : undefined}
                onMouseEnter={e => {
                  e.currentTarget.style.background  = color
                  e.currentTarget.style.borderColor = color
                  e.currentTarget.style.transform   = 'translateY(-3px) scale(1.1)'
                  e.currentTarget.style.boxShadow   = `0 8px 24px ${color}55`
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background  = 'rgba(255,255,255,0.06)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                  e.currentTarget.style.transform   = ''
                  e.currentTarget.style.boxShadow   = ''
                }}
              >
                <i className={icon} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Brand left */}
      <div className="hero-brand-left" style={{
        position:'fixed', top:0, left:0, zIndex:11, pointerEvents:'none',
        display:'flex', alignItems:'center', gap:'4px',
        padding:'0 16px', height:'56px',
        opacity:0, transition:'opacity 0.4s ease',
      }}>
        <lottie-player src="/lottie/Abhi.json" background="transparent" speed="1" loop autoplay style={{ width:'120px', height:'40px' }} />
        <div style={{ width:'36px', height:'36px', borderRadius:'50%', overflow:'hidden', border:'2px solid rgba(0,229,255,0.25)', flexShrink:0 }}>
          <img src="/images/profile.gif" alt="Abhi" style={{ width:'100%', height:'100%', objectFit:'cover' }}
            onError={e => { e.target.style.display='none'; e.target.parentElement.innerHTML='<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.7rem;color:#fff">AK</div>' }} />
        </div>
      </div>

      {/* Lottie right */}
      <div className="hero-lottie-right" style={{ position:'fixed', top:0, right:'-24px', width:'220px', height:'220px', zIndex:11, pointerEvents:'none', opacity:0, transition:'opacity 0.4s ease' }}>
        <lottie-player src="/lottie/heror.json" background="transparent" speed="1" loop autoplay />
      </div>

      {/* Scroll hint */}
      <div className="scroll-hint" style={{ position:'fixed', bottom:'40px', left:'50%', transform:'translateX(-50%)', zIndex:15, display:'flex', flexDirection:'column', alignItems:'center', gap:'8px', pointerEvents:'none', opacity:0 }}>
        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.62rem', letterSpacing:'0.28em', color:'rgba(255,255,255,0.45)', textTransform:'uppercase' }}>Scroll</span>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px' }}>
          {[0, 150, 300].map(d => (
            <i key={d} className="fas fa-chevron-down" style={{ color:'rgba(0,229,255,0.7)', fontSize:'0.85rem', animation:`arrowBounce 1.5s ease-in-out ${d}ms infinite` }} />
          ))}
        </div>
      </div>

      {/* Glitch divider */}
      <div style={{ position:'absolute', bottom:'-30px', left:0, width:'100%', height:'60px', zIndex:25, pointerEvents:'none', overflow:'hidden' }}>
        <div className="gb gb1" /><div className="gb gb2" /><div className="gb gb3" />
        <div className="gb gb4" /><div className="gb gb5" />
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes fadeInDown { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroTitleIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes arrowBounce {
          0%,100%{transform:translateY(0);opacity:0.4}
          50%{transform:translateY(6px);opacity:1}
        }
      `}</style>
    </div>
  )
}