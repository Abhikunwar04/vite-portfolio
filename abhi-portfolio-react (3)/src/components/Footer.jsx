import { motion } from 'framer-motion'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-logo">ABHI<span>.</span>KUNWAR</div>
            <p>IT Student & Frontend Developer crafting modern, responsive web experiences from India.</p>
            <div className="footer-socials">
              <a href="https://github.com/Abhikunwar04"            target="_blank" rel="noopener" aria-label="GitHub"><i className="fab fa-github" /></a>
              <a href="https://www.linkedin.com/in/abhi-kunwar"   target="_blank" rel="noopener" aria-label="LinkedIn"><i className="fab fa-linkedin" /></a>
              <a href="https://www.instagram.com/_abhi__kunwar_"  target="_blank" rel="noopener" aria-label="Instagram"><i className="fab fa-instagram" /></a>
              <a href="https://wa.me/919410332773"                 target="_blank" rel="noopener" aria-label="WhatsApp"><i className="fab fa-whatsapp" /></a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Navigate</h4>
            <ul>
              <li><a href="#hero">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#skills">Skills</a></li>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#interests">Interests</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Connect</h4>
            <ul>
              <li><a href="#contact">Send Message</a></li>
              <li><a href="/Abhi_Kunwar_Resume.pdf" target="_blank" rel="noopener">View Resume</a></li>
              <li><a href="photo/index.html">Photofolio</a></li>
              <li><a href="https://github.com/Abhikunwar04" target="_blank" rel="noopener">GitHub Profile</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-copy">
            Made with <span className="heart" aria-label="love">♥</span> by Abhi Kunwar &nbsp;·&nbsp;
            © 2025 - {year} All rights reserved.
          </p>
          <div className="footer-status">
            <div className="footer-status-dot" />
            Available for work
          </div>
        </div>
      </div>
    </motion.footer>
  )
}
