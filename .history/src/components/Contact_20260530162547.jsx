import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import emailjs from '@emailjs/browser'

const fadeUp = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: 'easeOut'
    }
  }
}

function showToast(msg, type = 'success') {
  const toast = document.createElement('div')
  toast.className = `toast toast-${type}`
  toast.textContent = msg
  document.body.appendChild(toast)

  setTimeout(() => toast.classList.add('show'), 10)

  setTimeout(() => {
    toast.classList.remove('show')
    setTimeout(() => toast.remove(), 400)
  }, 3500)
}

export default function Contact() {
  const formRef = useRef(null)

  const [sending, setSending] = useState(false)

  const [form, setForm] = useState({
    from_name: '',
    from_email: '',
    message: ''
  })

  function handleChange(e) {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const { from_name, from_email, message } = form

    if (!from_name || !from_email || !message) {
      showToast('Please fill all fields', 'error')
      return
    }

    if (
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
        from_email
      )
    ) {
      showToast('Enter a valid email address', 'error')
      return
    }

    setSending(true)

    try {
      await emailjs.sendForm(
        'service_71kywa9',
        'template_lh1bgai',
        formRef.current,
        'vI-NhtzREwXqZQq5N'
      )

      showToast('Message sent successfully! 🎉')

      setForm({
        from_name: '',
        from_email: '',
        message: ''
      })
    } catch {
      showToast('Failed to send. Please try again.', 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <motion.section
      id="contact"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="relative py-32 overflow-hidden"
    >
      {/* Aurora Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[160px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] rounded-full bg-violet-500/10 blur-[160px]" />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-center gap-8 px-4">

        {/* Left Warrior */}
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="hidden xl:block"
        >
          <lottie-player
            src="/lottie/Warrior.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{
              width: '320px',
              height: '320px'
            }}
          />
        </motion.div>

        {/* Contact Card */}
        <div className="relative w-full max-w-3xl">

          {/* Glow Effects */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">

            <div
              className="
              absolute
              -top-40
              -left-40
              h-96
              w-96
              rounded-full
              bg-cyan-500/20
              blur-[120px]
              animate-pulse
            "
            />

            <div
              className="
              absolute
              -bottom-40
              -right-40
              h-96
              w-96
              rounded-full
              bg-violet-500/20
              blur-[120px]
              animate-pulse
            "
            />

          </div>

          <div
            className="
            relative
            overflow-hidden
            rounded-[32px]
            border
            border-white/10
            bg-white/[0.04]
            backdrop-blur-2xl
            p-8
            md:p-12
            shadow-[0_0_80px_rgba(0,229,255,.08)]
          "
          >

            {/* Badge */}
            <div
              className="
              mb-6
              inline-flex
              rounded-full
              border
              border-cyan-400/20
              bg-cyan-400/10
              px-4
              py-2
              text-xs
              tracking-[3px]
              text-cyan-300
            "
            >
              AVAILABLE FOR PROJECTS
            </div>

            {/* Heading */}
            <motion.h2
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="
              text-5xl
              font-black
              leading-none
              md:text-7xl
            "
            >
              Let's Build

              <span
                className="
                mt-2
                block
                bg-gradient-to-r
                from-cyan-400
                via-blue-500
                to-violet-500
                bg-clip-text
                text-transparent
              "
              >
                Something Extraordinary
              </span>
            </motion.h2>

            <p className="mt-6 text-white/60">
              Have an idea, startup, portfolio, or futuristic project?
              Let's create something unforgettable.
            </p>

            {/* Form */}
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="mt-10 flex flex-col gap-5"
            >

              <motion.div
                whileHover={{ y: -3 }}
                className="relative"
              >
                <input
                  type="text"
                  name="from_name"
                  placeholder="Your Name"
                  value={form.from_name}
                  onChange={handleChange}
                  autoComplete="name"
                  className="
                  w-full
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  px-5
                  py-4
                  outline-none
                  transition-all
                  duration-300
                  focus:border-cyan-400/50
                  focus:bg-white/10
                  focus:shadow-[0_0_30px_rgba(0,229,255,.15)]
                "
                />
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                className="relative"
              >
                <input
                  type="email"
                  name="from_email"
                  placeholder="Your Email"
                  value={form.from_email}
                  onChange={handleChange}
                  autoComplete="email"
                  className="
                  w-full
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  px-5
                  py-4
                  outline-none
                  transition-all
                  duration-300
                  focus:border-cyan-400/50
                  focus:bg-white/10
                  focus:shadow-[0_0_30px_rgba(0,229,255,.15)]
                "
                />
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                className="relative"
              >
                <textarea
                  rows="6"
                  name="message"
                  placeholder="Tell me about your project..."
                  value={form.message}
                  onChange={handleChange}
                  className="
                  w-full
                  resize-none
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  px-5
                  py-4
                  outline-none
                  transition-all
                  duration-300
                  focus:border-cyan-400/50
                  focus:bg-white/10
                  focus:shadow-[0_0_30px_rgba(0,229,255,.15)]
                "
                />
              </motion.div>

              <motion.button
                type="submit"
                disabled={sending}
                whileHover={{
                  scale: 1.04,
                  boxShadow:
                    '0 0 50px rgba(0,229,255,.45)'
                }}
                whileTap={{ scale: 0.96 }}
                className="
                group
                relative
                overflow-hidden
                rounded-2xl
                bg-gradient-to-r
                from-cyan-500
                via-blue-500
                to-violet-500
                px-8
                py-4
                font-semibold
                text-white
              "
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  🚀 {sending ? 'Sending...' : 'Send Message'}
                </span>

                <span
                  className="
                  absolute
                  inset-0
                  -translate-x-full
                  bg-gradient-to-r
                  from-transparent
                  via-white/30
                  to-transparent
                  transition-transform
                  duration-700
                  group-hover:translate-x-full
                "
                />
              </motion.button>

            </form>
          </div>
        </div>

        {/* Right Warrior */}
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="hidden xl:block"
        >
          <lottie-player
            src="/lottie/Warrior.json"
            background="transparent"
            speed="1"
            loop
            autoplay
            style={{
              width: '320px',
              height: '320px'
            }}
          />
        </motion.div>

      </div>
    </motion.section>
  )
}