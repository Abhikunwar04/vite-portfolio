import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const NAV_LINKS = [
  { href: '#hero',      label: 'Home'      },
  { href: '#about',     label: 'About'     },
  { href: '#skills',    label: 'Skills'    },
  { href: '#projects',  label: 'Projects'  },
  { href: '#interests', label: 'Interests' },
  { href: '#contact',   label: 'Contact'   },
]

const SOCIALS = [
  { href: 'https://github.com/Abhikunwar04',           icon: 'fab fa-github',    color: '#e8e8f0', label: 'GitHub'    },
  { href: 'https://www.linkedin.com/in/abhi-kunwar',   icon: 'fab fa-linkedin',  color: '#0077B5', label: 'LinkedIn'  },
  { href: 'https://www.instagram.com/_abhi__kunwar_',  icon: 'fab fa-instagram', color: '#E4405F', label: 'Instagram' },
  { href: 'https://wa.me/919410332773',                icon: 'fab fa-whatsapp',  color: '#25D366', label: 'WhatsApp'  },
]

const stagger = {
  visible: { transition: { staggerChildren: 0.07 } }
}
const fadeUp = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

export default function Footer() {
  const ref      = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-40px' })
  const year     = new Date().getFullYear()

  function scrollTo(href) {
    if (href === '#hero') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <footer
      ref={ref}
      className="relative mx-[3%] mb-6 rounded-3xl overflow-hidden border border-white/6 px-[5%] pt-14 pb-8"
      style={{
        background: 'rgba(4,4,12,0.9)',
        boxShadow: '0 0 0 1px rgba(0,229,255,0.06), inset 0 0 80px rgba(0,229,255,0.02)',
      }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-[10%] w-[80%] h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(0,229,255,0.4),rgba(168,85,247,0.4),transparent)', boxShadow: '0 0 16px rgba(0,229,255,0.2)' }} />

      {/* Bg orb */}
      <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[500px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.04) 0%, transparent 70%)' }} />

      <motion.div
        className="max-w-[1100px] mx-auto"
        variants={stagger}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        {/* Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/5">

          {/* Brand */}
          <motion.div variants={fadeUp}>
            <div
              className="font-['Barlow_Condensed'] text-[1.8rem] font-black tracking-[0.08em] mb-3 flex items-center gap-1"
              style={{
                background: 'linear-gradient(135deg,#fff 30%,#00e5ff 65%,#a855f7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ABHI<span style={{ WebkitTextFillColor: '#a855f7' }}>.</span>KUNWAR
              <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 ml-1 mb-1 shadow-[0_0_8px_#00e5ff] animate-pulse" />
            </div>
            <p className="text-white/35 text-[0.85rem] leading-relaxed max-w-[220px] mb-5">
              IT Student & Frontend Developer crafting modern web experiences from India.
            </p>

            {/* Socials */}
            <div className="flex gap-2.5">
              {SOCIALS.map(({ href, icon, color, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank" rel="noopener"
                  aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center
                             bg-white/5 border border-white/10 text-white/50 text-[0.9rem]
                             transition-all duration-300"
                  whileHover={{
                    scale: 1.2,
                    y: -3,
                    backgroundColor: color + '22',
                    borderColor: color + '88',
                    color: color,
                    boxShadow: `0 6px 20px ${color}30`,
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <i className={icon} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Nav links */}
          <motion.div variants={fadeUp}>
            <h4 className="font-mono text-[0.65rem] font-bold letter-spacing-[0.2em] tracking-[0.2em] uppercase text-cyan-400/60 mb-5">
              Navigate
            </h4>
            <ul className="flex flex-col gap-2.5">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <button
                    onClick={() => scrollTo(href)}
                    className="group flex items-center gap-2 text-[0.85rem] text-white/38
                               hover:text-white transition-all duration-200 cursor-pointer"
                  >
                    <span
                      className="w-0 h-px bg-cyan-400 group-hover:w-3 transition-all duration-250"
                    />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Connect */}
          <motion.div variants={fadeUp}>
            <h4 className="font-mono text-[0.65rem] font-bold tracking-[0.2em] uppercase text-cyan-400/60 mb-5">
              Connect
            </h4>
            <ul className="flex flex-col gap-2.5">
              {[
                { href: '#contact',                                    label: 'Send Message'   },
                { href: '/Abhi_Kunwar_Resume.pdf',                    label: 'View Resume',  external: true },
                { href: 'photo/index.html',                            label: 'Photofolio'     },
                { href: 'https://github.com/Abhikunwar04',            label: 'GitHub Profile', external: true },
              ].map(({ href, label, external }) => (
                <li key={label}>
                  {external ? (
                    <a
                      href={href}
                      target="_blank" rel="noopener"
                      className="group flex items-center gap-2 text-[0.85rem] text-white/38 hover:text-white transition-all duration-200"
                    >
                      <span className="w-0 h-px bg-purple-400 group-hover:w-3 transition-all duration-250" />
                      {label}
                    </a>
                  ) : (
                    <button
                      onClick={() => href.startsWith('#') ? scrollTo(href) : window.open(href)}
                      className="group flex items-center gap-2 text-[0.85rem] text-white/38 hover:text-white transition-all duration-200 cursor-pointer"
                    >
                      <span className="w-0 h-px bg-purple-400 group-hover:w-3 transition-all duration-250" />
                      {label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <motion.div
          className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8"
          variants={fadeUp}
        >
          <p className="text-white/22 text-[0.8rem] tracking-[0.04em]">
            Made with{' '}
            <span
              className="inline-block text-red-400 text-[0.95rem]"
              style={{ animation: 'heartbeat 1.2s ease-in-out infinite' }}
            >
              ♥
            </span>
            {' '}by Abhi Kunwar &nbsp;·&nbsp; © 2025–{year}
          </p>

          {/* Status */}
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-400/6 border border-emerald-400/18">
            <span className="w-[6px] h-[6px] rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            <span className="font-mono text-[0.65rem] text-emerald-400/70 tracking-[0.12em] uppercase">
              Open to work
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Heartbeat keyframe */}
      <style>{`
        @keyframes heartbeat {
          0%,100%{transform:scale(1)}
          15%{transform:scale(1.35)}
          30%{transform:scale(1)}
          45%{transform:scale(1.2)}
          60%{transform:scale(1)}
        }
      `}</style>
    </footer>
  )
}