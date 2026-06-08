import { useState, useEffect } from 'react'
import Preloader    from './components/Preloader'
import Navbar       from './components/Navbar'
import Hero         from './components/Hero'
import About        from './components/About'
import Skills       from './components/Skills'
import Projects     from './components/Projects'
import Interests    from './components/Interests'
import Contact      from './components/Contact'
import Footer       from './components/Footer'
import CustomCursor from './components/CustomCursor'

function App() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.body.classList.add('loading')
  }, [])

  function handleDone() {
    document.body.classList.remove('loading')
    setLoading(false)
  }

  return (
    <>
      <CustomCursor />

      {loading && <Preloader onDone={handleDone} />}

      {!loading && (
        <>
          <Navbar />

          {/* Hero — full scroll section */}
          <Hero />

          {/* ── Main content — NO opacity:0 trap ── */}
          <main id="mainContent" className="relative z-20 settled">
            <About />
            <Skills />
            <Projects />
            <Interests />
            <Contact />
            <Footer />
          </main>
        </>
      )}
    </>
  )
}

export default App