import { useRef, useEffect } from 'react'
import { motion, useScroll, useTransform, useSpring, useInView } from 'framer-motion'

const HIGHLIGHTS = [
  { icon: '⚡', label: 'Fast Learner' },
  { icon: '🎯', label: 'Problem Solver' },
  { icon: '💡', label: 'UI/UX Enthusiast' },
  { icon: '🚀', label: 'Creative Builder' },
]

const TAGS = ['HTML', 'CSS', 'JavaScript', 'React', 'Vite', 'Git']

/* Magnetic tilt card hook */
function useMagneticTilt(strength = 15) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = e => {
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width  - 0.5
      const y = (e.clientY - rect.top)  / rect.height - 0.5
      el.style.transform = `perspective(800px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale(1.03)`
      el.style.transition = 'transform 0.1s ease'
      // Spotlight
      const spot = el.querySelector('.card-spotlight')
      if (spot) {
        spot.style.background = `radial-gradient(300px circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(0,229,255,0.12), transparent 60%)`
      }
    }
    const onLeave = () => {
      el.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)'
      el.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)'
      const spot = el.querySelector('.card-spotlight')
      if (spot) spot.style.background = 'none'
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave) }
  }, [strength])
  return ref
}

function MagneticCard({ children, className = '' }) {
  const ref = useMagneticTilt(12)
  return (
    <div ref={ref} className={`relative ${className}`} style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
      <div className="card-spotlight absolute inset-0 rounded-2xl pointer-events-none z-10 transition-all duration-200" />
      {children}
    </div>
  )
}

const fadeUp = {
  hidden:  { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0 },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
}

const chipVariant = {
  hidden:  { opacity: 0, scale: 0.7, y: 20 },
  visible: { opacity: 1, scale: 1,   y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } },
}

export default function About() {
  const sectionRef = useRef(null)
  const isInView   = useInView(sectionRef, { once: true, margin: '-80px' })

  /* Parallax on scroll */
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const rawY   = useTransform(scrollYProgress, [0, 1], [60, -60])
  const springY = useSpring(rawY, { stiffness: 80, damping: 20 })

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative mx-[3%] my-8 rounded-3xl overflow-hidden
                 border border-white/7
                 bg-gradient-to-br from-cyan-500/4 via-transparent to-purple-500/4"
      style={{
        boxShadow: '0 0 0 1px rgba(0,200,255,0.1), 0 0 60px rgba(0,200,255,0.05), inset 0 0 80px rgba(0,200,255,0.03)',
      }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-[10%] w-[80%] h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(0,200,255,0.6), transparent)', boxShadow: '0 0 12px rgba(0,200,255,0.4)' }} />

      {/* Floating bg orbs */}
      <motion.div style={{ y: springY }}
        className="absolute top-[-80px] right-[-80px] w-[350px] h-[350px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)', y: springY }} />
      <motion.div
        className="absolute bottom-[-60px] left-[-60px] w-[280px] h-[280px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)', y: springY }} />

      <div className="relative z-10 px-[5%] py-20">

        {/* Section header */}
        <motion.div
          className="text-center mb-16"
          initial="hidden" animate={isInView ? 'visible' : 'hidden'}
          variants={fadeUp} transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full
                           border border-cyan-400/20 bg-cyan-400/5
                           font-mono text-[0.65rem] tracking-[0.25em] uppercase text-cyan-400/70">
            — WHO AM I —
          </span>
          <h2 className="font-['Barlow_Condensed'] text-[clamp(2rem,5vw,3.5rem)] font-black
                         tracking-[0.05em] text-white"
            style={{ textShadow: '0 0 40px rgba(0,229,255,0.25)' }}>
            About Me
            <span className="block w-12 h-[3px] mx-auto mt-2 rounded-full"
              style={{ background: 'linear-gradient(90deg,#00e5ff,#a855f7)' }} />
          </h2>
        </motion.div>

        {/* Main content */}
        <div className="flex items-center gap-10 max-w-[1200px] mx-auto flex-wrap md:flex-nowrap">

          {/* Left lottie */}
          <motion.div
            className="flex-shrink-0 w-[160px] md:w-[200px]"
            initial={{ opacity: 0, x: -40, rotate: -8 }}
            animate={isInView ? { opacity: 1, x: 0, rotate: 0 } : {}}
            transition={{ duration: 0.7, type: 'spring', stiffness: 120 }}
          >
            <MagneticCard className="w-full aspect-square rounded-2xl
                                     border border-white/8 bg-white/3 backdrop-blur-sm
                                     flex items-center justify-center overflow-hidden">
              <lottie-player src="/lottie/Developer.json" background="transparent"
                speed="1" loop autoplay style={{ width: '100%', height: '100%' }} />
            </MagneticCard>
          </motion.div>

          {/* Text content */}
          <motion.div
            className="flex-1 min-w-0"
            variants={stagger}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <motion.p variants={fadeUp} transition={{ duration: 0.5 }}
              className="text-[1.05rem] leading-[1.85] text-white/65 mb-4">
              I'm a passionate <strong className="text-white font-semibold">IT learner &amp; Frontend Developer</strong> focused
              on building modern, responsive, and user-centric digital experiences that leave an impression.
            </motion.p>
            <motion.p variants={fadeUp} transition={{ duration: 0.5 }}
              className="text-[1.05rem] leading-[1.85] text-white/65 mb-8">
              I enjoy turning ideas into reality through clean UI design, interactive animations,
              and scalable web applications — always pushing for that extra 1%.
            </motion.p>

            {/* Highlight chips */}
            <motion.div className="flex flex-wrap gap-3 mb-8" variants={stagger}>
              {HIGHLIGHTS.map(({ icon, label }) => (
                <motion.div
                  key={label}
                  variants={chipVariant}
                  whileHover={{ scale: 1.08, y: -3 }}
                  className="group flex items-center gap-2 px-4 py-2.5 rounded-xl cursor-default
                             border border-white/8 bg-white/4 backdrop-blur-sm
                             text-white/80 text-sm font-medium
                             transition-all duration-300
                             hover:border-cyan-400/30 hover:bg-cyan-400/6
                             hover:shadow-[0_4px_20px_rgba(0,229,255,0.12)]"
                >
                  <span className="text-base group-hover:scale-125 transition-transform duration-200">{icon}</span>
                  {label}
                </motion.div>
              ))}
            </motion.div>

            {/* Tech tags */}
            <motion.div className="flex flex-wrap gap-2" variants={stagger}>
              {TAGS.map((tag, i) => (
                <motion.span
                  key={tag}
                  variants={chipVariant}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="px-3 py-1 rounded-full text-[0.75rem] font-bold tracking-[0.06em]
                             text-cyan-400 border border-cyan-400/22 bg-cyan-400/6
                             hover:bg-cyan-400/14 hover:border-cyan-400/50
                             transition-all duration-200 cursor-default"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {tag}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>

          {/* Right lottie */}
          <motion.div
            className="flex-shrink-0 w-[140px] md:w-[180px] max-md:hidden"
            initial={{ opacity: 0, x: 40, rotate: 8 }}
            animate={isInView ? { opacity: 1, x: 0, rotate: 0 } : {}}
            transition={{ duration: 0.7, type: 'spring', stiffness: 120, delay: 0.1 }}
          >
            <MagneticCard className="w-full aspect-square rounded-2xl
                                     border border-white/8 bg-white/3 backdrop-blur-sm
                                     flex items-center justify-center overflow-hidden">
              <lottie-player src="/lottie/Stress Management.json" background="transparent"
                speed="1" loop autoplay style={{ width: '100%', height: '100%' }} />
            </MagneticCard>
          </motion.div>
        </div>

        {/* Resume button */}
        <motion.div
          className="text-center mt-16 pt-10 border-t border-white/5"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <motion.a
            href="/Abhi_Kunwar_Resume.pdf"
            target="_blank" rel="noopener"
            aria-label="View Resume PDF"
            className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-full
                       border border-white/25 bg-transparent text-white
                       font-semibold text-sm tracking-[0.08em]
                       transition-all duration-300 relative overflow-hidden"
            whileHover={{ scale: 1.05, y: -3, boxShadow: '0 12px 35px rgba(255,255,255,0.08)' }}
            whileTap={{ scale: 0.97 }}
          >
            <span className="absolute inset-0 bg-white/6 translate-x-[-100%]
                             group-hover:translate-x-0 transition-transform duration-400" />
            <i className="fas fa-file-alt relative z-10 text-cyan-400" />
            <span className="relative z-10">View Resume</span>
            <i className="fas fa-arrow-right relative z-10 text-white/40 text-xs
                          group-hover:translate-x-1 transition-transform duration-200" />
          </motion.a>
        </motion.div>

      </div>
    </section>
  )
}