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

  /* ── Scroll hide/show + glassmorphism ── */
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset
      setScrolled(cur > 20)
      setHidden(cur > lastY.current && cur > 80)
      lastY.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    setTimeout(() => setRevealed(true), 2200)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Active section tracker — FIXED ──
     hero section ko alag handle karo:
     agar scroll top pe hai (heroScroll visible hai) toh index=0
     baaki sections ke liye IntersectionObserver */
  useEffect(() => {
    // Hero: scroll position se detect karo
    const checkHero = () => {
      const heroScroll = document.getElementById('heroScroll')
      if (!heroScroll) return false
      const rect = heroScroll.getBoundingClientRect()
      // hero section screen mein hai
      return rect.bottom > window.innerHeight * 0.3
    }

    const ids = ['about', 'skills', 'projects', 'interests', 'contact']

    const obs = new IntersectionObserver(
      entries => {
        // Pehle check karo hero visible hai ya nahi
        if (checkHero()) { setActiveIdx(0); return }

        entries.forEach(e => {
          if (e.isIntersecting) {
            const i = ids.indexOf(e.target.id)
            if (i !== -1) setActiveIdx(i + 1) // +1 kyunki hero index 0 hai
          }
        })
      },
      { threshold: 0.35, rootMargin: '-60px 0px -60px 0px' }
    )

    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })

    // Scroll event se bhi hero track karo
    const onScroll = () => {
      if (checkHero()) setActiveIdx(0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      obs.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    const fn = e => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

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
        'fixed top-0 left-0 w-full z-[100] flex items-center justify-between px-6 md:px-10 py-2.5',
        'transition-all duration-500',
        scrolled
          ? 'bg-[rgba(4,4,14,0.88)] backdrop-blur-2xl shadow-[0_1px_40px_rgba(0,0,0,0.7)] border-b border-white/5'
          : 'bg-transparent',
        hidden   ? '-translate-y-full' : 'translate-y-0',
        revealed ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      ].join(' ')}
    >
      {/* ── BRAND ── */}
      <div className="flex items-center gap-2.5">

        {/* Lottie logo */}
        <a href="#hero" onClick={e => handleClick(e, '#hero')} className="select-none flex items-center">
          <lottie-player
            src="/lottie/Abhi.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{ width: '120px', height: '40px' }}
          />
        </a>

        {/* Pulsing dot */}
        <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#00e5ff] animate-pulse flex-shrink-0" />

        {/* Profile gif */}
        <div
          className="w-9 h-9 rounded-full overflow-hidden border-2 border-cyan-400/25 cursor-pointer flex-shrink-0
                     hover:border-cyan-400/70 hover:scale-110 hover:shadow-[0_0_14px_rgba(0,229,255,0.4)]
                     transition-all duration-300"
        >
          <img
            src="/images/profile.gif"
            alt="Abhi Kunwar"
            className="w-full h-full object-cover"
            onError={e => {
              // Fallback to text if gif not found
              e.target.style.display = 'none'
              e.target.parentElement.innerHTML =
                '<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.75rem;color:#fff;font-family:sans-serif">AK</div>'
            }}
          />
        </div>
      </div>

      {/* ── DESKTOP NAV ── */}
      <nav>
        <ul className={[
          // Mobile fullscreen overlay
          'max-md:fixed max-md:inset-0 max-md:flex-col max-md:justify-center max-md:items-center',
          'max-md:bg-[rgba(4,4,14,0.97)] max-md:backdrop-blur-2xl max-md:z-[150]',
          'max-md:transition-all max-md:duration-500',
          menuOpen
            ? 'max-md:translate-y-0 max-md:opacity-100 max-md:pointer-events-auto'
            : 'max-md:-translate-y-full max-md:opacity-0 max-md:pointer-events-none',
          'flex gap-0.5 list-none',
        ].join(' ')}>

          {/* Mobile close btn */}
          <li className="md:hidden absolute top-6 right-6 list-none">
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
              <li key={href} className="max-md:w-full list-none">
                <a
                  href={href}
                  onClick={e => handleClick(e, href)}
                  className={[
                    'group relative flex items-center justify-center gap-2',
                    'px-3.5 py-2.5 rounded-xl',
                    'font-["Outfit"] text-[0.76rem] font-semibold tracking-widest uppercase',
                    'border transition-all duration-300 select-none',
                    'max-md:justify-center max-md:px-8 max-md:py-4 max-md:rounded-2xl',
                    'max-md:font-["Barlow_Condensed"] max-md:font-bold max-md:tracking-[0.12em] max-md:text-lg',
                  ].join(' ')}
                  style={{
                    '--nc': color,
                    ...(isActive ? {
                      background: color + '18',
                      borderColor: color + '55',
                      color: color,
                      boxShadow: `0 0 20px ${color}20`,
                    } : {
                      background: 'transparent',
                      borderColor: 'transparent',
                      color: 'rgba(255,255,255,0.55)',
                    })
                  }}
                >
                  <i
                    className={`fas ${icon} text-[1rem] transition-all duration-300`}
                    style={{
                      color: isActive ? color : 'rgba(255,255,255,0.45)',
                      // FIXED: always show glow, stronger when active
                      filter: isActive
                        ? `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 16px ${color}) drop-shadow(0 0 30px ${color}60)`
                        : `drop-shadow(0 0 4px ${color}50)`,
                      transform: isActive ? 'translateY(-1px) scale(1.1)' : 'none',
                      animation: isActive ? 'none' : 'none',
                    }}
                    aria-hidden="true"
                  />

                  {/* Mobile label */}
                  <span className="md:hidden">{label}</span>

                  {/* Desktop tooltip */}
                  <span
                    className="max-md:hidden absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2
                               translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0
                               text-[0.58rem] font-bold tracking-[0.14em] uppercase whitespace-nowrap
                               px-3 py-1 rounded-md pointer-events-none
                               transition-all duration-200 z-50
                               bg-[rgba(4,4,14,0.95)] border"
                    style={{
                      color: color,
                      borderColor: color + '55',
                      boxShadow: `0 4px 16px rgba(0,0,0,0.6), 0 0 8px ${color}20`,
                    }}
                  >
                    {label}
                  </span>

                  {/* Hover glow effect */}
                  {!isActive && (
                    <span
                      className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      style={{ background: color + '0a', borderColor: color + '30', border: `1px solid ${color}30` }}
                    />
                  )}
                </a>
              </li>
            )
          })}
        </ul>

        {/* Hamburger */}
        <button
          className={[
            'md:hidden flex flex-col justify-center items-center gap-[5px]',
            'w-11 h-11 rounded-xl border transition-all duration-300 z-[200] ml-2',
            menuOpen
              ? 'bg-cyan-400/10 border-cyan-400/40'
              : 'bg-white/5 border-white/10',
          ].join(' ')}
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span className={`block w-[22px] h-[2px] bg-white rounded-sm transition-all duration-400 origin-center ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`block w-[22px] h-[2px] bg-white rounded-sm transition-all duration-300 ${menuOpen ? 'opacity-0 scale-x-0' : ''}`} />
          <span className={`block w-[22px] h-[2px] bg-white rounded-sm transition-all duration-400 origin-center ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>
      </nav>

      {/* Available badge */}
      <div className="max-md:hidden flex items-center gap-2 px-3.5 py-1.5
                      bg-emerald-400/7 border border-emerald-400/20 rounded-full flex-shrink-0">
        <span className="w-[6px] h-[6px] rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse" />
        <span className="font-['Outfit'] text-[0.68rem] font-semibold tracking-wide text-emerald-400/85">
          Available
        </span>
      </div>
    </header>
  )
}