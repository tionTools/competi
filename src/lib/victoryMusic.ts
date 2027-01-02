/** Our own melodies for a victory. Every one reaches its main chord when the confetti flies: `BURST_AT` in victory/show.ts. */
const BURST_AT = 2.8

interface Tone {
  frequency: number
  /** In seconds. */
  start: number
  length: number
  volume: number
  type: OscillatorType
}

type Voice = Pick<Tone, 'volume' | 'type'>

const LEAD: Voice = { volume: 0.3, type: 'triangle' }
const CHORD: Voice = { volume: 0.09, type: 'triangle' }
const BASS: Voice = { volume: 0.22, type: 'triangle' }
const ARCADE: Voice = { volume: 0.17, type: 'square' }

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** "A4" is 440 Hz. */
const frequencyOf = (note: string) =>
  440 * 2 ** ((SEMITONES[note[0]!]! - 9) / 12 + Number(note[1]) - 4)

/** Notes one after another, each with its length in beats: "G4:1.5 C5:1". Those of a chord are joined: "C4+E4:4". */
function line(voice: Voice, from: number, beat: number, score: string): Tone[] {
  let start = from
  return score.split(' ').flatMap((part) => {
    const [names = '', beats] = part.split(':')
    const length = Number(beats) * beat
    const tones = names
      .split('+')
      .map((name) => ({ ...voice, frequency: frequencyOf(name), start, length }))
    start += length
    return tones
  })
}

export const VICTORY_MELODIES = {
  march: [
    ...line(LEAD, 0, 0.35, 'G4:1.5 A4:0.5 B4:1 D5:1 C5:1.5 D5:0.5 E5:1 F5:1'),
    ...line(CHORD, 0, 0.35, 'G3+B3+D4:4 C4+E4+G4:2 B3+D4+F4:2'),
    ...line(LEAD, BURST_AT, 0.45, 'G5:3 E5:1 A5:2 G5:1 F5:1 E5:1 F5:1 G5:1 B5:1 C6:6'),
    ...line(CHORD, BURST_AT, 0.45, 'C4+E4+G4:4 C4+F4+A4:4 B3+D4+G4:4 C4+E4+G4+C5:6'),
    ...line(BASS, BURST_AT, 0.45, 'C3:2 G2:2 F2:2 C3:2 G2:2 B2:2 C3:6'),
  ],
  hymn: [
    ...line(LEAD, 0, 0.35, 'E4:2 G4:2 A4:2 B4:2'),
    ...line(CHORD, 0, 0.35, 'C4+E4:4 F3+A3+C4:2 G3+B3+D4:2'),
    ...line(LEAD, BURST_AT, 0.52, 'G5:2 C6:2 B5:1 A5:1 G5:2 F5:1 G5:1 A5:1 B5:1 C6:4'),
    ...line(CHORD, BURST_AT, 0.52, 'C4+E4+G4:4 B3+E4+G4:4 C4+F4+A4:2 B3+D4+G4:2 C4+E4+G4+C5:4'),
    ...line(BASS, BURST_AT, 0.52, 'C3:4 E3:4 F3:2 G2:2 C3:4'),
  ],
  arcade: [
    ...line(
      ARCADE,
      0,
      0.14,
      'C5:1 E5:1 G5:1 C5:1 E5:1 G5:1 D5:1 F5:1 A5:1 D5:1 F5:1 A5:1 E5:1 G5:1 B5:1 D5:1 G5:1 B5:1 D6:2',
    ),
    ...line(
      ARCADE,
      BURST_AT,
      0.3,
      'E6:1 C6:0.5 E6:0.5 G6:2 F6:1 D6:0.5 B5:0.5 D6:2 C6:1 A5:0.5 C6:0.5 F6:2 E6:0.5 D6:0.5 C6:0.5 B5:0.5 D6:2 C6:0.5 E6:0.5 G6:1 C6:5',
    ),
    ...line(BASS, BURST_AT, 0.3, 'C3:2 E3:2 G2:2 B2:2 F2:2 A2:2 G2:2 B2:2 C3:2 C3:5'),
  ],
} satisfies Record<string, Tone[]>

export type VictoryMelody = keyof typeof VICTORY_MELODIES

const ATTACK = 0.03
const RELEASE = 0.12
/** The last chord dies away slowly. */
const LAST_RELEASE = 1.6

/** Returns what stops it. The context has to be unlocked by a tap. */
export function playVictoryMelody(context: BaseAudioContext, melody: VictoryMelody) {
  const tones: Tone[] = VICTORY_MELODIES[melody]
  const end = Math.max(...tones.map(({ start, length }) => start + length))
  const now = context.currentTime
  const output = new GainNode(context)
  output.connect(new DynamicsCompressorNode(context)).connect(context.destination)

  for (const { frequency, start, length, volume, type } of tones) {
    const oscillator = new OscillatorNode(context, { type, frequency })
    const gain = new GainNode(context, { gain: 0 })
    const from = now + start
    const to = from + length
    const isLast = start + length > end - 0.01
    const release = isLast ? Math.min(LAST_RELEASE, length * 0.8) : Math.min(RELEASE, length / 2)
    gain.gain.setValueAtTime(0, from)
    gain.gain.linearRampToValueAtTime(volume, from + ATTACK)
    gain.gain.linearRampToValueAtTime(volume * 0.7, to - release)
    gain.gain.linearRampToValueAtTime(0, to)
    oscillator.connect(gain).connect(output)
    oscillator.start(from)
    oscillator.stop(to)
  }

  return () => output.disconnect()
}
