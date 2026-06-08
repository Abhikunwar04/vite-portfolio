import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const dotRef  = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    if (isTouchDevice) return

    const dot  = dotRef.current
    const ring = ringRef.current
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0, velX = 0, velY = 0
    const stiffness = 0.20, damping = 0.72

    const onMove = (e) => {
      mouseX = e.clientX; mouseY = e.clientY
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`
    }
    document.addEventListener('mousemove', onMove)

    let rafId
    function animateRing() {
      velX += (mouseX - ringX) * stiffness
      velY += (mouseY - ringY) * stiffness
      velX *= damping; velY *= damping
      ringX += velX;   ringY += velY
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`
      rafId = requestAnimationFrame(animateRing)
    }
    rafId = requestAnimationFrame(animateRing)

    const hoverEls = document.querySelectorAll('a, button, .skill, .project-card, .highlight')
    const addHover    = () => ring.classList.add('hovered')
    const removeHover = () => ring.classList.remove('hovered')
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', addHover)
      el.addEventListener('mouseleave', removeHover)
    })

    const onDown = () => ring.classList.add('click')
    const onUp   = () => ring.classList.remove('click')
    document.addEventListener('mousedown', onDown)
    document.addEventListener('mouseup',   onUp)

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('mouseup',   onUp)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <div className="cursor-dot"  ref={dotRef}  id="cursorDot"  aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} id="cursorRing" aria-hidden="true" />
    </>
  )
}
