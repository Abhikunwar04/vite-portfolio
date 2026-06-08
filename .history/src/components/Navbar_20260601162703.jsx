import { useState, useRef, useEffect } from 'react'

const NAV_ITEMS = [
  { href: '#hero',      icon: 'fa-house',       label: 'Home',      color: '#00e5ff' },
  { href: '#about',     icon: 'fa-user',        label: 'About',     color: '#a78bfa' },
  { href: '#skills',    icon: 'fa-bolt',        label: 'Skills',    color: '#34d399' },
  { href: '#projects',  icon: 'fa-folder-open', label: 'Projects',  color: '#fbbf24' },
  { href: '#interests', icon: 'fa-heart',       label: 'Interests', color: '#f472b6' },
  { href: '#contact',   icon: 'fa-envelope',    label: 'Contact',   color: '#fb923c' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)

  const lastY = useRef(0)

  /* ── Scroll effects ── */
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset

      setScrolled(cur > 20)
      setHidden(cur > lastY.current && cur > 80)

      lastY.current = cur
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    setTimeout(() => setRevealed(true), 800)

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── FIXED ACTIVE SECTION (IntersectionObserver) ── */
  useEffect(() => {
    const sections = NAV_ITEMS
      .map(item => document.querySelector(item.href))
      .filter(Boolean)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const index = NAV_ITEMS.findIndex(
              item => item.href === `#${entry.target.id}`
            )
            if (index !== -1) setActiveIdx(index)
          }
        })
      },
      { threshold: 0.55 }
    )

    sections.forEach(sec => observer.observe(sec))

    return () => observer.disconnect()
  }, [])

  /* ── Escape key ── */
  useEffect(() => {
    const fn = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

  /* ── lock body scroll ── */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  const scrollTo = (href) => {
    if (href === '#hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    document.querySelector(href)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  const handleClick = (e, href, i) => {
    e.preventDefault()

    setActiveIdx(i)
    setMenuOpen(false)

    setTimeout(() => scrollTo(href), menuOpen ? 300 : 0)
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
        hidden ? '-translate-y-full' : 'translate-y-0',
        revealed ? 'opacity-100' : 'opacity-0 pointer-events-none',
      ].join(' ')}
    >

      {/* BRAND */}
      <div className="flex items-center gap-2.5">
        <a href="#hero" onClick={(e) => handleClick(e, '#hero', 0)}>
          <lottie-player
            src="/lottie/Abhi.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{ width: '120px', height: '40px' }}
          />
        </a>

        <div className="w-9 h-9 rounded-full overflow-hidden border border-cyan-400/30">
          <img
            src="/images/profile.gif"
            alt="profile"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* NAV */}
      <nav>
        <ul className={[
          'flex gap-1 list-none',
          'max-md:fixed max-md:inset-0 max-md:flex-col max-md:items-center max-md:justify-center',
          menuOpen
            ? 'max-md:opacity-100'
            : 'max-md:opacity-0 max-md:pointer-events-none'
        ].join(' ')}>

          {NAV_ITEMS.map((item, i) => {
            const isActive = activeIdx === i

            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => handleClick(e, item.href, i)}
                  className="px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
                  style={{
                    color: isActive ? item.color : '#aaa',
                    background: isActive ? item.color + '22' : 'transparent',
                    border: isActive ? `1px solid ${item.color}55` : '1px solid transparent'
                  }}
                >
                  <i
                    className={`fas ${item.icon}`}
                    style={{
                      filter: isActive
                        ? `drop-shadow(0 0 10px ${item.color})`
                        : 'none'
                    }}
                  />
                  <span>{item.label}</span>
                </a>
              </li>
            )
          })}
        </ul>

        {/* HAMBURGER */}
        <button
          className="md:hidden w-10 h-10 border rounded-lg"
          onClick={() => setMenuOpen(v => !v)}
        >
          ☰
        </button>
      </nav>

      {/* STATUS */}
      <div className="max-md:hidden text-green-400 text-xs">
        ● Available
      </div>
    </header>
  )
}