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

  /* ── H1 glitch loop ── */
  useEffect(() => {
    const ORIGINAL = "Hi, I'm Abhi Kunwar"
    let rafId, loopTimer

    function runGlitch() {
      let iterations = 0
      const maxIter  = ORIGINAL.length * 1.4
      setH1Glitch(true)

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
    const easeInOut = t => t < 0.5 ? 2*t*t : -1+(4-2*t)*t

    let smoothP = 0, rawP = 0, lastTime = 0
    const BASE_LERP = 0.08

    // ── BOOM EFFECT STATE ──
    // boomT: 0→1 over ~0.35s window around impact (rawEntry ~0.72)
    // shockwaves: array of expanding rings
    // burstParticles: flying sparks
    // impactTriggered: one-shot flag
    let boomState = {
      impactTriggered: false,
      impactTime: null,
      shockwaves: [],        // { age, maxAge, x, y, color }
      burstParticles: [],    // { x, y, vx, vy, alpha, r, color, age, maxAge }
      flashAlpha: 0,
      scanlineFlash: 0,
      caStrength: 0,
      rumbleX: 0,
      rumbleY: 0,
    }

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

    // ── Spawn boom effect ──
    function triggerBoom(cx, cy, W, H) {
      boomState.impactTriggered = true
      boomState.impactTime      = performance.now()
      boomState.flashAlpha      = 1.0
      boomState.scanlineFlash   = 1.0
      boomState.caStrength      = 0.06

      // 3 shockwave rings — staggered
      const colors = ['#00e5ff', '#ffffff', '#a855f7']
      for (let i = 0; i < 3; i++) {
        boomState.shockwaves.push({
          age: 0,
          maxAge: 55 + i * 12,
          delay: i * 8,          // frame delay before it starts
          x: cx, y: cy,
          color: colors[i],
          startRadius: 0,
          maxRadius: Math.max(W, H) * (0.55 + i * 0.15),
          lineWidth: 4 - i,
        })
      }

      // 80 burst particles
      for (let i = 0; i < 80; i++) {
        const angle  = (Math.PI * 2 / 80) * i + (Math.random() - 0.5) * 0.3
        const speed  = 3 + Math.random() * 9
        const col    = ['#00e5ff','#a855f7','#34d399','#ffffff','#ff6aff'][Math.floor(Math.random() * 5)]
        boomState.burstParticles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.9 + Math.random() * 0.1,
          r: 1.5 + Math.random() * 3,
          color: col,
          age: 0,
          maxAge: 40 + Math.floor(Math.random() * 30),
          trail: [],
        })
      }

      // 20 extra "energy shard" particles — longer lived, faster
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 8 + Math.random() * 14
        boomState.burstParticles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,  // slight upward bias
          alpha: 1,
          r: 0.8 + Math.random() * 1.5,
          color: '#ffffff',
          age: 0,
          maxAge: 55 + Math.floor(Math.random() * 25),
          trail: [],
        })
      }
    }

    // ── Draw boom overlays (on main ctx) ──
    function drawBoomEffects(ctx, W, H, now) {
      const bs = boomState
      if (!bs.impactTriggered) return

      const elapsed = now - bs.impactTime  // ms since impact

      // ── Screen flash (white → cyan fade) ──
      if (bs.flashAlpha > 0) {
        const flashProgress = clamp(elapsed / 120, 0, 1)
        bs.flashAlpha = clamp(1 - easeOut5(flashProgress), 0, 1)
        const r = Math.round(200 + bs.flashAlpha * 55)
        const g = Math.round(229 + bs.flashAlpha * 26)
        ctx.save()
        ctx.globalAlpha = bs.flashAlpha * 0.7
        ctx.fillStyle   = `rgb(${r},${g},255)`
        ctx.fillRect(0, 0, W, H)
        ctx.restore()
      }

      // ── Scanline flash burst ──
      if (bs.scanlineFlash > 0) {
        const sfProgress = clamp(elapsed / 200, 0, 1)
        bs.scanlineFlash = clamp(1 - easeOut5(sfProgress), 0, 1)
        ctx.save()
        ctx.globalAlpha = bs.scanlineFlash * 0.35
        for (let y = 0; y < H; y += 4) {
          ctx.fillStyle = y % 8 === 0 ? 'rgba(0,229,255,1)' : 'rgba(255,255,255,1)'
          ctx.fillRect(0, y, W, 1)
        }
        ctx.restore()
      }

      // ── Chromatic aberration overshoot ──
      if (bs.caStrength > 0) {
        const caProgress = clamp(elapsed / 350, 0, 1)
        bs.caStrength = bs.caStrength * (1 - easeOut5(caProgress))
        if (bs.caStrength > 0.001) {
          const shift = bs.caStrength * W * 0.025
          ctx.save()
          ctx.globalCompositeOperation = 'screen'
          ctx.globalAlpha = Math.min(bs.caStrength * 8, 0.5)
          ctx.fillStyle = 'rgba(255,0,60,1)'
          ctx.fillRect(-shift, 0, W, H)
          ctx.fillStyle = 'rgba(0,229,255,1)'
          ctx.fillRect(shift, 0, W, H)
          ctx.restore()
        }
      }

      // ── Screen rumble ──
      if (elapsed < 300) {
        const rumbleDecay = 1 - clamp(elapsed / 300, 0, 1)
        bs.rumbleX = (Math.random() - 0.5) * 8 * rumbleDecay
        bs.rumbleY = (Math.random() - 0.5) * 8 * rumbleDecay
        canvas.style.transform = `translate(${bs.rumbleX}px,${bs.rumbleY}px)`
      } else {
        canvas.style.transform = ''
        bs.rumbleX = 0; bs.rumbleY = 0
      }

      // ── Shockwave rings ──
      bs.shockwaves = bs.shockwaves.filter(sw => {
        if (sw.delay > 0) { sw.delay--; return true }
        sw.age++
        const t = sw.age / sw.maxAge
        if (t >= 1) return false
        const radius = sw.maxRadius * easeOut5(t)
        const alpha  = clamp((1 - t) * (t < 0.1 ? t / 0.1 : 1), 0, 1)

        ctx.save()
        ctx.beginPath()
        ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2)
        ctx.strokeStyle = sw.color
        ctx.lineWidth   = sw.lineWidth * (1 - t * 0.7)
        ctx.globalAlpha = alpha * 0.85
        ctx.shadowColor = sw.color
        ctx.shadowBlur  = 18
        ctx.stroke()

        // Glow ring (wider, more transparent)
        ctx.beginPath()
        ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2)
        ctx.strokeStyle = sw.color
        ctx.lineWidth   = sw.lineWidth * 4 * (1 - t)
        ctx.globalAlpha = alpha * 0.18
        ctx.stroke()
        ctx.restore()
        return true
      })

      // ── Burst particles ──
      bs.burstParticles = bs.burstParticles.filter(p => {
        p.age++
        if (p.age >= p.maxAge) return false
        const t = p.age / p.maxAge

        // Store trail
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 6) p.trail.shift()

        p.x  += p.vx
        p.y  += p.vy
        p.vy += 0.18          // gravity
        p.vx *= 0.97          // drag
        p.alpha = (1 - easeOut(t)) * 0.95

        ctx.save()

        // Draw trail
        if (p.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(p.trail[0].x, p.trail[0].y)
          for (let ti = 1; ti < p.trail.length; ti++) {
            ctx.lineTo(p.trail[ti].x, p.trail[ti].y)
          }
          ctx.strokeStyle = p.color
          ctx.lineWidth   = p.r * 0.7
          ctx.globalAlpha = p.alpha * 0.4
          ctx.shadowColor = p.color
          ctx.shadowBlur  = 6
          ctx.stroke()
        }

        // Draw particle
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (1 - t * 0.5), 0, Math.PI * 2)
        ctx.fillStyle   = p.color
        ctx.globalAlpha = p.alpha
        ctx.shadowColor = p.color
        ctx.shadowBlur  = 10
        ctx.fill()
        ctx.restore()
        return true
      })

      // ── Central energy burst glow (lingering core) ──
      if (elapsed < 500) {
        const coreT = clamp(elapsed / 500, 0, 1)
        const coreA = (1 - easeOut5(coreT)) * 0.6
        const coreR = 80 * easeOut5(coreT)
        ctx.save()
        const grad = ctx.createRadialGradient(bs.shockwaves[0]?.x ?? W/2, bs.shockwaves[0]?.y ?? H/2, 0, bs.shockwaves[0]?.x ?? W/2, bs.shockwaves[0]?.y ?? H/2, coreR)
        grad.addColorStop(0,   `rgba(255,255,255,${coreA})`)
        grad.addColorStop(0.4, `rgba(0,229,255,${coreA * 0.6})`)
        grad.addColorStop(1,   'rgba(0,229,255,0)')
        ctx.fillStyle   = grad
        ctx.globalAlpha = 1
        ctx.fillRect(0, 0, W, H)
        ctx.restore()
      }
    }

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
      boomState.impactTriggered = false  // no boom if preloader already ran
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

      // ── BOOM TRIGGER: fires exactly once when image slams in at ~rawEntry 0.72 ──
      if (!skipEntry && !boomState.impactTriggered && rawEntry >= 0.72) {
        // Impact center = where hero image center lands
        const impactCX = W * 0.5
        const impactCY = H * 0.52
        triggerBoom(impactCX, impactCY, W, H)
      }

      // ── Hero image ──
      const heroShiftY = p * scaledH * 0.06

      if (nameEntryDone) {
        ctx.drawImage(hero, baseX, baseY - heroShiftY, scaledW, scaledH)
      } else if (rawEntry > 0.72) {
        const revE = easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1))

        // BOOM: extra scale overshoot — image punches in BIGGER then settles
        const boomOvershoot = rawEntry < 1.0
          ? 1 + Math.sin(clamp((rawEntry - 0.72) / 0.28, 0, 1) * Math.PI) * 0.18
          : 1

        const hs   = (0.3 + revE * 0.7) * boomOvershoot
        const dW   = scaledW * hs
        const dH   = scaledH * hs
        const dX   = W / 2 - dW / 2 + (baseX - W / 2 + scaledW / 2) * revE
        const dY   = H / 2 - dH / 2 + (baseY - H / 2 + scaledH / 2) * revE
        ctx.save()
        ctx.globalAlpha = revE
        // Motion blur illusion: draw 2 ghost frames offset slightly
        if (boomOvershoot > 1.05) {
          ctx.globalAlpha = revE * 0.25
          ctx.drawImage(hero, dX, dY - 12 * (boomOvershoot - 1) * 10, dW, dH)
          ctx.globalAlpha = revE
        }
        ctx.drawImage(hero, dX, dY, dW, dH)
        ctx.restore()
      }

      // ── name.png ──
      const nameNatW = nameImg.naturalWidth  || W
      const nameNatH = nameImg.naturalHeight || 200

      const nameW = W
      const nameH = nameW * (nameNatH / nameNatW)

      const bounceT = rawEntry < 0.72
        ? easeOut(rawEntry / 0.72)
        : 1 + Math.sin((rawEntry - 0.72) / 0.28 * Math.PI) * 0.05 * (1 - rawEntry)

      const scrollOffY  = p * H * 0.35
      const entryStartY = -nameH * 1.5
      const entryEndY   = H * 0.50 - nameH / 2
      const floatY = nameEntryDone
        ? entryEndY + scrollOffY
        : entryStartY + (entryEndY - entryStartY) * bounceT

      const bgNameAlpha = nameEntryDone
        ? clamp(1 - (p - 0.3) / 0.5, 0, 1)
        : clamp(rawEntry / 0.25, 0, 1)

      const settleP   = clamp((rawEntry - 0.72) / 0.28, 0, 1)
      const waveScale = (nameEntryDone || rawEntry <= 0.72)
        ? 1
        : 1 + Math.sin(settleP * Math.PI) * 0.35

      ensureMask(W, H, dpr)
      mctx.clearRect(0, 0, mc.width, mc.height)
      mctx.save()
      mctx.scale(dpr, dpr)

      mctx.globalAlpha = bgNameAlpha
      mctx.globalCompositeOperation = 'source-over'
      mctx.save()
      mctx.translate((W - nameW) / 2 + nameW / 2, floatY + nameH / 2)
      mctx.scale(waveScale, waveScale)
      mctx.translate(-nameW / 2, -nameH / 2)
      mctx.drawImage(nameImg, 0, 0, nameW, nameH)
      mctx.restore()

      const bShiftY = nameEntryDone ? p * scaledH * 0.12 : 0
      const revE2   = nameEntryDone ? 1 : rawEntry > 0.72 ? easeOut(clamp((rawEntry - 0.72) / 0.28, 0, 1)) : 0

      if (revE2 > 0) {
        mctx.globalCompositeOperation = 'destination-out'
        mctx.globalAlpha = revE2
        mctx.drawImage(bottom, baseX, baseY - bShiftY, scaledW, scaledH)
      }
      mctx.restore()

      ctx.drawImage(mc, 0, 0, mc.width, mc.height, 0, 0, W, H)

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

      // ── BOOM EFFECTS (on top of everything) ──
      if (boomState.impactTriggered) {
        drawBoomEffects(ctx, W, H, now)
      }

      // Chromatic aberration on scroll entry (original)
      if (nameEntryDone && p < 0.25 && !boomState.impactTriggered) {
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

    // Agar image already cache mein hai toh onload fire nahi hoti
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

      {!isMobile && (
        <canvas ref={particleRef}
          style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', pointerEvents:'none', zIndex:1, mixBlendMode:'screen' }} />
      )}

      <canvas ref={canvasRef} id="heroCanvas" aria-hidden="true"
        style={{ position:'fixed', top:0, left:0, pointerEvents:'none', zIndex:2, willChange:'transform', transition:'filter 0.5s ease' }} />

      {isMobile && (
        <div style={{
          position:'absolute', inset:0, zIndex:0, pointerEvents:'none',
          background:'radial-gradient(ellipse 110% 65% at 25% 30%,rgba(0,220,255,0.18) 0%,transparent 60%), radial-gradient(ellipse 80% 70% at 75% 70%,rgba(168,85,247,0.15) 0%,transparent 60%)',
        }} />
      )}

      <div id="scrollSpacer" style={{ height:'20vh', pointerEvents:'none' }} />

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

      <div className="hero-lottie-right" style={{ position:'fixed', top:0, right:'-24px', width:'220px', height:'220px', zIndex:11, pointerEvents:'none', opacity:0, transition:'opacity 0.4s ease' }}>
        <lottie-player src="/lottie/heror.json" background="transparent" speed="1" loop autoplay />
      </div>

      <div className="scroll-hint" style={{ position:'fixed', bottom:'40px', left:'50%', transform:'translateX(-50%)', zIndex:15, display:'flex', flexDirection:'column', alignItems:'center', gap:'8px', pointerEvents:'none', opacity:0 }}>
        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.62rem', letterSpacing:'0.28em', color:'rgba(255,255,255,0.45)', textTransform:'uppercase' }}>Scroll</span>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px' }}>
          {[0, 150, 300].map(d => (
            <i key={d} className="fas fa-chevron-down" style={{ color:'rgba(0,229,255,0.7)', fontSize:'0.85rem', animation:`arrowBounce 1.5s ease-in-out ${d}ms infinite` }} />
          ))}
        </div>
      </div>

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