import { useState, useRef, useEffect } from 'react'

const NAV_ITEMS = [
  { href: '#hero',      icon: 'fa-house',       label: 'Home',      color: '#00e5ff' },
  { href: '#about',     icon: 'fa-user',         label: 'About',     color: '#a78bfa' },
  { href: '#skills',    icon: 'fa-bolt',         label: 'Skills',    color: '#34d399' },
  { href: '#projects',  icon: 'fa-folder-open',  label: 'Projects',  color: '#fbbf24' },
  { href: '#interests', icon: 'fa-heart',        label: 'Interests', color: '#f472b6' },
  { href: '#contact',   icon: 'fa-envelope',     label: 'Contact',   color: '#fb923c' },
]

// Must match NAV_ITEMS order exactly (hero = index 0, handled separately)
const SECTION_IDS = ['about', 'skills', 'projects', 'interests', 'contact']

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false)
  const [hidden,    setHidden]    = useState(false)
  const [revealed,  setRevealed]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const [pillStyle, setPillStyle] = useState({})

  const islandRef    = useRef(null)
  const btnRefs      = useRef([])
  const lastY        = useRef(0)
  const scrollDir    = useRef('down') // 'up' | 'down'
  const activeIdxRef = useRef(0)      // mirror of activeIdx for use inside observer

  // Keep ref in sync with state
  useEffect(() => { activeIdxRef.current = activeIdx }, [activeIdx])

  /* ── Scroll: hide/show + glassmorphism ── */
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset
      scrollDir.current = cur > lastY.current ? 'down' : 'up'
      setScrolled(cur > 40)
      setHidden(cur > lastY.current && cur > 100)
      lastY.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    setTimeout(() => setRevealed(true), 2200)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Active section tracker using IntersectionObserver ── */
  useEffect(() => {
    // Map each section id to its NAV_ITEMS index
    // 'about' -> 1, 'skills' -> 2, etc.
    const idToIdx = {}
    SECTION_IDS.forEach((id, i) => { idToIdx[id] = i + 1 })

    // visibilityMap tracks what % of each section is visible right now
    const visibilityMap = {}
    SECTION_IDS.forEach(id => { visibilityMap[id] = 0 })

    const pickActive = () => {
      // If near the very top → Home
      if (window.scrollY < 80) {
        setActiveIdx(0)
        return
      }

      // Find which section has the highest visibility ratio
      let bestId    = null
      let bestRatio = 0
      SECTION_IDS.forEach(id => {
        if (visibilityMap[id] > bestRatio) {
          bestRatio = visibilityMap[id]
          bestId    = id
        }
      })

      if (bestId) {
        setActiveIdx(idToIdx[bestId])
      }
    }

    // Use many thresholds for smooth continuous updates
    const thresholds = Array.from({ length: 21 }, (_, i) => i * 0.05)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          visibilityMap[entry.target.id] = entry.intersectionRatio
        })
        pickActive()
      },
      {
        // rootMargin:
        //   top: -10% — dont trigger too early when scrolling down
        //   bottom: -10% — dont trigger too late when scrolling up
        rootMargin: '-10% 0px -10% 0px',
        threshold: thresholds,
      }
    )

    // Observe all sections
    SECTION_IDS.forEach(id => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    // Also watch scroll for hero detection
    const onScroll = () => {
      if (window.scrollY < 80) setActiveIdx(0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  /* ── Move active pill indicator ── */
  useEffect(() => {
    const btn    = btnRefs.current[activeIdx]
    const island = islandRef.current
    if (!btn || !island) return

    const bRect = btn.getBoundingClientRect()
    const iRect = island.getBoundingClientRect()
    const color = NAV_ITEMS[activeIdx].color

    setPillStyle({
      left:       bRect.left - iRect.left,
      top:        bRect.top  - iRect.top,
      width:      bRect.width,
      height:     bRect.height,
      background: color + '18',
      border:     `1px solid ${color}50`,
      boxShadow:  `0 0 20px ${color}15, inset 0 0 12px ${color}08`,
    })
  }, [activeIdx, revealed])

  /* ── Keyboard close ── */
  useEffect(() => {
    const fn = e => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

  /* ── Body scroll lock when mobile menu open ── */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  const scrollTo = href => {
    if (href === '#hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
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
        'fixed top-0 left-0 w-full z-[100]',
        'flex items-center justify-center',
        'px-4 py-2.5',
        'transition-all duration-500',
        hidden   ? '-translate-y-full' : 'translate-y-0',
        revealed ? 'opacity-100 pointer-events-none' : 'opacity-0 pointer-events-none',
      ].join(' ')}
    >
      {/* ── FLOATING ISLAND ── */}
      <div
        ref={islandRef}
       className={[
  'pointer-events-auto relative flex items-center',
  'justify-between md:justify-start',
  'w-[calc(100vw-24px)] md:w-auto',
  'max-w-[520px]',
  'px-2 py-1.5 rounded-[50px]',
          'transition-all duration-500',
          scrolled
            ? [
                'bg-[rgba(6,6,18,0.78)]',
                'backdrop-blur-[28px]',
                'border border-white/10',
                'shadow-[0_8px_48px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]',
              ].join(' ')
            : [
                'bg-[rgba(6,6,16,0.42)]',
                'backdrop-blur-[16px]',
                'border border-white/[0.06]',
                'shadow-[0_4px_20px_rgba(0,0,0,0.3)]',
              ].join(' '),
        ].join(' ')}
      >
        {/* Animated sliding pill */}
        <span
          className="absolute rounded-[40px] transition-all duration-[420ms] ease-[cubic-bezier(0.34,1.3,0.64,1)] pointer-events-none"
          style={pillStyle}
          aria-hidden="true"
        />

        {/* ── BRAND ── */}
        <a
          href="#hero"
          onClick={e => handleClick(e, '#hero')}
          className="relative z-10 flex items-center gap-2 pl-1 select-none flex-shrink-0"
        >
          <div
            className={[
              'w-7 h-7 rounded-full overflow-hidden flex-shrink-0',
              'border border-cyan-400/30',
              'hover:border-cyan-400/70 hover:scale-110',
              'hover:shadow-[0_0_12px_rgba(0,229,255,0.4)]',
              'transition-all duration-300',
            ].join(' ')}
          >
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
        <span
         className="hidden md:block w-px h-5 mx-1 flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.08)' }}
          aria-hidden="true"
        />

        {/* ── DESKTOP NAV ICONS ── */}
        {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
          const isActive = activeIdx === i
          return (
            <a
              key={href}
              ref={el => { btnRefs.current[i] = el }}
              href={href}
              onClick={e => handleClick(e, href)}
              aria-label={label}
              className="max-md:hidden relative z-10 flex items-center justify-center w-10 h-9 rounded-[40px] group cursor-pointer"
            >
              <i
                className={`fas ${icon} text-[14px] transition-all duration-300`}
                style={{
                  color:     isActive ? color : 'rgba(255,255,255,0.40)',
                  filter:    isActive
                    ? `drop-shadow(0 0 5px ${color}90) drop-shadow(0 0 12px ${color}55)`
                    : 'none',
                  transform: isActive ? 'translateY(-1px) scale(1.08)' : 'none',
                }}
                aria-hidden="true"
              />

              {/* Hover bg glow */}
              {!isActive && (
                <span
                  className="absolute inset-0 rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: color + '0d',
                    border:     `1px solid ${color}22`,
                  }}
                />
              )}

              {/* Tooltip */}
              <span
                className={[
                  'absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2',
                  'translate-y-1 opacity-0',
                  'group-hover:opacity-100 group-hover:translate-y-0',
                  'text-[9px] font-bold tracking-[0.14em] uppercase whitespace-nowrap',
                  'px-2.5 py-1 rounded-lg pointer-events-none',
                  'transition-all duration-200 z-50',
                ].join(' ')}
                style={{
                  color,
                  background: 'rgba(4,4,14,0.96)',
                  border:     `1px solid ${color}40`,
                  boxShadow:  '0 4px 16px rgba(0,0,0,0.6)',
                }}
              >
                {label}
              </span>
            </a>
          )
        })}

        {/* Divider */}
        <span
          className="max-md:hidden w-px h-5 mx-1 flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.08)' }}
          aria-hidden="true"
        />

        {/* Available badge */}
        <div
          className={[
            'max-md:hidden relative z-10 flex items-center gap-1.5',
            'px-3 py-1.5 rounded-full flex-shrink-0',
          ].join(' ')}
          style={{
            background: 'rgba(52,211,153,0.07)',
            border:     '1px solid rgba(52,211,153,0.20)',
          }}
        >
          <span
            className="w-[5px] h-[5px] rounded-full animate-pulse flex-shrink-0"
            style={{
              background: '#34d399',
              boxShadow:  '0 0 7px rgba(52,211,153,0.9)',
            }}
          />
          <span
            className="font-['Outfit'] text-[0.62rem] font-bold tracking-[0.10em] uppercase"
            style={{ color: 'rgba(52,211,153,0.85)' }}
          >
            Warrior
          </span>
        </div>

        {/* ── HAMBURGER (mobile) ── */}
        <button
         className={[
  'md:hidden ml-auto relative z-20',
  'flex flex-col justify-center items-center gap-[5px]',
  'w-11 h-11 rounded-xl',
  'transition-all duration-300',
].join(' ')}
          style={{
  background: menuOpen
    ? 'rgba(0,229,255,0.10)'
    : 'rgba(255,255,255,0.04)',

  border: menuOpen
    ? '1px solid rgba(0,229,255,0.40)'
    : '1px solid rgba(255,255,255,0.08)',

  boxShadow: menuOpen
    ? '0 0 20px rgba(0,229,255,.35)'
    : '0 8px 24px rgba(0,0,0,.35)',
}}
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span
            className="block rounded-sm transition-all duration-300"
            style={{
              width:      '18px',
              height:     '1.5px',
              background: '#ffffff',
              transform:  menuOpen ? 'translateY(6.5px) rotate(45deg)' : 'none',
            }}
          />
          <span
            className="block rounded-sm transition-all duration-300"
            style={{
              width:      '18px',
              height:     '1.5px',
              background: '#ffffff',
              opacity:    menuOpen ? 0 : 1,
              transform:  menuOpen ? 'scaleX(0)' : 'none',
            }}
          />
          <span
            className="block rounded-sm transition-all duration-300"
            style={{
              width:      '18px',
              height:     '1.5px',
              background: '#ffffff',
              transform:  menuOpen ? 'translateY(-6.5px) rotate(-45deg)' : 'none',
            }}
          />
        </button>
      </div>

      {/* ── MOBILE FULLSCREEN MENU ── */}
      <div
       className={[
  'md:hidden fixed inset-0 z-[150]',
  'flex flex-col justify-center',
  'px-6',
          'transition-all duration-500',
          menuOpen
  ? 'opacity-100 pointer-events-auto translate-x-0'
  : 'opacity-0 pointer-events-none translate-x-full'
        ].join(' ')}
       style={{
  background:
    'linear-gradient(180deg, rgba(8,8,25,.98), rgba(4,4,14,.98))',
  backdropFilter: 'blur(32px)',
}}
      >
        {/* Close button */}
        <button
          onClick={() => setMenuOpen(false)}
          className={[
            'absolute top-6 right-6',
            'w-11 h-11 rounded-full',
            'text-white/60 text-lg flex items-center justify-center',
            'transition-all duration-300',
            'hover:text-red-400',
          ].join(' ')}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border:     '1px solid rgba(255,255,255,0.10)',
          }}
          aria-label="Close menu"
        >
          <i className="fas fa-times" />
        </button>

        {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
          const isActive = activeIdx === i
          return (
            <a
              key={href}
              href={href}
              onClick={e => handleClick(e, href)}
              className="
flex items-center gap-4
w-full
max-w-sm
mx-auto
px-8 py-5
rounded-2xl
transition-all duration-300
hover:translate-x-2
"
              style={{
                background: isActive ? color + '15' : 'transparent',
                border:     `1px solid ${isActive ? color + '40' : 'transparent'}`,
              }}
            >
              <i
                className={`fas ${icon} text-xl w-6`}
                style={{
                  color:  isActive ? color : 'rgba(255,255,255,0.35)',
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