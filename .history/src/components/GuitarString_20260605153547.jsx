import { useRef, useEffect } from 'react'
import gsap from 'gsap'

export default function GuitarString({ color = '#00e5ff', height = 32, maxBend = 55, listenTo = null }) {
  const svgRef  = useRef(null)
  const mainRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    const svg  = svgRef.current
    const main = mainRef.current
    const glow = glowRef.current
    if (!svg || !main || !glow) return

    const target = listenTo?.current ?? document

    const flatPath = () => {
      const w = svg.getBoundingClientRect().width
      return `M 0 ${height / 2} Q ${w / 2} ${height / 2} ${w} ${height / 2}`
    }

    const paths = [main, glow]
    gsap.set(paths, { attr: { d: flatPath() } })

    let isResting   = true
    let scrollWave  = null   // scroll wave tween
    let wavePhase   = 0      // wave animation phase
    let waveRAF     = null

    // ── SCROLL WAVE ──────────────────────────────────────
    let lastScroll  = window.scrollY
    let scrollVel   = 0
    let waveAmp     = 0      // current wave amplitude

    const animateWave = () => {
      const svgW = svg.getBoundingClientRect().width
      if (waveAmp < 0.5) {
        waveAmp = 0
        waveRAF = null
        gsap.set(paths, { attr: { d: flatPath() } })
        return
      }

      wavePhase += 0.09  // wave speed
      waveAmp   *= 0.96  // decay

      // quadratic bezier — control point oscillates
      const cx = svgW * 0.5 + Math.sin(wavePhase * 1.5) * svgW * 0.15
      const cy = height / 2 + Math.sin(wavePhase) * waveAmp

      const d = `M 0 ${height / 2} Q ${cx} ${cy} ${svgW} ${height / 2}`
      gsap.set(paths, { attr: { d } })

      waveRAF = requestAnimationFrame(animateWave)
    }

    const onScroll = () => {
      const currentScroll = window.scrollY
      const delta = Math.abs(currentScroll - lastScroll)
      lastScroll  = currentScroll

      // scroll speed se amplitude set karo
      waveAmp = Math.min(waveAmp + delta * 0.6, maxBend * 0.85)

      if (!waveRAF && !isResting === false) {
        // mouse pe koi action nahi — wave chalao
      }
      if (!waveRAF) {
        waveRAF = requestAnimationFrame(animateWave)
      }
    }

    // ── MOUSE MOVE ───────────────────────────────────────
    const onMove = (e) => {
      const rect          = svg.getBoundingClientRect()
      const svgW          = rect.width
      const mouseX        = e.clientX - rect.left
      const stringCenterY = rect.top + height / 2
      const dy            = e.clientY - stringCenterY

      const distFromString = Math.abs(dy)
      const pullZone       = 40

      if (distFromString > pullZone) {
        if (!isResting) {
          isResting = true
          // scroll wave cancel nahi karo — bas mouse release karo
          if (waveRAF) cancelAnimationFrame(waveRAF)
          waveRAF = null
          gsap.to(paths, {
            attr:      { d: flatPath() },
            duration:  1.8,
            ease:      'elastic.out(1, 0.12)',
            overwrite: true,
          })
        }
        return
      }

      // string ke paas hai — scroll wave rok ke mouse follow karo
      if (waveRAF) { cancelAnimationFrame(waveRAF); waveRAF = null }

      isResting = false
      const proximity = 1 - distFromString / pullZone
      const bendAmt   = Math.max(-maxBend, Math.min(maxBend, dy * proximity * 3.5))
      const clampedX  = Math.max(20, Math.min(svgW - 20, mouseX))

      gsap.to(paths, {
        attr:      { d: `M 0 ${height / 2} Q ${clampedX} ${height / 2 + bendAmt} ${svgW} ${height / 2}` },
        duration:  0.25,
        ease:      'power2.out',
        overwrite: true,
      })
    }

    const onLeave = () => {
      isResting = true
      if (waveRAF) { cancelAnimationFrame(waveRAF); waveRAF = null }
      gsap.to(paths, {
        attr:      { d: flatPath() },
        duration:  1.8,
        ease:      'elastic.out(1, 0.12)',
        overwrite: true,
      })
    }

    target.addEventListener('mousemove', onMove)
    target.addEventListener('mouseleave', onLeave)
    window.addEventListener('scroll',    onScroll, { passive: true })

    const ro = new ResizeObserver(() => gsap.set(paths, { attr: { d: flatPath() } }))
    ro.observe(svg)

    return () => {
      target.removeEventListener('mousemove', onMove)
      target.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('scroll',    onScroll)
      if (waveRAF) cancelAnimationFrame(waveRAF)
      ro.disconnect()
    }
  }, [height, maxBend, listenTo])

  return (
    <svg
      ref={svgRef}
      width="100%"
      height={height}
      style={{ display: 'block', overflow: 'visible', cursor: 'default' }}
    >
      <path ref={glowRef} fill="none" stroke={color} strokeWidth="10" strokeOpacity="0.07" />
      <path ref={mainRef} fill="none" stroke={color} strokeWidth="1.5"
        filter={`drop-shadow(0 0 3px ${color})`} />
    </svg>
  )
}