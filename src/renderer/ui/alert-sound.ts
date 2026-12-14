// Sonido del aviso por hora (SPEC 11). El usuario pone su mp3 en
// `src/renderer/assets/sounds/task-alert.mp3`. Con `import.meta.glob` la ausencia del archivo no
// rompe el build: simplemente no suena.
const soundUrl = Object.values(
  import.meta.glob<string>('../assets/sounds/task-alert.mp3', {
    eager: true,
    query: '?url',
    import: 'default'
  })
)[0]

let audio: HTMLAudioElement | null = null
/** Volumen del aviso de 0 a 1 (SPEC 17: perilla de Configuración, en %). */
let volume = 1

/** Volumen del aviso en % (0 a 100). Se usa en el próximo `playAlert`. */
export function setAlertVolume(percent: number): void {
  volume = Math.min(100, Math.max(0, percent)) / 100
  if (audio) audio.volume = volume
}

let audioContext: AudioContext | null = null

/**
 * "Tic" al marcar una tarea (SPEC 17): un clic corto y suave sintetizado (sin archivo), al volumen
 * de la perilla. A 0 % no suena. Si el audio no está disponible, no hace nada.
 */
export function playTick(): void {
  if (volume === 0) return
  try {
    audioContext ??= new AudioContext()
    const ctx = audioContext
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1800, now)
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.05)
    // Ataque de 3 ms y caída de ~60 ms: un "tic", no un pitido.
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.22 * volume, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.07)
  } catch {
    // Sin audio disponible: marcar sigue funcionando en silencio.
  }
}

/** Reproduce el mp3 una vez desde el principio. No hace nada sin archivo; ignora fallos de `play()`. */
export function playAlert(): void {
  if (!soundUrl) return
  try {
    audio ??= new Audio(soundUrl)
    audio.volume = volume
    audio.currentTime = 0
    audio.play().catch(() => undefined)
  } catch {
    // Sin audio disponible: el aviso sigue siendo silencioso.
  }
}
