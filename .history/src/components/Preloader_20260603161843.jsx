import { useEffect, useRef } from 'react'

export default function Preloader({ onDone }) {
  const canvasRef = useRef(null)
  const phase1Ref = useRef(null)
  const phase2Ref = useRef(null)
  const greetRef  = useRef(null)
  const nameRef   = useRef(null)
  const glRRef    = useRef(null)
  const glGRef    = useRef(null)
  const fillRef   = useRef(null)
  const pctLRef   = useRef(null)
  const pctCRef   = useRef(null)
  const stTxtRef  = useRef(null)
  const letsgoRef = useRef(null)
  const boomRef   = useRef(null)

  useEffect(() => {
    const mc = canvasRef.current
    const c  = mc.getContext('2d')
    let PW, PH
    const CHARS    = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*<>/\\'
    const COL_SIZE = 16
    let drops = []

    function resize() {
      const dpr = window.devicePixelRatio || 1
      PW = window.innerWidth; PH = window.innerHeight
      mc.width  = PW * dpr; mc.height = PH * dpr
      mc.style.width = PW + 'px'; mc.style.height = PH + 'px'
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cols = Math.floor(PW / COL_SIZE)
      drops = []
      for (let i = 0; i < cols; i++)
        drops.push({
          y:     -(8 + Math.floor(Math.random() * 20)) - Math.random() * 60,
          len:   12 + Math.floor(Math.random() * 18),
          speed: 0.6 + Math.random() * 0.8,
          hue:   Math.random() < 0.7 ? 'green' : Math.random() < 0.5 ? 'cyan' : 'purple',
        })
    }
    resize()
    window.addEventListener('resize', resize)

    let matrixRunning = true
    let frame = 0

    function drawMatrix() {
      if (!matrixRunning) return
      frame++
      c.fillStyle = 'rgba(0,0,0,0.09)'
      c.fillRect(0, 0, PW, PH)

      drops.forEach((drop, i) => {
        for (let j = 1; j <= 8; j++) {
          const ty = drop.y - j
          if (ty < 0) continue
          let color
          if (drop.hue === 'green')     color = `rgba(0,${180+Math.floor(Math.random()*60)},60,${(1-j/9)*0.55})`
          else if (drop.hue === 'cyan') color = `rgba(0,${180+Math.floor(Math.random()*60)},${200+Math.floor(Math.random()*55)},${(1-j/9)*0.45})`
          else                          color = `rgba(${140+Math.floor(Math.random()*80)},60,${200+Math.floor(Math.random()*55)},${(1-j/9)*0.4})`
          c.fillStyle = color
          c.font = `${11+Math.floor(Math.random()*4)}px 'Share Tech Mono', monospace`
          c.fillText(CHARS[Math.floor(Math.random()*CHARS.length)], i*COL_SIZE, ty*COL_SIZE)
        }
        if (drop.hue === 'green')      c.fillStyle = 'rgba(160,255,160,0.98)'
        else if (drop.hue === 'cyan')  c.fillStyle = 'rgba(0,240,255,0.95)'
        else                           c.fillStyle = 'rgba(200,130,255,0.92)'
        c.font = "bold 13px 'Share Tech Mono', monospace"
        c.fillText(CHARS[Math.floor(Math.random()*CHARS.length)], i*COL_SIZE, drop.y*COL_SIZE)

        drop.y += drop.speed
        if (drop.y * COL_SIZE > PH + drop.len * COL_SIZE) {
          drop.y   = -(drop.len + Math.random()*25)
          drop.len = 12 + Math.floor(Math.random()*18)
          drop.speed = 0.6 + Math.random()*0.8
          drop.hue = Math.random()<0.7 ? 'green' : Math.random()<0.5 ? 'cyan' : 'purple'
        }
      })

      if (frame % 3 === 0) {
        const scanY = (frame * 4) % PH
        c.fillStyle = 'rgba(0,255,120,0.015)'
        c.fillRect(0, scanY, PW, 2)
      }
    }
    const matrixInterval = setInterval(() => { if (!matrixRunning) { clearInterval(matrixInterval); return } drawMatrix() }, 45)

    // ── Greetings ──
    const greetings = ['Hello','नमस्ते','Hola','Bonjour','Ciao','Olá','Merhaba','こんにちは','안녕하세요','Hallo']
    const GLITCH_CHARS = '!<>-_\\/[]{}=+*^?#@$%&'
    const greetEl = greetRef.current
    let gi = 0
    const per = 1800 / greetings.length

    function animIn() {
      greetEl.style.transition = 'none'
      greetEl.style.opacity = '0'
      greetEl.style.transform = 'translateY(14px) scale(0.86)'
      greetEl.style.filter = 'blur(6px) brightness(2)'
      requestAnimationFrame(() => {
        greetEl.style.transition = 'all 0.24s cubic-bezier(0.34,1.56,0.64,1)'
        greetEl.style.opacity = '1'
        greetEl.style.transform = 'translateY(0) scale(1)'
        greetEl.style.filter = 'none'
        setTimeout(() => {
          greetEl.style.filter = 'drop-shadow(3px 0 0 rgba(255,0,60,0.85)) drop-shadow(-3px 0 0 rgba(0,229,255,0.85))'
          const orig = greetEl.textContent
          let t = 0
          const iv = setInterval(() => {
            greetEl.textContent = orig.split('').map(ch =>
              ch === ' ' ? ' ' : Math.random() > 0.5 ? GLITCH_CHARS[Math.floor(Math.random()*GLITCH_CHARS.length)] : ch
            ).join('')
            t++
            if (t > 4) { clearInterval(iv); greetEl.textContent = orig; greetEl.style.filter = 'none' }
          }, 30)
        }, 120)
      })
    }

    function animOut(cb) {
      greetEl.style.transition = 'all 0.14s ease'
      greetEl.style.opacity = '0'
      greetEl.style.transform = 'translateY(-10px) scale(1.08)'
      setTimeout(cb, 140)
    }

    function runGreetings(cb) {
      greetEl.textContent = greetings[0]; animIn()
      function next() {
        if (gi >= greetings.length - 1) { animOut(cb); return }
        animOut(() => { gi++; greetEl.textContent = greetings[gi]; animIn(); setTimeout(next, per - 140) })
      }
      setTimeout(next, per - 140)
    }

    // ── Scramble ──
    const nameEl = nameRef.current
    const glR    = glRRef.current
    const glG    = glGRef.current
    const FULL   = 'Loading...'
    const LETS   = 'ABCDEFGHIJKLMNOPQRSTU,.VWXYZ0123456789!@#$'

    function scramble(cb) {
      let rev = 0, count = 0
      function loop() {
        let str = ''
        for (let i = 0; i < FULL.length; i++) {
          if (i < rev)              str += FULL[i]
          else if (FULL[i] === ' ') str += ' '
          else str += LETS[Math.floor(Math.random()*LETS.length)]
        }
        nameEl.textContent = glR.textContent = glG.textContent = str
        count++
        if (count % 3 === 0 && rev < FULL.length) rev++
        if (rev < FULL.length) setTimeout(loop, 40)
        else { nameEl.textContent = glR.textContent = glG.textContent = FULL; cb && cb() }
      }
      loop()
    }

    function glitch() {
      let r = 0
      function g() {
        if (r >= 10) {
          if (glR) glR.style.opacity = '0'
          if (glG) glG.style.opacity = '0'
          return
        }
        const dx = (Math.random()-0.5)*18, dy = (Math.random()-0.5)*6
        if (glR) { glR.style.opacity = '0.8'; glR.style.transform = `translate(${dx}px,${dy}px)` }
        if (glG) { glG.style.opacity = '0.55'; glG.style.transform = `translate(${-dx}px,${-dy}px)` }
        r++; setTimeout(g, 28)
      }
      g()
    }

    // ── Progress ──
    const fill  = fillRef.current
    const pctL  = pctLRef.current
    const pctC  = pctCRef.current
    const stTxt = stTxtRef.current
    const statuses = ['INITIALIZING','LOADING ASSETS','PARSING DATA','BUILDING WORLD','ALMOST READY','COMPLETE']
    let si = 0
    function nextStatus() { if (si < statuses.length-1) stTxt.textContent = statuses[++si] }

    function runProgress(cb) {
      let prog = 0
      const iv = setInterval(() => {
        prog += Math.random()*3 + 0.8
        if (prog >= 99) prog = 99
        const p = Math.floor(prog)
        fill.style.width = p + '%'
        pctL.textContent = pctC.textContent = p + '%'
        if (p > 20 && si < 1) nextStatus()
        if (p > 40 && si < 2) nextStatus()
        if (p > 60 && si < 3) nextStatus()
        if (p > 82 && si < 4) nextStatus()
      }, 48)

      setTimeout(() => {
        clearInterval(iv)
        fill.style.width = '100%'
        pctL.textContent = pctC.textContent = '100%'
        nextStatus()
        setTimeout(() => { cb && cb() }, 350)
      }, 3500)
    }

    // ── MEGA BOOM on canvas ──
    function triggerMegaBoom(cx, cy, cb) {
      const boom = boomRef.current
      if (!boom) { cb && cb(); return }

      const bCtx = boom.getContext('2d')
      const dpr  = window.devicePixelRatio || 1
      boom.width  = PW * dpr; boom.height = PH * dpr
      boom.style.width = PW + 'px'; boom.style.height = PH + 'px'
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      boom.style.display = 'block'

      // Particles burst
      const particles = []
      const COLORS = ['#00e5ff','#a855f7','#ffffff','#34d399','#f59e0b','#ff3c3c']
      for (let i = 0; i < 120; i++) {
        const angle  = (Math.PI * 2 * i) / 120 + (Math.random() - 0.5) * 0.3
        const speed  = 4 + Math.random() * 14
        const size   = Math.random() * 4 + 1
        const color  = COLORS[Math.floor(Math.random() * COLORS.length)]
        const life   = 0.6 + Math.random() * 0.4
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size, color, life, maxLife: life,
          trail: [],
          shape: Math.random() > 0.6 ? 'line' : 'circle',
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.3,
        })
      }

      // Shockwave rings data
      const rings = [
        { delay: 0,    color: '#00e5ff', width: 3,   maxR: PW * 0.75 },
        { delay: 0.05, color: '#a855f7', width: 2,   maxR: PW * 0.65 },
        { delay: 0.12, color: '#ffffff', width: 1.5, maxR: PW * 0.55 },
        { delay: 0.20, color: '#34d399', width: 1,   maxR: PW * 0.45 },
        { delay: 0.30, color: '#00e5ff', width: 0.8, maxR: PW * 0.35 },
      ]

      // Energy beams (8 directional)
      const beams = Array.from({ length: 8 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 8,
        length: 0,
        maxLength: Math.max(PW, PH) * 0.8,
        width: 1 + Math.random() * 2,
        color: i % 2 === 0 ? '#00e5ff' : '#a855f7',
        alpha: 0.9,
      }))

      let startTime = null
      const DURATION = 1800 // ms

      function easeOut(t) { return 1 - Math.pow(1 - t, 3) }
      function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t) }

      function drawBoom(ts) {
        if (!startTime) startTime = ts
        const elapsed = ts - startTime
        const t = Math.min(elapsed / DURATION, 1)

        bCtx.clearRect(0, 0, PW, PH)

        // ── Screen flash (0–0.15) ──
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

        // ── Ground shockwave (horizontal ripple at cy) ──
        if (t > 0.05 && t < 0.6) {
          const gt = (t - 0.05) / 0.55
          const gw = easeOutExpo(gt) * PW * 1.2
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

        // ── Energy beams ──
        if (t < 0.45) {
          const bt = t / 0.45
          beams.forEach(beam => {
            const len = easeOutExpo(bt) * beam.maxLength
            const alpha = Math.pow(1 - bt, 1.2) * beam.alpha
            if (alpha <= 0.01) return
            const ex = cx + Math.cos(beam.angle) * len
            const ey = cy + Math.sin(beam.angle) * len
            const grd = bCtx.createLinearGradient(cx, cy, ex, ey)
            grd.addColorStop(0,   `${beam.color}${Math.floor(alpha * 255).toString(16).padStart(2,'0')}`)
            grd.addColorStop(0.4, `${beam.color}${Math.floor(alpha * 0.5 * 255).toString(16).padStart(2,'0')}`)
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

        // ── Shockwave rings ──
        rings.forEach(ring => {
          const rt = Math.max(0, (t - ring.delay) / (1 - ring.delay + 0.01))
          if (rt <= 0 || rt >= 1) return
          const radius = easeOut(rt) * ring.maxR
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

        // ── Particles ──
        particles.forEach(p => {
          if (p.life <= 0) return
          p.life -= 0.016
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.25 // gravity
          p.vx *= 0.97
          p.rotation += p.rotSpeed

          const lifeRatio = Math.max(0, p.life / p.maxLife)
          const alpha = lifeRatio * lifeRatio

          // Trail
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

        // ── Center glow core ──
        if (t < 0.4) {
          const ct = t / 0.4
          const cr = (1 - easeOut(ct)) * 80
          const ca = (1 - ct) * 0.9
          const cg = bCtx.createRadialGradient(cx, cy, 0, cx, cy, cr)
          cg.addColorStop(0,   `rgba(255,255,255,${ca})`)
          cg.addColorStop(0.5, `rgba(0,229,255,${ca * 0.6})`)
          cg.addColorStop(1,   'rgba(0,0,0,0)')
          bCtx.fillStyle = cg
          bCtx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2)
        }

        // ── Chromatic aberration overlay ──
        if (t < 0.12) {
          const ca = (1 - t / 0.12) * 0.06
          bCtx.save()
          bCtx.globalCompositeOperation = 'screen'
          bCtx.fillStyle = `rgba(255,0,0,${ca})`
          bCtx.fillRect(-3, 0, PW, PH)
          bCtx.fillStyle = `rgba(0,0,255,${ca})`
          bCtx.fillRect(3, 0, PW, PH)
          bCtx.restore()
        }

        if (t < 1) {
          requestAnimationFrame(drawBoom)
        } else {
          boom.style.display = 'none'
          cb && cb()
        }
      }

      requestAnimationFrame(drawBoom)
    }

    // ── LetsGo: slide from top → land center → BOOM → site open ──
    const letsgo = letsgoRef.current

    function showLetsgo() {
      if (!letsgo) {
        const root2 = document.getElementById('preloader-root')
        if (root2) root2.classList.add('hide')
        setTimeout(() => { matrixRunning = false; onDone() }, 700)
        return
      }

      letsgo.style.display    = 'block'
      letsgo.style.opacity    = '0'
      letsgo.style.transform  = 'translateY(-200px) scale(0.6)'
      letsgo.style.filter     = 'drop-shadow(0 0 40px rgba(0,229,255,0.6)) drop-shadow(0 0 80px rgba(168,85,247,0.4))'
      letsgo.style.transition = 'none'

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // Slide down fast
          letsgo.style.transition = 'opacity 0.35s ease, transform 0.55s cubic-bezier(0.22,1,0.36,1)'
          letsgo.style.opacity    = '1'
          letsgo.style.transform  = 'translateY(0) scale(1)'

          // On landing — squash + MEGA BOOM
          setTimeout(() => {
            // Squash
            letsgo.style.transition = 'transform 0.08s cubic-bezier(0.36,0,0.66,-0.56)'
            letsgo.style.transform  = 'scaleX(1.18) scaleY(0.82)'

            setTimeout(() => {
              // Screen shake
              const root = document.getElementById('preloader-root')
              if (root) {
                root.style.transition = 'none'
                let shakeFrame = 0
                const shakeIv = setInterval(() => {
                  const dx = (Math.random() - 0.5) * 12
                  const dy = (Math.random() - 0.5) * 8
                  root.style.transform = `translate(${dx}px,${dy}px)`
                  shakeFrame++
                  if (shakeFrame > 10) {
                    clearInterval(shakeIv)
                    root.style.transform = 'none'
                  }
                }, 30)
              }

              // Explode image
              letsgo.style.transition = 'transform 0.3s cubic-bezier(0.34,1.7,0.64,1), filter 0.2s ease, opacity 0.15s ease'
              letsgo.style.transform  = 'scale(1.3)'
              letsgo.style.filter     = 'drop-shadow(0 0 120px rgba(0,229,255,1)) drop-shadow(0 0 200px rgba(168,85,247,0.9)) brightness(2)'

              // Get position of letsgo image for boom origin
              const rect = letsgo.getBoundingClientRect()
              const bx = rect.left + rect.width / 2
              const by = rect.top + rect.height / 2

              // Trigger MEGA BOOM
              triggerMegaBoom(bx, by, () => {
                const root2 = document.getElementById('preloader-root')
                if (root2) root2.classList.add('hide')
                setTimeout(() => {
                  matrixRunning = false
                  window.scrollTo(0, 0)
                  document.documentElement.scrollTop = 0
                  document.body.scrollTop = 0
                  window.__heroEntryDone = true  // Hero skip kare entry animation
                  onDone()
                }, 700)
              })

              // Letsgo image settle then fade
              setTimeout(() => {
                letsgo.style.transition = 'transform 0.35s cubic-bezier(0.34,1.2,0.64,1), filter 0.4s ease'
                letsgo.style.transform  = 'scale(1)'
                letsgo.style.filter     = 'drop-shadow(0 0 40px rgba(0,229,255,0.5)) drop-shadow(0 0 80px rgba(168,85,247,0.3))'
              }, 300)

              setTimeout(() => {
                letsgo.style.transition = 'all 0.5s ease'
                letsgo.style.opacity    = '0'
                letsgo.style.transform  = 'scale(1.1) translateY(-20px)'
              }, 1000)

            }, 80)
          }, 550)
        })
      })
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
        scramble(() => { glitch(); setTimeout(glitch, 350) })

        runProgress(() => {
          showLetsgo()
        })
      }, 420)
    })

    return () => {
      matrixRunning = false
      window.removeEventListener('resize', resize)
    }
  }, [onDone])

  return (
    <div id="preloader-root" style={{ position:'fixed', inset:0, zIndex:9999, background:'#000', transition:'opacity 0.7s ease' }}>
      <div style={{ position:'relative', width:'100%', height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
        <canvas ref={canvasRef} style={{ position:'absolute', inset:0 }} />

        {/* Boom canvas — full screen, on top */}
        <canvas ref={boomRef} style={{ position:'absolute', inset:0, display:'none', zIndex:15, pointerEvents:'none' }} />

        {/* Scanlines */}
        <div style={{
          position:'absolute', inset:0, pointerEvents:'none', zIndex:2,
          backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.18) 2px,rgba(0,0,0,0.18) 4px)',
        }} />
        {/* Vignette */}
        <div style={{
          position:'absolute', inset:0, pointerEvents:'none', zIndex:2,
          background:'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.85) 100%)',
        }} />
        {/* Top/bottom glow lines */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:'linear-gradient(90deg,transparent,rgba(0,229,255,0.8),transparent)', zIndex:3 }} />
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'2px', background:'linear-gradient(90deg,transparent,rgba(0,229,255,0.4),transparent)', zIndex:3 }} />

        {/* Phase 1: Greetings — properly centered */}
        <div
          ref={phase1Ref}
          style={{
            position:'absolute',
            top:0, left:0, right:0, bottom:0,
            zIndex:10,
            display:'flex',
            flexDirection:'column',
            alignItems:'center',
            justifyContent:'center',
          }}
        >
          <span ref={greetRef} style={{
            fontFamily:"'Barlow Condensed',sans-serif",
            fontSize:'clamp(2.5rem,8vw,5.5rem)',
            fontWeight:900,
            letterSpacing:'0.12em',
            color:'#ffffff',
            textShadow:'0 0 20px rgba(255,255,255,0.8), 0 0 50px rgba(0,229,255,0.5), 0 0 100px rgba(168,85,247,0.3)',
            textTransform:'uppercase',
            display:'block',
            textAlign:'center',
            whiteSpace:'nowrap',
          }} />
        </div>

        {/* Phase 2: Loading screen */}
        <div ref={phase2Ref} style={{ opacity:0, position:'relative', zIndex:10, width:'100%', maxWidth:'600px', padding:'0 24px', transition:'opacity 0.5s ease' }}>

          {/* Status bottom-left */}
          <div style={{ position:'fixed', bottom:'28px', left:'24px', display:'flex', alignItems:'center', gap:'8px' }}>
            <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#00e5ff', boxShadow:'0 0 10px #00e5ff', animation:'pulse 1.5s infinite' }} />
            <span ref={stTxtRef} style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.65rem', letterSpacing:'0.18em', color:'rgba(0,229,255,0.7)', textTransform:'uppercase' }}>INITIALIZING</span>
          </div>
          {/* Percent bottom-right */}
          <div ref={pctCRef} style={{ position:'fixed', bottom:'28px', right:'24px', fontFamily:"'Share Tech Mono',monospace", fontSize:'0.65rem', letterSpacing:'0.15em', color:'rgba(0,229,255,0.6)' }}>00%</div>

          {/* Scramble text */}
          <div style={{ position:'relative', textAlign:'center', marginBottom:'12px' }}>
            <span ref={nameRef} style={{
              display:'block',
              fontFamily:"'Barlow Condensed',sans-serif",
              fontSize:'clamp(2.2rem,7vw,5rem)',
              fontWeight:900, letterSpacing:'0.12em', textTransform:'uppercase',
              color:'#fff',
              filter:'drop-shadow(0 0 20px rgba(0,229,255,0.4))',
            }} />
            <span ref={glRRef} style={{ position:'absolute', top:0, left:0, right:0, fontFamily:"'Barlow Condensed',sans-serif", fontSize:'clamp(2.2rem,7vw,5rem)', fontWeight:900, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(255,60,60,0.7)', opacity:0, pointerEvents:'none' }} />
            <span ref={glGRef} style={{ position:'absolute', top:0, left:0, right:0, fontFamily:"'Barlow Condensed',sans-serif", fontSize:'clamp(2.2rem,7vw,5rem)', fontWeight:900, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(0,229,255,0.6)', opacity:0, pointerEvents:'none' }} />
          </div>

          {/* Tagline */}
          <div style={{ display:'flex', alignItems:'center', gap:'12px', justifyContent:'center', marginBottom:'36px' }}>
            <div style={{ flex:1, height:'1px', background:'linear-gradient(90deg,transparent,rgba(0,229,255,0.3))' }} />
            <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.65rem', letterSpacing:'0.22em', color:'rgba(255,255,255,0.35)', textTransform:'uppercase', whiteSpace:'nowrap' }}>Creative · Builder · Visionary</span>
            <div style={{ flex:1, height:'1px', background:'linear-gradient(90deg,rgba(0,229,255,0.3),transparent)' }} />
          </div>

          {/* Progress bar */}
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.58rem', letterSpacing:'0.18em', color:'rgba(255,255,255,0.3)', textTransform:'uppercase' }}>LOADING PORTFOLIO</span>
              <span ref={pctLRef} style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.58rem', letterSpacing:'0.12em', color:'rgba(0,229,255,0.7)' }}>0%</span>
            </div>
            <div style={{ height:'2px', background:'rgba(255,255,255,0.06)', borderRadius:'2px', overflow:'hidden', position:'relative' }}>
              <div style={{ position:'absolute', inset:0, background:'rgba(0,229,255,0.04)' }} />
              <div ref={fillRef} style={{
                height:'100%', width:'0%', borderRadius:'2px',
                background:'linear-gradient(90deg,#00e5ff,#a855f7)',
                boxShadow:'0 0 12px rgba(0,229,255,0.8), 0 0 24px rgba(0,229,255,0.4)',
                transition:'width 0.15s ease',
                position:'relative',
              }}>
                <div style={{ position:'absolute', right:0, top:'-4px', width:'20px', height:'10px', background:'radial-gradient(ellipse,rgba(255,255,255,0.9),transparent)', borderRadius:'50%' }} />
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'6px' }}>
              {[0,25,50,75,100].map(n => (
                <span key={n} style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.45rem', color:'rgba(255,255,255,0.18)', letterSpacing:'0.05em' }}>{n}</span>
              ))}
            </div>
          </div>

          {/* LetsGo — centered overlay */}
          <div style={{ position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', zIndex:20, pointerEvents:'none' }}>
            <img
              ref={letsgoRef}
              src="/letsgo.png"
              alt="Let's Go"
              style={{
                display:'none',
                maxWidth:'min(480px,80vw)',
                maxHeight:'35vh',
                objectFit:'contain',
              }}
            />
          </div>
        </div>
      </div>

      <style>{`
        #preloader-root.hide { opacity: 0 !important; pointer-events: none; }
        @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:0.3;} }
      `}</style>
    </div>
  )
}