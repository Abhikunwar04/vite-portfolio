import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const skills = [
  { label: 'React',      icon: 'fab fa-react',      color: '#61DBFB' },
  { label: 'HTML',       icon: 'fab fa-html5',       color: '#E44D26' },
  { label: 'CSS',        icon: 'fab fa-css3-alt',    color: '#264de4' },
  { label: 'JavaScript', icon: 'fab fa-js',          color: '#f0db4f' },
  { label: 'Node.js',    icon: 'fab fa-node-js',     color: '#68A063' },
  { label: 'GitHub',     icon: 'fab fa-github',      color: '#e8e8f0' },
  { label: 'Python',     icon: 'fab fa-python',      color: '#3776AB' },
  { label: 'MySQL',      icon: 'fas fa-database',    color: '#00758F' },
  { label: 'MongoDB',    icon: 'fas fa-leaf',        color: '#4DB33D' },
  { label: 'VS Code',    icon: 'fas fa-code',        color: '#007ACC' },
]

const fadeUp = {
  hidden:  { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
}

export default function Skills() {
  const trackRef = useRef(null)

  // Infinite scroll — same original logic
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    // Clone items for seamless loop
    const items = track.querySelectorAll('.skill')
    items.forEach(item => {
      const clone = item.cloneNode(true)
      track.appendChild(clone)
    })
    // Apply colors
    track.querySelectorAll('.skill').forEach(skill => {
      const color = skill.getAttribute('data-color')
      if (color) skill.style.setProperty('--skill-color', color)
    })
  }, [])

  return (
    <motion.section
      className="skills-section"
      id="skills"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      <h2>My Skills</h2>
      <div className="skills-wrapper">
        <div className="fade left"  aria-hidden="true" />
        <div className="fade right" aria-hidden="true" />

        <div className="skills-track" id="skillsTrack" ref={trackRef} role="list">
          {skills.map(({ label, icon, color }) => (
            <motion.div
              key={label}
              className="skill"
              data-color={color}
              role="listitem"
              whileHover={{ scale: 1.15, y: -5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <i className={icon} aria-hidden="true" />
              <span>{label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
