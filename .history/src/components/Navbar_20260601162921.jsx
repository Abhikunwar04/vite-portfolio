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

  /* ── Scroll hide/show ── */
  useEffect(() => {
    const onScroll = () => {
      const cur = window.pageYOffset

      setScrolled(cur > 20)
      setHidden(cur > lastY.current && cur > 80)

      lastY.current = cur
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    setTimeout(() => setRevealed(true), 2200)

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── FIXED ACTIVE SECTION (NO GLITCH) ── */
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveIdx(0)
        return
      }

      const scrollPos = window.scrollY + 80

      let current = 0

      NAV_ITEMS.forEach((item, index) => {
        if (item.href === '#hero') return

        const section = document.getElementById(item.href.replace('#', ''))

        if (section && scrollPos >= section.offsetTop) {
          current = index
        }
      })

      setActiveIdx(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  /* ESC close */
  useEffect(() => {
    const fn = e => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

  /* body lock */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  const scrollTo = href => {
    if (href === '#hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    document.querySelector(href)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  const handleClick = (e, href, index) => {
    e.preventDefault()

    setActiveIdx(index)
    setMenuOpen(false)

    setTimeout(() => {
      scrollTo(href)
    }, menuOpen ? 350 : 0)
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
        revealed ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      ].join(' ')}
    >

      {/* ── BRAND (UNCHANGED) ── */}
      <div className="flex items-center gap-2.5">

        <a href="#hero" onClick={e => handleClick(e, '#hero', 0)} className="select-none flex items-center">
          <lottie-player
            src="/lottie/Abhi.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{ width: '120px', height: '40px' }}
          />
        </a>

        <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-cyan-400/25 cursor-pointer flex-shrink-0
                     hover:border-cyan-400/70 hover:scale-110 hover:shadow-[0_0_14px_rgba(0,229,255,0.4)]
                     transition-all duration-300">
          <img
            src="/images/profile.gif"
            alt="Abhi Kunwar"
            className="w-full h-full object-cover"
            onError={e => {
              e.target.style.display = 'none'
              e.target.parentElement.innerHTML =
                '<div style="width:100%;height:100%;background:linear-gradient(135deg,#00e5ff,#a855f7);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.75rem;color:#fff;font-family:sans-serif">AK</div>'
            }}
          />
        </div>
      </div>

      {/* ── NAV (UNCHANGED UI) ── */}
      <nav>
        <ul className={[
          'max-md:fixed max-md:inset-0 max-md:flex-col max-md:justify-center max-md:items-center',
          'max-md:bg-[rgba(4,4,14,0.97)] max-md:backdrop-blur-2xl max-md:z-[150]',
          'max-md:transition-all max-md:duration-500',
          menuOpen
            ? 'max-md:translate-y-0 max-md:opacity-100 max-md:pointer-events-auto'
            : 'max-md:-translate-y-full max-md:opacity-0 max-md:pointer-events-none',
          'flex gap-0.5 list-none',
        ].join(' ')}>

          <li className="md:hidden absolute top-6 right-6 list-none">
            <button
              onClick={() => setMenuOpen(false)}
              className="w-11 h-11 rounded-full bg-white/5 border border-white/10
                         text-white/70 text-xl flex items-center justify-center
                         hover:bg-red-500/15 hover:border-red-400/40 hover:text-red-400
                         transition-all duration-300"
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
                  onClick={e => handleClick(e, href, i)}
                  className={[
                    'group relative flex items-center justify-center gap-2',
                    'px-3.5 py-2.5 rounded-xl',
                    'font-["Outfit"] text-[0.76rem] font-semibold tracking-widest uppercase',
                    'border transition-all duration-300 select-none',
                    'max-md:justify-center max-md:px-8 max-md:py-4 max-md:rounded-2xl',
                    'max-md:font-["Barlow_Condensed"] max-md:font-bold max-md:tracking-[0.12em] max-md:text-lg',
                  ].join(' ')}
                  style={{
                    background: isActive ? color + '18' : 'transparent',
                    borderColor: isActive ? color + '55' : 'transparent',
                    color: isActive ? color : 'rgba(255,255,255,0.55)',
                    boxShadow: isActive ? `0 0 20px ${color}20` : 'none',
                  }}
                >
                  <i
                    className={`fas ${icon} text-[1rem]`}
                    style={{
                      color: isActive ? color : 'rgba(255,255,255,0.45)',
                      filter: isActive
                        ? `drop-shadow(0 0 16px ${color})`
                        : `drop-shadow(0 0 4px ${color}50)`,
                      transform: isActive ? 'translateY(-1px) scale(1.1)' : 'none',
                    }}
                  />

                  <span className="md:hidden">{label}</span>

                  <span className="max-md:hidden absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2
                               opacity-0 group-hover:opacity-100 transition-all
                               text-[0.58rem] font-bold uppercase px-3 py-1 rounded-md"
                    style={{
                      color,
                      border: `1px solid ${color}55`
                    }}
                  >
                    {label}
                  </span>

                </a>
              </li>
            )
          })}
        </ul>

        {/* Hamburger unchanged */}
        <button
          className="md:hidden flex flex-col justify-center items-center gap-[5px]
                     w-11 h-11 rounded-xl border transition-all duration-300 z-[200] ml-2"
          onClick={() => setMenuOpen(v => !v)}
        >
          <span className={`block w-[22px] h-[2px] bg-white ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`block w-[22px] h-[2px] bg-white ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-[22px] h-[2px] bg-white ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>
      </nav>

      {/* badge unchanged */}
      <div className="max-md:hidden flex items-center gap-2 px-3.5 py-1.5
                      bg-emerald-400/7 border border-emerald-400/20 rounded-full">
        <span className="w-[6px] h-[6px] rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-emerald-400/85 text-[0.68rem] font-semibold">
          Available
        </span>
      </div>
    </header>
  )
}