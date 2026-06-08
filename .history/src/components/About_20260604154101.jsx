import { useRef, useEffect, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'framer-motion'

/* ─── DATA ─────────────────────────────────────────────── */
const HIGHLIGHTS = [
  { icon: '⚡', label: 'Fast Learner',      desc: 'Pick up skills rapidly'    },
  { icon: '🎯', label: 'Problem Solver',    desc: 'Turn blockers into wins'   },
  { icon: '💡', label: 'UI/UX Enthusiast',  desc: 'Design-first mindset'      },
  { icon: '🚀', label: 'Creative Builder',  desc: 'Ship things that matter'   },
]

const TAGS = [
  { name: 'HTML',       color: '#e34f26' },
  { name: 'CSS',        color: '#1572b6' },
  { name: 'JavaScript', color: '#f7df1e' },
  { name: 'React',      color: '#61dafb' },
  { name: 'Vite',       color: '#a855f7' },
  { name: 'Git',        color: '#f05032' },
]

const STATS = [
  { value: '10+', label: 'Projects Built' },
  { value: '5+',  label: 'Techs Mastered' },
  { value: '∞',   label: 'Coffee Consumed' },
]

/* ─── HOOKS ─────────────────────────────────────────────── */
function useMagneticTilt(strength = 12) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = e => {
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width  - 0.5
      const y = (e.clientY - rect.top)  / rect.height - 0.5
      el.style.transform = `perspective(900px) rotateY(${x*strength}deg) rotateX(${-y*strength}deg) scale(1.04)`
      el.style.transition = 'transform 0.08s ease'
      const spot = el.querySelector('.mag-spot')
      if (spot) spot.style.background = `radial-gradient(280px circle at ${(x+0.5)*100}% ${(y+0.5)*100}%, rgba(0,229,255,0.13), transparent 65%)`
    }
    const onLeave = () => {
      el.style.transform = 'perspective(900px) rotateY(0) rotateX(0) scale(1)'
      el.style.transition = 'transform 0.55s cubic-bezier(0.34,1.56,0.64,1)'
      const spot = el.querySelector('.mag-spot')
      if (spot) spot.style.background = 'none'
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave) }
  }, [strength])
  return ref
}

function MagCard({ children, className = '' }) {
  const ref = useMagneticTilt(11)
  return (
    <div ref={ref} className={`relative ${className}`} style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
      <div className="mag-spot absolute inset-0 rounded-2xl pointer-events-none z-10" style={{ transition: 'background 0.15s ease' }} />
      {children}
    </div>
  )
}

/* ─── COUNTER ANIMATION ─────────────────────────────────── */
function AnimatedCounter({ value, inView }) {
  const [display, setDisplay] = useState('0')
  useEffect(() => {
    if (!inView) return
    if (value === '∞') { setDisplay('∞'); return }
    const num = parseInt(value)
    const suffix = value.replace(/[0-9]/g, '')
    let start = 0
    const steps = 30
    const inc = num / steps
    const iv = setInterval(() => {
      start += inc
      if (start >= num) { setDisplay(value); clearInterval(iv) }
      else setDisplay(Math.floor(start) + suffix)
    }, 40)
    return () => clearInterval(iv)
  }, [inView, value])
  return <>{display}</>
}

/* ─── FRAMER VARIANTS ───────────────────────────────────── */
const fadeUp = {
  hidden:  { opacity: 0, y: 48 },
  visible: { opacity: 1, y: 0  },
}
const stagger = {
  visible: { transition: { staggerChildren: 0.07 } },
}
const chipVar = {
  hidden:  { opacity: 0, scale: 0.65, y: 22 },
  visible: { opacity: 1, scale: 1,    y: 0,  transition: { type: 'spring', stiffness: 280, damping: 18 } },
}

/* ─── COMPONENT ─────────────────────────────────────────── */
export default function About() {
  const sectionRef = useRef(null)
  const isInView   = useInView(sectionRef, { once: true, margin: '-60px' })
  const [activeCard, setActiveCard] = useState(null)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const rawY    = useTransform(scrollYProgress, [0, 1], [70, -70])
  const springY = useSpring(rawY, { stiffness: 75, damping: 18 })

  return (
    <>
      <div id="about" style={{ position: 'relative', top: '-80px', pointerEvents: 'none', height: 0 }} />
      <section
        ref={sectionRef}
        className="relative mx-[3%] my-10 rounded-[28px] overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(0,229,255,0.03) 0%, rgba(0,0,0,0) 40%, rgba(168,85,247,0.04) 100%)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 0 0 1px rgba(0,200,255,0.08), 0 40px 100px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      {/* ── Top glow bar ── */}
      <div className="absolute top-0 left-0 w-full h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(0,229,255,0.7) 30%, rgba(168,85,247,0.7) 70%, transparent 100%)' }} />

      {/* ── Corner accent dots ── */}
      {[['top-4 left-4'], ['top-4 right-4'], ['bottom-4 left-4'], ['bottom-4 right-4']].map(([pos], i) => (
        <div key={i} className={`absolute ${pos} w-1.5 h-1.5 rounded-full pointer-events-none`}
          style={{ background: i % 2 === 0 ? '#00e5ff' : '#a855f7', boxShadow: `0 0 8px ${i % 2 === 0 ? '#00e5ff' : '#a855f7'}` }} />
      ))}

      {/* ── Parallax orbs ── */}
      <motion.div style={{ y: springY }}
        className="absolute -top-24 -right-24 w-[400px] h-[400px] rounded-full pointer-events-none"
        initial={false}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.07) 0%, transparent 70%)' }} />
      </motion.div>
      <motion.div style={{ y: useTransform(springY, v => -v * 0.7) }}
        className="absolute -bottom-20 -left-20 w-[320px] h-[320px] rounded-full pointer-events-none"
        initial={false}
      >
        <div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.07) 0%, transparent 70%)' }} />
      </motion.div>

      {/* ── GRID TEXTURE overlay ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(0,229,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.025) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
        maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
      }} />

      <div className="relative z-10 px-[5%] py-20">

        {/* ── SECTION HEADER ── */}
        <motion.div className="text-center mb-20"
          initial="hidden" animate={isInView ? 'visible' : 'hidden'}
          variants={fadeUp} transition={{ duration: 0.7 }}>

          <motion.span
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-5 rounded-full font-mono text-[0.62rem] tracking-[0.3em] uppercase"
            style={{ border: '1px solid rgba(0,229,255,0.2)', background: 'rgba(0,229,255,0.05)', color: 'rgba(0,229,255,0.65)' }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399', animation: 'pulse 2s infinite', display: 'inline-block' }} />
            — WHO AM I —
          </motion.span>

          <h2 className="font-['Barlow_Condensed'] font-black tracking-[0.04em] text-white"
            style={{ fontSize: 'clamp(2.4rem,6vw,4rem)', textShadow: '0 0 60px rgba(0,229,255,0.2)' }}>
            About Me
          </h2>

          {/* Animated underline */}
          <motion.div className="mx-auto mt-3 h-[3px] rounded-full"
            style={{ background: 'linear-gradient(90deg,#00e5ff,#a855f7)', originX: 0.5 }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={isInView ? { scaleX: 1, opacity: 1 } : {}}
            transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
          >
            <div style={{ width: 80, height: '100%' }} />
          </motion.div>
        </motion.div>

        {/* ── STATS ROW ── */}
        <motion.div
          className="flex justify-center gap-6 md:gap-12 mb-16 flex-wrap"
          initial="hidden" animate={isInView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
        >
          {STATS.map(({ value, label }) => (
            <motion.div key={label}
              variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }}
              className="text-center group"
            >
              <div className="font-['Barlow_Condensed'] font-black text-[2.8rem] leading-none mb-1"
                style={{
                  background: 'linear-gradient(135deg,#00e5ff,#a855f7)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  filter: 'drop-shadow(0 0 20px rgba(0,229,255,0.3))',
                }}>
                <AnimatedCounter value={value} inView={isInView} />
              </div>
              <div className="font-mono text-[0.65rem] tracking-[0.2em] uppercase text-white/40">{label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── MAIN CONTENT ── */}
        <div className="flex items-center gap-10 max-w-[1200px] mx-auto flex-wrap md:flex-nowrap">

          {/* Left lottie card */}
          <motion.div
            className="flex-shrink-0 w-[160px] md:w-[210px]"
            initial={{ opacity: 0, x: -50, rotate: -10 }}
            animate={isInView ? { opacity: 1, x: 0, rotate: 0 } : {}}
            transition={{ duration: 0.75, type: 'spring', stiffness: 110 }}
          >
            <MagCard className="w-full aspect-square rounded-2xl flex items-center justify-center overflow-hidden"
              style={{
                border: '1px solid rgba(0,229,255,0.15)',
                background: 'rgba(0,229,255,0.04)',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 0 40px rgba(0,229,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
              }}>
              <lottie-player src="/lottie/Developer.json" background="transparent"
                speed="1" loop autoplay style={{ width: '100%', height: '100%' }} />
            </MagCard>

            {/* Floating badge below lottie */}
            <motion.div
              className="mt-3 text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[0.6rem] tracking-[0.15em] uppercase"
                style={{ border: '1px solid rgba(52,211,153,0.3)', background: 'rgba(52,211,153,0.07)', color: '#34d399' }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 6px #34d399', animation: 'pulse 2s infinite', display: 'inline-block' }} />
                Available
              </span>
            </motion.div>
          </motion.div>

          {/* Text block */}
          <motion.div className="flex-1 min-w-0"
            variants={stagger} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>

            <motion.p variants={fadeUp} transition={{ duration: 0.5 }}
              className="text-[1.05rem] leading-[1.9] mb-4"
              style={{ color: 'rgba(255,255,255,0.6)' }}>
              I'm a passionate{' '}
              <strong className="font-semibold" style={{ color: '#fff', textShadow: '0 0 20px rgba(0,229,255,0.4)' }}>
                IT Learner &amp; Frontend Developer
              </strong>{' '}
              focused on building modern, responsive, and user-centric digital experiences that leave a lasting impression.
            </motion.p>
            <motion.p variants={fadeUp} transition={{ duration: 0.5 }}
              className="text-[1.05rem] leading-[1.9] mb-8"
              style={{ color: 'rgba(255,255,255,0.6)' }}>
              I enjoy turning ideas into reality through clean UI design, interactive animations,
              and scalable web applications — always pushing for that extra{' '}
              <span style={{ color: '#00e5ff', fontWeight: 600 }}>1%</span>.
            </motion.p>

            {/* Highlight cards — interactive */}
            <motion.div className="grid grid-cols-2 gap-3 mb-8" variants={stagger}>
              {HIGHLIGHTS.map(({ icon, label, desc }) => (
                <motion.div
                  key={label}
                  variants={chipVar}
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveCard(activeCard === label ? null : label)}
                  className="group relative flex items-start gap-3 px-4 py-3.5 rounded-xl cursor-pointer overflow-hidden"
                  style={{
                    border: activeCard === label ? '1px solid rgba(0,229,255,0.4)' : '1px solid rgba(255,255,255,0.07)',
                    background: activeCard === label ? 'rgba(0,229,255,0.08)' : 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(8px)',
                    transition: 'border 0.25s, background 0.25s',
                    boxShadow: activeCard === label ? '0 0 24px rgba(0,229,255,0.1)' : 'none',
                  }}
                >
                  {/* shimmer sweep on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none"
                    style={{
                      background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.04) 50%, transparent 70%)',
                      transform: 'translateX(-100%)',
                      animation: 'shimmer 0.6s ease forwards',
                      transition: 'opacity 0.2s',
                    }} />
                  <span className="text-xl flex-shrink-0 mt-0.5 group-hover:scale-125 transition-transform duration-300">{icon}</span>
                  <div>
                    <div className="text-sm font-semibold text-white/90 leading-tight">{label}</div>
                    <AnimatePresence>
                      {activeCard === label && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-[0.72rem] font-mono tracking-wide overflow-hidden"
                          style={{ color: 'rgba(0,229,255,0.7)', marginTop: 4 }}
                        >
                          {desc}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Tech tags */}
            <motion.div className="flex flex-wrap gap-2" variants={stagger}>
              {TAGS.map((tag) => (
                <motion.span
                  key={tag.name}
                  variants={chipVar}
                  whileHover={{ scale: 1.12, y: -3, boxShadow: `0 6px 20px ${tag.color}33` }}
                  className="px-3 py-1.5 rounded-full text-[0.72rem] font-bold tracking-[0.08em] cursor-default transition-all duration-200"
                  style={{
                    border: `1px solid ${tag.color}33`,
                    background: `${tag.color}0f`,
                    color: tag.color,
                  }}
                >
                  {tag.name}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right lottie */}
          <motion.div
            className="flex-shrink-0 w-[140px] md:w-[190px] max-md:hidden"
            initial={{ opacity: 0, x: 50, rotate: 10 }}
            animate={isInView ? { opacity: 1, x: 0, rotate: 0 } : {}}
            transition={{ duration: 0.75, type: 'spring', stiffness: 110, delay: 0.12 }}
          >
            <MagCard className="w-full aspect-square rounded-2xl flex items-center justify-center overflow-hidden"
              style={{
                border: '1px solid rgba(168,85,247,0.15)',
                background: 'rgba(168,85,247,0.04)',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 0 40px rgba(168,85,247,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
              }}>
              <lottie-player src="/lottie/Stress Management.json" background="transparent"
                speed="1" loop autoplay style={{ width: '100%', height: '100%' }} />
            </MagCard>
          </motion.div>
        </div>

        {/* ── RESUME CTA ── */}
        <motion.div
          className="text-center mt-20 pt-10"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.45 }}
        >
          <motion.a
            href="/Abhi_Kunwar_Resume.pdf"
            target="_blank" rel="noopener"
            aria-label="View Resume PDF"
            className="group inline-flex items-center gap-3 px-9 py-4 rounded-full relative overflow-hidden font-semibold text-sm tracking-[0.1em] text-white"
            style={{
              border: '1px solid rgba(0,229,255,0.3)',
              background: 'rgba(0,229,255,0.06)',
              backdropFilter: 'blur(10px)',
            }}
            whileHover={{ scale: 1.05, y: -4, boxShadow: '0 20px 50px rgba(0,229,255,0.18)' }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Animated sweep bg */}
            <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: 'linear-gradient(105deg, transparent 20%, rgba(0,229,255,0.1) 50%, transparent 80%)', transform: 'skewX(-15deg)' }} />
            <i className="fas fa-file-alt relative z-10" style={{ color: '#00e5ff' }} />
            <span className="relative z-10">View Resume</span>
            <motion.i className="fas fa-arrow-right relative z-10 text-white/40 text-xs"
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }} />
          </motion.a>
        </motion.div>

      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes shimmer { to { transform: translateX(200%); } }
      `}</style>
    </section>
    </>
  )
}