import { useRef, useEffect } from 'react'

export default function GuitarString({ color = '#00e5ff', width = 80, height = 20 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const DPR = window.devicePixelRatio || 1

    let W, H, bend = 0, bendX = 0.5, vel = 0
    let drawRAF = null, springRAF = null

    function resize() {
      W = canvas.offsetWidth
      H = canvas.offsetHeight
      canvas.width  = W * DPR
      canvas.height = H * DPR
      ctx.scale(DPR, DPR)
    }
    resize()

    function draw() {
      ctx.clearRect(0, 0, W, H)
      const midY = H / 2
      const bx = bendX * W
      const by = midY + bend
      ctx.beginPath()
      ctx.moveTo(0, midY)
      ctx.bezierCurveTo(bx - W * 0.28, by, bx + W * 0.28, by, W, midY)
      ctx.lineWidth   = 2
      ctx.strokeStyle = color
      ctx.shadowColor = color
      ctx.shadowBlur  = Math.abs(bend) > 0.5 ? 7 : 0
      ctx.stroke()
      ctx.shadowBlur  = 0
      drawRAF = requestAnimationFrame(draw)
    }
    draw()

    function springBack() {
      if (springRAF) cancelAnimationFrame(springRAF)
      function step() {
        const force = -0.2 * bend
        vel = (vel + force) * 0.68
        bend += vel
        if (Math.abs(bend) < 0.05 && Math.abs(vel) < 0.05) {
          bend = 0; vel = 0; return
        }
        springRAF = requestAnimationFrame(step)
      }
      step()
    }

    function onMove(e) {
      if (springRAF) cancelAnimationFrame(springRAF)
      const r  = canvas.getBoundingClientRect()
      bendX    = (e.clientX - r.left) / r.width
      const dy = e.clientY - r.top - r.height / 2
      // proximity falloff — closer to string center = more bend
      const proximity = Math.max(0, 1 - Math.abs(dy) / 40)
      bend = Math.max(-height * 1.6, Math.min(height * 1.6, dy * proximity * 0.85))
      vel  = 0
    }

    function onLeave() {
      vel = bend * 0.08
      springBack()
    }

    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(drawRAF)
      cancelAnimationFrame(springRAF)
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
    }
  }, [color, height])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width:       `${width}px`,
        height:      `${height}px`,
        display:     'block',
        cursor:      'crosshair',
        touchAction: 'none',
      }}
    />
  )
}