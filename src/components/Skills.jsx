import { useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'

const SKILLS = [
  { label: 'React',        icon: 'fab fa-react',       color: '#61DBFB' },
  { label: 'HTML5',        icon: 'fab fa-html5',        color: '#E44D26' },
  { label: 'CSS3',         icon: 'fab fa-css3-alt',     color: '#264de4' },
  { label: 'JavaScript',   icon: 'fab fa-js',           color: '#f0db4f' },
  { label: 'Node.js',      icon: 'fab fa-node-js',      color: '#68A063' },
  { label: 'GitHub',       icon: 'fab fa-github',       color: '#e8e8f0' },
  { label: 'Python',       icon: 'fab fa-python',       color: '#3776AB' },
  { label: 'MySQL',        icon: 'fas fa-database',     color: '#00758F' },
  { label: 'MongoDB',      icon: 'fas fa-leaf',         color: '#4DB33D' },
  { label: 'VS Code',      icon: 'fas fa-code',         color: '#007ACC' },
  { label: 'Figma',        icon: 'fab fa-figma',        color: '#F24E1E' },
  { label: 'Bootstrap',    icon: 'fab fa-bootstrap',    color: '#7952B3' },
]

// Duplicate for seamless loop
const TRACK_ITEMS = [...SKILLS, ...SKILLS]

const fadeUp = {
  hidden:  { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
}

function SkillCard({ label, icon, color }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onEnter = () => {
      el.style.setProperty('--skill-color', color)
      el.style.borderColor = color + '55'
      el.style.background  = color + '12'
      el.style.boxShadow   = `0 0 24px ${color}30, 0 0 1px ${color}80 inset`
      el.style.transform   = 'translateY(-8px) scale(1.07)'
      const ico = el.querySelector('i')
      if (ico) {
        ico.style.color      = color
        ico.style.filter     = `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 20px ${color}80)`
        ico.style.transform  = 'scale(1.3) rotate(-8deg)'
      }
    }
    const onLeave = () => {
      el.style.borderColor = ''
      el.style.background  = ''
      el.style.boxShadow   = ''
      el.style.transform   = ''
      const ico = el.querySelector('i')
      if (ico) { ico.style.color = ''; ico.style.filter = ''; ico.style.transform = '' }
    }
    el.addEventListener('mouseenter', onEnter)
    el.addEventListener('mouseleave', onLeave)
    return () => { el.removeEventListener('mouseenter', onEnter); el.removeEventListener('mouseleave', onLeave) }
  }, [color])

  return (
    <div
      ref={ref}
      className="flex flex-col items-center justify-center gap-2
                 w-[110px] h-[90px] mx-2 flex-shrink-0 rounded-2xl
                 border border-white/7 bg-white/3 backdrop-blur-sm
                 text-white/55 text-[0.72rem] font-medium tracking-wide
                 cursor-default select-none
                 md:w-[120px] md:h-[100px]"
      style={{ transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)' }}
    >
      <i
        className={`${icon} text-[1.8rem] md:text-[2rem]`}
        aria-hidden="true"
        style={{ color: color + '80', transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)' }}
      />
      <span>{label}</span>
    </div>
  )
}

export default function Skills() {
  const sectionRef = useRef(null)
  const trackRef   = useRef(null)
  const isInView   = useInView(sectionRef, { once: true, margin: '-60px' })

  // Pause on hover
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const pause  = () => track.style.animationPlayState = 'paused'
    const resume = () => track.style.animationPlayState = 'running'
    track.addEventListener('mouseenter', pause)
    track.addEventListener('mouseleave', resume)
    return () => { track.removeEventListener('mouseenter', pause); track.removeEventListener('mouseleave', resume) }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative mx-[3%] my-8 rounded-3xl overflow-hidden
                 border border-white/7 py-16
                 bg-gradient-to-br from-emerald-500/3 via-transparent to-cyan-500/3"
      style={{
        boxShadow: '0 0 0 1px rgba(0,255,180,0.08), 0 0 60px rgba(0,255,180,0.04), inset 0 0 80px rgba(0,255,180,0.02)',
      }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-[10%] w-[80%] h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(0,255,180,0.6),transparent)', boxShadow: '0 0 12px rgba(0,255,180,0.4)' }} />

      {/* Section header */}
      <motion.div
        className="text-center mb-12 px-[5%]"
        initial="hidden" animate={isInView ? 'visible' : 'hidden'}
        variants={fadeUp}
      >
        <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full
                         border border-emerald-400/20 bg-emerald-400/5
                         font-mono text-[0.65rem] tracking-[0.25em] uppercase text-emerald-400/70">
          — TECH STACK —
        </span>
        <h2
          className="font-['Barlow_Condensed'] text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[0.05em] text-white"
          style={{ textShadow: '0 0 40px rgba(0,255,180,0.2)' }}
        >
          My Skills
          <span className="block w-12 h-[3px] mx-auto mt-2 rounded-full"
            style={{ background: 'linear-gradient(90deg,#34d399,#00e5ff)' }} />
        </h2>
        <p className="text-white/40 text-sm mt-3 tracking-wide">
          Hover to see the glow · Scroll to explore
        </p>
      </motion.div>

      {/* ── Ticker row 1 — left to right ── */}
      <div className="relative overflow-hidden mb-4">
        {/* Fade edges */}
        <div className="absolute top-0 left-0 w-24 h-full z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, #060610 0%, transparent 100%)' }} />
        <div className="absolute top-0 right-0 w-24 h-full z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, #060610 0%, transparent 100%)' }} />

        <div
          ref={trackRef}
          className="flex skills-track"
          style={{ width: 'max-content' }}
        >
          {TRACK_ITEMS.map((skill, i) => (
            <SkillCard key={`row1-${i}`} {...skill} />
          ))}
        </div>
      </div>

      {/* ── Ticker row 2 — right to left (reverse) ── */}
      <div className="relative overflow-hidden">
        <div className="absolute top-0 left-0 w-24 h-full z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, #060610 0%, transparent 100%)' }} />
        <div className="absolute top-0 right-0 w-24 h-full z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, #060610 0%, transparent 100%)' }} />

        <div
          className="flex skills-track"
          style={{ width: 'max-content', animationDirection: 'reverse', animationDuration: '35s' }}
        >
          {/* Reversed order for variety */}
          {[...TRACK_ITEMS].reverse().map((skill, i) => (
            <SkillCard key={`row2-${i}`} {...skill} />
          ))}
        </div>
      </div>

      {/* Bottom stats */}
      <motion.div
        className="flex justify-center gap-8 mt-12 px-[5%] flex-wrap"
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        {[
          { num: '12+', label: 'Technologies' },
          { num: '10+', label: 'Projects Built' },
          { num: '2+',  label: 'Years Learning' },
        ].map(({ num, label }) => (
          <div key={label} className="text-center group cursor-default">
            <div
              className="font-['Barlow_Condensed'] text-[2.2rem] font-black text-white leading-none
                         group-hover:text-transparent transition-all duration-300"
              style={{
                WebkitTextStroke: '1px rgba(255,255,255,0.8)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'linear-gradient(135deg,#34d399,#00e5ff)'
                e.currentTarget.style.WebkitBackgroundClip = 'text'
                e.currentTarget.style.WebkitTextFillColor  = 'transparent'
                e.currentTarget.style.backgroundClip = 'text'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = ''
                e.currentTarget.style.WebkitBackgroundClip = ''
                e.currentTarget.style.WebkitTextFillColor  = ''
                e.currentTarget.style.backgroundClip = ''
              }}
            >
              {num}
            </div>
            <div className="text-white/40 text-xs tracking-[0.12em] uppercase mt-1">{label}</div>
          </div>
        ))}
      </motion.div>
    </section>
  )
}