import { useRef, useEffect } from 'react'

export default function GuitarString({ color = '#00e5ff', height = 28, maxBend = 35 }) {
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
    window.addEventListener('resize', resize)

    function draw() {
      ctx.clearRect(0, 0, W, H)
      const midY = H / 2
      const bx   = bendX * W
      const by   = midY + bend

      // main string
      ctx.beginPath()
      ctx.moveTo(0, midY)
      ctx.bezierCurveTo(bx - W * 0.3, by, bx + W * 0.3, by, W, midY)
      ctx.lineWidth   = 1.5
      ctx.strokeStyle = color
      ctx.stroke()

      // glow layer 1
      if (Math.abs(bend) > 1) {
        ctx.beginPath()
        ctx.moveTo(0, midY)
        ctx.bezierCurveTo(bx - W * 0.3, by, bx + W * 0.3, by, W, midY)
        ctx.lineWidth   = 6
        ctx.strokeStyle = color.replace(')', ', 0.18)').replace('rgb(', 'rgba(').replace('#', 'rgba(').includes('rgba') 
          ? color 
          : color
        ctx.globalAlpha = 0.18
        ctx.stroke()
        ctx.globalAlpha = 1

        // glow layer 2 — wider bloom
        ctx.beginPath()
        ctx.moveTo(0, midY)
        ctx.bezierCurveTo(bx - W * 0.3, by, bx + W * 0.3, by, W, midY)
        ctx.lineWidth   = 14
        ctx.globalAlpha = 0.07
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      drawRAF = requestAnimationFrame(draw)
    }
    draw()

    function springBack() {
      if (springRAF) cancelAnimationFrame(springRAF)
      function step() {
        const force = -0.22 * bend
        vel = (vel + force) * 0.62   // lower damping = zyada vibration
        bend += vel
        if (Math.abs(bend) < 0.04 && Math.abs(vel) < 0.04) {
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
      const proximity = Math.max(0, 1 - Math.abs(dy) / 50)
      bend = Math.max(-maxBend, Math.min(maxBend, dy * proximity * 2.4))
      vel  = 0
    }

    function onLeave() {
      vel = bend * 0.12   // release pe initial velocity zyada = stronger pluck
      springBack()
    }

    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(drawRAF)
      cancelAnimationFrame(springRAF)
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('resize', resize)
    }
  }, [color, height, maxBend])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width:       '100%',      // ← full width
        height:      `${height}px`,
        display:     'block',
        cursor:      'crosshair',
        touchAction: 'none',
      }}
    />
  )
}