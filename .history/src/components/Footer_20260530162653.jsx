import { motion } from 'framer-motion'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-white/10">

      {/* Background Effects */}
      <div className="absolute inset-0 -z-10">

        <div className="absolute left-1/4 top-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="absolute right-1/4 bottom-0 h-72 w-72 rounded-full bg-violet-500/10 blur-[120px]" />

        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:40px_40px]" />

      </div>

      <div className="mx-auto max-w-7xl px-6 py-20">

        {/* Top Section */}
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr]">

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div
              className="
              text-4xl
              font-black
              tracking-tight
              "
            >
              ABHI
              <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
                .KUNWAR
              </span>
            </div>

            <p className="mt-5 max-w-md text-white/60 leading-relaxed">
              Frontend Developer focused on creating immersive,
              high-performance digital experiences with modern
              technologies, animation and creative design.
            </p>

            <div className="mt-8 flex gap-4">

              {[
                {
                  icon: 'fab fa-github',
                  href: 'https://github.com/Abhikunwar04'
                },
                {
                  icon: 'fab fa-linkedin',
                  href: 'https://www.linkedin.com/in/abhi-kunwar'
                },
                {
                  icon: 'fab fa-instagram',
                  href: 'https://www.instagram.com/_abhi__kunwar_'
                },
                {
                  icon: 'fab fa-whatsapp',
                  href: 'https://wa.me/919410332773'
                }
              ].map((item, i) => (
                <motion.a
                  key={i}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{
                    y: -6,
                    scale: 1.1
                  }}
                  className="
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-white/10
                  bg-white/5
                  backdrop-blur-xl
                  transition-all
                  hover:border-cyan-400/40
                  hover:shadow-[0_0_30px_rgba(0,229,255,.25)]
                  "
                >
                  <i className={`${item.icon} text-lg`} />
                </motion.a>
              ))}

            </div>
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: .1 }}
          >
            <h3 className="mb-5 text-lg font-semibold text-cyan-400">
              Navigation
            </h3>

            <ul className="space-y-3 text-white/60">

              <li><a href="#hero" className="hover:text-cyan-400 transition">Home</a></li>
              <li><a href="#about" className="hover:text-cyan-400 transition">About</a></li>
              <li><a href="#skills" className="hover:text-cyan-400 transition">Skills</a></li>
              <li><a href="#projects" className="hover:text-cyan-400 transition">Projects</a></li>
              <li><a href="#contact" className="hover:text-cyan-400 transition">Contact</a></li>

            </ul>
          </motion.div>

          {/* Resources */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: .2 }}
          >
            <h3 className="mb-5 text-lg font-semibold text-violet-400">
              Resources
            </h3>

            <ul className="space-y-3 text-white/60">

              <li>
                <a
                  href="/Abhi_Kunwar_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-violet-400 transition"
                >
                  Resume
                </a>
              </li>

              <li>
                <a
                  href="/photo"
                  className="hover:text-violet-400 transition"
                >
                  Photofolio
                </a>
              </li>

              <li>
                <a
                  href="https://github.com/Abhikunwar04"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-violet-400 transition"
                >
                  GitHub
                </a>
              </li>

            </ul>
          </motion.div>

        </div>

        {/* Divider */}
        <div className="my-12 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        {/* Bottom */}
        <div className="flex flex-col items-center justify-between gap-5 md:flex-row">

          <p className="text-sm text-white/50">
            © {year} Abhi Kunwar. All rights reserved.
          </p>

          <motion.div
            animate={{
              boxShadow: [
                '0 0 0 rgba(0,255,150,0)',
                '0 0 20px rgba(0,255,150,.4)',
                '0 0 0 rgba(0,255,150,0)'
              ]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
            className="
            flex
            items-center
            gap-2
            rounded-full
            border
            border-emerald-500/20
            bg-emerald-500/10
            px-4
            py-2
            text-sm
            text-emerald-400
            "
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Available For Work
          </motion.div>

        </div>

      </div>
    </footer>
  )
}