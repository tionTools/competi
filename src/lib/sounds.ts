export type Sound = 'confirmed' | 'match' | 'prepare' | 'summon' | 'finished' | 'joined'

/** Frequency in hertz, start and length in seconds. */
type Note = [frequency: number, start: number, length: number]

const MELODIES: Record<Sound, Note[]> = {
  confirmed: [
    [784, 0, 0.12],
    [1047, 0.09, 0.12],
    [1319, 0.18, 0.12],
    [1568, 0.27, 0.6],
  ],
  match: [
    [523, 0, 0.18],
    [659, 0.18, 0.18],
    [784, 0.36, 0.45],
    [523, 1, 0.18],
    [659, 1.18, 0.18],
    [784, 1.36, 0.6],
  ],
  prepare: [
    [587, 0, 0.2],
    [784, 0.22, 0.4],
  ],
  finished: [
    [784, 0, 0.3],
    [659, 0.3, 0.3],
    [587, 0.6, 0.3],
    [523, 0.9, 1.2],
    [392, 0.9, 1.2],
  ],
  summon: [
    [880, 0, 0.45],
    [698, 0.45, 0.6],
    [880, 1.3, 0.45],
    [698, 1.75, 0.7],
  ],
  joined: [
    [988, 0, 0.12],
    [1319, 0.1, 0.3],
  ],
}

const VOLUME = 0.5
const FADE = 0.02

let context: AudioContext | undefined

/** Call it from a tap or a key press: until then browsers keep the page silent. */
export function unlockSounds() {
  context ??= new AudioContext()
  if (context.state !== 'running') void context.resume()
}

let stopCurrent: (() => void) | undefined

/** Stops whatever is playing. */
export const stopSound = () => stopCurrent?.()

/** Resolves when the sound is over or stopped. */
function play(context: AudioContext, sound: Sound) {
  stopSound()
  const now = context.currentTime
  const output = new GainNode(context)
  output.connect(context.destination)

  const oscillators = MELODIES[sound].map(([frequency, start, length]) => {
    const oscillator = new OscillatorNode(context, { type: 'triangle', frequency })
    const gain = new GainNode(context, { gain: 0 })
    const from = now + start
    gain.gain.setValueAtTime(0, from)
    gain.gain.linearRampToValueAtTime(VOLUME, from + FADE)
    gain.gain.exponentialRampToValueAtTime(0.001, from + length)
    oscillator.connect(gain).connect(output)
    oscillator.start(from)
    oscillator.stop(from + length)
    return oscillator
  })

  return new Promise<void>((resolve) => {
    let left = oscillators.length
    const stop = () => {
      output.disconnect()
      if (stopCurrent === stop) stopCurrent = undefined
      resolve()
    }
    for (const oscillator of oscillators) {
      oscillator.addEventListener('ended', () => {
        left -= 1
        if (left === 0) stop()
      })
    }
    stopCurrent = stop
  })
}

/** Silent when the sounds aren't unlocked: played later, they would only confuse. */
export function playSound(sound: Sound) {
  if (context?.state === 'running') void play(context, sound)
}

/** For listening on purpose: call it from a tap. Resolves when the sound is over or stopped. */
export async function previewSound(sound: Sound) {
  context ??= new AudioContext()
  await context.resume()
  await play(context, sound)
}
