import { useEffect, useRef, useState } from 'react'

const IS_MOBILE = () =>
  window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0

const PHRASES = ['IT Learner', 'Frontend Developer', 'Creative Builder', 'UI/UX Enthusiast']
const GLITCH_CHARS = '!<>-_\\/[]{}—=+*^?#@$%&'

export default function Hero() {
  const canvasRef   = useRef(null)
  const particleRef = useRef(null)
  const h1Ref       = useRef(null)
  const [typedText, setTypedText] = useState('IT Learner')
  const [glitching, setGlitching] = useState(false)
  const [isMobile,  setIsMobile]  = useState(false)
  const [h1Text,    setH1Text]    = useState("Hi, I'm Abhi Kunwar")
  const [h1Glitch,  setH1Glitch]  = useState(false)
  const [h1Active, setH1Active] = useState(false)
  /* ── H1 glitch loop ── */
useEffect(() => {
  const ORIGINAL = "Hi, I'm Abhi Kunwar"
  let rafId, loopTimer

  function runGlitch() {
    let iterations = 0
    const maxIter  = ORIGINAL.length * 1.4

    // Layer 1: char scramble + CSS layers ON ek saath
    setH1Glitch(true)
    setH1Active(true)

    function step() {
      setH1Text(
        ORIGINAL.split('').map((ch, i) => {
          if (ch === ' ' || ch === "'" || ch === ',') return ch
          if (i < iterations * 0.85) return ch
          return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        }).join('')
      )
      iterations += 0.9
      if (iterations < maxIter) {
        rafId = requestAnimationFrame(step)
      } else {
        setH1Text(ORIGINAL)
        setH1Glitch(false)
        setH1Active(false)
        loopTimer = setTimeout(runGlitch, 4000 + Math.random() * 3000)
      }
    }
    rafId = requestAnimationFrame(step)
  }

  loopTimer = setTimeout(runGlitch, 2500)
  return () => {
    cancelAnimationFrame(rafId)
    clearTimeout(loopTimer)
  }
}, [])

  /* ── Glitch typing effect ── */
  useEffect(() => {
    let pi = 0, ci = 0, deleting = false, timer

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

  /* ── Particle canvas (desktop only) ── */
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

  /* ── Main Hero Canvas ── */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx     = canvas.getContext('2d')
    const hero    = new Image()
    const nameImg = new Image()
    const bottom  = new Image()
    hero.src    = '/hero.jpg'
    nameImg.src = '/name.png'
    bottom.src  = '/bottom.png'

    let loaded = 0, canvasReady = false
    const checkLoaded = () => { loaded++; if (loaded >= 3) canvasReady = true }
    hero.onerror = nameImg.onerror = bottom.onerror = checkLoaded
    setTimeout(() => { canvasReady = true }, 50)

    const clamp    = (v, a, b) => Math.max(a, Math.min(b, v))
    const easeOut  = t => 1 - Math.pow(1 - t, 3)
    const easeOut5 = t => 1 - Math.pow(1 - t, 5)

    let smoothP = 0, rawP = 0, lastTime = 0
    const BASE_LERP = 0.08

    // ── Single off-screen mask canvas ──
    let mc = null, mctx = null

    function ensureMask(W, H, dpr) {
      const nW = Math.ceil(W * dpr), nH = Math.ceil(H * dpr)
      if (!mc || mc.width !== nW || mc.height !== nH) {
        mc   = document.createElement('canvas')
        mc.width = nW; mc.height = nH
        mctx = mc.getContext('2d')
      }
    }

    // ── Skip entry animation if preloader already ran ──
    const skipEntry = !!window.__heroEntryDone

    let nameEntryDone     = skipEntry
    let nameEntryProgress = skipEntry ? 1 : 0
    let nameEntryStart    = null
    const NAME_ENTRY_DURATION = 1800

    if (skipEntry) {
      const bar  = document.getElementById('top-bar')
      const hint = document.querySelector('.scroll-hint')
      if (bar)  bar.classList.add('revealed')
      if (hint) { hint.style.opacity = '1' }
    }

    // ── BOOM STATE ──
    const boom = {
      fired:  false,
      time:   null,
      flash:  0,
      ca:     0,
      rings:  [],   // shockwave rings
      sparks: [],   // burst particles
    }

    function fireBoom(cx, cy, W, H) {
      if (boom.fired) return
      boom.fired = true
      boom.time  = performance.now()
      boom.flash = 1
      boom.ca    = 1

      // 3 staggered shockwave rings
      const ringColors = ['#ffffff', '#00e5ff', '#a855f7']
      for (let i = 0; i < 3; i++) {
        boom.rings.push({
          age: 0, maxAge: 52 + i * 10, delay: i * 7,
          x: cx, y: cy,
          maxR: Math.hypot(W, H) * (0.5 + i * 0.12),
          color: ringColors[i], lw: 3.5 - i * 0.8,
        })
      }

      // 70 radial sparks
      for (let i = 0; i < 70; i++) {
        const angle = (Math.PI * 2 / 70) * i + (Math.random() - 0.5) * 0.25
        const speed = 2.5 + Math.random() * 8
        boom.sparks.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.2 + Math.random() * 2.5,
          alpha: 1,
          color: ['#00e5ff','#a855f7','#34d399','#ffffff','#ff6aff'][Math.floor(Math.random() * 5)],
          age: 0, maxAge: 38 + Math.floor(Math.random() * 28),
          trail: [],
        })
      }

      // 18 fast energy shards
      for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 7 + Math.random() * 12
        boom.sparks.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          r: 0.7 + Math.random() * 1.2,
          alpha: 1,
          color: '#ffffff',
          age: 0, maxAge: 50 + Math.floor(Math.random() * 20),
          trail: [],
        })
      }
    }

    function drawBoom(ctx, W, H, now) {
      if (!boom.fired) return
      const elapsed = now - boom.time

      // screen flash: white → transparent in 130ms
      if (boom.flash > 0) {
        boom.flash = clamp(1 - easeOut5(elapsed / 130), 0, 1)
        ctx.save()
        ctx.globalAlpha = boom.flash * 0.72
        ctx.fillStyle   = '#e0f8ff'
        ctx.fillRect(0, 0, W, H)
        ctx.restore()
      }

      // chromatic aberration spike: decays over 400ms
      if (boom.ca > 0.002) {
        boom.ca = clamp(1 - easeOut5(elapsed / 400), 0, 1)
        const shift = boom.ca * W * 0.018
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = boom.ca * 0.45
        ctx.fillStyle = 'rgba(255,0,60,1)';  ctx.fillRect(-shift, 0, W, H)
        ctx.fillStyle = 'rgba(0,229,255,1)'; ctx.fillRect( shift, 0, W, H)
        ctx.restore()
      }

      // screen rumble: first 280ms only
      if (elapsed < 280) {
        const decay = 1 - easeOut5(elapsed / 280)
        const rx = (Math.random() - 0.5) * 7 * decay
        const ry = (Math.random() - 0.5) * 7 * decay
        canvas.style.transform = `translate(${rx}px,${ry}px)`
      } else {
        canvas.style.transform = ''
      }

      // shockwave rings
      boom.rings = boom.rings.filter(ring => {
        if (ring.delay > 0) { ring.delay--; return true }
        ring.age++
        const t = ring.age / ring.maxAge
        if (t >= 1) return false
        const radius = ring.maxR * easeOut5(t)
        const alpha  = t < 0.08 ? t / 0.08 : 1 - easeOut(t)

        ctx.save()
        // glow halo
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2)
        ctx.strokeStyle = ring.color
        ctx.lineWidth   = ring.lw * 5 * (1 - t)
        ctx.globalAlpha = alpha * 0.14
        ctx.stroke()
        // sharp ring
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2)
        ctx.strokeStyle = ring.color
        ctx.lineWidth   = ring.lw * (1 - t * 0.6)
        ctx.globalAlpha = alpha * 0.9
        ctx.shadowColor = ring.color
        ctx.shadowBlur  = 14
        ctx.stroke()
        ctx.restore()
        return true
      })

      // sparks with trails
      boom.sparks = boom.sparks.filter(sp => {
        sp.age++
        if (sp.age >= sp.maxAge) return false
        const t = sp.age / sp.maxAge

        sp.trail.push({ x: sp.x, y: sp.y })
        if (sp.trail.length > 5) sp.trail.shift()

        sp.x  += sp.vx
        sp.y  += sp.vy
        sp.vy += 0.15   // gravity
        sp.vx *= 0.978  // drag
        sp.alpha = (1 - easeOut(t)) * 0.92

        ctx.save()
        if (sp.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(sp.trail[0].x, sp.trail[0].y)
          for (let ti = 1; ti < sp.trail.length; ti++) ctx.lineTo(sp.trail[ti].x, sp.trail[ti].y)
          ctx.strokeStyle = sp.color
          ctx.lineWidth   = sp.r * 0.6
          ctx.globalAlpha = sp.alpha * 0.35
          ctx.shadowColor = sp.color
          ctx.shadowBlur  = 5
          ctx.stroke()
        }
        ctx.beginPath()
        ctx.arc(sp.x, sp.y, sp.r * (1 - t * 0.4), 0, Math.PI * 2)
        ctx.fillStyle   = sp.color
        ctx.globalAlpha = sp.alpha
        ctx.shadowColor = sp.color
        ctx.shadowBlur  = 9
        ctx.fill()
        ctx.restore()
        return true
      })

      // core radial glow: 450ms
      if (elapsed < 450) {
        const ct  = clamp(elapsed / 450, 0, 1)
        const ca  = (1 - easeOut5(ct)) * 0.55
        const cr  = 90 * easeOut5(ct)
        const cx2 = boom.rings[0]?.x ?? W / 2
        const cy2 = boom.rings[0]?.y ?? H / 2
        ctx.save()
        const g = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, cr)
        g.addColorStop(0,    `rgba(255,255,255,${ca})`)
        g.addColorStop(0.35, `rgba(0,229,255,${ca * 0.55})`)
        g.addColorStop(1,    'rgba(0,229,255,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
        ctx.restore()
      }
    }

    function doResize() {
      const dpr = window.devicePixelRatio || 1
      canvas.width  = window.innerWidth  * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width  = window.innerWidth  + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      mc = null // force mask rebuild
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
        wrapper.style.opacity    = '1'
        wrapper.style.visibility = 'visible'
        wrapper.style.pointerEvents = 'auto'
        canvas.style.filter = 'blur(5px) brightness(0.42) saturate(0.75)'
        const lr = document.querySelector('.hero-lottie-right')
        const bl = document.querySelector('.hero-brand-left')
        if (lr) lr.style.opacity = '1'
        if (bl) bl.style.opacity = '1'
      } else {
        wrapper.style.opacity    = '0'
        wrapper.style.visibility = 'hidden'
        wrapper.style.pointerEvents = 'none'
        canvas.style.filter = 'none'
        const lr = document.querySelector('.hero-lottie-right')
        const bl = document.querySelector('.hero-brand-left')
        if (lr) lr.style.opacity = '0'
        if (bl) bl.style.opacity = '0'
      }
    }

    function draw(now) {
      if (!canvasReady) return
      const W   = window.innerWidth
      const H   = window.innerHeight
      const p   = smoothP * 1.3
      const dpr = window.devicePixelRatio || 1
      ctx.clearRect(0, 0, W, H)

      const imgAR = (hero.naturalWidth || W) / (hero.naturalHeight || H)
      let imgW = W, imgH = W / imgAR
      if (imgH < H) { imgH = H; imgW = imgH * imgAR }

      const zoom    = 1.35 + (1.00 - 1.35) * easeOut(p)
      const scaledW = imgW * zoom
      const scaledH = imgH * zoom
      const baseX   = (W - scaledW) * 0.5
      const baseY   = (H - scaledH) * 0.45

      // ── Entry progress ──
      if (!nameEntryDone) {
       const safeNow = now || performance.now()
       nameEntryProgress = Math.min((safeNow - nameEntryStart) / NAME_ENTRY_DURATION, 1)
       if (nameEntryProgress >= 1) {
         nameEntryDone = true
         const bar  = document.getElementById('top-bar')
         const hint = document.querySelector('.scroll-hint')
         if (bar && !bar.classList.contains('revealed')) bar.classList.add('revealed')
         if (hint && hint.style.opacity !== '1') { hint.style.opacity = '1'; hint.style.transition = 'opacity 0.8s ease' }
       }
      }

      const rawEntry = nameEntryProgress

      // ── BOOM: fire exactly once when image slams in at rawEntry 0.72 ──
      if (!skipEntry && !boom.fired && rawEntry >= 0.72) {
        fireBoom(W * 0.5, H * 0.5, W, H)
      }

      // ── Hero image ──
      const heroShiftY = p * scaledH * 0.06
      if (nameEntryDone) {
        ctx.drawImage(hero, baseX, baseY - heroShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revE = easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1))
        // overshoot punch: slams in slightly bigger then settles
        const overshoot = 1 + Math.sin(clamp((rawEntry - 0.72) / 0.28, 0, 1) * Math.PI) * 0.14
        const hs = (0.3 + revE * 0.7) * overshoot
        const dW = scaledW * hs, dH = scaledH * hs
        const dX = W / 2 - dW / 2 + (baseX - W / 2 + scaledW / 2) * revE
        const dY = H / 2 - dH / 2 + (baseY - H / 2 + scaledH / 2) * revE
        ctx.save()
        ctx.globalAlpha = revE
        ctx.drawImage(hero, dX, dY, dW, dH)
        ctx.restore()
      }

      // ── name.png — SINGLE source of truth, no duplication ──
      const nameNatW = nameImg.naturalWidth  || W
      const nameNatH = nameImg.naturalHeight || 200

      const nameW = W
      const nameH = nameW * (nameNatH / nameNatW)

      const bounceT = rawEntry < 0.72
        ? easeOut(rawEntry / 0.72)
        : 1 + Math.sin((rawEntry - 0.72) / 0.28 * Math.PI) * 0.05 * (1 - rawEntry)

      // When done: scroll slides name up naturally
      const scrollOffY  = p * H * 0.35
      const entryStartY = -nameH * 1.5
      const entryEndY   = H * 0.50 - nameH / 2
      const floatY = nameEntryDone
        ? entryEndY + scrollOffY
        : entryStartY + (entryEndY - entryStartY) * bounceT

      // Alpha: fade in with entry, fade out on scroll
      const bgNameAlpha = nameEntryDone
        ? clamp(1 - (p - 0.3) / 0.5, 0, 1)
        : clamp(rawEntry / 0.25, 0, 1)

      const settleP   = clamp((rawEntry - 0.72) / 0.28, 0, 1)
      const waveScale = (nameEntryDone || rawEntry <= 0.72)
        ? 1
        : 1 + Math.sin(settleP * Math.PI) * 0.35

      // ── Off-screen mask canvas: draw name ONCE, cut out bottom area ──
      ensureMask(W, H, dpr)
      mctx.clearRect(0, 0, mc.width, mc.height)
      mctx.save()
      mctx.scale(dpr, dpr)

      // Draw name.png centered
      mctx.globalAlpha = bgNameAlpha
      mctx.globalCompositeOperation = 'source-over'
      mctx.save()
      mctx.translate((W - nameW) / 2 + nameW / 2, floatY + nameH / 2)
      mctx.scale(waveScale, waveScale)
      mctx.translate(-nameW / 2, -nameH / 2)
      mctx.drawImage(nameImg, 0, 0, nameW, nameH)
      mctx.restore()

      // Cut out where bottom.png sits (mask = destination-out)
      const bShiftY = nameEntryDone ? p * scaledH * 0.12 : 0
      const revE2   = nameEntryDone ? 1 : rawEntry > 0.72 ? easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1)) : 0

      if (revE2 > 0) {
        mctx.globalCompositeOperation = 'destination-out'
        mctx.globalAlpha = revE2
        mctx.drawImage(bottom, baseX, baseY - bShiftY, scaledW, scaledH)
      }
      mctx.restore()

      // ── Composite to main canvas ──
      // 1. Masked name (with bottom cutout)
      ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)

      // 2. Bottom.png on top (solid, covers the cutout area)
      if (revE2 > 0) {
        ctx.save()
        ctx.globalAlpha = revE2
        ctx.drawImage(bottom, baseX, baseY - bShiftY, scaledW, scaledH)
        ctx.restore()
      }

      // ── Vignettes ──
      const vBot = ctx.createLinearGradient(0, H * 0.5, 0, H)
      vBot.addColorStop(0,   'rgba(0,0,0,0)')
      vBot.addColorStop(0.5, 'rgba(0,0,0,0.2)')
      vBot.addColorStop(0.8, 'rgba(0,0,0,0.65)')
      vBot.addColorStop(1.0, 'rgba(0,0,0,0.97)')
      ctx.fillStyle = vBot; ctx.fillRect(0, 0, W, H)

      const vL = ctx.createLinearGradient(0, 0, W * 0.22, 0)
      vL.addColorStop(0, 'rgba(0,0,0,0.5)')
      vL.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = vL; ctx.fillRect(0, 0, W, H)

      // ── BOOM EFFECTS — drawn on top of everything ──
      if (boom.fired) drawBoom(ctx, W, H, now)

      // Chromatic aberration on scroll entry (original — skip when boom active)
      if (nameEntryDone && p < 0.25 && !boom.fired) {
        const ca = (1 - p / 0.25) * 0.02
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.fillStyle = `rgba(255,0,0,${ca})`; ctx.fillRect(-2, 0, W, H)
        ctx.fillStyle = `rgba(0,0,255,${ca})`; ctx.fillRect(2, 0, W, H)
        ctx.restore()
      }

      updateHeroUI(p)
    }

    function tick(now) {
      if (document.hidden) { requestAnimationFrame(tick); return }
      // If entry already done (preloader ran), skip waiting for nameEntryStart
      if (!skipEntry && !nameEntryStart) { lastTime = 0; requestAnimationFrame(tick); return }
      const dt    = lastTime ? Math.min(now - lastTime, 33) : 16.67
      lastTime    = now
      rawP        = getScrollP()
      const alpha = 1 - Math.pow(1 - BASE_LERP, dt / 16.67)
      smoothP    += (rawP - smoothP) * alpha
      draw(now)
      requestAnimationFrame(tick)
    }

    hero.onload = () => {
      loaded++
      nameEntryStart = performance.now()
      canvasReady = true
    }
    nameImg.onload = bottom.onload = checkLoaded
    hero.onerror = nameImg.onerror = bottom.onerror = checkLoaded

    // Cache fix: agar image pehle se loaded hai toh onload fire nahi hoti
    if (hero.complete && hero.naturalWidth > 0) {
      loaded++
      nameEntryStart = performance.now()
      canvasReady = true
    }

    requestAnimationFrame(tick)

    return () => { window.removeEventListener('resize', doResize) }
  }, [])

  return (
    <div id="heroScroll" style={{ position:'relative', width:'100%', height: isMobile ? '100dvh' : '120vh' }}>

      {/* Particle canvas — desktop only */}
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

          {/* H1 */}
          <h1
            ref={h1Ref}
            style={{
              fontFamily:"'Barlow Condensed',sans-serif",
              fontWeight:900,
              lineHeight:1.05,
              letterSpacing: h1Glitch ? '0.08em' : '0.04em',
              marginBottom:'16px',
              fontSize:'clamp(2rem,5vw,4.2rem)',
              background:'linear-gradient(135deg,#ffffff 0%,#a0e9ff 40%,#c4b5fd 70%,#ffffff 100%)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
              filter: h1Glitch
                ? 'drop-shadow(0 0 12px rgba(0,229,255,0.9)) drop-shadow(2px 0 0 rgba(255,0,60,0.5)) drop-shadow(-2px 0 0 rgba(0,229,255,0.5))'
                : 'drop-shadow(0 0 30px rgba(0,229,255,0.35))',
              animation:'heroTitleIn 0.8s ease both',
              transition:'filter 0.05s ease, letter-spacing 0.05s ease',
              position:'relative',
            }}
          >
            {h1Text}
          </h1>

          {/* Typing */}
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
        @keyframes blink        { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes pulse        { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes fadeInDown   { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroTitleIn  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes arrowBounce  {
          0%,100%{transform:translateY(0);opacity:0.4}
          50%{transform:translateY(6px);opacity:1}
        }
      `}</style>
    </div>
  )
}