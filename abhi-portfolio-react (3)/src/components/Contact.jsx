import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import emailjs from '@emailjs/browser'

const fadeUp = {
  hidden:  { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
}

function showToast(msg, type = 'success') {
  // Simple toast — tumhari original CSS ke saath kaam karega
  const toast = document.createElement('div')
  toast.className = `toast toast-${type}`
  toast.textContent = msg
  document.body.appendChild(toast)
  setTimeout(() => toast.classList.add('show'), 10)
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400) }, 3500)
}

export default function Contact() {
  const formRef   = useRef(null)
  const [sending, setSending] = useState(false)
  const [form, setForm] = useState({ from_name: '', from_email: '', message: '' })

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const { from_name, from_email, message } = form
    if (!from_name || !from_email || !message) { showToast('Please fill all fields', 'error'); return }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(from_email)) { showToast('Enter a valid email address', 'error'); return }
    setSending(true)
    try {
      await emailjs.sendForm(
        'service_71kywa9',    // tumhara service ID
        'template_lh1bgai',  // tumhara template ID
        formRef.current,
        'vI-NhtzREwXqZQq5N'  // tumhari public key
      )
      showToast('Message sent successfully! 🎉')
      setForm({ from_name: '', from_email: '', message: '' })
    } catch {
      showToast('Failed to send. Please try again.', 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <motion.section
      id="contact"
      className="feedback-section"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      <div className="warrior-gate">
        {/* Left warrior lottie */}
        <lottie-player src="/lottie/Warrior.json" background="transparent" speed="1" loop autoplay aria-hidden="true" />

        <div className="contact-form-wrapper">
          <h2>Get In Touch</h2>
          <form ref={formRef} className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <i className="fas fa-user" aria-hidden="true" />
              <input
                type="text"
                name="from_name"
                placeholder="Your Name"
                required
                autoComplete="name"
                value={form.from_name}
                onChange={handleChange}
              />
            </div>
            <div className="input-group">
              <i className="fas fa-envelope" aria-hidden="true" />
              <input
                type="email"
                name="from_email"
                placeholder="Your Gmail"
                required
                autoComplete="email"
                value={form.from_email}
                onChange={handleChange}
              />
            </div>
            <div className="input-group">
              <i className="fas fa-comment" aria-hidden="true" />
              <textarea
                name="message"
                rows={5}
                placeholder="Your Message"
                required
                value={form.message}
                onChange={handleChange}
              />
            </div>
            <motion.button
              type="submit"
              disabled={sending}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <i className="fas fa-paper-plane" aria-hidden="true" />
              {sending ? ' Sending…' : ' Send Message'}
            </motion.button>
          </form>
        </div>

        {/* Right warrior lottie */}
        <lottie-player src="/lottie/Warrior.json" background="transparent" speed="1" loop autoplay aria-hidden="true" />
      </div>
    </motion.section>
  )
}
