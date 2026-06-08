import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence } from 'framer-motion'

const INTERESTS = [
  {
    num: '01',
    total: '04',
    title: 'Cinephile',
    emoji: '🎬',
    color: '#f87171',
    desc: 'Deep dive into films and series — from raw indie arthouse to mainstream blockbusters. Cinema is where storytelling, emotion and visual art collide into something unforgettable.',
    tags: ['arthouse', 'sci-fi', 'noir', 'criterion'],
    detail: 'From Tarkovsky to Tarantino, I believe every frame tells a story.',
  },
  {
    num: '02',
    total: '04',
    title: 'Music',
    emoji: '🎵',
    color: '#a78bfa',
    desc: 'Music is my constant companion — whether deep in code, on a flight, or just thinking. It sets the tone for everything. Every mood has its own perfectly curated playlist.',
    tags: ['lo-fi', 'jazz', 'hip-hop', 'ambient'],
    detail: 'Currently obsessed with finding music that makes time disappear.',
  },
  {
    num: '03',
    total: '04',
    title: 'Fitness',
    emoji: '💪',
    color: '#34d399',
    desc: 'Strong mind lives in a strong body. Staying active keeps me disciplined, sharp and energized for everything else. The gym is where I reset, refocus and rebuild.',
    tags: ['lifting', 'running', 'discipline', 'consistency'],
    detail: 'The only bad workout is the one that didn\'t happen.',
  },
  {
    num: '04',
    total: '04',
    title: 'Travelling',
    emoji: '✈️',
    color: '#38bdf8',
    desc: 'Every new place rewires the way I think. Exploring cultures, landscapes and people beyond my comfort zone is where the best ideas and perspectives come from. Travel is fuel.',
    tags: ['backpacking', 'culture', 'street food', 'solo trips'],
    detail: 'Collected more passport stamps than I can count.',
  },
]

function ProgressBar({ activeIndex, total }) {
  return (
    <div style={{ position: 'relative', height: '2px', marginBottom: '2.5rem' }}>
      {/* dashed bg */}
      <div style={{
        position: 'absolute', inset: 0,
        borderTop: '1.5px dashed rgba(255,255,255,0.12)',
      }} />
      {/* animated fill */}
      <motion.div
        style={{
          position: 'absolute', top: 0, left: 0, height: '2px',
          background: INTERESTS[activeIndex].color,
          borderRadius: '2px',
        }}
        animate={{ width: `${((activeIndex + 1) / total) * 100}%` }}
        transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
      />
      {/* nodes */}
      <div style={{
        position: 'absolute', top: '50%', left: 0, right: 0,
        transform: 'translateY(-50%)',
        display: 'flex', justifyContent: 'space-between',
      }}>
        {INTERESTS.map((item, i) => (
          <motion.div
            key={i}
            animate={{
              scale: i <= activeIndex ? 1.4 : 1,
              backgroundColor: i <= activeIndex ? item.color : 'transparent',
              borderColor: i <= activeIndex ? item.color : 'rgba(255,255,255,0.2)',
            }}
            transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              width: 10, height: 10, borderRadius: '50%',
              border: '1.5px solid rgba(255,255,255,0.2)',
              position: 'relative',
            }}
          >
            {i === activeIndex && (
              <motion.div
                key={`pulse-${i}`}
                initial={{ scale: 1, opacity: 0.6 }}
                animate={{ scale: 2.8, opacity: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                style={{
                  position: 'absolute', inset: -1.5,
                  borderRadius: '50%',
                  border: `1px solid ${item.color}`,
                  pointerEvents: 'none',
                }}
              />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function HobbySlide({ item, direction }) {
  return (
    <motion.div
      key={item.num}
      custom={direction}
      initial={{ opacity: 0, x: direction > 0 ? 80 : -80, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: direction > 0 ? -80 : 80, scale: 0.96 }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
      style={{
        position: 'absolute', inset: 0,
        display: 'flex', gap: '2.5rem', alignItems: 'center',
      }}
    >
      {/* LEFT card */}
      <div style={{
        flexShrink: 0, width: 200,
        background: 'rgba(255,255,255,0.04)',
        border: '0.5px solid rgba(255,255,255,0.08)',
        borderRadius: 16, padding: '1.8rem 1.5rem',
        display: 'flex', flexDirection: 'column', gap: '1rem',
        height: 230, justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* color glow top */}
        <div style={{
          position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
          background: `linear-gradient(90deg, transparent, ${item.color}, transparent)`,
        }} />
        <span style={{
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: 11, letterSpacing: '0.1em',
          color: 'rgba(255,255,255,0.3)',
        }}>
          {item.num} / {item.total}
        </span>
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ fontSize: 38, lineHeight: 1 }}
        >
          {item.emoji}
        </motion.span>
        <div style={{ height: 2.5, width: 28, borderRadius: 2, background: item.color }} />
        <p style={{
          fontSize: 20, fontWeight: 600,
          color: '#fff', letterSpacing: '-0.01em',
          fontFamily: "'Barlow Condensed', sans-serif",
        }}>
          {item.title}
        </p>
      </div>

      {/* RIGHT content */}
      <div style={{ flex: 1 }}>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          style={{
            fontSize: 14, lineHeight: 1.85,
            color: 'rgba(255,255,255,0.55)',
            marginBottom: '1.3rem',
          }}
        >
          {item.desc}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          style={{
            fontSize: 12, fontStyle: 'italic',
            color: item.color,
            marginBottom: '1.2rem',
            opacity: 0.8,
          }}
        >
          "{item.detail}"
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.45 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}
        >
          {item.tags.map(tag => (
            <span
              key={tag}
              style={{
                fontSize: 11, padding: '3px 10px',
                borderRadius: 999,
                border: `0.5px solid ${item.color}40`,
                color: item.color,
                background: `${item.color}12`,
                fontFamily: 'var(--font-mono, monospace)',
                letterSpacing: '0.06em',
              }}
            >
              {tag}
            </span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}

export default function Interests() {
  const outerRef   = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection]     = useState(1)
  const prevIndex = useRef(0)

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  })

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (p) => {
      const raw = Math.min(0.9999, Math.max(0, p))
      const idx = Math.min(INTERESTS.length - 1, Math.floor(raw * INTERESTS.length))
      if (idx !== prevIndex.current) {
        setDirection(idx > prevIndex.current ? 1 : -1)
        setActiveIndex(idx)
        prevIndex.current = idx
      }
    })
    return unsub
  }, [scrollYProgress])

  const item = INTERESTS[activeIndex]

  return (
    <section
      ref={outerRef}
      id="interests"
      style={{ height: `${INTERESTS.length * 100}vh`, position: 'relative' }}
    >
      {/* STICKY PANEL */}
      <div style={{
        position: 'sticky', top: 0,
        height: '100vh',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '2.5rem clamp(1.5rem, 5%, 5rem)',
        background: 'rgba(8,8,16,0.97)',
        overflow: 'hidden',
      }}>
        {/* bg orb */}
        <motion.div
          animate={{ background: `radial-gradient(ellipse at 70% 40%, ${item.color}12 0%, transparent 60%)` }}
          transition={{ duration: 0.8 }}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        />

        {/* top line */}
        <motion.div
          animate={{ background: `linear-gradient(90deg, transparent, ${item.color}80, transparent)` }}
          transition={{ duration: 0.6 }}
          style={{
            position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
            pointerEvents: 'none',
          }}
        />

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 10.5, letterSpacing: '0.2em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.3)',
            fontFamily: 'var(--font-mono, monospace)',
            marginBottom: '0.7rem',
          }}>
            — my hobbies —
          </span>
          <p style={{
            fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)',
            fontWeight: 700,
            color: '#fff',
            letterSpacing: '-0.02em',
            fontFamily: "'Barlow Condensed', sans-serif",
            textTransform: 'uppercase',
          }}>
            Life Beyond the Screen
          </p>
        </div>

        {/* Progress bar */}
        <ProgressBar activeIndex={activeIndex} total={INTERESTS.length} />

        {/* Slides */}
        <div style={{ position: 'relative', height: 240, flex: '0 0 240px' }}>
          <AnimatePresence custom={direction} mode="wait">
            <HobbySlide key={item.num} item={item} direction={direction} />
          </AnimatePresence>
        </div>

        {/* Counter */}
        <div style={{
          textAlign: 'center', marginTop: '2rem',
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: 11, letterSpacing: '0.18em',
          color: 'rgba(255,255,255,0.2)',
          textTransform: 'uppercase',
        }}>
          {String(activeIndex + 1).padStart(2, '0')} &mdash; {String(INTERESTS.length).padStart(2, '0')}
        </div>

        {/* Scroll cue — shown only on first */}
        <AnimatePresence>
          {activeIndex === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              style={{
                position: 'absolute', bottom: 28, left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                pointerEvents: 'none',
              }}
            >
              <span style={{
                fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.2)',
                fontFamily: 'var(--font-mono, monospace)',
              }}>
                scroll
              </span>
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                style={{ color: 'rgba(255,255,255,0.2)', fontSize: 14 }}
              >
                ↓
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}