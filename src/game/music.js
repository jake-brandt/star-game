const TEMPO = 60
const BEATS_PER_BAR = 4
const LOOP_BARS = 24
const LOOP_SECONDS = (60 / TEMPO) * BEATS_PER_BAR * LOOP_BARS

const CHORDS = [
  [0, 4, 7, 11],
  [2, 5, 9, 12],
  [4, 7, 11, 14],
  [5, 9, 12, 16],
  [7, 11, 14, 17],
  [9, 12, 16, 19],
  [5, 9, 12, 16],
  [2, 5, 9, 12],
]

const BASE_MIDI = 48
const ARP_PATTERN = [0, 2, 1, 2, 0, 1]

const midiToFrequency = (midi) => 440 * 2 ** ((midi - 69) / 12)

const createReverb = (context, seconds = 2.1, decay = 2.6) => {
  const rate = context.sampleRate
  const length = Math.floor(rate * seconds)
  const impulse = context.createBuffer(2, length, rate)

  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay
    }
  }

  const convolver = context.createConvolver()
  convolver.buffer = impulse
  return convolver
}

const schedulePad = (context, destination, startTime, duration, chord) => {
  const voices = [
    { detune: -4, gain: 0.07 },
    { detune: 4, gain: 0.07 },
  ]

  chord.slice(0, 3).forEach((interval) => {
    voices.forEach((voice) => {
      const osc = context.createOscillator()
      const gainNode = context.createGain()
      osc.type = 'sine'
      osc.detune.value = voice.detune
      osc.frequency.value = midiToFrequency(BASE_MIDI + interval - 12)

      gainNode.gain.setValueAtTime(0, startTime)
      gainNode.gain.linearRampToValueAtTime(voice.gain, startTime + 0.8)
      gainNode.gain.linearRampToValueAtTime(0.0001, startTime + duration - 0.4)

      osc.connect(gainNode)
      gainNode.connect(destination)

      osc.start(startTime)
      osc.stop(startTime + duration + 0.8)
    })
  })
}

const scheduleArpNote = (context, destination, time, duration, midi, velocity) => {
  const osc = context.createOscillator()
  const gainNode = context.createGain()
  osc.type = 'sine'
  osc.frequency.value = midiToFrequency(midi)
  gainNode.gain.setValueAtTime(0, time)
  gainNode.gain.linearRampToValueAtTime(velocity, time + 0.05)
  gainNode.gain.linearRampToValueAtTime(0.0001, time + duration)

  osc.connect(gainNode)
  gainNode.connect(destination)
  osc.start(time)
  osc.stop(time + duration + 0.5)
}

export const createMusicEngine = () => {
  let context
  let master
  let filter
  let reverb
  let reverbGain
  let isPlaying = false
  let loopTimeout

  const startLoop = () => {
    const now = context.currentTime + 0.25
    const secondsPerBeat = 60 / TEMPO
    const barDuration = secondsPerBeat * BEATS_PER_BAR

    CHORDS.forEach((chord, index) => {
      const barIndex = index % CHORDS.length
      for (let repeat = 0; repeat < 3; repeat += 1) {
        const barStart = now + (barIndex + repeat * CHORDS.length) * barDuration
        schedulePad(context, master, barStart, barDuration, chord)

        for (let step = 0; step < BEATS_PER_BAR * 2; step += 1) {
          const arpIndex = ARP_PATTERN[step % ARP_PATTERN.length]
          const note = chord[arpIndex] + BASE_MIDI + 12
          const noteTime = barStart + step * (secondsPerBeat / 2)
          scheduleArpNote(
            context,
            master,
            noteTime,
            secondsPerBeat * 0.45,
            note,
            0.1
          )
        }
      }
    })

    loopTimeout = window.setTimeout(() => {
      if (isPlaying) startLoop()
    }, LOOP_SECONDS * 1000)
  }

  const start = async () => {
    if (isPlaying) return
    if (!context) {
      context = new (window.AudioContext || window.webkitAudioContext)()
      master = context.createGain()
      master.gain.value = 0

      filter = context.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1800

      reverb = createReverb(context)
      reverbGain = context.createGain()
      reverbGain.gain.value = 0.3

      master.connect(filter)
      filter.connect(context.destination)
      master.connect(reverb)
      reverb.connect(reverbGain)
      reverbGain.connect(context.destination)
    }
    await context.resume()
    master.gain.cancelScheduledValues(context.currentTime)
    master.gain.setValueAtTime(0, context.currentTime)
    master.gain.linearRampToValueAtTime(0.42, context.currentTime + 0.5)
    isPlaying = true
    startLoop()
  }

  const stop = () => {
    if (!isPlaying) return
    isPlaying = false
    if (loopTimeout) {
      clearTimeout(loopTimeout)
      loopTimeout = null
    }
    if (context) {
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setValueAtTime(master.gain.value, context.currentTime)
      master.gain.linearRampToValueAtTime(0, context.currentTime + 0.3)
      window.setTimeout(() => {
        context?.suspend()
      }, 350)
    }
  }

  return {
    start,
    stop,
    get isPlaying() {
      return isPlaying
    },
    loopSeconds: LOOP_SECONDS,
  }
}
