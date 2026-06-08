import { useState, useEffect, useRef } from 'react'

export default function Navbar() {
  const [scrolled, setScrolled]     = useState(false)
  const [hidden, setHidden]         = useState(false)
  const [revealed, setRevealed]     = useState(false)
  const [menuOpen, setMenuOpen]     = useState(false)
  const lastScrollRef               = useRef(0)

  // Scroll hide/show logic — same as original
  useEffect(() => {
    const handleScroll = () => {
      const cur = window.pageYOffset
      setScrolled(cur > 20)
      setHidden(cur > lastScrollRef.current && cur > 80)
      lastScrollRef.current = Math.max(cur, 0)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    // Reveal after short delay (mimics onNameSettled)
    setTimeout(() => setRevealed(true), 2200)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close menu on ESC
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  function smoothScroll(href) {
    if (href === '#hero') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    const target = document.querySelector(href)
    if (!target) return
    const offset = 70
    const top    = target.getBoundingClientRect().top + window.pageYOffset - offset
    window.scrollTo({ top, behavior: 'smooth' })
  }

  function handleNavClick(e, href) {
    e.preventDefault()
    setMenuOpen(false)
    setTimeout(() => smoothScroll(href), menuOpen ? 350 : 0)
  }

  const navItems = [
    { href: '#hero',      icon: 'fa-house',        label: 'Home'      },
    { href: '#about',     icon: 'fa-user',          label: 'About'     },
    { href: '#skills',    icon: 'fa-code',          label: 'Skills'    },
    { href: '#projects',  icon: 'fa-folder-open',   label: 'Projects'  },
    { href: '#interests', icon: 'fa-heart',         label: 'Interests' },
    { href: '#contact',   icon: 'fa-envelope',      label: 'Contact'   },
  ]

  return (
    <header
      id="top-bar"
      className={[
        'top-bar',
        scrolled  ? 'scrolled'  : '',
        hidden    ? 'hide'      : '',
        revealed  ? 'revealed'  : '',
      ].join(' ')}
    >
      <div className="header-left">
        {/* Lottie logo — public folder se load hoga */}
        <div className="logo">
          <lottie-player
            src="/lottie/Abhi.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{ width: '120px', height: '40px' }}
          />
        </div>
        <img src="/images/profile.gif" alt="Abhi Kunwar" className="top-profile-pic" />
      </div>

      <nav>
        <div
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          id="hamburger"
          aria-label="Toggle menu"
          role="button"
          tabIndex={0}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(v => !v)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMenuOpen(v => !v) } }}
        >
          <span className="bar" /><span className="bar" /><span className="bar" />
        </div>

        <ul className={`nav-links ${menuOpen ? 'active' : ''}`} id="nav-links" role="list">
          <li role="none" className="nav-close-item">
            <button className="nav-close-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <i className="fas fa-times" />
            </button>
          </li>
          {navItems.map(({ href, icon, label }) => (
            <li key={href}>
              <a href={href} onClick={(e) => handleNavClick(e, href)}>
                <i className={`fas ${icon}`} />
                <span className="nav-label">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
