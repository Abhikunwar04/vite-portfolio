import { motion } from 'framer-motion'

const fadeUp = {
  hidden:  { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
}

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } }
}

const chipAnim = {
  hidden:  { opacity: 0, scale: 0.8, y: 20 },
  visible: { opacity: 1, scale: 1,   y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
}

export default function About() {
  return (
    <motion.section
      id="about"
      className="section about-section"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      <h2>About Me</h2>
      <div className="about-container">
        {/* Left Lottie */}
        <div className="about-lottie left" aria-hidden="true">
          <lottie-player
            src="/lottie/Developer.json"
            background="transparent"
            speed="1"
            loop
            autoplay
          />
        </div>

        {/* About text */}
        <motion.div className="about-text" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <motion.p variants={fadeUp}>
            I'm a passionate <strong>IT learner &amp; Frontend Developer</strong> focused on building
            modern, responsive, and user-centric digital experiences.
          </motion.p>
          <motion.p variants={fadeUp}>
            I enjoy turning ideas into reality through clean UI design, interactive animations,
            and scalable web applications.
          </motion.p>

          <motion.div className="about-highlights" variants={stagger}>
            {['⚡ Fast Learner', '🎯 Problem Solver', '💡 UI/UX Enthusiast'].map((item) => (
              <motion.div key={item} className="highlight chip-revealed" variants={chipAnim}>
                {item}
              </motion.div>
            ))}
          </motion.div>

          <motion.div className="about-tags" variants={stagger}>
            {['HTML', 'CSS', 'JavaScript', 'React'].map((tag) => (
              <motion.span key={tag} variants={chipAnim}>{tag}</motion.span>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Lottie */}
        <div className="about-lottie right" aria-hidden="true">
          <lottie-player
            src="/lottie/Stress Management.json"
            background="transparent"
            speed="1"
            loop
            autoplay
          />
        </div>
      </div>

      {/* Resume button */}
      <motion.div
        className="resume-wrapper"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <motion.a
          href="/Abhi_Kunwar_Resume.pdf"
          className="resume-btn"
          target="_blank"
          rel="noopener"
          aria-label="View Resume PDF"
          whileHover={{ scale: 1.05, y: -3 }}
          whileTap={{ scale: 0.97 }}
        >
          <i className="fas fa-file-alt" /> View Resume
        </motion.a>
      </motion.div>
    </motion.section>
  )
}
