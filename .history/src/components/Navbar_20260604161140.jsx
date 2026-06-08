import { useState, useRef, useEffect } from 'react'

const NAV_ITEMS = [
  { href: '#hero',      icon: 'fa-house',      label: 'Home',      color: '#00e5ff' },
  { href: '#about',     icon: 'fa-user',        label: 'About',     color: '#a78bfa' },
  { href: '#skills',    icon: 'fa-bolt',        label: 'Skills',    color: '#34d399' },
  { href: '#projects',  icon: 'fa-folder-open', label: 'Projects',  color: '#fbbf24' },
  { href: '#interests', icon: 'fa-heart',       label: 'Interests', color: '#f472b6' },
  { href: '#contact',   icon: 'fa-envelope',    label: 'Contact',   color: '#fb923c' },
]
const SECTION_IDS = ['about', 'skills', 'projects', 'interests', 'contact']

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false)
  const [hidden,    setHidden]    = useState(false)
  const [revealed,  setRevealed]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const [pillStyle, setPillStyle] = useState({})
  const [mounted,   setMounted]   = useState(false)

  const islandRef = useRef(null)
  const btnRefs   = useRef([])
  const lastY     = useRef(0)

  // Mount flag — pill calculation ke liye
  useEffect(() => { setMounted(true) }, [])

  /* ── Scroll: hide/show/glass ── */
  useEffect(() => {
    const fn = () => {
      const cur = window.pageYOffset
      setScrolled(cur > 40)
      setHidden(cur > lastY.current && cur > 100)
      lastY.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', fn, { passive: true })
    const t = setTimeout(() => setRevealed(true), 2200)
    return () => { window.removeEventListener('scroll', fn); clearTimeout(t) }
  }, [])

  /* ── Active section: IntersectionObserver ── */
  /* ── Active section: Scroll-based ── */
const getOffsets = () =>
  SECTION_IDS.map(id => {
    const el = document.getElementById(id)
    if (!el) return { id, top: 0 }
    const rect = el.getBoundingClientRect()
    // Section ke top ka use karo, lekin section height ka 20% add karo
    // taaki section thoda andar aane ke baad hi active ho
    return { id, top: rect.top + window.scrollY + (rect.height * 0.1) }
  })
  let offsets = []
  const idToIdx = {}
  SECTION_IDS.forEach((id, i) => { idToIdx[id] = i + 1 })

  const onScroll = () => {
    const scrollY = window.scrollY + window.innerHeight * 0.4

    if (window.scrollY < 80) { setActiveIdx(0); return }

    let activeId = SECTION_IDS[0]
    for (const { id, top } of offsets) {
      if (scrollY >= top) activeId = id
    }
    setActiveIdx(idToIdx[activeId])
  }

  // Offsets recalculate on resize
  const onResize = () => {
    offsets = getOffsets()
    onScroll()
  }

  // Thoda wait karo taaki DOM fully render ho
  const t = setTimeout(() => {
    offsets = getOffsets()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
  }, 500)

  return () => {
    clearTimeout(t)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onResize)
  }
}, [])

  /* ── Pill position ── */
  useEffect(() => {
    if (!mounted) return
    // rAF: DOM settle hone ke baad measure karo
    const id = requestAnimationFrame(() => {
      const btn    = btnRefs.current[activeIdx]
      const island = islandRef.current
      if (!btn || !island) return
      const bR    = btn.getBoundingClientRect()
      const iR    = island.getBoundingClientRect()
      const color = NAV_ITEMS[activeIdx].color
      setPillStyle({
        left:       bR.left - iR.left,
        top:        bR.top  - iR.top,
        width:      bR.width,
        height:     bR.height,
        background: color + '18',
        border:     `1px solid ${color}55`,
        boxShadow:  `0 0 22px ${color}18, inset 0 0 14px ${color}0a`,
      })
    })
    return () => cancelAnimationFrame(id)
  }, [activeIdx, revealed, mounted])

  /* ── ESC close ── */
  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

  /* ── Body scroll lock ── */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const scrollTo = href => {
    if (href === '#hero') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleClick = (e, href) => {
    e.preventDefault()
    const idx = NAV_ITEMS.findIndex(n => n.href === href)
    if (idx !== -1) setActiveIdx(idx)
    const wasOpen = menuOpen
    setMenuOpen(false)
    setTimeout(() => scrollTo(href), wasOpen ? 380 : 0)
  }

  /* ─────────────────────────────────────────── */
  return (
    <>
      <header
        id="top-bar"
        style={{
          position:   'fixed',
          top:        0,
          left:       0,
          right:      0,
          zIndex:     200,
          display:    'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding:    '10px 12px',
          transform:  hidden   ? 'translateY(-120%)' : 'translateY(0)',
          opacity:    revealed ? 1 : 0,
          pointerEvents: revealed ? 'auto' : 'none',
          transition: 'transform 0.45s cubic-bezier(0.4,0,0.2,1), opacity 0.5s ease',
        }}
      >
        {/* ── FLOATING ISLAND ── */}
        <div
          ref={islandRef}
          style={{
            position:       'relative',
            display:        'flex',
            alignItems:     'center',
            gap:            '2px',
            padding:        '6px 8px',
            borderRadius:   '50px',
            background:     scrolled
              ? 'rgba(6,6,18,0.82)'
              : 'rgba(6,6,16,0.45)',
            backdropFilter: scrolled ? 'blur(32px) saturate(180%)' : 'blur(18px) saturate(140%)',
            WebkitBackdropFilter: scrolled ? 'blur(32px) saturate(180%)' : 'blur(18px) saturate(140%)',
            border:         scrolled
              ? '1px solid rgba(255,255,255,0.10)'
              : '1px solid rgba(255,255,255,0.06)',
            boxShadow:      scrolled
              ? '0 8px 48px rgba(0,0,0,0.70), inset 0 1px 0 rgba(255,255,255,0.06)'
              : '0 4px 24px rgba(0,0,0,0.35)',
            transition:     'all 0.5s ease',
            maxWidth:       '540px',
            width: 'auto',
          }}
        >
          {/* Sliding active pill */}
          <span
            aria-hidden="true"
            style={{
              position:   'absolute',
              borderRadius: '40px',
              pointerEvents: 'none',
              transition: 'all 0.42s cubic-bezier(0.34,1.3,0.64,1)',
              ...pillStyle,
            }}
          />

          {/* ── BRAND ── */}
          <a
            href="#hero"
            onClick={e => handleClick(e, '#hero')}
            style={{
              position:    'relative',
              zIndex:      10,
              display:     'flex',
              alignItems:  'center',
              gap:         '8px',
              paddingLeft: '4px',
              flexShrink:  0,
              textDecoration: 'none',
            }}
          >
            <div
             className="hidden-mobile-brand-pic"
              style={{
                width:        '28px',
                height:       '28px',
                borderRadius: '50%',
                overflow:     'hidden',
                flexShrink:   0,
                border:       '1px solid rgba(0,229,255,0.35)',
                transition:   'all 0.3s ease',
                boxShadow:    '0 0 0 0 rgba(0,229,255,0)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(0,229,255,0.75)'
                e.currentTarget.style.boxShadow   = '0 0 14px rgba(0,229,255,0.45)'
                e.currentTarget.style.transform   = 'scale(1.12)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(0,229,255,0.35)'
                e.currentTarget.style.boxShadow   = '0 0 0 0 rgba(0,229,255,0)'
                e.currentTarget.style.transform   = 'scale(1)'
              }}
            >
              <img
                src="/images/profile.gif"
                alt="AK"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={e => {
                  e.target.style.display = 'none'
                  e.target.parentElement.innerHTML =
                    '<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.6rem;color:#fff;letter-spacing:0.05em">AK</div>'
                }}
              />
            </div>
            <span style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize:   '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color:      'rgba(255,255,255,0.80)',
            }}
              className="hidden-mobile-brand-pic"
            >Abhi</span>
          </a>

          {/* Divider */}
          <span aria-hidden="true" className="nav-divider-line" />

          {/* ── DESKTOP NAV ITEMS ── */}
          {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
            const isActive = activeIdx === i
            return (
              <a
                key={href}
                ref={el => { btnRefs.current[i] = el }}
                href={href}
                onClick={e => handleClick(e, href)}
                aria-label={label}
                className="nav-icon-btn"
                style={{ '--item-color': color }}
              >
                <i
                  className={`fas ${icon}`}
                  style={{
                    fontSize:   '13.5px',
                    color:      isActive ? color : 'rgba(255,255,255,0.38)',
                    filter:     isActive
                      ? `drop-shadow(0 0 5px ${color}95) drop-shadow(0 0 14px ${color}55)`
                      : 'none',
                    transform:  isActive ? 'translateY(-1px) scale(1.1)' : 'scale(1)',
                    transition: 'all 0.3s ease',
                  }}
                  aria-hidden="true"
                />
                {/* Hover glow */}
                {!isActive && (
                  <span
                    className="nav-icon-hover-glow"
                    style={{
                      '--g-color':  color + '0e',
                      '--g-border': color + '25',
                    }}
                    aria-hidden="true"
                  />
                )}
                {/* Tooltip */}
                <span
                  className="nav-tooltip"
                  style={{ '--tip-color': color }}
                >
                  {label}
                </span>
              </a>
            )
          })}

          {/* Divider */}
          <span aria-hidden="true" className="nav-divider-line" />

          {/* Available badge */}
          <div className="nav-available-badge">
            <span className="nav-badge-dot" />
            <span className="nav-badge-label">Warrior</span>
          </div>

          {/* ── HAMBURGER (mobile) ── */}
          <button
            className="nav-hamburger"
            onClick={() => setMenuOpen(v => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            style={{
              background:  menuOpen ? 'rgba(0,229,255,0.10)' : 'rgba(255,255,255,0.04)',
              border:      menuOpen ? '1px solid rgba(0,229,255,0.45)' : '1px solid rgba(255,255,255,0.08)',
              boxShadow:   menuOpen ? '0 0 22px rgba(0,229,255,0.30)' : '0 4px 16px rgba(0,0,0,0.3)',
            }}
          >
            <span style={{
              display:    'block',
              width:      '18px',
              height:     '1.5px',
              background: menuOpen ? '#00e5ff' : '#fff',
              borderRadius: '2px',
              transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)',
              transform:  menuOpen ? 'translateY(6.5px) rotate(45deg)' : 'none',
            }} />
            <span style={{
              display:    'block',
              width:      '18px',
              height:     '1.5px',
              background: menuOpen ? '#00e5ff' : '#fff',
              borderRadius: '2px',
              transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)',
              opacity:    menuOpen ? 0 : 1,
              transform:  menuOpen ? 'scaleX(0)' : 'scaleX(1)',
            }} />
            <span style={{
              display:    'block',
              width:      '18px',
              height:     '1.5px',
              background: menuOpen ? '#00e5ff' : '#fff',
              borderRadius: '2px',
              transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)',
              transform:  menuOpen ? 'translateY(-6.5px) rotate(-45deg)' : 'none',
            }} />
          </button>
        </div>
      </header>

      {/* ── MOBILE FULLSCREEN MENU — separate from header to avoid stacking context issues ── */}
      <div
        aria-hidden={!menuOpen}
        style={{
          position:   'fixed',
          inset:      0,
          zIndex:     300,
          display:    'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap:        '8px',
          padding:    '80px 24px 40px',
          background: 'linear-gradient(160deg, rgba(4,4,20,0.97) 0%, rgba(8,4,16,0.97) 50%, rgba(2,6,18,0.97) 100%)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          // Animation: slide from right
          transform:  menuOpen ? 'translateX(0)' : 'translateX(100%)',
          opacity:    menuOpen ? 1 : 0,
          transition: 'transform 0.42s cubic-bezier(0.4,0,0.2,1), opacity 0.35s ease',
          pointerEvents: menuOpen ? 'auto' : 'none',
          // Subtle grid bg
          backgroundImage: menuOpen
            ? 'linear-gradient(160deg,rgba(4,4,20,0.97),rgba(8,4,16,0.97)), repeating-linear-gradient(0deg,transparent,transparent 39px,rgba(255,255,255,0.02) 39px,rgba(255,255,255,0.02) 40px), repeating-linear-gradient(90deg,transparent,transparent 39px,rgba(255,255,255,0.02) 39px,rgba(255,255,255,0.02) 40px)'
            : 'none',
        }}
      >
        {/* Close btn */}
        <button
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
          style={{
            position:   'absolute',
            top:        '20px',
            right:      '20px',
            width:      '42px',
            height:     '42px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
            border:     '1px solid rgba(255,255,255,0.10)',
            color:      'rgba(255,255,255,0.55)',
            fontSize:   '16px',
            display:    'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor:     'pointer',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#ff6b6b'; e.currentTarget.style.borderColor = 'rgba(255,107,107,0.4)'; e.currentTarget.style.background = 'rgba(255,107,107,0.08)' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
        >
          <i className="fas fa-times" aria-hidden="true" />
        </button>

        {/* Brand in mobile menu */}
        <div style={{
          marginBottom: '12px',
          display:     'flex',
          flexDirection: 'column',
          alignItems:  'center',
          gap:         '6px',
          opacity:     menuOpen ? 1 : 0,
          transform:   menuOpen ? 'translateY(0)' : 'translateY(-20px)',
          transition:  'all 0.4s ease 0.1s',
        }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '50%', overflow: 'hidden',
            border: '2px solid rgba(0,229,255,0.4)',
            boxShadow: '0 0 24px rgba(0,229,255,0.2)',
          }}>
            <img src="/images/profile.gif" alt="AK" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.style.display='none'; e.target.parentElement.innerHTML='<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;color:#fff">AK</div>' }} />
          </div>
          <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Abhi Kunwar</span>
        </div>

        {/* Separator */}
        <div style={{ width: '60px', height: '1px', background: 'rgba(255,255,255,0.08)', marginBottom: '8px' }} />

        {/* Nav items */}
        {NAV_ITEMS.map(({ href, icon, label, color }, i) => {
          const isActive = activeIdx === i
          return (
            <a
              key={href}
              href={href}
              onClick={e => handleClick(e, href)}
              style={{
                display:        'flex',
                alignItems:     'center',
                gap:            '18px',
                width:          '100%',
                maxWidth:       '280px',
                padding:        '14px 24px',
                borderRadius:   '16px',
                textDecoration: 'none',
                background:     isActive ? color + '14' : 'rgba(255,255,255,0.02)',
                border:         `1px solid ${isActive ? color + '45' : 'rgba(255,255,255,0.05)'}`,
                boxShadow:      isActive ? `0 4px 24px ${color}18` : 'none',
                transition:     'all 0.3s ease',
                // Staggered entry animation
                opacity:        menuOpen ? 1 : 0,
                transform:      menuOpen ? 'translateX(0)' : 'translateX(40px)',
                transitionDelay: menuOpen ? `${0.08 + i * 0.055}s` : '0s',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background   = color + '0f'
                  e.currentTarget.style.borderColor  = color + '35'
                  e.currentTarget.style.transform    = 'translateX(6px)'
                  e.currentTarget.style.boxShadow    = `0 4px 20px ${color}12`
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background   = 'rgba(255,255,255,0.02)'
                  e.currentTarget.style.borderColor  = 'rgba(255,255,255,0.05)'
                  e.currentTarget.style.transform    = 'translateX(0)'
                  e.currentTarget.style.boxShadow    = 'none'
                }
              }}
            >
              {/* Icon with glow */}
              <span style={{
                width:          '38px',
                height:         '38px',
                borderRadius:   '10px',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
                background:     isActive ? color + '1a' : 'rgba(255,255,255,0.04)',
                border:         `1px solid ${isActive ? color + '40' : 'rgba(255,255,255,0.08)'}`,
                transition:     'all 0.3s ease',
              }}>
                <i
                  className={`fas ${icon}`}
                  style={{
                    fontSize: '15px',
                    color:    isActive ? color : 'rgba(255,255,255,0.40)',
                    filter:   isActive ? `drop-shadow(0 0 6px ${color}85)` : 'none',
                    transition: 'all 0.3s ease',
                  }}
                  aria-hidden="true"
                />
              </span>

              {/* Label */}
              <span style={{
                fontFamily:    'Outfit, sans-serif',
                fontSize:      '1.05rem',
                fontWeight:    600,
                letterSpacing: '0.06em',
                color:         isActive ? color : 'rgba(255,255,255,0.55)',
                transition:    'color 0.3s ease',
              }}>
                {label}
              </span>

              {/* Active indicator dot */}
              {isActive && (
                <span style={{
                  marginLeft:   'auto',
                  width:        '6px',
                  height:       '6px',
                  borderRadius: '50%',
                  background:   color,
                  boxShadow:    `0 0 8px ${color}`,
                  flexShrink:   0,
                }} />
              )}
            </a>
          )
        })}

        {/* Bottom badge */}
        <div style={{
          marginTop:  '16px',
          display:    'flex',
          alignItems: 'center',
          gap:        '8px',
          padding:    '8px 18px',
          borderRadius: '50px',
          background: 'rgba(52,211,153,0.06)',
          border:     '1px solid rgba(52,211,153,0.18)',
          opacity:    menuOpen ? 1 : 0,
          transform:  menuOpen ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.4s ease 0.5s',
        }}>
          <span style={{
            width: '7px', height: '7px', borderRadius: '50%',
            background: '#34d399',
            boxShadow:  '0 0 8px rgba(52,211,153,0.9)',
            animation:  'pulse 2s infinite',
          }} />
          <span style={{
            fontFamily:    'Outfit, sans-serif',
            fontSize:      '0.68rem',
            fontWeight:    700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color:         'rgba(52,211,153,0.80)',
          }}>Available for Work</span>
        </div>
      </div>

      {/* Navbar styles */}
      <style>{`
       /* Desktop-only elements */
@media (max-width: 767px) {
  .nav-icon-btn        { display: none !important; }
  .nav-divider-line    { display: none !important; }
  .nav-available-badge { display: none !important; }
  .hidden-mobile-brand-pic { display: none !important; }
  #top-bar { justify-content: flex-end !important; padding-right: 16px !important; }
  #top-bar > div {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    padding: 0 !important;
  }
}

/* Mobile-only */
@media (min-width: 768px) {
  .nav-hamburger { display: none !important; }
}
        /* Nav icon button */
        .nav-icon-btn {
          position:       relative;
          z-index:        10;
          display:        flex;
          align-items:    center;
          justify-content: center;
          width:          40px;
          height:         36px;
          border-radius:  40px;
          text-decoration: none;
          cursor:         pointer;
          flex-shrink:    0;
        }
        .nav-icon-btn:hover .nav-icon-hover-glow {
          opacity: 1 !important;
        }
        .nav-icon-btn:hover .nav-tooltip {
          opacity: 1 !important;
          transform: translateX(-50%) translateY(0) !important;
        }

        /* Hover glow circle */
        .nav-icon-hover-glow {
          position:      absolute;
          inset:         0;
          border-radius: 40px;
          opacity:       0;
          background:    var(--g-color);
          border:        1px solid var(--g-border);
          pointer-events: none;
          transition:    opacity 0.3s ease;
        }

        /* Tooltip */
        .nav-tooltip {
          position:      absolute;
          top:           calc(100% + 12px);
          left:          50%;
          transform:     translateX(-50%) translateY(4px);
          opacity:       0;
          font-family:   Outfit, sans-serif;
          font-size:     9px;
          font-weight:   700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          white-space:   nowrap;
          padding:       5px 10px;
          border-radius: 8px;
          pointer-events: none;
          background:    rgba(4,4,14,0.96);
          border:        1px solid var(--tip-color, rgba(255,255,255,0.15));
          color:         var(--tip-color, #fff);
          box-shadow:    0 4px 16px rgba(0,0,0,0.6);
          z-index:       999;
          transition:    all 0.22s ease;
        }

        /* Divider */
        .nav-divider-line {
          display:    block;
          width:      1px;
          height:     20px;
          background: rgba(255,255,255,0.08);
          flex-shrink: 0;
          margin:     0 4px;
        }

        /* Available badge */
        .nav-available-badge {
          position:    relative;
          z-index:     10;
          display:     flex;
          align-items: center;
          gap:         6px;
          padding:     6px 12px;
          border-radius: 50px;
          flex-shrink: 0;
          background:  rgba(52,211,153,0.07);
          border:      1px solid rgba(52,211,153,0.20);
        }
        .nav-badge-dot {
          width:        5px;
          height:       5px;
          border-radius: 50%;
          background:   #34d399;
          box-shadow:   0 0 7px rgba(52,211,153,0.9);
          animation:    pulse 2s infinite;
          flex-shrink:  0;
        }
        .nav-badge-label {
          font-family:    Outfit, sans-serif;
          font-size:      0.60rem;
          font-weight:    700;
          letter-spacing: 0.10em;
          text-transform: uppercase;
          color:          rgba(52,211,153,0.85);
        }

        /* Hamburger */
        .nav-hamburger {
          display:        flex;
          flex-direction: column;
          justify-content: center;
          align-items:    center;
          gap:            5px;
          width:          42px;
          height:         42px;
          border-radius:  12px;
          cursor:         pointer;
          margin-left:    auto;
          position:       relative;
          z-index:        20;
          transition:     all 0.35s ease;
          flex-shrink:    0;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
      `}</style>
    </>
  )
}
