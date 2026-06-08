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

  useEffect(() => {
    const mc = canvasRef.current
    const c  = mc.getContext('2d')
    let PW, PH
    const CHARS    = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*<>/\\'
    const COL_SIZE = 16
    let drops = []

    // ── Resize ──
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

    // ── Matrix draw ──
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
          if (drop.hue === 'green')  color = `rgba(0,${180 + Math.floor(Math.random()*60)},60,${(1 - j/9)*0.55})`
          else if (drop.hue === 'cyan')  color = `rgba(0,${180+Math.floor(Math.random()*60)},${200+Math.floor(Math.random()*55)},${(1-j/9)*0.45})`
          else color = `rgba(${140+Math.floor(Math.random()*80)},60,${200+Math.floor(Math.random()*55)},${(1-j/9)*0.4})`
          c.fillStyle = color
          c.font = `${11 + Math.floor(Math.random()*4)}px 'Share Tech Mono', monospace`
          c.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * COL_SIZE, ty * COL_SIZE)
        }
        if (drop.hue === 'green')  c.fillStyle = 'rgba(160,255,160,0.98)'
        else if (drop.hue === 'cyan')  c.fillStyle = 'rgba(0,240,255,0.95)'
        else c.fillStyle = 'rgba(200,130,255,0.92)'
        c.font = "bold 13px 'Share Tech Mono', monospace"
        c.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * COL_SIZE, drop.y * COL_SIZE)

        drop.y += drop.speed
        if (drop.y * COL_SIZE > PH + drop.len * COL_SIZE) {
          drop.y   = -(drop.len + Math.random() * 25)
          drop.len = 12 + Math.floor(Math.random() * 18)
          drop.speed = 0.6 + Math.random() * 0.8
          drop.hue = Math.random() < 0.7 ? 'green' : Math.random() < 0.5 ? 'cyan' : 'purple'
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
    const greetEl = greetRef.current
    let gi = 0
    const per = 1800 / greetings.length

    function animIn() {
      greetEl.style.transition = 'none'
      greetEl.style.opacity = '0'
      greetEl.style.transform = 'translateY(12px) scale(0.88)'
      requestAnimationFrame(() => {
        greetEl.style.transition = 'all 0.22s cubic-bezier(0.34,1.56,0.64,1)'
        greetEl.style.opacity = '1'
        greetEl.style.transform = 'translateY(0) scale(1)'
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
    const glR = glRRef.current
    const glG = glGRef.current
    const FULL = 'Loading...'
    const LETS = 'ABCDEFGHIJKLMNOPQRSTU,.VWXYZ0123456789!@#$'

    function scramble(cb) {
      let rev = 0, count = 0
      function loop() {
        let str = ''
        for (let i = 0; i < FULL.length; i++) {
          if (i < rev) str += FULL[i]
          else if (FULL[i] === ' ') str += ' '
          else str += LETS[Math.floor(Math.random() * LETS.length)]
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
          // Safe opacity reset — only touch glR/glG, not nameEl
          if (glR) glR.style.opacity = '0'
          if (glG) glG.style.opacity = '0'
          return
        }
        const dx = (Math.random() - 0.5) * 18, dy = (Math.random() - 0.5) * 6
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
    function nextStatus() { if (si < statuses.length - 1) stTxt.textContent = statuses[++si] }

    // FIX: letsgo shows ONLY after 100% — callback from runProgress fires showLetsgo
    function runProgress(cb) {
      let prog = 0
      const iv = setInterval(() => {
        prog += Math.random() * 3 + 0.8

        // Cap at 99 until we deliberately finish
        if (prog >= 99) prog = 99

        const p = Math.floor(prog)
        fill.style.width = p + '%'
        pctL.textContent = pctC.textContent = p + '%'
        if (p > 20 && si < 1) nextStatus()
        if (p > 40 && si < 2) nextStatus()
        if (p > 60 && si < 3) nextStatus()
        if (p > 82 && si < 4) nextStatus()
      }, 48)

      // After natural fill time (~3.5s), snap to 100 and fire cb
      setTimeout(() => {
        clearInterval(iv)
        fill.style.width = '100%'
        pctL.textContent = pctC.textContent = '100%'
        nextStatus() // COMPLETE
        // Small pause so user sees 100%, then trigger letsgo
        setTimeout(() => { cb && cb() }, 350)
      }, 3500)
    }

    // ── letsgo image entry — shown AFTER 100% ──
    const letsgo = letsgoRef.current
    function showLetsgo(cb) {
      if (!letsgo) { cb && cb(); return }

      // Make visible first
      letsgo.style.display = 'block'
      letsgo.style.opacity = '0'
      letsgo.style.transform = 'scale(0.7) translateY(30px)'
      letsgo.style.transition = 'none'

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          letsgo.style.transition = 'all 0.7s cubic-bezier(0.34,1.4,0.64,1)'
          letsgo.style.opacity = '1'
          letsgo.style.transform = 'scale(1) translateY(0)'

          // Hold then fade out
          setTimeout(() => {
            letsgo.style.transition = 'all 0.4s ease'
            letsgo.style.opacity = '0'
            letsgo.style.transform = 'scale(1.08) translateY(-20px)'
            setTimeout(() => {
              letsgo.style.display = 'none'
              cb && cb()
            }, 420)
          }, 950)
        })
      })
    }

    // ── Sequence ──
    const phase1 = phase1Ref.current
    const phase2 = phase2Ref.current

    // Step 1: Greetings cycle (phase1)
    runGreetings(() => {
      // Step 2: Transition to phase2 (loading screen)
      phase1.style.transition = 'opacity 0.4s ease'
      phase1.style.opacity = '0'
      setTimeout(() => {
        phase1.style.display = 'none'
        phase2.style.opacity = '1'
        // Start scramble + glitch animations
        scramble(() => { glitch(); setTimeout(glitch, 350) })
        // Step 3: Run progress bar — when 100% reached, show letsgo
        runProgress(() => {
          // Step 4: Show letsgo.png AFTER 100% complete
          showLetsgo(() => {
            // Step 5: Fade out entire preloader
            setTimeout(() => {
              const root = document.getElementById('preloader-root')
              if (root) root.classList.add('hide')
              setTimeout(() => {
                matrixRunning = false
                window.scrollTo(0, 0)
                document.documentElement.scrollTop = 0
                document.body.scrollTop = 0
                onDone()
              }, 700)
            }, 200)
          })
        })
      }, 420)
    })

    return () => {
      matrixRunning = false
      window.removeEventListener('resize', resize)
    }
  }, [onDone])

  return (
    <div id="preloader-root" style={{ position:'fixed', inset:0, zIndex:9999, background:'#000', transition:'opacity 0.6s ease' }}>
      <div style={{ position:'relative', width:'100%', height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
        <canvas ref={canvasRef} style={{ position:'absolute', inset:0 }} />

        {/* Scanlines overlay */}
        <div style={{
          position:'absolute', inset:0, pointerEvents:'none', zIndex:2,
          backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.18) 2px,rgba(0,0,0,0.18) 4px)',
        }} />
        {/* Vignette */}
        <div style={{
          position:'absolute', inset:0, pointerEvents:'none', zIndex:2,
          background:'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.85) 100%)',
        }} />
        {/* Top glow line */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:'linear-gradient(90deg,transparent,rgba(0,229,255,0.8),transparent)', zIndex:3 }} />
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'2px', background:'linear-gradient(90deg,transparent,rgba(0,229,255,0.4),transparent)', zIndex:3 }} />

        {/* Phase 1: Greetings only */}
        <div ref={phase1Ref} style={{ position:'relative', zIndex:10, display:'flex', flexDirection:'column', alignItems:'center', gap:'24px' }}>
          <span ref={greetRef} style={{
            fontFamily:"'Barlow Condensed',sans-serif",
            fontSize:'clamp(2.5rem,8vw,5.5rem)',
            fontWeight:900,
            letterSpacing:'0.04em',
            color:'transparent',
            background:'linear-gradient(135deg,#00e5ff,#a855f7,#34d399)',
            WebkitBackgroundClip:'text', backgroundClip:'text',
            filter:'drop-shadow(0 0 30px rgba(0,229,255,0.6))',
          }} />
        </div>

        {/* Phase 2: Loading screen with letsgo at bottom */}
        <div ref={phase2Ref} style={{ opacity:0, position:'relative', zIndex:10, width:'100%', maxWidth:'600px', padding:'0 24px', transition:'opacity 0.5s ease' }}>

          {/* Corner labels */}
          <div style={{ position:'fixed', bottom:'28px', left:'24px', display:'flex', alignItems:'center', gap:'8px' }}>
            <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#00e5ff', boxShadow:'0 0 10px #00e5ff', animation:'pulse 1.5s infinite' }} />
            <span ref={stTxtRef} style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'0.65rem', letterSpacing:'0.18em', color:'rgba(0,229,255,0.7)', textTransform:'uppercase' }}>INITIALIZING</span>
          </div>
          <div ref={pctCRef} style={{ position:'fixed', bottom:'28px', right:'24px', fontFamily:"'Share Tech Mono',monospace", fontSize:'0.65rem', letterSpacing:'0.15em', color:'rgba(0,229,255,0.6)' }}>00%</div>

          {/* Main loading text */}
          <div style={{ position:'relative', textAlign:'center', marginBottom:'12px' }}>
            <span ref={nameRef} style={{
              display:'block',
              fontFamily:"'Barlow Condensed',sans-serif",
              fontSize:'clamp(2.2rem,7vw,5rem)',
              fontWeight:900, letterSpacing:'0.12em', textTransform:'uppercase',
              color:'#fff',
              filter:'drop-shadow(0 0 20px rgba(0,229,255,0.4))',
            }} />
            <span ref={glRRef} style={{ position:'absolute', top:0, left:0, right:0, fontFamily:"'Barlow Condensed',sans-serif", fontSize:'clamp(2.2rem,7vw,5rem)', fontWeight:900, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(255,60,60,0.7)', opacity:0 }} />
            <span ref={glGRef} style={{ position:'absolute', top:0, left:0, right:0, fontFamily:"'Barlow Condensed',sans-serif", fontSize:'clamp(2.2rem,7vw,5rem)', fontWeight:900, letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(0,229,255,0.6)', opacity:0 }} />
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

          {/* letsgo image — CENTERED, shown after 100%, initially hidden */}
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
                filter:'drop-shadow(0 0 40px rgba(0,229,255,0.5)) drop-shadow(0 0 80px rgba(168,85,247,0.3))',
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