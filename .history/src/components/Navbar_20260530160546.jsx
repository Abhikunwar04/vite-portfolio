import { useState, useRef, useEffect } from 'react'

const NAV_ITEMS = [
  { href: '#hero',      icon: 'fa-house',        label: 'Home',      color: '#00e5ff' },
  { href: '#about',     icon: 'fa-user',          label: 'About',     color: '#a78bfa' },
  { href: '#skills',    icon: 'fa-bolt',          label: 'Skills',    color: '#34d399' },
  { href: '#projects',  icon: 'fa-folder-open',   label: 'Projects',  color: '#fbbf24' },
  { href: '#interests', icon: 'fa-heart',         label: 'Interests', color: '#f472b6' },
  { href: '#contact',   icon: 'fa-envelope',      label: 'Contact',   color: '#fb923c' },
]

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false)
  const [hidden,    setHidden]    = useState(false)
  const [revealed,  setRevealed]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const lastScrollRef = useRef(0)

  /* ── scroll hide/reveal ── */
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset
      setScrolled(cur > 20)
      setHidden(cur > lastScrollRef.current && cur > 80)
      lastScrollRef.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    setTimeout(() => setRevealed(true), 2200)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── active section tracker ── */
  useEffect(() => {
    const ids = NAV_ITEMS.map(n => n.href.replace('#', ''))
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const idx = ids.indexOf(entry.target.id)
          if (idx !== -1) setActiveIdx(idx)
        }
      })
    }, { threshold: 0.35 })
    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  /* ── ESC closes menu ── */
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  /* ── body lock when menu open ── */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  function smoothScroll(href) {
    if (href === '#hero') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    const el = document.querySelector(href)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleClick(e, href) {
    e.preventDefault()
    setMenuOpen(false)
    setTimeout(() => smoothScroll(href), menuOpen ? 350 : 0)
  }

  const cls = [
    'top-bar',
    scrolled ? 'scrolled'  : '',
    hidden   ? 'hide'      : '',
    revealed ? 'revealed'  : '',
  ].filter(Boolean).join(' ')

  return (
    <header id="top-bar" className={cls}>

      {/* ── BRAND ── */}
      <div className="header-left">
        <a href="#hero" className="logo-text" onClick={e => handleClick(e, '#hero')}>
          ABHI<span className="logo-accent">.</span>KUNWAR
          <span className="logo-dot" />
        </a>
        <div className="top-profile-pic" aria-hidden="true">AK</div>
      </div>

      {/* ── DESKTOP NAV ── */}
      <nav aria-label="Main navigation">
        <ul className={`nav-links ${menuOpen ? 'active' : ''}`} id="nav-links" role="list">

          {/* Close btn (mobile) */}
          <li className="nav-close-item" role="none">
            <button className="nav-close-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <i className="fas fa-times" />
            </button>
          </li>

          {NAV_ITEMS.map(({ href, icon, label, color }, i) => (
            <li key={href} role="none">
              <a
                href={href}
                onClick={e => handleClick(e, href)}
                className={activeIdx === i ? 'active-link' : ''}
                style={{ '--nc': color }}
              >
                <i className={`fas ${icon}`} aria-hidden="true" />
                <span className="nav-label">{label}</span>
              </a>
            </li>
          ))}
        </ul>

        {/* ── HAMBURGER ── */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span className="bar" /><span className="bar" /><span className="bar" />
        </button>
      </nav>

      {/* ── STATUS BADGE ── */}
      <div className="nav-status" aria-label="Availability status">
        <span className="nav-status-dot" />
        <span>Available</span>
      </div>
    </header>
  )
}