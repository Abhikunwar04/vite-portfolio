import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const projectsData = [
  {
    id: 1,
    title: 'Photography Site',
    desc: 'A creative photo gallery with custom drip animation effect.',
    image: '/images/photo-gallery.png',
    tags: ['html', 'css', 'js'],
    tagLabels: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'photo/index.html',
    codeUrl: 'https://github.com/Abhikunwar04/photo-site',
  },
  {
    id: 2,
    title: 'Portfolio Starter',
    desc: 'A basic animated personal site to learn and showcase projects.',
    image: '/images/portfolio.png',
    tags: ['html', 'css', 'js'],
    tagLabels: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: null,
    codeUrl: 'https://github.com/Abhikunwar04/portfolio',
  },
  // Add more projects yahan
]

const filters = [
  { label: 'All',        value: 'all'   },
  { label: 'HTML',       value: 'html'  },
  { label: 'CSS',        value: 'css'   },
  { label: 'JavaScript', value: 'js'    },
  { label: 'React',      value: 'react' },
]

const sectionFade = {
  hidden:  { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
}

const cardAnim = {
  hidden:  { opacity: 0, scale: 0.92, y: 30 },
  visible: { opacity: 1, scale: 1,    y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit:    { opacity: 0, scale: 0.9,  y: -20, transition: { duration: 0.25 } },
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('all')

  const filtered = projectsData.filter(p =>
    activeFilter === 'all' || p.tags.includes(activeFilter)
  )

  return (
    <motion.section
      id="projects"
      className="section"
      variants={sectionFade}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      <div className="section-header">
        <div className="section-eyebrow">What I've Built</div>
        <h2>Projects</h2>
      </div>

      {/* Filter buttons */}
      <div className="project-filter" role="group" aria-label="Filter projects by technology">
        {filters.map(({ label, value }) => (
          <button
            key={value}
            className={`filter-btn ${activeFilter === value ? 'active' : ''}`}
            onClick={() => setActiveFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Projects grid with AnimatePresence for smooth filter transitions */}
      <div className="projects-grid">
        <AnimatePresence mode="popLayout">
          {filtered.map((project) => (
            <motion.div
              key={project.id}
              className="project-card"
              variants={cardAnim}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <img src={project.image} alt={`${project.title} Project Preview`} loading="lazy" />
              <h3>{project.title}</h3>
              <p>{project.desc}</p>
              <div className="project-tags">
                {project.tagLabels.map(tag => (
                  <span key={tag} className="project-tag">{tag}</span>
                ))}
              </div>
              <div className="project-btns">
                {project.liveUrl ? (
                  <a href={project.liveUrl} className="project-btn">
                    Live <i className="fas fa-external-link-alt" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="project-btn disabled" style={{ opacity: 0.4, pointerEvents: 'none', cursor: 'not-allowed' }}>
                    Coming Soon
                  </span>
                )}
                <a href={project.codeUrl} className="project-btn ghost" target="_blank" rel="noopener">
                  Code <i className="fab fa-github" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.section>
  )
}
