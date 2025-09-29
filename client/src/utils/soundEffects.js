// 8-bit Sound Effects Generator using Web Audio API
class SoundEffects {
  constructor() {
    this.audioContext = null
    this.enabled = true
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    }
  }

  // Play a beep sound (for button clicks)
  playBeep(frequency = 800, duration = 0.1) {
    if (!this.enabled) return
    this.init()

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = frequency
    oscillator.type = 'square' // 8-bit square wave

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + duration)
  }

  // Rain sound effect
  playRainSound() {
    if (!this.enabled) return
    this.init()

    // Create multiple rain drops
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()
        const filter = this.audioContext.createBiquadFilter()

        oscillator.connect(filter)
        filter.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        // Random frequency for rain drop variation
        oscillator.frequency.value = 100 + Math.random() * 200
        oscillator.type = 'sine'

        filter.type = 'lowpass'
        filter.frequency.value = 800

        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.3)
      }, i * 50)
    }
  }

  // Thunder/storm sound
  playThunderSound() {
    if (!this.enabled) return
    this.init()

    // Low rumble
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    const filter = this.audioContext.createBiquadFilter()

    oscillator.connect(filter)
    filter.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = 50
    oscillator.type = 'sawtooth'

    filter.type = 'lowpass'
    filter.frequency.value = 200

    gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.5)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 1.5)

    // High crack
    setTimeout(() => {
      this.playBeep(2000, 0.05)
    }, 100)
  }

  // Sunny/happy sound
  playSunnySound() {
    if (!this.enabled) return
    this.init()

    // Happy ascending melody
    const notes = [523, 659, 784, 1047] // C, E, G, C (major chord)

    notes.forEach((freq, i) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)

        oscillator.frequency.value = freq
        oscillator.type = 'square'

        gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2)

        oscillator.start(this.audioContext.currentTime)
        oscillator.stop(this.audioContext.currentTime + 0.2)
      }, i * 100)
    })
  }

  // Menu select sound
  playSelectSound() {
    this.playBeep(1200, 0.08)
  }

  // Error sound
  playErrorSound() {
    if (!this.enabled) return
    this.init()

    // Descending error tone
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.3)
    oscillator.type = 'sawtooth'

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.3)
  }

  // Loading/searching sound
  playLoadingSound() {
    if (!this.enabled) return
    this.init()

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime)
    oscillator.frequency.linearRampToValueAtTime(800, this.audioContext.currentTime + 0.5)
    oscillator.type = 'triangle'

    gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime)
    gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime + 0.5)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.5)
  }

  // Power up sound (when app loads)
  playPowerUpSound() {
    if (!this.enabled) return
    this.init()

    // Ascending power up
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.4)
    oscillator.type = 'square'

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.4)
  }

  toggle() {
    this.enabled = !this.enabled
    return this.enabled
  }

  isEnabled() {
    return this.enabled
  }
}

// Create singleton instance
const soundEffects = new SoundEffects()

export default soundEffects