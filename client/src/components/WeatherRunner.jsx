import { useState, useEffect, useRef } from 'react'
import './WeatherRunner.css'
import soundEffects from '../utils/soundEffects'

const WeatherRunner = ({ weatherCode, isRaining, city, onClose }) => {
  const canvasRef = useRef(null)
  const gameLoopRef = useRef(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [highScore, setHighScore] = useState(0)

  const gameState = useRef({
    player: {
      x: 80,
      y: 200,
      width: 40,
      height: 50,
      velocityY: 0,
      isJumping: false,
      isDucking: false
    },
    obstacles: [],
    collectibles: [],
    score: 0,
    speed: 5,
    gameOver: false,
    weather: getWeatherType(weatherCode, isRaining)
  })

  function getWeatherType(code, raining) {
    if (raining) {
      if ([95, 96, 99].includes(code)) return 'thunder'
      if ([80, 81, 82].includes(code)) return 'shower'
      if ([51, 53, 55].includes(code)) return 'drizzle'
      return 'rain'
    }
    if ([71, 73, 75].includes(code)) return 'snow'
    if ([45, 48].includes(code)) return 'fog'
    if ([1, 2, 3].includes(code)) return 'cloudy'
    return 'sunny'
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    canvas.width = 800
    canvas.height = 400

    // Load high score
    const saved = localStorage.getItem('rainman_highscore')
    if (saved) setHighScore(parseInt(saved))

    // Keyboard controls
    const handleKeyDown = (e) => {
      if (gameState.current.gameOver) {
        if (e.code === 'Space') {
          restartGame()
        }
        return
      }

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        jump()
      } else if (e.code === 'ArrowDown') {
        duck()
      }
    }

    const handleKeyUp = (e) => {
      if (e.code === 'ArrowDown') {
        gameState.current.player.isDucking = false
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    // Start game loop
    gameLoopRef.current = setInterval(() => {
      update()
      draw(ctx)
    }, 1000 / 60) // 60 FPS

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      if (gameLoopRef.current) clearInterval(gameLoopRef.current)
    }
  }, [])

  const jump = () => {
    if (!gameState.current.player.isJumping && !gameState.current.player.isDucking) {
      gameState.current.player.velocityY = -15
      gameState.current.player.isJumping = true
      soundEffects.playBeep(600, 0.1)
    }
  }

  const duck = () => {
    if (!gameState.current.player.isJumping) {
      gameState.current.player.isDucking = true
    }
  }

  const update = () => {
    if (gameState.current.gameOver) return

    const player = gameState.current.player

    // Gravity
    player.velocityY += 0.8
    player.y += player.velocityY

    // Ground collision
    const groundY = player.isDucking ? 230 : 200
    if (player.y >= groundY) {
      player.y = groundY
      player.velocityY = 0
      player.isJumping = false
    }

    // Spawn obstacles
    if (Math.random() < 0.02) {
      spawnObstacle()
    }

    // Spawn collectibles
    if (Math.random() < 0.015) {
      spawnCollectible()
    }

    // Update obstacles
    gameState.current.obstacles = gameState.current.obstacles.filter(obs => {
      obs.x -= gameState.current.speed

      // Check collision
      if (checkCollision(player, obs)) {
        endGame()
      }

      return obs.x + obs.width > 0
    })

    // Update collectibles
    gameState.current.collectibles = gameState.current.collectibles.filter(col => {
      col.x -= gameState.current.speed

      // Check collection
      if (checkCollision(player, col)) {
        gameState.current.score += 10
        setScore(gameState.current.score)
        soundEffects.playBeep(1000, 0.05)
        return false
      }

      return col.x + col.width > 0
    })

    // Increase score and speed
    gameState.current.score += 0.1
    setScore(Math.floor(gameState.current.score))

    if (Math.floor(gameState.current.score) % 100 === 0) {
      gameState.current.speed += 0.2
    }
  }

  const spawnObstacle = () => {
    const weather = gameState.current.weather
    const obstacles = {
      sunny: ['🌵', '🪨', '🌻'],
      rain: ['💧', '☔', '🌧️'],
      thunder: ['⚡', '💥', '⛈️'],
      snow: ['⛄', '❄️', '🧊'],
      fog: ['🌫️', '👻', '❓'],
      cloudy: ['☁️', '🌤️', '🌥️'],
      shower: ['💧', '☔', '🌂'],
      drizzle: ['💦', '☂️', '🌦️']
    }

    const icons = obstacles[weather] || obstacles.sunny
    const icon = icons[Math.floor(Math.random() * icons.length)]

    gameState.current.obstacles.push({
      x: 800,
      y: 220,
      width: 40,
      height: 40,
      icon: icon
    })
  }

  const spawnCollectible = () => {
    const weather = gameState.current.weather
    const collectibles = {
      sunny: ['⭐', '💛', '🌟'],
      rain: ['💧', '🌈', '☔'],
      thunder: ['⚡', '💎', '👑'],
      snow: ['❄️', '💠', '🔷'],
      fog: ['✨', '🔮', '💫'],
      cloudy: ['☁️', '🌙', '⭐'],
      shower: ['💧', '🌈', '💙'],
      drizzle: ['💦', '💚', '🍀']
    }

    const icons = collectibles[weather] || collectibles.sunny
    const icon = icons[Math.floor(Math.random() * icons.length)]

    gameState.current.collectibles.push({
      x: 800,
      y: 150 + Math.random() * 100,
      width: 30,
      height: 30,
      icon: icon
    })
  }

  const checkCollision = (a, b) => {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    )
  }

  const endGame = () => {
    gameState.current.gameOver = true
    setGameOver(true)
    soundEffects.playErrorSound()

    // Save high score
    if (gameState.current.score > highScore) {
      setHighScore(Math.floor(gameState.current.score))
      localStorage.setItem('rainman_highscore', Math.floor(gameState.current.score).toString())
    }
  }

  const restartGame = () => {
    gameState.current = {
      player: {
        x: 80,
        y: 200,
        width: 40,
        height: 50,
        velocityY: 0,
        isJumping: false,
        isDucking: false
      },
      obstacles: [],
      collectibles: [],
      score: 0,
      speed: 5,
      gameOver: false,
      weather: gameState.current.weather
    }
    setScore(0)
    setGameOver(false)
    soundEffects.playPowerUpSound()
  }

  const draw = (ctx) => {
    // Clear canvas
    ctx.clearRect(0, 0, 800, 400)

    // Draw weather-themed background
    drawBackground(ctx, gameState.current.weather)

    // Draw ground
    ctx.fillStyle = getGroundColor(gameState.current.weather)
    ctx.fillRect(0, 280, 800, 120)

    // Draw ground details
    ctx.strokeStyle = '#00ff00'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, 280)
    ctx.lineTo(800, 280)
    ctx.stroke()

    // Draw player (The Rainman)
    const player = gameState.current.player
    ctx.font = player.isDucking ? '30px monospace' : '40px monospace'
    ctx.fillText('🕴️', player.x, player.y + player.height)

    // Draw obstacles
    ctx.font = '35px monospace'
    gameState.current.obstacles.forEach(obs => {
      ctx.fillText(obs.icon, obs.x, obs.y + obs.height)
    })

    // Draw collectibles
    ctx.font = '25px monospace'
    gameState.current.collectibles.forEach(col => {
      ctx.fillText(col.icon, col.x, col.y + col.height)
    })

    // Draw weather effects
    drawWeatherEffects(ctx, gameState.current.weather)
  }

  const drawBackground = (ctx, weather) => {
    const colors = {
      sunny: ['#87CEEB', '#FFD700'],
      rain: ['#4A5F7F', '#2C3E50'],
      thunder: ['#1C1C2E', '#34495E'],
      snow: ['#E0F6FF', '#FFFFFF'],
      fog: ['#B0B0B0', '#808080'],
      cloudy: ['#A0B0C0', '#708090'],
      shower: ['#6A7F9F', '#4A6080'],
      drizzle: ['#7A8FA0', '#5A7080']
    }

    const [top, bottom] = colors[weather] || colors.sunny

    const gradient = ctx.createLinearGradient(0, 0, 0, 280)
    gradient.addColorStop(0, top)
    gradient.addColorStop(1, bottom)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 800, 280)
  }

  const getGroundColor = (weather) => {
    const colors = {
      sunny: '#90EE90',
      rain: '#5A6F50',
      thunder: '#3A4A40',
      snow: '#FFFFFF',
      fog: '#A0A0A0',
      cloudy: '#7A8A70',
      shower: '#6A7A60',
      drizzle: '#7A8A70'
    }
    return colors[weather] || colors.sunny
  }

  const drawWeatherEffects = (ctx, weather) => {
    // Add weather particle effects
    if (weather === 'rain' || weather === 'shower' || weather === 'drizzle') {
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.6)'
      ctx.lineWidth = 2
      for (let i = 0; i < 20; i++) {
        const x = (Date.now() / 10 + i * 40) % 800
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x - 10, 30)
        ctx.stroke()
      }
    }

    if (weather === 'snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      for (let i = 0; i < 30; i++) {
        const x = (Date.now() / 20 + i * 30) % 800
        const y = (Date.now() / 30 + i * 20) % 280
        ctx.fillRect(x, y, 4, 4)
      }
    }
  }

  return (
    <div className="weather-runner-overlay">
      <div className="game-container-wrapper">
        <div className="game-header">
          <h2 className="pixel-text">☔ THE RAINMAN - {city?.toUpperCase()} ☔</h2>
          <button className="close-game-btn" onClick={onClose}>✕</button>
        </div>

        <div className="game-info">
          <div className="pixel-text small">Score: {score}</div>
          <div className="pixel-text small">High Score: {highScore}</div>
          <div className="pixel-text small weather-label">
            Weather: {gameState.current.weather.toUpperCase()}
          </div>
        </div>

        <canvas ref={canvasRef} className="game-canvas" />

        <div className="game-controls">
          <button className="game-btn" onClick={jump}>
            ⬆️ JUMP (SPACE)
          </button>
          <button className="game-btn" onClick={duck}>
            ⬇️ DUCK (DOWN)
          </button>
        </div>

        {gameOver && (
          <div className="game-over-screen">
            <h2 className="pixel-text blink">GAME OVER!</h2>
            <p className="pixel-text small">Final Score: {score}</p>
            {score > highScore && (
              <p className="pixel-text small" style={{color: '#FFD700'}}>
                🏆 NEW HIGH SCORE! 🏆
              </p>
            )}
            <button className="pixel-button" onClick={restartGame}>
              ▶ PLAY AGAIN ◀
            </button>
          </div>
        )}

        <div className="game-tips pixel-text tiny">
          💡 TIP: Guide The Rainman - Jump over obstacles, collect items for points!
        </div>
      </div>
    </div>
  )
}

export default WeatherRunner