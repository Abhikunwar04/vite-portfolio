import { motion } from 'framer-motion'

const interests = [
  {
    num: '01',
    title: 'Cinephile',
    desc: 'Deep dive into films & series — from indie arthouse to blockbusters. Cinema is where storytelling meets art.',
    lottie: '/lottie/Cinema.json',
  },
  {
    num: '02',
    title: 'Music',
    desc: 'Music is my constant companion — whether I\'m coding, traveling, or just thinking. Every mood has a playlist.',
    lottie: '/lottie/Music.json',
  },
  {
    num: '03',
    title: 'Fitness',
    desc: 'Strong mind, strong body. Staying active keeps me focused, disciplined and energized every day.',
    lottie: '/lottie/Workout.json',
  },
  {
    num: '04',
    title: 'Travelling',
    desc: 'Every place has a story. I love exploring new cultures, landscapes and finding inspiration beyond my comfort zone.',
    lottie: '/lottie/Travel.json',
  },
]

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } }
}

const cardAnim = {
  hidden:  { opacity: 0, y: 60, scale: 0.95 },
  visible: { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.55, ease: 'easeOut' } }
}

export default function Interests() {
  return (
    <section id="interests" className="interests-section">
      <div className="section-header">
        <div className="section-eyebrow">My Hobbies & Interests</div>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          Life Beyond the Screen
        </motion.h2>
      </div>

      <motion.div
        className="interests-grid"
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
      >
        {interests.map(({ num, title, desc, lottie }) => (
          <motion.div
            key={num}
            className="interest-card card-revealed"
            variants={cardAnim}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            <span className="ic-number">{num}</span>
            <div className="ic-icon">
              <lottie-player
                src={lottie}
                background="transparent"
                speed="1"
                loop
                autoplay
                style={{ width: '70px', height: '70px', margin: '0 auto' }}
              />
            </div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
