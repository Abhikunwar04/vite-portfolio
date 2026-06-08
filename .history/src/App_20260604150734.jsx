import { useEffect } from 'react'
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
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.body.classList.remove('loading')
  }, [])

  return (
    <>
      <CustomCursor />
      <Navbar />

      <Hero />

      <main id="mainContent" className="relative z-20 settled">
        <About />
        <Skills />
        <Projects />
        <Interests />
        <Contact />
        <Footer />
      </main>
    </>
  )
}

export default App