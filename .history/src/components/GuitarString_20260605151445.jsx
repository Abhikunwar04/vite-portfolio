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
      const falloff       = Math.max(0, 1 - Math.abs(dy) / 220)
      const bendAmt       = Math.max(-maxBend, Math.min(maxBend, dy * falloff * 2.0))
      const clampedX      = Math.max(20, Math.min(svgW - 20, mouseX))

      if (falloff < 0.01) {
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
      gsap.to(paths, {
        attr:      { d: `M 0 ${height / 2} Q ${clampedX} ${height / 2 + bendAmt} ${svgW} ${height / 2}` },
        duration:  0.38,
        ease:      'power2.out',
        overwrite: true,
      })
    }

    const onLeave = () => {
      isResting = true
      gsap.to(paths, {
        attr:      { d: flatPath() },
        duration:  1.8,
        ease:      'elastic.out(1, 0.18)',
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