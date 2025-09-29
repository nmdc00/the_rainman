import { useEffect, useState } from 'react'
import './RainEffect.css'

const RainEffect = () => {
  const [raindrops, setRaindrops] = useState([])

  useEffect(() => {
    // Generate rain drops
    const drops = []
    const numDrops = 100

    for (let i = 0; i < numDrops; i++) {
      drops.push({
        id: i,
        left: Math.random() * 100,
        animationDuration: 0.5 + Math.random() * 0.5,
        animationDelay: Math.random() * 2,
        opacity: 0.3 + Math.random() * 0.7
      })
    }

    setRaindrops(drops)
  }, [])

  return (
    <div className="rain-container">
      {raindrops.map(drop => (
        <div
          key={drop.id}
          className="raindrop"
          style={{
            left: `${drop.left}%`,
            animationDuration: `${drop.animationDuration}s`,
            animationDelay: `${drop.animationDelay}s`,
            opacity: drop.opacity
          }}
        />
      ))}
    </div>
  )
}

export default RainEffect