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

    let isResting = false

    const onMove = (e) => {
  const rect          = svg.getBoundingClientRect()
  const svgW          = rect.width
  const mouseX        = e.clientX - rect.left
  const stringCenterY = rect.top + height / 2
  const dy            = e.clientY - stringCenterY

  // ── KEY CHANGE ──
  // sirf string ke bahut paas ho tab bend karo
  const distFromString = Math.abs(dy)
  const pullZone = 40  // px — itne andar aao tab hi string kheche

  if (distFromString > pullZone) {
    // door hai — agar abhi bend hua hai to release karo
    if (!isResting) {
      isResting = true
      gsap.to(paths, {
        attr:      { d: flatPath() },
        duration:  1.8,
        ease:      'elastic.out(1, 0.12)',
        overwrite: true,
      })
    }
    return
  }

  isResting = false

  // paas hai — proximity se smooth falloff
  const proximity = 1 - distFromString / pullZone  // 1 = string pe, 0 = edge pe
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
      gsap.to(paths, {
        attr:      { d: flatPath() },
        duration:  1.8,
        ease:      'elastic.out(1, 0.12)',
        overwrite: true,
      })
    }

    target.addEventListener('mousemove', onMove)
    target.addEventListener('mouseleave', onLeave)

    const ro = new ResizeObserver(() => gsap.set(paths, { attr: { d: flatPath() } }))
    ro.observe(svg)

    return () => {
      target.removeEventListener('mousemove', onMove)
      target.removeEventListener('mouseleave', onLeave)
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