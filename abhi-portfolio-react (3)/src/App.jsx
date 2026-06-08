import { useState, useEffect } from 'react'
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Interests from './components/Interests'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'

function App() {
  const [loading, setLoading] = useState(true)

  // Scroll restore prevention
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      {/* Custom Cursor */}
      <CustomCursor />

      {/* Preloader — loading ke baad hide ho jaata hai */}
      {loading && <Preloader onDone={() => setLoading(false)} />}

      {/* Main content — preloader ke baad visible */}
      {!loading && (
        <>
          <Navbar />
          <Hero />
          <div id="mainContent">
            <About />
            <Skills />
            <Projects />
            <Interests />
            <Contact />
            <Footer />
          </div>
        </>
      )}
    </>
  )
}

export default App
