import { useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import emailjs from '@emailjs/browser'

function showToast(msg, type = 'success') {
  const t = document.createElement('div')
  t.className = `toast toast-${type}`
  t.textContent = msg
  document.body.appendChild(t)
  setTimeout(() => t.classList.add('show'), 10)
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400) }, 3500)
}

const INPUT_BASE = `
  w-full px-4 py-3 pl-11 rounded-xl text-white text-[0.92rem]
  bg-white/4 border border-white/10 outline-none
  placeholder:text-white/25 font-['Outfit']
  transition-all duration-250
  focus:border-cyan-400/50 focus:bg-cyan-400/4 focus:shadow-[0_0_0_3px_rgba(0,229,255,0.08)]
`

export default function Contact() {
  const formRef   = useRef(null)
  const sectionRef = useRef(null)
  const isInView  = useInView(sectionRef, { once: true, margin: '-60px' })
  const [sending, setSending] = useState(false)
  const [form, setForm] = useState({ from_name: '', from_email: '', message: '' })
  const [focused, setFocused] = useState('')

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    const { from_name, from_email, message } = form
    if (!from_name || !from_email || !message) { showToast('Please fill all fields', 'error'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from_email)) { showToast('Enter a valid email', 'error'); return }
    setSending(true)
    try {
      await emailjs.sendForm('service_71kywa9', 'template_lh1bgai', formRef.current, 'vI-NhtzREwXqZQq5N')
      showToast('Message sent! 🎉')
      setForm({ from_name: '', from_email: '', message: '' })
    } catch {
      showToast('Failed to send. Try again.', 'error')
    } finally {
      setSending(false)
    }
  }

  const fields = [
    { name: 'from_name',  icon: 'fa-user',    placeholder: 'Your Name',    type: 'text',  autoComplete: 'name'  },
    { name: 'from_email', icon: 'fa-envelope', placeholder: 'Your Email',   type: 'email', autoComplete: 'email' },
  ]

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative mx-[3%] my-8 rounded-3xl overflow-hidden border border-white/7 py-20 px-[5%]"
      style={{
        background: 'rgba(8,8,16,0.7)',
        boxShadow: '0 0 0 1px rgba(255,120,0,0.08), 0 0 60px rgba(255,120,0,0.04), inset 0 0 80px rgba(255,120,0,0.02)',
      }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-[10%] w-[80%] h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg,transparent,rgba(255,120,0,0.6),transparent)', boxShadow: '0 0 12px rgba(255,120,0,0.4)' }} />

      {/* Bg orbs */}
      <div className="absolute top-0 right-0 w-[350px] h-[350px] rounded-full pointer-events-none opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(255,120,0,0.08) 0%, transparent 70%)' }} />
      <div className="absolute bottom-0 left-0 w-[250px] h-[250px] rounded-full pointer-events-none opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)' }} />

      {/* Header */}
      <motion.div
        className="text-center mb-14"
        initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
      >
        <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 rounded-full border border-orange-400/20 bg-orange-400/5 font-mono text-[0.65rem] tracking-[0.25em] uppercase text-orange-400/70">
          — GET IN TOUCH —
        </span>
        <h2
          className="font-['Barlow_Condensed'] text-[clamp(2rem,5vw,3.5rem)] font-black tracking-[0.05em] text-white"
          style={{ textShadow: '0 0 40px rgba(255,120,0,0.2)' }}
        >
          Let's Work Together
          <span className="block w-12 h-[3px] mx-auto mt-2 rounded-full"
            style={{ background: 'linear-gradient(90deg,#fb923c,#f59e0b)' }} />
        </h2>
        <p className="text-white/35 text-sm mt-3 tracking-wide max-w-md mx-auto">
          Have a project in mind? Want to collaborate? Or just wanna say hi — my inbox is always open.
        </p>
      </motion.div>

      {/* Warrior gate layout */}
      <div className="flex items-center justify-center gap-6 lg:gap-12 max-w-[1100px] mx-auto">

        {/* Left warrior */}
        <motion.div
          className="hidden lg:block flex-shrink-0 w-[160px]"
          initial={{ opacity: 0, x: -60 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <lottie-player src="/lottie/Warrior.json" background="transparent" speed="1" loop autoplay
            style={{ width: '160px', height: '220px' }} />
        </motion.div>

        {/* Form */}
        <motion.div
          className="flex-1 max-w-[480px] w-full"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

            {/* Name + Email */}
            {fields.map(({ name, icon, placeholder, type, autoComplete }) => (
              <div key={name} className="relative group">
                <i
                  className={`fas ${icon} absolute left-4 top-1/2 -translate-y-1/2 text-[0.85rem] pointer-events-none transition-colors duration-250`}
                  style={{ color: focused === name ? '#00e5ff' : 'rgba(255,255,255,0.28)' }}
                />
                <input
                  type={type}
                  name={name}
                  placeholder={placeholder}
                  required
                  autoComplete={autoComplete}
                  value={form[name]}
                  onChange={handleChange}
                  onFocus={() => setFocused(name)}
                  onBlur={() => setFocused('')}
                  className={INPUT_BASE}
                />
              </div>
            ))}

            {/* Message */}
            <div className="relative group">
              <i
                className="fas fa-comment absolute left-4 top-[14px] text-[0.85rem] pointer-events-none transition-colors duration-250"
                style={{ color: focused === 'message' ? '#00e5ff' : 'rgba(255,255,255,0.28)' }}
              />
              <textarea
                name="message"
                rows={5}
                placeholder="Your Message"
                required
                value={form.message}
                onChange={handleChange}
                onFocus={() => setFocused('message')}
                onBlur={() => setFocused('')}
                className={`${INPUT_BASE} resize-none pt-3`}
                style={{ paddingLeft: '2.75rem' }}
              />
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={sending}
              className="relative overflow-hidden w-full py-3.5 rounded-xl
                         font-['Outfit'] font-bold text-[0.95rem] text-black
                         flex items-center justify-center gap-2
                         disabled:opacity-60 disabled:cursor-not-allowed
                         transition-all duration-300"
              style={{ background: 'linear-gradient(135deg, #00e5ff, #a855f7)' }}
              whileHover={!sending ? { scale: 1.02, y: -2, boxShadow: '0 12px 30px rgba(0,229,255,0.25)' } : {}}
              whileTap={!sending ? { scale: 0.98 } : {}}
            >
              {/* Shimmer */}
              <span className="absolute inset-0 bg-white/20 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
              <i className={`fas ${sending ? 'fa-spinner fa-spin' : 'fa-paper-plane'} relative z-10`} />
              <span className="relative z-10">{sending ? 'Sending…' : 'Send Message'}</span>
            </motion.button>

          </form>

          {/* Contact info */}
          <motion.div
            className="flex flex-wrap justify-center gap-4 mt-8 pt-8 border-t border-white/6"
            initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
          >
            {[
              { icon: 'fa-envelope', label: 'abhikunwar.dev@gmail.com', color: '#00e5ff' },
              { icon: 'fa-map-marker-alt', label: 'India', color: '#34d399' },
            ].map(({ icon, label, color }) => (
              <div key={label} className="flex items-center gap-2 text-[0.78rem] text-white/35">
                <i className={`fas ${icon}`} style={{ color }} />
                <span>{label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right warrior (mirrored) */}
        <motion.div
          className="hidden lg:block flex-shrink-0 w-[160px]"
          initial={{ opacity: 0, x: 60 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          style={{ transform: 'scaleX(-1)' }}
        >
          <lottie-player src="/lottie/Warrior.json" background="transparent" speed="1" loop autoplay
            style={{ width: '160px', height: '220px' }} />
        </motion.div>

      </div>
    </section>
  )
}