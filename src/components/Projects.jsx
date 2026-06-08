import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'

const PROJECTS = [
  {
    id: 1,
    title: 'Photography Site',
    desc: 'A creative photo gallery with custom drip animation effect and immersive fullscreen viewer.',
    image: '/images/photo-gallery.png',
    tags: ['html', 'css', 'js'],
    tagLabels: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'photo/index.html',
    codeUrl: 'https://github.com/Abhikunwar04/photo-site',
    color: '#00e5ff',
    num: '01',
  },
  {
    id: 2,
    title: 'Portfolio Starter',
    desc: 'A basic animated personal site to learn and showcase projects with smooth transitions.',
    image: '/images/portfolio.png',
    tags: ['html', 'css', 'js'],
    tagLabels: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: null,
    codeUrl: 'https://github.com/Abhikunwar04/portfolio',
    color: '#a855f7',
    num: '02',
  },
]

const FILTERS = [
  { label: 'All',        value: 'all'   },
  { label: 'HTML',       value: 'html'  },
  { label: 'CSS',        value: 'css'   },
  { label: 'JavaScript', value: 'js'    },
  { label: 'React',      value: 'react' },
]

/* 3D tilt + spotlight hook */
function useTilt(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const onMove = e => {
      const rect  = el.getBoundingClientRect()
      const x     = (e.clientX - rect.left) / rect.width  - 0.5
      const y     = (e.clientY - rect.top)  / rect.height - 0.5
      const rotX  = -y * 14
      const rotY  =  x * 14

      el.style.transform  = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`
      el.style.transition = 'transform 0.1s ease'

      // Spotlight
      const spot = el.querySelector('.proj-spotlight')
      if (spot) {
        const px = (x + 0.5) * 100
        const py = (y + 0.5) * 100
        const color = el.dataset.color || '#00e5ff'
        spot.style.background = `radial-gradient(400px circle at ${px}% ${py}%, ${color}18, transparent 60%)`
        spot.style.opacity = '1'
      }
    }

    const onLeave = () => {
      el.style.transform  = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)'
      el.style.transition = 'transform 0.6s cubic-bezier(0.34,1.56,0.64,1)'
      const spot = el.querySelector('.proj-spotlight')
      if (spot) spot.style.opacity = '0'
    }

    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [])
}

function ProjectCard({ project, index }) {
  const ref     = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })
  useTilt(ref)

  return (
    <motion.div
      ref={ref}
      data-color={project.color}
      className="relative rounded-2xl overflow-hidden cursor-default"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      initial={{ opacity: 0, y: 60, scale: 0.95 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ zIndex: 10 }}
    >
      {/* Spotlight layer */}
      <div
        className="proj-spotlight absolute inset-0 pointer-events-none z-10 rounded-2xl"
        style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
      />

      {/* Top shimmer line on hover */}
      <div
        className="absolute top-0 left-0 w-full h-[1px] z-20 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent, ${project.color}cc, transparent)`,
          boxShadow: `0 0 8px ${project.color}`,
        }}
      />

      {/* Project number */}
      <div
        className="absolute top-3 right-3 z-20 font-mono text-[0.6rem] tracking-[0.2em] font-bold px-2 py-1 rounded-md"
        style={{
          color: project.color,
          background: project.color + '18',
          border: `1px solid ${project.color}33`,
        }}
      >
        {project.num}
      </div>

      {/* Image */}
      <div className="relative overflow-hidden h-[200px]">
        <img
          src={project.image}
          alt={`${project.title} preview`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700"
          style={{ transformOrigin: 'center' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        />
        {/* Image overlay gradient */}
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.7) 100%)' }} />
      </div>

      {/* Content */}
      <div className="p-5 relative z-10">
        {/* Title */}
        <h3
          className="text-lg font-bold text-white mb-2 tracking-wide"
          style={{ textShadow: `0 0 20px ${project.color}40` }}
        >
          {project.title}
        </h3>

        {/* Desc */}
        <p className="text-[0.85rem] text-white/50 leading-relaxed mb-4">
          {project.desc}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {project.tagLabels.map(tag => (
            <span
              key={tag}
              className="text-[0.68rem] font-bold tracking-[0.06em] px-2.5 py-1 rounded-full"
              style={{
                color: project.color,
                background: project.color + '14',
                border: `1px solid ${project.color}33`,
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[0.78rem] font-bold
                         text-black transition-all duration-300 hover:-translate-y-0.5
                         hover:shadow-[0_6px_20px_rgba(0,0,0,0.4)]"
              style={{ background: project.color }}
            >
              Live <i className="fas fa-external-link-alt text-[0.65rem]" />
            </a>
          ) : (
            <span className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[0.78rem] font-bold
                             text-white/30 border border-white/10 cursor-not-allowed select-none">
              Coming Soon
            </span>
          )}
          <a
            href={project.codeUrl}
            target="_blank" rel="noopener"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[0.78rem] font-bold
                       text-white/70 border border-white/15 bg-transparent
                       transition-all duration-300 hover:text-white hover:border-white/40
                       hover:-translate-y-0.5"
          >
            Code <i className="fab fa-github" />
          </a>
        </div>
      </div>
    </motion.div>
  )
}

const sectionFade = {
  hidden:  { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('all')
  const sectionRef = useRef(null)
  const isInView   = useInView(sectionRef, { once: true, margin: '-60px' })

  const filtered = PROJECTS.filter(p =>
    activeFilter === 'all' || p.tags.includes(activeFilter)
  )

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative mx-[3%] my-8 rounded-3xl overflow-hidden
                 border border-white/7 py-20 px-[5%]
                 bg-gradient-to-br from-purple-500/3 via-transparent to-pink-500/3"
      style={{
        boxShadow: '0 0 0 1px rgba(160,0,255,0.1), 0 0 60px rgba(160,0,255,0.05), inset 0 0 80px rgba(160,0,255,0.03)',
      }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-[10%] w-[80%] h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(160,0,255,0.6),transparent)', boxShadow: '0 0 12px rgba(160,0,255,0.4)' }} />

      {/* Section header */}
      <motion.div
        className="text-center mb-12"
        initial="hidden" animate={isInView ? 'visible' : 'hidden'}
        variants={sectionFade}
      >
        <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full
                         border border-purple-400/20 bg-purple-400/5
                         font-mono text-[0.65rem] tracking-[0.25em] uppercase text-purple-400/70">
          — WHAT I'VE BUILT —
        </span>
        <h2
          className="font-['Barlow_Condensed'] text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[0.05em] text-white"
          style={{ textShadow: '0 0 40px rgba(160,0,255,0.25)' }}
        >
          Projects
          <span className="block w-12 h-[3px] mx-auto mt-2 rounded-full"
            style={{ background: 'linear-gradient(90deg,#a855f7,#ec4899)' }} />
        </h2>
      </motion.div>

      {/* Filter buttons */}
      <motion.div
        className="flex justify-center flex-wrap gap-2 mb-10"
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, delay: 0.2 }}
        role="group" aria-label="Filter projects"
      >
        {FILTERS.map(({ label, value }) => (
          <motion.button
            key={value}
            onClick={() => setActiveFilter(value)}
            className="px-5 py-2 rounded-full text-[0.8rem] font-semibold tracking-[0.06em]
                       border transition-all duration-250"
            style={activeFilter === value ? {
              background: 'rgba(168,85,247,0.15)',
              borderColor: 'rgba(168,85,247,0.5)',
              color: '#a855f7',
              boxShadow: '0 0 16px rgba(168,85,247,0.2)',
            } : {
              background: 'transparent',
              borderColor: 'rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.45)',
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            {label}
          </motion.button>
        ))}
      </motion.div>

      {/* Projects grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-[900px] mx-auto">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </AnimatePresence>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <motion.div
          className="text-center py-20 text-white/30"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        >
          <i className="fas fa-folder-open text-4xl mb-4 block" />
          <p className="font-mono text-sm tracking-wider">No projects in this category yet</p>
        </motion.div>
      )}

      {/* More coming soon */}
      <motion.p
        className="text-center mt-10 text-white/25 font-mono text-xs tracking-[0.2em] uppercase"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: 0.5 }}
      >
        More projects coming soon ···
      </motion.p>
    </section>
  )
}