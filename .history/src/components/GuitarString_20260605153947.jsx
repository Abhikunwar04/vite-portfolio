import { useRef, useEffect } from 'react'
import gsap from 'gsap'

export default function GuitarString({ color = '#00e5ff', height = 32, maxBend = 60, listenTo = null }) {
  const svgRef  = useRef(null)
  const mainRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    const svg  = svgRef.current
    const main = mainRef.current
    const glow = glowRef.current
    if (!svg || !main || !glow) return

    const target = listenTo?.current ?? document
    const paths  = [main, glow]

    const flatPath = () => {
      const w = svg.getBoundingClientRect().width
      return `M 0 ${height / 2} Q ${w / 2} ${height / 2} ${w} ${height / 2}`
    }

    gsap.set(paths, { attr: { d: flatPath() } })

    const onMove = (e) => {
      const rect          = svg.getBoundingClientRect()
      const svgW          = rect.width
      const mouseX        = e.clientX - rect.left
      const stringCenterY = rect.top + height / 2
      const dy            = e.clientY - stringCenterY

      // vertical distance se falloff — door ho to bilkul nahi kheche
      const dist    = Math.abs(dy)
      const pullZone = 70   // px — itne andar aao tab pull hoga

      if (dist > pullZone) {
        return  // door hai — kuch mat karo, sirf mouse leave pe release hoga
      }

      // string ke paas hai — directly follow karo jaise brandium
      const proximity = 1 - dist / pullZone
      const bendAmt   = dy * proximity * 3.2
      const clampedX  = Math.max(10, Math.min(svgW - 10, mouseX))

      gsap.to(paths, {
        attr:      { d: `M 0 ${height / 2} Q ${clampedX} ${height / 2 + bendAmt} ${svgW} ${height / 2}` },
        duration:  0.15,             // bahut fast follow — almost instant
        ease:      'power3.out',
        overwrite: true,
      })
    }

    // mouse section se bahar jaaye tab release
    const onLeave = () => {
      gsap.to(paths, {
        attr:      { d: flatPath() },
        duration:  1.8,
        ease:      'elastic.out(1, 0.12)',
        overwrite: true,
      })
    }

    // mouse pull zone se bahar jaaye to bhi release
    // (mousemove mein return karte hain — isliye ek separate tracker chahiye)
    let wasInZone = false
    const onMoveTrack = (e) => {
      const rect          = svg.getBoundingClientRect()
      const stringCenterY = rect.top + height / 2
      const dy            = e.clientY - stringCenterY
      const inZone        = Math.abs(dy) <= 55

      if (wasInZone && !inZone) {
        // zone se bahar gaya — release karo
        gsap.to(paths, {
          attr:      { d: flatPath() },
          duration:  1.8,
          ease:      'elastic.out(1, 0.12)',
          overwrite: true,
        })
      }
      wasInZone = inZone
      onMove(e)
    }

    target.addEventListener('mousemove', onMoveTrack)
    target.addEventListener('mouseleave', onLeave)

    const ro = new ResizeObserver(() => gsap.set(paths, { attr: { d: flatPath() } }))
    ro.observe(svg)

    return () => {
      target.removeEventListener('mousemove', onMoveTrack)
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
      <path ref={glowRef} fill="none" stroke={color} strokeWidth="12" strokeOpacity="0.06" />
      <path ref={mainRef} fill="none" stroke={color} strokeWidth="1.5"
        filter={`drop-shadow(0 0 4px ${color})`} />
    </svg>
  )
}