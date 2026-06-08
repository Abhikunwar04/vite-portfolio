import { useRef, useEffect } from 'react'
import gsap from 'gsap'

export default function GuitarString({ color = '#00e5ff', height = 40, listenTo = null }) {
  const svgRef  = useRef(null)
  const mainRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    const svg  = svgRef.current
    const main = mainRef.current
    const glow = glowRef.current
    if (!svg || !main || !glow) return

    const mid   = height / 2
    const paths = [main, glow]

    const W    = () => svg.getBoundingClientRect().width
    const flat = () => `M 0 ${mid} Q ${W() / 2} ${mid} ${W()} ${mid}`

    gsap.set(paths, { attr: { d: flat() } })

    let animating = false

    const onMove = (e) => {
      const rect = svg.getBoundingClientRect()
      const mx   = e.clientX - rect.left
      const strY = rect.top + mid
      const dy   = e.clientY - strY
      const dist = Math.abs(dy)

      // 80px zone — bahar ho to release
      if (dist > 80) {
        if (animating) {
          animating = false
          gsap.to(paths, {
            attr:      { d: flat() },
            duration:  1.4,
            ease:      'elastic.out(1, 0.1)',
            overwrite: true,
          })
        }
        return
      }

      animating = true

      // EXACT BRANDIUM — control point mouse pe, duration:0 = instant
      const cx = Math.max(0, Math.min(W(), mx))
      const cy = mid + dy * (1 - dist / 80)

      gsap.to(paths, {
        attr:      { d: `M 0 ${mid} Q ${cx} ${cy} ${W()} ${mid}` },
        duration:  0,
        overwrite: true,
      })
    }

    const onLeave = () => {
      animating = false
      gsap.to(paths, {
        attr:      { d: flat() },
        duration:  1.4,
        ease:      'elastic.out(1, 0.1)',
        overwrite: true,
      })
    }

    const target = listenTo?.current ?? document
    target.addEventListener('mousemove', onMove)
    target.addEventListener('mouseleave', onLeave)

    const ro = new ResizeObserver(() => gsap.set(paths, { attr: { d: flat() } }))
    ro.observe(svg)

    return () => {
      target.removeEventListener('mousemove', onMove)
      target.removeEventListener('mouseleave', onLeave)
      ro.disconnect()
    }
  }, [height, listenTo])

  return (
    <svg ref={svgRef} width="100%" height={height}
      style={{ display: 'block', overflow: 'visible', cursor: 'default' }}>
      <path ref={glowRef} fill="none" stroke={color} strokeWidth="12" strokeOpacity="0.06" />
      <path ref={mainRef} fill="none" stroke={color} strokeWidth="1.5"
        filter={`drop-shadow(0 0 5px ${color})`} />
    </svg>
  )
}