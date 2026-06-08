import { useRef, useEffect } from 'react'
import gsap from 'gsap'

export default function GuitarString({ color = '#00e5ff', height = 28, maxBend = 50 }) {
  const svgRef  = useRef(null)
  const pathRef = useRef(null)

  useEffect(() => {
    const svg  = svgRef.current
    const path = pathRef.current
    if (!svg || !path) return

    // straight line — resting state
    const getFlat = () => {
      const W = svg.getBoundingClientRect().width
      return `M 0 ${height / 2} Q ${W / 2} ${height / 2} ${W} ${height / 2}`
    }

    // set initial flat path
    gsap.set(path, { attr: { d: getFlat() } })

    const onMove = (e) => {
      const rect = svg.getBoundingClientRect()
      const W    = rect.width
      const x    = e.clientX - rect.left
      const dy   = e.clientY - rect.top - height / 2

      // proximity falloff — far ho to kam bend
      const proximity  = Math.max(0, 1 - Math.abs(dy) / 60)
      const bendAmount = Math.max(-maxBend, Math.min(maxBend, dy * proximity * 2.2))

      const newPath = `M 0 ${height / 2} Q ${x} ${height / 2 + bendAmount} ${W} ${height / 2}`

      gsap.to(path, {
        attr:     { d: newPath },
        duration: 0.2,           // follow speed — badhao to slow
        ease:     'power3.out',
        overwrite: true,
      })
    }

    const onLeave = () => {
      const W = svg.getBoundingClientRect().width
      gsap.to(path, {
        attr:     { d: getFlat() },
        duration: 1.5,                    // spring back duration
        ease:     'elastic.out(1, 0.2)', // guitar string vibration
        overwrite: true,
      })
    }

    svg.addEventListener('mousemove', onMove)
    svg.addEventListener('mouseleave', onLeave)

    // resize handle
    const ro = new ResizeObserver(() => {
      gsap.set(path, { attr: { d: getFlat() } })
    })
    ro.observe(svg)

    return () => {
      svg.removeEventListener('mousemove', onMove)
      svg.removeEventListener('mouseleave', onLeave)
      ro.disconnect()
    }
  }, [height, maxBend])

  return (
    <svg
      ref={svgRef}
      width="100%"
      height={height}
      style={{ display: 'block', cursor: 'crosshair', overflow: 'visible' }}
    >
      <path
        ref={pathRef}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        filter={`drop-shadow(0 0 4px ${color})`}
      />
    </svg>
  )
}