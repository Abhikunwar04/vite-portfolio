import { useEffect, useRef } from 'react'

export default function Preloader({ onDone }) {
  const canvasRef  = useRef(null)
  const boomRef    = useRef(null)
  const letsgoRef  = useRef(null)
  const phase1Ref  = useRef(null)
  const phase2Ref  = useRef(null)
  const greetRef   = useRef(null)
  const nameRef    = useRef(null)
  const glRRef     = useRef(null)
  const glGRef     = useRef(null)
  const fillRef    = useRef(null)
  const pctLRef    = useRef(null)
  const pctCRef    = useRef(null)
  const stTxtRef   = useRef(null)

  useEffect(() => {
    const mc   = canvasRef.current
    const c    = mc.getContext('2d')
    let PW, PH
    const CHARS    = 'アイウエオカキクケコ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&'
    const COL_SIZE = 16
    let drops      = []

    function preloaderResize() {
      const dpr      = window.devicePixelRatio || 1
      PW             = window.innerWidth
      PH             = window.innerHeight
      mc.width       = PW * dpr
      mc.height      = PH * dpr
      mc.style.width = PW + 'px'
      mc.style.height= PH + 'px'
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cols = Math.floor(PW / COL_SIZE)
      drops = []
      for (let i = 0; i < cols; i++)
        drops.push({ y: -(8 + Math.floor(Math.random() * 12)) - Math.random() * 50, len: 10 + Math.floor(Math.random() * 15) })
    }
    preloaderResize()
    window.addEventListener('resize', preloaderResize)

    let matrixRunning = true
    function drawMatrix() {
      if (!matrixRunning) return
      c.fillStyle = 'rgba(0,0,0,0.08)'
      c.fillRect(0, 0, PW, PH)
      drops.forEach((drop, i) => {
        for (let j = 1; j <= 6; j++) {
          const trailY = drop.y - j
          if (trailY < 0) continue
          c.fillStyle = `rgba(0,200,60,${(1 - j / 7) * 0.6})`
          c.font = "13px 'Share Tech Mono', monospace"
          c.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * COL_SIZE, trailY * COL_SIZE)
        }
        c.fillStyle = 'rgba(180,255,180,0.95)'
        c.font = "13px 'Share Tech Mono', monospace"
        c.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * COL_SIZE, drop.y * COL_SIZE)
        drop.y += 1
        if (drop.y * COL_SIZE > PH + drop.len * COL_SIZE) {
          drop.y   = -(drop.len + Math.random() * 20)
          drop.len = 10 + Math.floor(Math.random() * 15)
        }
      })
    }
    const matrixInterval = setInterval(() => { if (!matrixRunning) { clearInterval(matrixInterval); return } drawMatrix() }, 55)

    // ── Greetings ──
    const greetings = ['Hello','नमस्ते','Hola','Bonjour','Ciao','Olá','Print','Merhaba','Hello World','Hallo']
    const greetEl   = greetRef.current
    let gi = 0
    const per = 1800 / greetings.length

    function animateIn() {
      greetEl.style.transition = 'none'
      greetEl.style.opacity    = '0'
      greetEl.style.transform  = 'scale(0.85)'
      requestAnimationFrame(() => {
        greetEl.style.transition = '0.2s ease'
        greetEl.style.opacity    = '1'
        greetEl.style.transform  = 'scale(1)'
      })
    }
    function animateOut(cb) {
      greetEl.style.transition = '0.12s ease'
      greetEl.style.opacity    = '0'
      greetEl.style.transform  = 'scale(1.1)'
      setTimeout(cb, 130)
    }
    function runGreetings(callback) {
      greetEl.textContent = greetings[0]; animateIn()
      function next() {
        if (gi >= greetings.length - 1) { animateOut(callback); return }
        animateOut(() => { gi++; greetEl.textContent = greetings[gi]; animateIn(); setTimeout(next, per - 120) })
      }
      setTimeout(next, per - 120)
    }

    // ── Scramble ──
    const nameEl  = nameRef.current
    const glR     = glRRef.current
    const glG     = glGRef.current
    const FULL    = 'Loading...'
    const LETTERS = 'ABCDEFGHIJKLMNOPQRSTU,.VWXYZ0123456789'

    function scramble(callback) {
      let rev = 0, count = 0
      function loop() {
        let str = ''
        for (let i = 0; i < FULL.length; i++) {
          if (i < rev) str += FULL[i]
          else if (FULL[i] === ' ') str += ' '
          else str += LETTERS[Math.floor(Math.random() * LETTERS.length)]
        }
        nameEl.textContent = glR.textContent = glG.textContent = str
        count++
        if (count % 3 === 0 && rev < FULL.length) rev++
        if (rev < FULL.length) { setTimeout(loop, 45) }
        else { nameEl.textContent = glR.textContent = glG.textContent = FULL; if (callback) callback() }
      }
      loop()
    }

    function glitch() {
      let r = 0
      function g() {
        if (r >= 8) { glR.style.opacity = glG.style.opacity = 0; return }
        const dx = (Math.random() - 0.5) * 14
        const dy = (Math.random() - 0.5) * 5
        glR.style.opacity = 0.75; glG.style.opacity = 0.5
        glR.style.transform = `translate(${dx}px,${dy}px)`
        glG.style.transform = `translate(${-dx}px,${-dy}px)`
        r++; setTimeout(g, 30)
      }
      g()
    }

    // ── Progress ──
    const fill   = fillRef.current
    const pctL   = pctLRef.current
    const pctC   = pctCRef.current
    const stTxt  = stTxtRef.current
    const statuses = ['LOADING','PARSING DATA','BUILDING WORLD','ALMOST READY','COMPLETE']
    let si = 0
    function nextStatus() { if (si < statuses.length - 1) stTxt.textContent = statuses[++si] }

    function runProgress(duration, callback) {
      let progress = 0
      const interval = setInterval(() => {
        progress += Math.random() * 3.5 + 0.5
        if (progress >= 100) {
          progress = 100; clearInterval(interval); nextStatus()
          if (callback) setTimeout(callback, 200)
        }
        const p = Math.floor(progress)
        fill.style.width      = p + '%'
        pctL.textContent      = pctC.textContent = p + '%'
        if (p > 25 && si < 1) nextStatus()
        if (p > 55 && si < 2) nextStatus()
        if (p > 80 && si < 3) nextStatus()
      }, 50)
    }

    // ── BOOM Effect ──
    function triggerBoom(cx, cy, cb) {
      const boom = boomRef.current
      if (!boom) { cb && cb(); return }

      const bCtx = boom.getContext('2d')
      const dpr  = window.devicePixelRatio || 1
      boom.width       = PW * dpr
      boom.height      = PH * dpr
      boom.style.width = PW + 'px'
      boom.style.height= PH + 'px'
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      boom.style.display = 'block'

      const particles = []
      const COLORS = ['#00e5ff','#a855f7','#ffffff','#34d399','#f59e0b','#ff3c3c']
      for (let i = 0; i < 120; i++) {
        const angle = (Math.PI * 2 * i) / 120 + (Math.random() - 0.5) * 0.3
        const speed = 4 + Math.random() * 14
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 4 + 1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 0.6 + Math.random() * 0.4,
          maxLife: 0,
          trail: [],
          shape: Math.random() > 0.6 ? 'line' : 'circle',
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.3,
        })
        particles[particles.length - 1].maxLife = particles[particles.length - 1].life
      }

      const rings = [
        { delay: 0,    color: '#00e5ff', width: 3,   maxR: PW * 0.75 },
        { delay: 0.05, color: '#a855f7', width: 2,   maxR: PW * 0.65 },
        { delay: 0.12, color: '#ffffff', width: 1.5, maxR: PW * 0.55 },
        { delay: 0.20, color: '#34d399', width: 1,   maxR: PW * 0.45 },
        { delay: 0.30, color: '#00e5ff', width: 0.8, maxR: PW * 0.35 },
      ]

      const beams = Array.from({ length: 8 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 8,
        maxLength: Math.max(PW, PH) * 0.8,
        width: 1 + Math.random() * 2,
        color: i % 2 === 0 ? '#00e5ff' : '#a855f7',
        alpha: 0.9,
      }))

      let startTime = null
      const DURATION = 1800

      const eOut  = t => 1 - Math.pow(1 - t, 3)
      const eOutX = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t)

      function drawBoom(ts) {
        if (!startTime) startTime = ts
        const t = Math.min((ts - startTime) / DURATION, 1)
        bCtx.clearRect(0, 0, PW, PH)

        // Screen flash
        if (t < 0.15) {
          const fa = Math.sin((t / 0.15) * Math.PI) * 0.85
          const grd = bCtx.createRadialGradient(cx, cy, 0, cx, cy, PW * 0.6)
          grd.addColorStop(0,   `rgba(255,255,255,${fa})`)
          grd.addColorStop(0.3, `rgba(0,229,255,${fa * 0.7})`)
          grd.addColorStop(0.6, `rgba(168,85,247,${fa * 0.4})`)
          grd.addColorStop(1,   'rgba(0,0,0,0)')
          bCtx.fillStyle = grd
          bCtx.fillRect(0, 0, PW, PH)
        }

        // Ground shockwave
        if (t > 0.05 && t < 0.6) {
          const gt = (t - 0.05) / 0.55
          const gw = eOutX(gt) * PW * 1.2
          const ga = (1 - gt) * 0.5
          for (let li = 0; li < 5; li++) {
            const ly = cy + li * 6 - 12
            bCtx.save()
            bCtx.beginPath()
            bCtx.moveTo(cx - gw / 2, ly)
            bCtx.lineTo(cx + gw / 2, ly)
            bCtx.strokeStyle = li % 2 === 0
              ? `rgba(0,229,255,${ga * (1 - li * 0.15)})`
              : `rgba(168,85,247,${ga * 0.7 * (1 - li * 0.15)})`
            bCtx.lineWidth = 1.5 - li * 0.2
            bCtx.shadowColor = '#00e5ff'
            bCtx.shadowBlur = 15
            bCtx.stroke()
            bCtx.restore()
          }
        }

        // Energy beams
        if (t < 0.45) {
          const bt = t / 0.45
          beams.forEach(beam => {
            const len   = eOutX(bt) * beam.maxLength
            const alpha = Math.pow(1 - bt, 1.2) * beam.alpha
            if (alpha <= 0.01) return
            const ex = cx + Math.cos(beam.angle) * len
            const ey = cy + Math.sin(beam.angle) * len
            const grd = bCtx.createLinearGradient(cx, cy, ex, ey)
            const hex = Math.floor(alpha * 255).toString(16).padStart(2, '0')
            const hex2 = Math.floor(alpha * 0.5 * 255).toString(16).padStart(2, '0')
            grd.addColorStop(0,   `${beam.color}${hex}`)
            grd.addColorStop(0.4, `${beam.color}${hex2}`)
            grd.addColorStop(1,   `${beam.color}00`)
            bCtx.save()
            bCtx.beginPath()
            bCtx.moveTo(cx, cy)
            bCtx.lineTo(ex, ey)
            bCtx.strokeStyle = grd
            bCtx.lineWidth = beam.width * (1 - bt * 0.5)
            bCtx.shadowColor = beam.color
            bCtx.shadowBlur = 20
            bCtx.stroke()
            bCtx.restore()
          })
        }

        // Shockwave rings
        rings.forEach(ring => {
          const rt = Math.max(0, (t - ring.delay) / (1 - ring.delay + 0.01))
          if (rt <= 0 || rt >= 1) return
          const radius = eOut(rt) * ring.maxR
          const alpha  = Math.pow(1 - rt, 1.8) * 0.9
          bCtx.save()
          bCtx.beginPath()
          bCtx.arc(cx, cy, radius, 0, Math.PI * 2)
          bCtx.strokeStyle = ring.color
          bCtx.globalAlpha = alpha
          bCtx.lineWidth = ring.width * (1 + (1 - rt) * 2)
          bCtx.shadowColor = ring.color
          bCtx.shadowBlur = 40
          bCtx.stroke()
          bCtx.restore()
        })

        // Particles
        particles.forEach(p => {
          if (p.life <= 0) return
          p.life -= 0.016
          p.x += p.vx; p.y += p.vy
          p.vy += 0.25; p.vx *= 0.97
          p.rotation += p.rotSpeed
          const lifeRatio = Math.max(0, p.life / p.maxLife)
          const alpha = lifeRatio * lifeRatio

          p.trail.push({ x: p.x, y: p.y })
          if (p.trail.length > 8) p.trail.shift()

          if (p.trail.length > 2) {
            bCtx.save()
            bCtx.beginPath()
            bCtx.moveTo(p.trail[0].x, p.trail[0].y)
            p.trail.forEach(pt => bCtx.lineTo(pt.x, pt.y))
            bCtx.strokeStyle = p.color
            bCtx.globalAlpha = alpha * 0.4
            bCtx.lineWidth = p.size * 0.5
            bCtx.shadowColor = p.color
            bCtx.shadowBlur = 6
            bCtx.stroke()
            bCtx.restore()
          }

          bCtx.save()
          bCtx.globalAlpha = alpha
          bCtx.shadowColor = p.color
          bCtx.shadowBlur = p.size * 3
          if (p.shape === 'line') {
            bCtx.translate(p.x, p.y)
            bCtx.rotate(p.rotation)
            bCtx.beginPath()
            bCtx.moveTo(-p.size * 3, 0)
            bCtx.lineTo(p.size * 3, 0)
            bCtx.strokeStyle = p.color
            bCtx.lineWidth = p.size * 0.6
            bCtx.stroke()
          } else {
            bCtx.beginPath()
            bCtx.arc(p.x, p.y, p.size * lifeRatio, 0, Math.PI * 2)
            bCtx.fillStyle = p.color
            bCtx.fill()
          }
          bCtx.restore()
        })

        // Center glow
        if (t < 0.4) {
          const ct = t / 0.4
          const cr = (1 - eOut(ct)) * 80
          const ca = (1 - ct) * 0.9
          const cg = bCtx.createRadialGradient(cx, cy, 0, cx, cy, cr)
          cg.addColorStop(0,   `rgba(255,255,255,${ca})`)
          cg.addColorStop(0.5, `rgba(0,229,255,${ca * 0.6})`)
          cg.addColorStop(1,   'rgba(0,0,0,0)')
          bCtx.fillStyle = cg
          bCtx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2)
        }

        // Chromatic aberration
        if (t < 0.12) {
          const ca = (1 - t / 0.12) * 0.06
          bCtx.save()
          bCtx.globalCompositeOperation = 'screen'
          bCtx.fillStyle = `rgba(255,0,0,${ca})`; bCtx.fillRect(-3, 0, PW, PH)
          bCtx.fillStyle = `rgba(0,0,255,${ca})`; bCtx.fillRect(3, 0, PW, PH)
          bCtx.restore()
        }

        if (t < 1) requestAnimationFrame(drawBoom)
        else {
          boom.style.display = 'none'
          cb && cb()
        }
      }
      requestAnimationFrame(drawBoom)
    }

    // ── LetsGo ──
    function showLetsgo() {
      const letsgo = letsgoRef.current
      if (!letsgo) {
        // no image fallback
        window.__heroEntryDone = true
        onDone()
        setTimeout(() => {
          const el = document.getElementById('preloader-root')
          if (el) el.classList.add('hide')
          matrixRunning = false
        }, 700)
        return
      }

      letsgo.style.display    = 'block'
      letsgo.style.opacity    = '0'
      letsgo.style.transform  = 'translateY(-300px) scale(0.5)'
      letsgo.style.transition = 'none'
      letsgo.style.filter     = 'drop-shadow(0 0 40px rgba(0,229,255,0.6)) drop-shadow(0 0 80px rgba(168,85,247,0.4))'

      requestAnimationFrame(() => requestAnimationFrame(() => {
        // Slide down
        letsgo.style.transition = 'opacity 0.35s ease, transform 0.55s cubic-bezier(0.22,1,0.36,1)'
        letsgo.style.opacity    = '1'
        letsgo.style.transform  = 'translateY(0) scale(1)'

        setTimeout(() => {
          // Squash on land
          letsgo.style.transition = 'transform 0.08s cubic-bezier(0.36,0,0.66,-0.56)'
          letsgo.style.transform  = 'scaleX(1.18) scaleY(0.82)'

          setTimeout(() => {
            // Screen shake
            const root = document.getElementById('preloader-root')
            if (root) {
              let sf = 0
              const shakeIv = setInterval(() => {
                const dx = (Math.random() - 0.5) * 12
                const dy = (Math.random() - 0.5) * 8
                root.style.transform = `translate(${dx}px,${dy}px)`
                sf++
                if (sf > 10) { clearInterval(shakeIv); root.style.transform = 'none' }
              }, 30)
            }

            // Explode scale
            letsgo.style.transition = 'transform 0.3s cubic-bezier(0.34,1.7,0.64,1), filter 0.2s ease'
            letsgo.style.transform  = 'scale(1.3)'
            letsgo.style.filter     = 'drop-shadow(0 0 120px rgba(0,229,255,1)) drop-shadow(0 0 200px rgba(168,85,247,0.9)) brightness(2)'

            const rect = letsgo.getBoundingClientRect()
            const bx = rect.left + rect.width / 2
            const by = rect.top  + rect.height / 2

            // BOOM shuru — site bhi saath hi open
            triggerBoom(bx, by, () => {})

            // Site turant reveal
            window.__heroEntryDone = true
            onDone()

            // Preloader 1.8s baad hatao (boom duration)
            setTimeout(() => {
              const el = document.getElementById('preloader-root')
              if (el) el.classList.add('hide')
              matrixRunning = false
              window.scrollTo(0, 0)
            }, 1800)

            // Letsgo image fade
            setTimeout(() => {
              letsgo.style.transition = 'transform 0.35s ease, filter 0.4s ease'
              letsgo.style.transform  = 'scale(1)'
              letsgo.style.filter     = 'drop-shadow(0 0 40px rgba(0,229,255,0.5))'
            }, 300)
            setTimeout(() => {
              letsgo.style.transition = 'all 0.5s ease'
              letsgo.style.opacity    = '0'
              letsgo.style.transform  = 'scale(1.1) translateY(-20px)'
            }, 900)

          }, 80)
        }, 550)
      }))
    }

    // ── Sequence ──
    const phase1 = phase1Ref.current
    const phase2 = phase2Ref.current

    runGreetings(() => {
      phase1.style.transition = 'opacity 0.4s ease'
      phase1.style.opacity    = '0'
      setTimeout(() => {
        phase1.style.display = 'none'
        phase2.style.opacity = '1'
        scramble(() => { glitch(); setTimeout(glitch, 400) })
        runProgress(900, () => {
          showLetsgo()
        })
      }, 400)
    })

    return () => {
      matrixRunning = false
      window.removeEventListener('resize', preloaderResize)
    }
  }, [onDone])

  return (
    <div id="preloader-root" style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: '#000', transition: 'opacity 0.6s ease'
    }}>
      <div id="ld" style={{ position: 'relative', width: '100%', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <canvas ref={canvasRef} id="mc" style={{ position: 'absolute', inset: 0 }} />

        {/* Boom canvas — fullscreen, on top */}
        <canvas ref={boomRef} style={{ position: 'absolute', inset: 0, display: 'none', zIndex: 15, pointerEvents: 'none' }} />

        <div className="scanlines" />
        <div className="vignette" />

        {/* Phase 1: Greetings */}
        <div ref={phase1Ref} id="phase1">
          <span className="greet" ref={greetRef} id="greetEl" />
        </div>

        {/* Phase 2: Loading */}
        <div ref={phase2Ref} id="phase2" style={{ opacity: 0 }}>
          <div className="corner bl"><span className="sdot" /><span ref={stTxtRef} id="stTxt">LOADING</span></div>
          <div className="corner br" ref={pctCRef} id="pctC">00%</div>

          <div className="name">
            <span ref={nameRef} id="nm">ABHI KUNWAR</span>
            <span className="gl r" ref={glRRef} id="glR">ABHI KUNWAR</span>
            <span className="gl g" ref={glGRef} id="glG">ABHI KUNWAR</span>
          </div>

          <div className="under">
            <div className="ln l" />
            <span className="tag-line">Creative · Builder · Visionary</span>
            <div className="ln r" />
          </div>

          <div className="prog-wrap">
            <div className="prog-head">
              <span>LOADING PORTFOLIO</span>
              <span ref={pctLRef} id="pctL">0%</span>
            </div>
            <div className="prog-track">
              <div ref={fillRef} className="prog-fill" id="fill" />
            </div>
          </div>

          {/* LetsGo image — centered overlay */}
          <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20, pointerEvents: 'none' }}>
            <img
              ref={letsgoRef}
              src="/letsgo.png"
              alt="Let's Go"
              style={{
                display: 'none',
                maxWidth: 'min(480px, 80vw)',
                maxHeight: '35vh',
                objectFit: 'contain',
              }}
            />
          </div>
        </div>
      </div>

      <style>{`
        #preloader-root.hide { opacity: 0 !important; pointer-events: none; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
      `}</style>
    </div>
  )
}