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

   const onMove = (e) => {
  const rect  = svg.getBoundingClientRect()
  const svgW  = W()
  const mx    = e.clientX - rect.left
  const strY  = rect.top + mid
  const dy    = e.clientY - strY

  const maxDist = 300
  const dist    = Math.abs(dy)
  const pull    = Math.max(0, 1 - dist / maxDist)

  const cx = Math.max(0, Math.min(svgW, mx))
  const cy = mid + dy * pull * 2.2   // 4.5 → 2.2 (kam stretch)

  gsap.to(paths, {
    attr:      { d: `M 0 ${mid} Q ${cx} ${cy} ${svgW} ${mid}` },
    duration:  0,
    overwrite: true,
  })
}

const onLeave = (e) => {
  const rect  = svg.getBoundingClientRect()
  const svgW  = W()

  // cursor kahan tha jab gaya
  const mx    = e.clientX - rect.left
  const strY  = rect.top + mid
  const dy    = e.clientY - strY
  const dist  = Math.abs(dy)
  const pull  = Math.max(0, 1 - dist / 300)

  // jis position pe tha wahan se ek strong bend set karo
  const cx    = Math.max(0, Math.min(svgW, mx))
  const cy    = mid + dy * pull * 2.2

  // pehle us position pe snap karo (agar pehle se nahi tha)
  gsap.set(paths, {
    attr: { d: `M 0 ${mid} Q ${cx} ${cy} ${svgW} ${mid}` }
  })

  // phir flat pe elastic bounce
  gsap.to(paths, {
    attr:      { d: flat() },
    duration:  2.5,
    ease:      'elastic.out(1.8, 0.04)',
    overwrite: true,
    delay:     0.02,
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
      <path ref={glowRef} fill="none" stroke={color} strokeWidth="14" strokeOpacity="0.07" />
      <path ref={mainRef} fill="none" stroke={color} strokeWidth="1.5"
        filter={`drop-shadow(0 0 5px ${color})`} />
    </svg>
  )
}