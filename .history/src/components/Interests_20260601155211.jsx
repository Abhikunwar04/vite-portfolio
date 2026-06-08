/**
 * Interests.jsx — Sticky Scroll Hijack + Lottie + Cinematic Transitions
 *
 * Dependencies:
 *   npm install framer-motion
 *
 * In index.html <head>:
 *   <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=DM+Mono:ital,wght@0,400;1,400&display=swap" rel="stylesheet">
 *   <script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
 *
 * Lottie files: /lottie/Cinema.json, /lottie/Music.json, /lottie/Workout.json, /lottie/Travel.json
 */

import { useRef, useState, useEffect } from 'react'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
} from 'framer-motion'

// ─── Data ─────────────────────────────────────────────────────────────────────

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

// ─── Helpers ───────────────────────────────────────────────────────────────────

const hexToRgb = (hex) =>
  hex.replace('#', '').match(/.{2}/g).map((h) => parseInt(h, 16)).join(',')

// ─── Noise texture ─────────────────────────────────────────────────────────────

function NoiseSVG() {
  return (
    <svg
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        opacity: 0.03, pointerEvents: 'none', zIndex: 0,
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <filter id="noise-interests">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise-interests)" />
    </svg>
  )
}

// ─── Ambient background orbs ───────────────────────────────────────────────────

function BgOrbs({ colorRgb }) {
  return (
    <>
      <motion.div
        animate={{ background: `radial-gradient(ellipse at 78% 32%, rgba(${colorRgb},0.14) 0%, transparent 62%)` }}
        transition={{ duration: 1, ease: 'easeInOut' }}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
      />
      <motion.div
        animate={{ background: `radial-gradient(ellipse at 18% 78%, rgba(${colorRgb},0.07) 0%, transparent 52%)` }}
        transition={{ duration: 1.3, ease: 'easeInOut' }}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
      />
    </>
  )
}

// ─── Giant watermark number ────────────────────────────────────────────────────

function BigNumber({ num, colorRgb }) {
  return (
    <motion.div
      key={num}
      initial={{ opacity: 0, scale: 1.25, x: 40 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.85, x: -40 }}
      transition={{ duration: 0.65, ease: [0.32, 0.72, 0, 1] }}
      style={{
        position: 'absolute',
        right: '-1%', top: '50%',
        transform: 'translateY(-50%)',
        fontFamily: "'Barlow Condensed', sans-serif",
        fontSize: 'clamp(160px, 25vw, 260px)',
        fontWeight: 900,
        color: `rgba(${colorRgb},0.045)`,
        lineHeight: 1,
        userSelect: 'none', pointerEvents: 'none',
        letterSpacing: '-0.04em', zIndex: 0,
      }}
    >
      {num}
    </motion.div>
  )
}

// ─── Progress timeline ─────────────────────────────────────────────────────────

function Timeline({ activeIndex }) {
  const active = INTERESTS[activeIndex]
  return (
    <div style={{ position: 'relative', paddingBottom: '2.2rem' }}>
      {/* Label row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        {INTERESTS.map((item, i) => (
          <motion.span
            key={i}
            animate={{
              color: i === activeIndex
                ? item.color
                : i < activeIndex
                  ? 'rgba(255,255,255,0.25)'
                  : 'rgba(255,255,255,0.1)',
              fontWeight: i === activeIndex ? 700 : 400,
            }}
            transition={{ duration: 0.4 }}
            style={{
              fontSize: 10, letterSpacing: '0.14em',
              textTransform: 'uppercase',
              fontFamily: "'DM Mono', monospace",
              flex: 1,
              textAlign: i === 0 ? 'left' : i === INTERESTS.length - 1 ? 'right' : 'center',
            }}
          >
            {item.shortTitle}
          </motion.span>
        ))}
      </div>

      {/* Track */}
      <div style={{ position: 'relative', height: 2 }}>
        {/* Dashed background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0px, rgba(255,255,255,0.1) 5px, transparent 5px, transparent 11px)',
        }} />
        {/* Animated fill */}
        <motion.div
          animate={{ width: `${((activeIndex + 1) / INTERESTS.length) * 100}%` }}
          transition={{ duration: 0.75, ease: [0.32, 0.72, 0, 1] }}
          style={{
            position: 'absolute', top: 0, left: 0,
            height: '100%', borderRadius: 2,
            background: active.color,
            boxShadow: `0 0 14px ${active.color}70`,
          }}
        />
        {/* Nodes */}
        <div style={{
          position: 'absolute', top: '50%', left: 0, right: 0,
          transform: 'translateY(-50%)',
          display: 'flex', justifyContent: 'space-between',
        }}>
          {INTERESTS.map((item, i) => (
            <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <motion.div
                animate={{
                  scale: i <= activeIndex ? 1.4 : 1,
                  background: i <= activeIndex ? item.color : 'transparent',
                  borderColor: i <= activeIndex ? item.color : 'rgba(255,255,255,0.2)',
                  boxShadow: i === activeIndex ? `0 0 12px ${item.color}` : 'none',
                }}
                transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                style={{
                  width: 12, height: 12, borderRadius: '50%',
                  border: '1.5px solid rgba(255,255,255,0.2)',
                  zIndex: 2, position: 'relative',
                }}
              />
              {i === activeIndex && (
                <motion.div
                  key={`ring-${i}-${activeIndex}`}
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 3.2, opacity: 0 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    width: 12, height: 12, borderRadius: '50%',
                    border: `1px solid ${item.color}`,
                    pointerEvents: 'none', zIndex: 1,
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Lottie wrapper ────────────────────────────────────────────────────────────

function LottieIcon({ src, color, colorRgb }) {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.load(src)
    }
  }, [src])

  return (
    <motion.div
      key={src}
      initial={{ scale: 0.45, opacity: 0, rotate: -10 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      style={{
        width: 120, height: 120,
        borderRadius: 22,
        background: `rgba(${colorRgb},0.08)`,
        border: `1px solid rgba(${colorRgb},0.18)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, position: 'relative', overflow: 'hidden',
      }}
    >
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(circle at 50% 35%, rgba(${colorRgb},0.18) 0%, transparent 68%)`,
        pointerEvents: 'none',
      }} />
      <lottie-player
        ref={ref}
        background="transparent"
        speed="1"
        loop
        autoplay
        style={{ width: 82, height: 82, position: 'relative', zIndex: 1 }}
      />
    </motion.div>
  )
}

// ─── Individual hobby slide ────────────────────────────────────────────────────

function HobbySlide({ item, direction }) {
  const rgb = item.colorRgb

  return (
    <motion.div
      key={item.num}
      initial={{ opacity: 0, x: direction > 0 ? 110 : -110, filter: 'blur(6px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: direction > 0 ? -110 : 110, filter: 'blur(6px)' }}
      transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
      style={{
        position: 'absolute', inset: 0,
        display: 'grid',
        gridTemplateColumns: '140px 1fr',
        gap: 'clamp(1.5rem, 4vw, 3rem)',
        alignItems: 'center',
      }}
    >
      {/* Left — Lottie + title */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
        <LottieIcon src={item.lottie} color={item.color} colorRgb={rgb} />

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.4 }}
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 10, letterSpacing: '0.2em',
            color: item.color, textTransform: 'uppercase',
            marginBottom: '-0.4rem',
          }}
        >
          {item.num} / 04
        </motion.p>

        <motion.h3
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
          onMouseEnter={e => (e.currentTarget.style.textShadow = `0 0 28px ${item.color}80`)}
          onMouseLeave={e => (e.currentTarget.style.textShadow = 'none')}
          style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 'clamp(1.9rem, 3.5vw, 2.8rem)',
            fontWeight: 900,
            textTransform: 'uppercase',
            color: '#fff',
            lineHeight: 0.92,
            letterSpacing: '-0.01em',
            cursor: 'default',
            transition: 'text-shadow 0.3s',
          }}
        >
          {item.title}
        </motion.h3>

        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 38 }}
          transition={{ delay: 0.32, duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          style={{
            height: 3, borderRadius: 2,
            background: item.color,
            boxShadow: `0 0 10px ${item.color}90`,
          }}
        />
      </div>

      {/* Right — desc, quote, tags */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          style={{
            fontSize: 'clamp(13px, 1.4vw, 14.5px)',
            lineHeight: 1.9, color: 'rgba(255,255,255,0.48)',
          }}
        >
          {item.desc}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.22, duration: 0.45 }}
          style={{
            borderLeft: `2px solid rgba(${rgb},0.45)`,
            paddingLeft: '1rem',
          }}
        >
          <p style={{
            fontSize: 12.5, fontStyle: 'italic',
            fontFamily: "'DM Mono', monospace",
            color: item.color, opacity: 0.7,
            lineHeight: 1.65,
          }}>
            {item.detail}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.45 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}
        >
          {item.tags.map((tag, ti) => (
            <motion.span
              key={tag}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.34 + ti * 0.065, duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
              whileHover={{ scale: 1.07, background: `rgba(${rgb},0.2)` }}
              style={{
                fontSize: 10, padding: '4px 12px', borderRadius: 999,
                border: `0.5px solid rgba(${rgb},0.3)`,
                color: item.color,
                background: `rgba(${rgb},0.08)`,
                fontFamily: "'DM Mono', monospace",
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                cursor: 'default',
              }}
            >
              {tag}
            </motion.span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}

// ─── Root component ────────────────────────────────────────────────────────────

export default function Interests() {
  const outerRef  = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection]     = useState(1)
  const prevIndex = useRef(0)

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  })

  useEffect(() => {
    return scrollYProgress.on('change', (p) => {
      const clamped = Math.min(0.9999, Math.max(0, p))
      const idx = Math.min(
  INTERESTS.length - 1,
  Math.round(clamped * (INTERESTS.length - 1))
)
      if (idx !== prevIndex.current) {
        setDirection(idx > prevIndex.current ? 1 : -1)
        setActiveIndex(idx)
        prevIndex.current = idx
      }
    })
  }, [scrollYProgress])

  const item = INTERESTS[activeIndex]

  return (
    // Outer: 4×100vh gives us the scroll budget
    <section
      ref={outerRef}
      id="interests"
      style={{ height: `${INTERESTS.length * 60}vh`, position: 'relative' }}
    >
      {/* Sticky panel — stays fixed while outer scrolls */}
      <div style={{
        position: 'sticky', top: 0,
        height: '100vh', overflow: 'hidden',
        background: 'rgba(6,6,14,1)',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center',
        padding: 'clamp(1.5rem,4vw,3rem) clamp(1.5rem,6%,5rem)',
      }}>
        <NoiseSVG />
        <BgOrbs colorRgb={item.colorRgb} />

        {/* Giant number watermark */}
        <AnimatePresence mode="wait">
          <BigNumber key={item.num} num={item.num} colorRgb={item.colorRgb} />
        </AnimatePresence>

        {/* Top accent line */}
        <motion.div
          animate={{
            background: `linear-gradient(90deg, transparent, ${item.color}90, transparent)`,
            boxShadow: `0 0 18px ${item.color}40`,
          }}
          transition={{ duration: 0.7 }}
          style={{
            position: 'absolute', top: 0, left: '7%', right: '7%',
            height: 1, pointerEvents: 'none',
          }}
        />

        {/* Header row */}
        <div style={{
          position: 'relative', zIndex: 2,
          display: 'flex', alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'clamp(1.2rem, 2.5vh, 2rem)',
        }}>
          <div>
            <p style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 10, letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.22)',
              marginBottom: '0.35rem',
            }}>
              — My Hobbies —
            </p>
            <h2 style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: 'clamp(1.6rem, 3.5vw, 2.5rem)',
              fontWeight: 900, color: '#fff',
              letterSpacing: '-0.01em',
              textTransform: 'uppercase', lineHeight: 1,
            }}>
              Life Beyond the Screen
            </h2>
          </div>

          {/* Animated counter */}
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 11, letterSpacing: '0.12em',
              color: 'rgba(255,255,255,0.18)',
              textAlign: 'right', lineHeight: 1,
            }}
          >
            <span style={{ fontSize: 26, fontWeight: 700, color: item.color, letterSpacing: '-0.02em' }}>
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span> / {String(INTERESTS.length).padStart(2, '0')}</span>
          </motion.div>
        </div>

        {/* Timeline progress */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <Timeline activeIndex={activeIndex} />
        </div>

        {/* Slide stage */}
        <div style={{
          position: 'relative', zIndex: 2,
          height: 'clamp(230px, 36vh, 310px)',
          flex: '0 0 auto',
        }}>
          <AnimatePresence custom={direction} mode="wait">
            <HobbySlide key={item.num} item={item} direction={direction} />
          </AnimatePresence>
        </div>

        {/* Bottom hint */}
        <AnimatePresence mode="wait">
          {activeIndex < INTERESTS.length - 1 ? (
            <motion.div
              key="scroll-hint"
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
                color: 'rgba(255,255,255,0.16)',
              }}>
                scroll to explore
              </p>
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                style={{ color: 'rgba(255,255,255,0.16)', fontSize: 13 }}
              >
                ↓
              </motion.span>
            </motion.div>
          ) : (
            <motion.p
              key="continue"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{
                position: 'absolute', bottom: 22, left: '50%',
                transform: 'translateX(-50%)',
                fontFamily: "'DM Mono', monospace", fontSize: 9,
                letterSpacing: '0.22em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.16)',
                pointerEvents: 'none', zIndex: 3,
                whiteSpace: 'nowrap',
              }}
            >
              ↓ &nbsp; continue scrolling
            </motion.p>
          )}
        </AnimatePresence>

        {/* Bottom accent line */}
        <motion.div
          animate={{ background: `linear-gradient(90deg, transparent, ${item.color}50, transparent)` }}
          transition={{ duration: 0.7 }}
          style={{
            position: 'absolute', bottom: 0, left: '7%', right: '7%',
            height: 1, pointerEvents: 'none',
          }}
        />
      </div>
    </section>
  )
}