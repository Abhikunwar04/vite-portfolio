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

   let wasInRange = false  // onMove ke bahar define karo
   let lastCx     = 0
   let lastCy     = mid 

    const bounce = () => {
      // koi gsap.set nahi — jahan string abhi hai wahan se hi bounce
      gsap.to(paths, {
        attr:      { d: flat() },
        duration:  2.2,
        ease:      'elastic.out(1.8, 0.04)',
        overwrite: true,
      })
    }
const onMove = (e) => {
  const rect  = svg.getBoundingClientRect()
  const svgW  = W()
  const mx    = e.clientX - rect.left
  const strY  = rect.top + mid
  const dy    = e.clientY - strY

  const maxDist = 300
  const dist    = Math.abs(dy)
  const pull    = Math.max(0, 1 - dist / maxDist)
  const inRange = dist < maxDist

  // range se abhi bahar gaya — usi position se bounce
  if (wasInRange && !inRange) {
    const cx = Math.max(0, Math.min(svgW, mx))
    const cy = mid + dy * 0.15  // last position ka hint — thoda bend
    gsap.set(paths, { attr: { d: `M 0 ${mid} Q ${cx} ${cy} ${svgW} ${mid}` } })
    gsap.to(paths, {
      attr:      { d: flat() },
      duration:  2.2,
      ease:      'elastic.out(1.8, 0.04)',
      overwrite: true,
      delay:     0.01,
    })
    wasInRange = false
    return
  }

  wasInRange = inRange

  if (!inRange) return

  const cx = Math.max(0, Math.min(svgW, mx))
  const cy = mid + dy * pull * 2.2

  gsap.to(paths, {
    attr:      { d: `M 0 ${mid} Q ${cx} ${cy} ${svgW} ${mid}` },
    duration:  0,
    overwrite: true,
  })
}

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

    let wasInRange = false
    let lastCx     = 0
    let lastCy     = mid   // last known bend — default flat

    const bounce = () => {
      // koi gsap.set nahi — jahan string abhi hai wahan se hi bounce
      gsap.to(paths, {
        attr:      { d: flat() },
        duration:  2.2,
        ease:      'elastic.out(1.8, 0.04)',
        overwrite: true,
      })
    }

    const onMove = (e) => {
      const rect  = svg.getBoundingClientRect()
      const svgW  = W()
      const mx    = e.clientX - rect.left
      const strY  = rect.top + mid
      const dy    = e.clientY - strY
      const dist  = Math.abs(dy)
      const pull  = Math.max(0, 1 - dist / 300)
      const inRange = dist < 300

      if (wasInRange && !inRange) {
        wasInRange = false
        bounce()
        return
      }

      wasInRange = inRange
      if (!inRange) return

      lastCx = Math.max(0, Math.min(svgW, mx))
      lastCy = mid + dy * pull * 2.2

      gsap.to(paths, {
        attr:      { d: `M 0 ${mid} Q ${lastCx} ${lastCy} ${svgW} ${mid}` },
        duration:  0,
        overwrite: true,
      })
    }

    const onLeave = () => {
      // gsap.set bilkul nahi — sirf bounce
      wasInRange = false
      bounce()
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
  }
}