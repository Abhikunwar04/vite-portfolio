import { useRef, useEffect } from 'react'
import gsap from 'gsap'

export default function GuitarString({ color = '#00e5ff', height = 32, maxBend = 55, listenTo = null }) {
  const svgRef  = useRef(null)
  const pathRef = useRef(null)

  useEffect(() => {
    const svg  = svgRef.current
    const path = pathRef.current
    if (!svg || !path) return

    // listenTo = parent section ka ref, warna document
    const target = listenTo?.current ?? document

    const W = () => svg.getBoundingClientRect().width
    const flatPath = () => {
      const w = W()
      return `M 0 ${height / 2} Q ${w / 2} ${height / 2} ${w} ${height / 2}`
    }

    gsap.set(path, { attr: { d: flatPath() } })

    let isResting = false

    const onMove = (e) => {
      const rect   = svg.getBoundingClientRect()
      const svgW   = rect.width
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      // string ka center Y (page mein)
      const stringCenterY = rect.top + height / 2

      // string se vertical distance
      const dy = e.clientY - stringCenterY

      // distance based falloff — jitna door utna kam bend
      const dist      = Math.abs(dy)
      const falloff   = Math.max(0, 1 - dist / 200)  // 200px tak feel hogi
      const bendAmt   = Math.max(-maxBend, Math.min(maxBend, dy * falloff * 1.8))

      // x clamp — string ke andar rakho
      const clampedX  = Math.max(20, Math.min(svgW - 20, mouseX))

      if (falloff < 0.01) {
        // bahut door hai — rest pe wapas
        if (!isResting) {
          isResting = true
          gsap.to(path, {
            attr:      { d: flatPath() },
            duration:  1.5,
            ease:      'elastic.out(1, 0.18)',
            overwrite: true,
          })
        }
        return
      }

      isResting = false

      gsap.to(path, {
        attr:      { d: `M 0 ${height / 2} Q ${clampedX} ${height / 2 + bendAmt} ${svgW} ${height / 2}` },
        duration:  0.38,          // follow smoothness — badhao to lazier
        ease:      'power2.out',
        overwrite: true,
      })
    }

    const onLeave = () => {
      isResting = true
      gsap.to(path, {
        attr:      { d: flatPath() },
        duration:  1.5,
        ease:      'elastic.out(1, 0.18)',
        overwrite: true,
      })
    }

    target.addEventListener('mousemove', onMove)
    target.addEventListener('mouseleave', onLeave)

    const ro = new ResizeObserver(() => gsap.set(path, { attr: { d: flatPath() } }))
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
      {/* glow layer */}
      <path
        ref={pathRef}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeOpacity="0.08"
        filter={`drop-shadow(0 0 6px ${color})`}
      />
      {/* main string */}
      <path
        ref={pathRef}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      />
    </svg>
  )
}