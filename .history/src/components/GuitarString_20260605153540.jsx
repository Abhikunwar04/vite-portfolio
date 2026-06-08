const onMove = (e) => {
  const rect          = svg.getBoundingClientRect()
  const svgW          = rect.width
  const mouseX        = e.clientX - rect.left
  const stringCenterY = rect.top + height / 2
  const dy            = e.clientY - stringCenterY

  // ── KEY CHANGE ──
  // sirf string ke bahut paas ho tab bend karo
  const distFromString = Math.abs(dy)
  const pullZone = 40  // px — itne andar aao tab hi string kheche

  if (distFromString > pullZone) {
    // door hai — agar abhi bend hua hai to release karo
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

  // paas hai — proximity se smooth falloff
  const proximity = 1 - distFromString / pullZone  // 1 = string pe, 0 = edge pe
  const bendAmt   = Math.max(-maxBend, Math.min(maxBend, dy * proximity * 3.5))
  const clampedX  = Math.max(20, Math.min(svgW - 20, mouseX))

  gsap.to(paths, {
    attr:      { d: `M 0 ${height / 2} Q ${clampedX} ${height / 2 + bendAmt} ${svgW} ${height / 2}` },
    duration:  0.25,
    ease:      'power2.out',
    overwrite: true,
  })
}