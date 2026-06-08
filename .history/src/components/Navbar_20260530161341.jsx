import { useState, useRef, useEffect } from 'react'

const NAV_ITEMS = [
  { href: '#hero',      icon: 'fa-house',       label: 'Home',      color: '#00e5ff' },
  { href: '#about',     icon: 'fa-user',         label: 'About',     color: '#a78bfa' },
  { href: '#skills',    icon: 'fa-bolt',         label: 'Skills',    color: '#34d399' },
  { href: '#projects',  icon: 'fa-folder-open',  label: 'Projects',  color: '#fbbf24' },
  { href: '#interests', icon: 'fa-heart',        label: 'Interests', color: '#f472b6' },
  { href: '#contact',   icon: 'fa-envelope',     label: 'Contact',   color: '#fb923c' },
]

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false)
  const [hidden,    setHidden]    = useState(false)
  const [revealed,  setRevealed]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const lastY = useRef(0)

  // scroll hide/show + glassmorphism
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset
      setScrolled(cur > 20)
      setHidden(cur > lastY.current && cur > 80)
      lastY.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    // reveal after preloader
    setTimeout(() => setRevealed(true), 2200)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // active section tracker
  useEffect(() => {
    const ids = NAV_ITEMS.map(n => n.href.slice(1))
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          const i = ids.indexOf(e.target.id)
          if (i !== -1) setActiveIdx(i)
        }
      }),
      { threshold: 0.4 }
    )
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  // ESC closes menu
  useEffect(() => {
    const fn = e => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

  // body scroll lock
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  const scrollTo = href => {
    if (href === '#hero') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleClick = (e, href) => {
    e.preventDefault()
    setMenuOpen(false)
    setTimeout(() => scrollTo(href), menuOpen ? 350 : 0)
  }

  return (
    <header
      id="top-bar"
      className={[
        'fixed top-0 left-0 w-full z-[100] flex items-center justify-between px-10 py-3',
        'transition-all duration-500',
        scrolled ? 'bg-black/70 backdrop-blur-xl shadow-[0_1px_40px_rgba(0,0,0,0.6)] border-b border-white/5' : 'bg-transparent',
        hidden   ? '-translate-y-full' : 'translate-y-0',
        revealed ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      ].join(' ')}
    >
      {/* ── BRAND ── */}
      <div className="flex items-center gap-3">
        <a
          href="#hero"
          onClick={e => handleClick(e, '#hero')}
          className="font-['Barlow_Condensed'] text-2xl font-black tracking-widest
                     bg-gradient-to-r from-white via-cyan-400 to-purple-400
                     bg-clip-text text-transparent select-none"
        >
          ABHI<span className="text-purple-400" style={{ WebkitTextFillColor: '#a855f7' }}>.</span>KUNWAR
          <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 ml-1 mb-1
                           shadow-[0_0_10px_#00e5ff] animate-pulse align-middle" />
        </a>

        {/* profile avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500
                        flex items-center justify-center text-white text-xs font-bold
                        border-2 border-cyan-400/20 cursor-pointer
                        hover:scale-110 hover:border-cyan-400/60 hover:shadow-[0_0_14px_rgba(0,229,255,0.4)]
                        transition-all duration-300 select-none">
          AK
        </div>
      </div>

      {/* ── DESKTOP NAV ── */}
      <nav>
        {/* Mobile fullscreen menu */}
        <ul className={[
          'max-md:fixed max-md:inset-0 max-md:flex-col max-md:justify-center max-md:items-center',
          'max-md:bg-[rgba(6,6,16,0.97)] max-md:backdrop-blur-2xl max-md:z-[150]',
          'max-md:transition-all max-md:duration-500',
          menuOpen
            ? 'max-md:translate-y-0 max-md:opacity-100 max-md:pointer-events-auto'
            : 'max-md:-translate-y-full max-md:opacity-0 max-md:pointer-events-none',
          'flex gap-1 list-none',
        ].join(' ')}>

          {/* mobile close btn */}
          <li className="md:hidden absolute top-6 right-6">
            <button
              onClick={() => setMenuOpen(false)}
              className="w-11 h-11 rounded-full bg-white/5 border border-white/10
                         text-white/70 text-xl flex items-center justify-center
                         hover:bg-red-500/15 hover:border-red-400/40 hover:text-red-400
                         transition-all duration-300"
              aria-label="Close menu"
            >
              <i className="fas fa-times" />
            </button>
          </li>

          {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
            const isActive = activeIdx === i
            return (
              <li key={href} className="max-md:w-full">
                <a
                  href={href}
                  onClick={e => handleClick(e, href)}
                  className={[
                    'group relative flex items-center gap-2 px-4 py-2 rounded-xl',
                    'font-["Outfit"] text-[0.78rem] font-semibold tracking-widest uppercase',
                    'border transition-all duration-250 select-none',
                    // mobile styles
                    'max-md:justify-center max-md:px-8 max-md:py-4 max-md:text-lg max-md:rounded-2xl',
                    'max-md:font-["Barlow_Condensed"] max-md:font-bold max-md:tracking-[0.12em]',
                    isActive
                      ? 'border-[--nc]/30 text-[--nc]'
                      : 'border-transparent text-white/50 hover:text-[--nc] hover:border-[--nc]/20 hover:bg-[--nc]/6',
                  ].join(' ')}
                  style={{ '--nc': color }}
                >
                  <i
                    className={`fas ${icon} text-[1rem] transition-all duration-300
                                ${isActive
                                  ? 'text-[--nc] drop-shadow-[0_0_8px_var(--nc)]'
                                  : 'text-white/40 group-hover:text-[--nc] group-hover:-translate-y-1 group-hover:scale-125 group-hover:drop-shadow-[0_0_8px_var(--nc)]'
                                }`}
                    style={{ '--nc': color }}
                    aria-hidden="true"
                  />
                  {/* desktop: label hidden, shown in tooltip */}
                  <span className="md:hidden">{label}</span>

                  {/* desktop tooltip */}
                  <span
                    className="max-md:hidden absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2
                               translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0
                               text-[0.58rem] font-bold tracking-[0.14em] uppercase whitespace-nowrap
                               px-3 py-1 rounded-md pointer-events-none
                               transition-all duration-200 z-50
                               bg-[rgba(6,6,16,0.95)] border border-[--nc]/40
                               shadow-[0_4px_16px_rgba(0,0,0,0.5)]"
                    style={{ color: color, '--nc': color }}
                  >
                    {label}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>

        {/* ── HAMBURGER ── */}
        <button
          className={[
            'md:hidden flex flex-col justify-center items-center gap-[5px]',
            'w-11 h-11 rounded-xl border transition-all duration-300 z-[200]',
            menuOpen
              ? 'bg-cyan-400/10 border-cyan-400/40'
              : 'bg-white/5 border-white/10 hover:bg-white/8 hover:border-white/20',
          ].join(' ')}
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span className={`block w-[22px] h-[2px] bg-white rounded-sm
                            transition-transform duration-400 origin-center
                            ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`block w-[22px] h-[2px] bg-white rounded-sm
                            transition-all duration-300
                            ${menuOpen ? 'opacity-0 scale-x-0' : ''}`} />
          <span className={`block w-[22px] h-[2px] bg-white rounded-sm
                            transition-transform duration-400 origin-center
                            ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>
      </nav>

      {/* ── AVAILABLE BADGE ── */}
      <div className="max-md:hidden flex items-center gap-2 px-4 py-[6px]
                      bg-emerald-400/7 border border-emerald-400/20 rounded-full">
        <span className="w-[6px] h-[6px] rounded-full bg-emerald-400
                         shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse" />
        <span className="font-['Outfit'] text-[0.68rem] font-semibold tracking-wide
                         text-emerald-400/80">
          Available
        </span>
      </div>
    </header>
  )
}