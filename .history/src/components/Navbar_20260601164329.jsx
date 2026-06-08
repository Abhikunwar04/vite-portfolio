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
  const [pillStyle, setPillStyle] = useState({})
  const navRef   = useRef(null)
  const btnRefs  = useRef([])
  const lastY    = useRef(0)

  /* ── Scroll hide/show ── */
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset
      setScrolled(cur > 40)
      setHidden(cur > lastY.current && cur > 100)
      lastY.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    setTimeout(() => setRevealed(true), 2200)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Active section tracker (BUG FIXED) ── */
  useEffect(() => {
    // NOTE: index must match NAV_ITEMS order exactly
    // NAV_ITEMS[0] = hero (top), [1] = about, [2] = skills, etc.
    const SECTION_IDS = ['about', 'skills', 'projects', 'interests', 'contact']

    const handleScroll = () => {
      // Force Home when near top
      if (window.scrollY < 80) {
        setActiveIdx(0)
        return
      }

      // threshold = 35% from top of viewport
      const threshold = window.scrollY + window.innerHeight * 0.35

      let current = 0 // default to Home

      SECTION_IDS.forEach((id, i) => {
        const el = document.getElementById(id)
        if (el && threshold >= el.offsetTop) {
          current = i + 1 // +1 because NAV_ITEMS[0] is hero
        }
      })

      setActiveIdx(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  /* ── Move active pill ── */
  useEffect(() => {
    const btn = btnRefs.current[activeIdx]
    const island = navRef.current
    if (!btn || !island) return

    const bRect = btn.getBoundingClientRect()
    const iRect = island.getBoundingClientRect()
    const color = NAV_ITEMS[activeIdx].color

    setPillStyle({
      left:   bRect.left - iRect.left,
      top:    bRect.top  - iRect.top,
      width:  bRect.width,
      height: bRect.height,
      background: color + '18',
      border: `1px solid ${color}50`,
      boxShadow: `0 0 20px ${color}15, inset 0 0 12px ${color}08`,
    })
  }, [activeIdx, revealed])

  /* ── Keyboard / body lock ── */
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
    const index = NAV_ITEMS.findIndex(item => item.href === href)
    if (index !== -1) setActiveIdx(index)
    setMenuOpen(false)
    setTimeout(() => scrollTo(href), menuOpen ? 350 : 0)
  }

  return (
    <header
      id="top-bar"
      className={[
        'fixed top-0 left-0 w-full z-[100] flex items-center justify-center px-4 py-2.5',
        'transition-all duration-500 pointer-events-none',
        hidden    ? '-translate-y-full' : 'translate-y-0',
        revealed  ? 'opacity-100' : 'opacity-0',
      ].join(' ')}
    >
      {/* ── FLOATING ISLAND ── */}
      <div
        ref={navRef}
        className={[
          'pointer-events-auto relative flex items-center gap-1',
          'px-2 py-1.5 rounded-[50px]',
          'transition-all duration-500',
          scrolled
            ? 'bg-[rgba(6,6,18,0.78)] backdrop-blur-[28px] saturate-150 border border-white/10 shadow-[0_8px_48px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]'
            : 'bg-[rgba(6,6,16,0.42)] backdrop-blur-[16px] border border-white/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.3)]',
        ].join(' ')}
      >
        {/* Animated active pill */}
        <span
          className="absolute rounded-[40px] transition-all duration-[420ms] ease-[cubic-bezier(0.34,1.3,0.64,1)]"
          style={pillStyle}
          aria-hidden="true"
        />

        {/* ── BRAND ── */}
        
          href="#hero"
          onClick={e => handleClick(e, '#hero')}
          className="relative z-10 flex items-center gap-2 pr-3 pl-1 select-none"
        >
          <div className="w-7 h-7 rounded-full overflow-hidden border border-cyan-400/30
                          hover:border-cyan-400/70 hover:scale-110 hover:shadow-[0_0_12px_rgba(0,229,255,0.4)]
                          transition-all duration-300 flex-shrink-0">
            <img
              src="/images/profile.gif"
              alt="AK"
              className="w-full h-full object-cover"
              onError={e => {
                e.target.style.display = 'none'
                e.target.parentElement.innerHTML =
                  '<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.65rem;color:#fff">AK</div>'
              }}
            />
          </div>
          <span className="font-['Outfit'] text-[0.7rem] font-bold tracking-[0.05em] text-white/80 hidden sm:block">
            Abhi
          </span>
        </a>

        {/* Divider */}
        <span className="w-px h-5 bg-white/8 mx-1" aria-hidden="true" />

        {/* ── DESKTOP NAV ICONS ── */}
        {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
          const isActive = activeIdx === i
          return (
            
              key={href}
              ref={el => { btnRefs.current[i] = el }}
              href={href}
              onClick={e => handleClick(e, href)}
              aria-label={label}
              className="max-md:hidden relative z-10 flex items-center justify-center w-10 h-9 rounded-[40px] group"
            >
              <i
                className={`fas ${icon} text-[14px] transition-all duration-300`}
                style={{
                  color: isActive ? color : 'rgba(255,255,255,0.40)',
                  filter: isActive
                    ? `drop-shadow(0 0 5px ${color}90) drop-shadow(0 0 12px ${color}55)`
                    : 'none',
                  transform: isActive ? 'translateY(-1px) scale(1.08)' : 'none',
                }}
                aria-hidden="true"
              />

              {/* Hover bg */}
              {!isActive && (
                <span
                  className="absolute inset-0 rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: color + '0d', border: `1px solid ${color}22` }}
                />
              )}

              {/* Tooltip */}
              <span
                className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2
                           translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0
                           text-[9px] font-bold tracking-[0.14em] uppercase whitespace-nowrap
                           px-2.5 py-1 rounded-lg pointer-events-none transition-all duration-200 z-50"
                style={{
                  color,
                  background: 'rgba(4,4,14,0.96)',
                  border: `1px solid ${color}40`,
                  boxShadow: `0 4px 16px rgba(0,0,0,0.6)`,
                }}
              >
                {label}
              </span>
            </a>
          )
        })}

        {/* Divider */}
        <span className="max-md:hidden w-px h-5 bg-white/8 mx-1" aria-hidden="true" />

        {/* Available badge */}
        <div className="max-md:hidden relative z-10 flex items-center gap-1.5 px-3 py-1.5
                        bg-emerald-400/[0.07] border border-emerald-400/20 rounded-full">
          <span className="w-[5px] h-[5px] rounded-full bg-emerald-400
                           shadow-[0_0_7px_rgba(52,211,153,0.9)] animate-pulse" />
          <span className="font-['Outfit'] text-[0.62rem] font-bold tracking-[0.10em]
                           text-emerald-400/85 uppercase">
            Available
          </span>
        </div>

        {/* ── HAMBURGER (mobile) ── */}
        <button
          className={[
            'md:hidden relative z-10 flex flex-col justify-center items-center gap-[5px]',
            'w-10 h-9 rounded-xl border transition-all duration-300 ml-1',
            menuOpen
              ? 'bg-cyan-400/10 border-cyan-400/40'
              : 'bg-white/[0.04] border-white/8',
          ].join(' ')}
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span className={`block w-[18px] h-[1.5px] bg-white rounded-sm transition-all duration-300 ${menuOpen ? 'translate-y-[6px] rotate-45' : ''}`} />
          <span className={`block w-[18px] h-[1.5px] bg-white rounded-sm transition-all duration-300 ${menuOpen ? 'opacity-0 scale-x-0' : ''}`} />
          <span className={`block w-[18px] h-[1.5px] bg-white rounded-sm transition-all duration-300 ${menuOpen ? '-translate-y-[6px] -rotate-45' : ''}`} />
        </button>
      </div>

      {/* ── MOBILE FULLSCREEN MENU ── */}
      <div
        className={[
          'md:hidden fixed inset-0 z-[150] flex flex-col justify-center items-center gap-3',
          'bg-[rgba(4,4,14,0.97)] backdrop-blur-2xl',
          'transition-all duration-500',
          menuOpen
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none -translate-y-4',
        ].join(' ')}
      >
        <button
          onClick={() => setMenuOpen(false)}
          className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/5 border border-white/10
                     text-white/60 text-lg flex items-center justify-center
                     hover:bg-red-500/15 hover:border-red-400/40 hover:text-red-400 transition-all duration-300"
          aria-label="Close menu"
        >
          <i className="fas fa-times" />
        </button>

        {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
          const isActive = activeIdx === i
          return (
            
              key={href}
              href={href}
              onClick={e => handleClick(e, href)}
              className="flex items-center gap-4 px-10 py-4 rounded-2xl w-72 transition-all duration-300"
              style={{
                background: isActive ? color + '15' : 'transparent',
                border: `1px solid ${isActive ? color + '40' : 'transparent'}`,
              }}
            >
              <i
                className={`fas ${icon} text-xl w-6`}
                style={{
                  color: isActive ? color : 'rgba(255,255,255,0.35)',
                  filter: isActive ? `drop-shadow(0 0 6px ${color}80)` : 'none',
                }}
                aria-hidden="true"
              />
              <span
                className="font-['Outfit'] text-lg font-bold tracking-[0.10em] uppercase"
                style={{ color: isActive ? color : 'rgba(255,255,255,0.55)' }}
              >
                {label}
              </span>
            </a>
          )
        })}
      </div>
    </header>
  )
}