import { motion } from 'framer-motion'

export default function Footer() {
  const year = new Date().getFullYear()

  const socials = [
    {
      icon: 'fab fa-github',
      link: 'https://github.com/Abhikunwar04'
    },
    {
      icon: 'fab fa-linkedin',
      link: 'https://www.linkedin.com/in/abhi-kunwar'
    },
    {
      icon: 'fab fa-instagram',
      link: 'https://www.instagram.com/_abhi__kunwar_'
    },
    {
      icon: 'fab fa-whatsapp',
      link: 'https://wa.me/919410332773'
    }
  ]

  return (
    <footer className="relative overflow-hidden bg-[#050816] text-white">

      {/* Glow Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">

        <div className="absolute top-0 left-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px]" />

      </div>

      <div className="relative mx-auto max-w-7xl px-6 py-20">

        <div className="grid gap-14 lg:grid-cols-3">

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl font-black">
              ABHI
              <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
                .KUNWAR
              </span>
            </h2>

            <p className="mt-6 max-w-md text-zinc-400 leading-relaxed">
              IT Student & Frontend Developer crafting immersive,
              responsive and futuristic web experiences using
              modern technologies.
            </p>

            <div className="mt-8 flex gap-4">

              {socials.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{
                    y: -5,
                    scale: 1.1
                  }}
                  className="
                    flex h-12 w-12 items-center justify-center
                    rounded-xl border border-white/10
                    bg-white/5 backdrop-blur-xl
                    transition-all duration-300
                    hover:border-cyan-400/40
                    hover:shadow-[0_0_25px_rgba(0,229,255,.25)]
                  "
                >
                  <i className={`${social.icon} text-xl`} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: .1 }}
            viewport={{ once: true }}
          >
            <h3 className="mb-6 text-xl font-bold text-cyan-400">
              Navigation
            </h3>

            <ul className="space-y-4 text-zinc-300">

              <li>
                <a href="#hero" className="transition hover:text-cyan-400">
                  Home
                </a>
              </li>

              <li>
                <a href="#about" className="transition hover:text-cyan-400">
                  About
                </a>
              </li>

              <li>
                <a href="#skills" className="transition hover:text-cyan-400">
                  Skills
                </a>
              </li>

              <li>
                <a href="#projects" className="transition hover:text-cyan-400">
                  Projects
                </a>
              </li>

              <li>
                <a href="#contact" className="transition hover:text-cyan-400">
                  Contact
                </a>
              </li>

            </ul>
          </motion.div>

          {/* Resources */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: .2 }}
            viewport={{ once: true }}
          >
            <h3 className="mb-6 text-xl font-bold text-violet-400">
              Resources
            </h3>

            <ul className="space-y-4 text-zinc-300">

              <li>
                <a
                  href="/Abhi_Kunwar_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-violet-400"
                >
                  Resume
                </a>
              </li>

              <li>
                <a
                  href="/photo"
                  className="transition hover:text-violet-400"
                >
                  Photofolio
                </a>
              </li>

              <li>
                <a
                  href="https://github.com/Abhikunwar04"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-violet-400"
                >
                  GitHub Profile
                </a>
              </li>

              <li>
                <a
                  href="#contact"
                  className="transition hover:text-violet-400"
                >
                  Send Message
                </a>
              </li>

            </ul>
          </motion.div>

        </div>

        {/* Divider */}
        <div className="my-14 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Bottom */}
        <div className="flex flex-col items-center justify-between gap-5 md:flex-row">

          <p className="text-zinc-500">
            © {year} Abhi Kunwar. All Rights Reserved.
          </p>

          <motion.div
            animate={{
              boxShadow: [
                '0 0 0 rgba(0,255,100,0)',
                '0 0 25px rgba(0,255,100,.4)',
                '0 0 0 rgba(0,255,100,0)'
              ]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
            className="
              flex items-center gap-3
              rounded-full
              border border-emerald-500/20
              bg-emerald-500/10
              px-5 py-2
              text-emerald-400
            "
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Available For Work
          </motion.div>

        </div>

      </div>
    </footer>
  )
}