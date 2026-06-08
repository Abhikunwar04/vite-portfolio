/**
 * Interests.jsx — GSAP ScrollTrigger Sticky Scroll + Cinematic Grade
 *
 * Dependencies:
 *   npm install gsap framer-motion
 *
 * In index.html <head>:
 *   <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;0,900;1,900&family=DM+Mono:ital,wght@0,300;0,400;1,400&display=swap" rel="stylesheet">
 *   <script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
 *
 * GSAP ScrollTrigger provides:
 *   - Pixel-perfect scrubbed timeline
 *   - Live progress line that moves with scroll
 *   - Cinematic slide transitions (blur + clip-path + y)
 *   - Magnetic cursor on tags
 *   - Number counter animation
 *   - Staggered char reveal on title
 *
 * Lottie files: /lottie/Cinema.json, /lottie/Music.json, /lottie/Workout.json, /lottie/Travel.json
 */

import { useRef, useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// ─── Data ──────────────────────────────────────────────────────────────────────

const INTERESTS = [
  {
    num: '01',
    title: 'Cinephile',
    shortTitle: 'Cinema',
    desc: 'Deep dive into films & series — from raw indie arthouse to mainstream blockbusters. Cinema is where storytelling, emotion and visual art collide into something unforgettable.',
    detail: '"Every frame is a painting. Every cut, a heartbeat."',
    lottie: '/lottie/Cinema.json',
    color: '#f87171',
    colorRgb: '248,113,113',
    tags: ['Arthouse', 'Sci-Fi', 'Noir', 'Criterion'],
  },
  {
    num: '02',
    title: 'Music',
    shortTitle: 'Music',
    desc: 'Music is my constant companion — coding, traveling, or just thinking. It sets the tone for everything I do. Every mood has its own perfectly curated playlist.',
    detail: '"Finding music that makes time completely disappear."',
    lottie: '/lottie/Music.json',
    color: '#a78bfa',
    colorRgb: '167,139,250',
    tags: ['Lo-Fi', 'Jazz', 'Hip-Hop', 'Ambient'],
  },
  {
    num: '03',
    title: 'Fitness',
    shortTitle: 'Fitness',
    desc: 'Strong mind lives in a strong body. Staying active keeps me disciplined, sharp and energized for everything else. The gym is where I reset and rebuild from the ground up.',
    detail: '"The only bad workout is the one that didn\'t happen."',
    lottie: '/lottie/Workout.json',
    color: '#34d399',
    colorRgb: '52,211,153',
    tags: ['Lifting', 'Running', 'Discipline', 'Consistency'],
  },
  {
    num: '04',
    title: 'Travelling',
    shortTitle: 'Travel',
    desc: 'Every new place rewires the way I think. Exploring cultures, landscapes and people beyond my comfort zone is where the best ideas come from. Travel is fuel.',
    detail: '"Collected more passport stamps than I can count."',
    lottie: '/lottie/Travel.json',
    color: '#38bdf8',
    colorRgb: '56,189,248',
    tags: ['Backpacking', 'Culture', 'Street Food', 'Solo Trips'],
  },
]

// ─── NoiseSVG ──────────────────────────────────────────────────────────────────

function NoiseSVG() {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        opacity: 0.035, pointerEvents: 'none', zIndex: 0,
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <filter id="ni">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#ni)" />
    </svg>
  )
}

// ─── Lottie Icon ───────────────────────────────────────────────────────────────

function LottieIcon({ src, color, colorRgb, visible }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.load(src)
  }, [src])
  return (
    <div
      style={{
        width: 112, height: 112,
        borderRadius: 20,
        background: `rgba(${colorRgb},0.07)`,
        border: `1px solid rgba(${colorRgb},0.2)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, position: 'relative', overflow: 'hidden',
        transition: 'box-shadow 0.6s ease',
        boxShadow: visible ? `0 0 32px rgba(${colorRgb},0.2), inset 0 0 20px rgba(${colorRgb},0.05)` : 'none',
      }}
    >
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(circle at 50% 35%, rgba(${colorRgb},0.16) 0%, transparent 65%)`,
        pointerEvents: 'none',
      }} />
      <lottie-player
        ref={ref}
        background="transparent"
        speed="1"
        loop
        autoplay
        style={{ width: 76, height: 76, position: 'relative', zIndex: 1 }}
      />
    </div>
  )
}

// ─── Magnetic Tag ──────────────────────────────────────────────────────────────

function MagneticTag({ tag, color, colorRgb, delay }) {
  const ref = useRef(null)

  const handleMove = useCallback((e) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) * 0.38
    const dy = (e.clientY - cy) * 0.38
    gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' })
  }, [])

  const handleLeave = useCallback(() => {
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,0.5)' })
  }, [])

  return (
    <span
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="interest-tag"
      data-delay={delay}
      style={{
        fontSize: 10, padding: '5px 14px', borderRadius: 999,
        border: `0.5px solid rgba(${colorRgb},0.3)`,
        color: color,
        background: `rgba(${colorRgb},0.07)`,
        fontFamily: "'DM Mono', monospace",
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        cursor: 'default', display: 'inline-block',
        transition: 'background 0.25s, box-shadow 0.25s',
        willChange: 'transform',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = `rgba(${colorRgb},0.16)`
        e.currentTarget.style.boxShadow = `0 0 12px rgba(${colorRgb},0.25)`
      }}
    >
      {tag}
    </span>
  )
}

// ─── Slide Content ─────────────────────────────────────────────────────────────

function SlideContent({ item, active }) {
  const slideRef = useRef(null)
  const titleRef = useRef(null)
  const contentRef = useRef(null)
  const lottieRef = useRef(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!active || !slideRef.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      // Lottie icon — pop in
      tl.fromTo(lottieRef.current,
        { scale: 0.5, opacity: 0, rotateZ: -8 },
        { scale: 1, opacity: 1, rotateZ: 0, duration: 0.65, ease: 'back.out(1.8)' },
        0
      )

      // Title chars — stagger reveal
      const chars = titleRef.current?.querySelectorAll('.char')
      if (chars?.length) {
        tl.fromTo(chars,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power4.out' },
          0.08
        )
      }

      // Content block — clip-path wipe
      tl.fromTo(contentRef.current,
        { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
        { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 0.65, ease: 'power3.inOut' },
        0.18
      )

      // Tags — pop in with stagger
      const tags = slideRef.current.querySelectorAll('.interest-tag')
      tl.fromTo(tags,
        { scale: 0.7, opacity: 0, y: 8 },
        { scale: 1, opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: 'back.out(2)' },
        0.35
      )

      // Accent line — grow
      const line = slideRef.current.querySelector('.accent-line')
      if (line) {
        tl.fromTo(line,
          { scaleX: 0, transformOrigin: 'left' },
          { scaleX: 1, duration: 0.5, ease: 'power3.inOut' },
          0.22
        )
      }
    }, slideRef)

    return () => ctx.revert()
  }, [active, item.num])

  // Split title into chars
  const chars = item.title.split('').map((ch, i) => (
    <span
      key={i}
      className="char"
      style={{ display: 'inline-block', overflow: 'hidden', lineHeight: 0.95 }}
    >
      {ch === ' ' ? '\u00A0' : ch}
    </span>
  ))

  return (
    <div
      ref={slideRef}
      style={{
        display: 'grid',
        gridTemplateColumns: '150px 1fr',
        gap: 'clamp(1.8rem, 4vw, 3.2rem)',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        opacity: active ? 1 : 0,
        pointerEvents: active ? 'auto' : 'none',
        position: 'absolute', inset: 0,
      }}
    >
      {/* Left column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
        <div ref={lottieRef} style={{ transformOrigin: 'center' }}>
          <LottieIcon src={item.lottie} color={item.color} colorRgb={item.colorRgb} visible={active} />
        </div>

        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 10, letterSpacing: '0.22em',
          color: item.color, textTransform: 'uppercase',
          marginBottom: '-0.3rem', opacity: 0.85,
        }}>
          {item.num} / 04
        </p>

        {/* Title with char spans */}
        <h3
          ref={titleRef}
          style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 'clamp(2rem, 3.8vw, 3rem)',
            fontWeight: 900,
            textTransform: 'uppercase',
            color: '#fff',
            lineHeight: 0.9,
            letterSpacing: '-0.02em',
            display: 'flex', flexWrap: 'wrap', gap: '0',
            overflow: 'hidden',
          }}
        >
          {chars}
        </h3>

        <div
          className="accent-line"
          style={{
            height: 3, width: 40, borderRadius: 2,
            background: item.color,
            boxShadow: `0 0 12px ${item.color}90`,
            willChange: 'transform',
          }}
        />
      </div>

      {/* Right column */}
      <div ref={contentRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        <p style={{
          fontSize: 'clamp(13px, 1.35vw, 14.5px)',
          lineHeight: 1.95, color: 'rgba(255,255,255,0.46)',
        }}>
          {item.desc}
        </p>

        <div style={{
          borderLeft: `2px solid rgba(${item.colorRgb},0.4)`,
          paddingLeft: '1rem',
        }}>
          <p style={{
            fontSize: 12.5, fontStyle: 'italic',
            fontFamily: "'DM Mono', monospace",
            color: item.color, opacity: 0.72,
            lineHeight: 1.7,
          }}>
            {item.detail}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {item.tags.map((tag, ti) => (
            <MagneticTag
              key={tag}
              tag={tag}
              color={item.color}
              colorRgb={item.colorRgb}
              delay={ti}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Scrubbed Timeline Bar ─────────────────────────────────────────────────────
// This is driven by GSAP scroll progress — live pixel-perfect scrub

function TimelineBar({ activeIndex, progress, items }) {
  const fillRef = useRef(null)
  const dotRefs = useRef([])
  const labelRefs = useRef([])

  // Update fill width from live GSAP progress (0→1)
  useEffect(() => {
    if (fillRef.current) {
      fillRef.current.style.width = `${progress * 100}%`
    }
    // Dot states
    dotRefs.current.forEach((dot, i) => {
      if (!dot) return
      const item = items[i]
      const passed = i <= activeIndex
      dot.style.background = passed ? item.color : 'transparent'
      dot.style.borderColor = passed ? item.color : 'rgba(255,255,255,0.2)'
      dot.style.transform = passed ? 'scale(1.35)' : 'scale(1)'
      dot.style.boxShadow = i === activeIndex ? `0 0 14px ${item.color}` : 'none'
    })
    // Label colors
    labelRefs.current.forEach((lbl, i) => {
      if (!lbl) return
      const item = items[i]
      lbl.style.color = i === activeIndex
        ? item.color
        : i < activeIndex
          ? 'rgba(255,255,255,0.25)'
          : 'rgba(255,255,255,0.1)'
      lbl.style.fontWeight = i === activeIndex ? '700' : '400'
    })
  }, [activeIndex, progress, items])

  return (
    <div style={{ paddingBottom: '2rem' }}>
      {/* Label row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        {items.map((item, i) => (
          <span
            key={i}
            ref={el => labelRefs.current[i] = el}
            style={{
              fontSize: 10, letterSpacing: '0.14em',
              textTransform: 'uppercase',
              fontFamily: "'DM Mono', monospace",
              flex: 1,
              textAlign: i === 0 ? 'left' : i === items.length - 1 ? 'right' : 'center',
              transition: 'color 0.4s, font-weight 0.3s',
            }}
          >
            {item.shortTitle}
          </span>
        ))}
      </div>

      {/* Track */}
      <div style={{ position: 'relative', height: 2, marginBottom: 0 }}>
        {/* Dashed bg */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 5px, transparent 5px, transparent 12px)',
        }} />
        {/* GSAP-driven live fill */}
        <div
          ref={fillRef}
          style={{
            position: 'absolute', top: 0, left: 0,
            height: '100%', width: '0%', borderRadius: 2,
            background: items[activeIndex].color,
            boxShadow: `0 0 16px ${items[activeIndex].color}70`,
            transition: 'background 0.6s, box-shadow 0.6s',
          }}
        />
        {/* Nodes */}
        <div style={{
          position: 'absolute', top: '50%', left: 0, right: 0,
          transform: 'translateY(-50%)',
          display: 'flex', justifyContent: 'space-between',
        }}>
          {items.map((item, i) => (
            <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div
                ref={el => dotRefs.current[i] = el}
                style={{
                  width: 11, height: 11, borderRadius: '50%',
                  border: '1.5px solid rgba(255,255,255,0.2)',
                  zIndex: 2, position: 'relative',
                  transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Ambient BG ────────────────────────────────────────────────────────────────

function AmbientBg({ colorRgb }) {
  return (
    <>
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
          background: `radial-gradient(ellipse at 76% 30%, rgba(${colorRgb},0.13) 0%, transparent 60%)`,
          transition: 'background 0.9s ease',
        }}
      />
      <div
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
          background: `radial-gradient(ellipse at 20% 76%, rgba(${colorRgb},0.07) 0%, transparent 52%)`,
          transition: 'background 1.1s ease',
        }}
      />
    </>
  )
}

// ─── Root Component ────────────────────────────────────────────────────────────

export default function Interests() {
  const outerRef    = useRef(null)
  const stickyRef   = useRef(null)
  const topLineRef  = useRef(null)
  const btmLineRef  = useRef(null)
  const bigNumRef   = useRef(null)
  const counterRef  = useRef(null)
  const scanRef     = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [progress, setProgress]       = useState(0)
  const prevIndex                     = useRef(0)

  // ── GSAP ScrollTrigger setup ──────────────────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      const total = INTERESTS.length

      // Master scrub — drives everything off scroll
      const st = ScrollTrigger.create({
        trigger: outerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          const raw = self.progress
          setProgress(raw)

          const idx = Math.min(total - 1, Math.floor(raw * total * 0.9999))
          if (idx !== prevIndex.current) {
            prevIndex.current = idx
            setActiveIndex(idx)

            // Animate big number out → in
            if (bigNumRef.current) {
              gsap.fromTo(bigNumRef.current,
                { opacity: 0, scale: 1.22, x: 30 },
                { opacity: 1, scale: 1, x: 0, duration: 0.55, ease: 'power3.out' }
              )
            }

            // Counter digit flip
            if (counterRef.current) {
              gsap.fromTo(counterRef.current,
                { y: -14, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.35, ease: 'back.out(2)' }
              )
            }
          }

          // Live top accent line width from scroll progress
          if (topLineRef.current) {
            topLineRef.current.style.scaleX = raw
            topLineRef.current.style.transformOrigin = 'left center'
          }

          // Scan line moves with scroll
          if (scanRef.current) {
            const yPct = 8 + raw * 80
            scanRef.current.style.top = `${yPct}%`
            scanRef.current.style.opacity = raw > 0.02 && raw < 0.98 ? '1' : '0'
          }
        },
      })

      // Entry animation for the whole sticky panel
      gsap.fromTo(stickyRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: {
            trigger: outerRef.current,
            start: 'top 85%',
            toggleActions: 'play none none none',
          }
        }
      )

    }, outerRef)

    return () => ctx.revert()
  }, [])

  const item = INTERESTS[activeIndex]

  return (
    <section
      ref={outerRef}
      id="interests"
      style={{ height: `${INTERESTS.length * 60}vh`, position: 'relative' }}
    >
      {/* ── Sticky panel ────────────────────────────────────────────────── */}
      <div
        ref={stickyRef}
        style={{
          position: 'sticky', top: 0,
          height: '100vh', overflow: 'hidden',
          background: '#06060E',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center',
          padding: 'clamp(1.5rem,4vw,3rem) clamp(1.5rem,6%,5rem)',
        }}
      >
        <NoiseSVG />
        <AmbientBg colorRgb={item.colorRgb} />

        {/* ── Scan line: moves with scroll ─────────────────────────────── */}
        <div
          ref={scanRef}
          style={{
            position: 'absolute', left: 0, right: 0,
            height: 1, opacity: 0,
            background: `linear-gradient(90deg, transparent 0%, rgba(${item.colorRgb},0.5) 30%, rgba(${item.colorRgb},0.5) 70%, transparent 100%)`,
            boxShadow: `0 0 18px rgba(${item.colorRgb},0.35)`,
            pointerEvents: 'none', zIndex: 1,
            transition: 'background 0.7s, box-shadow 0.7s',
          }}
        />

        {/* ── Top accent line (GSAP scrub-driven scaleX) ───────────────── */}
        <div
          style={{
            position: 'absolute', top: 0, left: '7%', right: '7%',
            height: 1, pointerEvents: 'none', zIndex: 2, overflow: 'hidden',
          }}
        >
          <div
            ref={topLineRef}
            style={{
              height: '100%', width: '100%',
              background: `linear-gradient(90deg, transparent, ${item.color}95, transparent)`,
              boxShadow: `0 0 18px ${item.color}50`,
              transform: 'scaleX(0)',
              transformOrigin: 'left center',
              transition: 'background 0.7s, box-shadow 0.7s',
            }}
          />
        </div>

        {/* ── Giant watermark number ───────────────────────────────────── */}
        <div
          ref={bigNumRef}
          style={{
            position: 'absolute',
            right: '-0.5%', top: '50%',
            transform: 'translateY(-50%)',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 'clamp(160px, 24vw, 255px)',
            fontWeight: 900, fontStyle: 'italic',
            color: `rgba(${item.colorRgb},0.04)`,
            lineHeight: 1, userSelect: 'none', pointerEvents: 'none',
            letterSpacing: '-0.05em', zIndex: 0,
            transition: 'color 0.5s',
          }}
        >
          {item.num}
        </div>

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div style={{
          position: 'relative', zIndex: 2,
          display: 'flex', alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'clamp(1rem, 2vh, 1.8rem)',
        }}>
          <div>
            <p style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 9.5, letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.18)',
              marginBottom: '0.32rem',
            }}>
              — My Hobbies —
            </p>
            <h2 style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: 'clamp(1.6rem, 3.2vw, 2.4rem)',
              fontWeight: 900, color: '#fff',
              letterSpacing: '-0.015em',
              textTransform: 'uppercase', lineHeight: 1,
            }}>
              Life Beyond the Screen
            </h2>
          </div>

          {/* Live counter */}
          <div style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 11, letterSpacing: '0.1em',
            color: 'rgba(255,255,255,0.18)',
            textAlign: 'right', lineHeight: 1,
            overflow: 'hidden',
          }}>
            <span
              ref={counterRef}
              style={{ fontSize: 26, fontWeight: 700, color: item.color, letterSpacing: '-0.02em', display: 'inline-block', transition: 'color 0.5s' }}
            >
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}> / {String(INTERESTS.length).padStart(2, '0')}</span>
          </div>
        </div>

        {/* ── Timeline (progress driven by GSAP) ──────────────────────── */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <TimelineBar
            activeIndex={activeIndex}
            progress={progress}
            items={INTERESTS}
          />
        </div>

        {/* ── Slide stage ─────────────────────────────────────────────── */}
        <div style={{
          position: 'relative', zIndex: 2,
          height: 'clamp(230px, 36vh, 310px)',
          flex: '0 0 auto',
        }}>
          {INTERESTS.map((it, i) => (
            <SlideContent key={it.num} item={it} active={i === activeIndex} />
          ))}
        </div>

        {/* ── Bottom progress strip ─────────────────────────────────── */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: 2, pointerEvents: 'none', zIndex: 3,
          background: 'rgba(255,255,255,0.04)',
        }}>
          <div style={{
            height: '100%',
            width: `${progress * 100}%`,
            background: item.color,
            boxShadow: `0 0 12px ${item.color}60`,
            transition: 'width 0.05s linear, background 0.5s, box-shadow 0.5s',
          }} />
        </div>

        {/* ── Scroll hint / continue ───────────────────────────────── */}
        <AnimatePresence mode="wait">
          {activeIndex < INTERESTS.length - 1 ? (
            <motion.div
              key="hint"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{
                position: 'absolute', bottom: 22, left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 5,
                pointerEvents: 'none', zIndex: 3,
              }}
            >
              <p style={{
                fontFamily: "'DM Mono', monospace", fontSize: 9,
                letterSpacing: '0.22em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.14)',
              }}>
                scroll to explore
              </p>
              <motion.span
                animate={{ y: [0, 7, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                style={{ color: 'rgba(255,255,255,0.14)', fontSize: 14 }}
              >
                ↓
              </motion.span>
            </motion.div>
          ) : (
            <motion.p
              key="cont"
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{
                position: 'absolute', bottom: 22, left: '50%',
                transform: 'translateX(-50%)',
                fontFamily: "'DM Mono', monospace", fontSize: 9,
                letterSpacing: '0.22em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.14)',
                pointerEvents: 'none', zIndex: 3, whiteSpace: 'nowrap',
              }}
            >
              ↓ &nbsp; continue scrolling
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}