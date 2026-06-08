import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform, useSpring } from 'framer-motion'

const INTERESTS = [
  {
    num: '01',
    title: 'Cinephile',
    desc: 'Deep dive into films & series — from indie arthouse to blockbusters. Cinema is where storytelling meets art.',
    lottie: '/lottie/Cinema.json',
    color: '#f87171',
    bg: 'rgba(248,113,113,0.06)',
  },
  {
    num: '02',
    title: 'Music',
    desc: "Music is my constant companion — whether I'm coding, traveling, or just thinking. Every mood has a playlist.",
    lottie: '/lottie/Music.json',
    color: '#a78bfa',
    bg: 'rgba(167,139,250,0.06)',
  },
  {
    num: '03',
    title: 'Fitness',
    desc: 'Strong mind, strong body. Staying active keeps me focused, disciplined and energized every single day.',
    lottie: '/lottie/Workout.json',
    color: '#34d399',
    bg: 'rgba(52,211,153,0.06)',
  },
  {
    num: '04',
    title: 'Travelling',
    desc: 'Every place has a story. I love exploring new cultures, landscapes and finding inspiration beyond comfort zone.',
    lottie: '/lottie/Travel.json',
    color: '#38bdf8',
    bg: 'rgba(56,189,248,0.06)',
  },
]

function InterestCard({ item, index }) {
  const ref      = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  return (
    <motion.div
      ref={ref}
      className="group relative rounded-2xl p-6 cursor-default overflow-hidden"
      style={{ background: item.bg, border: '1px solid rgba(255,255,255,0.07)', willChange: 'transform' }}
      initial={{ opacity: 0, y: 60, scale: 0.94 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.55, delay: index * 0.1, ease: [0.34, 1.56, 0.64, 1] }}
      whileHover={{ y: -10, scale: 1.03 }}
    >
      {/* Top glow line */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-400"
        style={{ background: `linear-gradient(90deg, transparent, ${item.color}, transparent)` }}
      />

      {/* Radial glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none rounded-2xl"
        style={{ background: `radial-gradient(circle at 50% 0%, ${item.color}18 0%, transparent 65%)` }}
      />

      {/* Border glow */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{ border: `1px solid ${item.color}` }}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 0.3 }}
        transition={{ duration: 0.3 }}
      />

      {/* Number badge */}
      <div
        className="absolute top-4 right-4 font-mono text-[0.58rem] tracking-[0.2em] font-bold px-2 py-0.5 rounded"
        style={{ color: item.color, background: item.color + '18', border: `1px solid ${item.color}30` }}
      >
        {item.num}
      </div>

      {/* Lottie */}
      <div className="relative z-10 mb-4 transition-transform duration-400 group-hover:scale-110 group-hover:-translate-y-1">
        <lottie-player
          src={item.lottie}
          background="transparent"
          speed="1" loop autoplay
          style={{ width: '72px', height: '72px' }}
        />
      </div>

      {/* Title */}
      <h3
        className="font-['Barlow_Condensed'] text-[1.3rem] font-black tracking-[0.06em] text-white mb-2 relative z-10 transition-all duration-300"
        onMouseEnter={e => e.currentTarget.style.textShadow = `0 0 20px ${item.color}80`}
        onMouseLeave={e => e.currentTarget.style.textShadow = 'none'}
      >
        {item.title}
      </h3>

      {/* Desc */}
      <p className="text-[0.83rem] text-white/45 leading-[1.7] relative z-10">{item.desc}</p>

      {/* Bottom bar */}
      <div
        className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-500 rounded-full"
        style={{ background: `linear-gradient(90deg, ${item.color}, transparent)` }}
      />
    </motion.div>
  )
}

export default function Interests() {
  const sectionRef = useRef(null)
  const isInView   = useInView(sectionRef, { once: true, margin: '-60px' })
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const rawY    = useTransform(scrollYProgress, [0, 1], [40, -40])
  const springY = useSpring(rawY, { stiffness: 80, damping: 20 })

  return (
    <section
      ref={sectionRef}
      id="interests"
      className="relative mx-[3%] my-8 rounded-3xl overflow-hidden border border-white/7 py-20 px-[5%]"
      style={{
        background: 'rgba(8,8,16,0.6)',
        boxShadow: '0 0 0 1px rgba(255,180,0,0.08), 0 0 60px rgba(255,180,0,0.04), inset 0 0 80px rgba(255,180,0,0.02)',
      }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-[10%] w-[80%] h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(255,180,0,0.6),transparent)', boxShadow: '0 0 12px rgba(255,180,0,0.4)' }} />

      {/* Parallax orbs */}
      <motion.div className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(248,113,113,0.05) 0%, transparent 70%)', y: springY }} />
      <motion.div className="absolute bottom-[-80px] left-[-80px] w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.05) 0%, transparent 70%)', y: springY }} />

      {/* Header */}
      <motion.div
        className="text-center mb-14"
        initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
      >
        <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full border border-amber-400/20 bg-amber-400/5 font-mono text-[0.65rem] tracking-[0.25em] uppercase text-amber-400/70">
          — MY HOBBIES —
        </span>
        <h2
          className="font-['Barlow_Condensed'] text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[0.05em] text-white"
          style={{ textShadow: '0 0 40px rgba(255,180,0,0.2)' }}
        >
          Life Beyond the Screen
          <span className="block w-12 h-[3px] mx-auto mt-2 rounded-full"
            style={{ background: 'linear-gradient(90deg,#fbbf24,#f87171)' }} />
        </h2>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-[1000px] mx-auto">
        {INTERESTS.map((item, i) => (
          <InterestCard key={item.num} item={item} index={i} />
        ))}
      </div>

      {/* Quote */}
      <motion.p
        className="text-center mt-14 text-white/20 font-mono text-[0.7rem] tracking-[0.2em] uppercase italic"
        initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: 0.6 }}
      >
        "Life is too short to only write code"
      </motion.p>
    </section>
  )
}