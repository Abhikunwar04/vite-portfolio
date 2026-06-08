import { useEffect, useRef } from 'react'

/* ─── Exact same preloader logic as original script.js ─── */
export default function Preloader({ onDone }) {
  const canvasRef  = useRef(null)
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

    // Greetings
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

    // Scramble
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

    // Progress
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
          setTimeout(() => {
            const preloaderEl = document.getElementById('preloader-root')
            if (preloaderEl) preloaderEl.classList.add('hide')
            setTimeout(() => {
              matrixRunning = false
              window.scrollTo(0, 0)
              document.documentElement.scrollTop = 0
              document.body.scrollTop            = 0
              onDone()
            }, 700)
          }, 300)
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
        <div className="scanlines" />
        <div className="vignette" />

        <div ref={phase1Ref} id="phase1">
          <span className="greet" ref={greetRef} id="greetEl" />
        </div>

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
        </div>
      </div>
    </div>
  )
}
