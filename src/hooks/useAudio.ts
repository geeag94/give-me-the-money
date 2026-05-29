import { useRef, useCallback } from 'react'

export default function useAudio() {
  const audioCtxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const bgmGainRef = useRef<GainNode | null>(null)
  const sfxGainRef = useRef<GainNode | null>(null)
  const nextNoteTimeRef = useRef(0)
  const timerIDRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentBeatRef = useRef(0)
  const isPlayingBGMRef = useRef(false)

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext()
      audioCtxRef.current = ctx

      // Master
      const master = ctx.createGain()
      master.gain.value = 0.5
      master.connect(ctx.destination)
      masterGainRef.current = master

      // BGM bus
      const bgmGain = ctx.createGain()
      bgmGain.gain.value = 0.15
      bgmGain.connect(master)
      bgmGainRef.current = bgmGain

      // SFX bus
      const sfxGain = ctx.createGain()
      sfxGain.gain.value = 0.5
      sfxGain.connect(master)
      sfxGainRef.current = sfxGain
    }
    return audioCtxRef.current
  }, [])

  // ─── BGM SEQUENCER (Hip-hop/Trap 140 BPM) ───
  const BPM = 140
  const SECONDS_PER_BEAT = 60.0 / BPM
  const SCHEDULE_AHEAD = 0.1

  const scheduleNote = useCallback((beatNumber: number, time: number) => {
    const ctx = audioCtxRef.current!
    const bgmOut = bgmGainRef.current!

    // 16-step pattern
    const step = beatNumber % 16

    // ─ 808 Kick (steps 0, 4, 8, 10, 12) ─
    const kickSteps = [0, 4, 8, 10, 12]
    if (kickSteps.includes(step)) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(150, time)
      osc.frequency.exponentialRampToValueAtTime(40, time + 0.12)
      gain.gain.setValueAtTime(1.2, time)
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35)
      osc.connect(gain)
      gain.connect(bgmOut)
      osc.start(time)
      osc.stop(time + 0.4)
    }

    // ─ Hi-hat (every odd step + open hat on 14) ─
    if (step % 2 === 1) {
      const bufferSize = ctx.sampleRate * 0.03
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
      const noise = ctx.createBufferSource()
      noise.buffer = buffer
      const hhpGain = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.value = 8000
      const vol = step === 14 ? 0.5 : 0.25
      hhpGain.gain.setValueAtTime(vol, time)
      hhpGain.gain.exponentialRampToValueAtTime(0.001, time + 0.04)
      noise.connect(filter)
      filter.connect(hhpGain)
      hhpGain.connect(bgmOut)
      noise.start(time)
      noise.stop(time + 0.05)
    }

    // ─ Snare/Clap (steps 4, 12) ─
    if (step === 4 || step === 12) {
      // Body (triangle-ish)
      const osc = ctx.createOscillator()
      const g1 = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(250, time)
      osc.frequency.exponentialRampToValueAtTime(100, time + 0.08)
      g1.gain.setValueAtTime(0.6, time)
      g1.gain.exponentialRampToValueAtTime(0.001, time + 0.15)
      osc.connect(g1)
      g1.connect(bgmOut)
      osc.start(time)
      osc.stop(time + 0.16)

      // Noise snap
      const bufSize = ctx.sampleRate * 0.06
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < bufSize; i++) d[i] = Math.random() * 2 - 1
      const n = ctx.createBufferSource()
      n.buffer = buf
      const g2 = ctx.createGain()
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 2500
      f.Q.value = 1.5
      g2.gain.setValueAtTime(0.5, time)
      g2.gain.exponentialRampToValueAtTime(0.001, time + 0.1)
      n.connect(f)
      f.connect(g2)
      g2.connect(bgmOut)
      n.start(time)
      n.stop(time + 0.12)
    }

    // ─ Synth Lead (pentatonic melody) ─
    const melodySteps = [0, 3, 5, 7, 10, 12, 14]
    if (melodySteps.includes(step)) {
      const notes = [440, 523.25, 659.25, 783.99, 880] // A4, C5, E5, G5, A5
      const noteIdx = Math.floor(step / 3) % notes.length
      const freq = notes[noteIdx]

      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      const flt = ctx.createBiquadFilter()
      osc.type = 'sawtooth'
      flt.type = 'lowpass'
      flt.Q.value = 8
      osc.frequency.setValueAtTime(freq, time)
      flt.frequency.setValueAtTime(2000, time)
      flt.frequency.exponentialRampToValueAtTime(400, time + 0.2)
      g.gain.setValueAtTime(0, time)
      g.gain.linearRampToValueAtTime(0.15, time + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.25)
      osc.connect(flt)
      flt.connect(g)
      g.connect(bgmOut)
      osc.start(time)
      osc.stop(time + 0.3)
    }

    // ─ Sub Bass (sidechain feel) ─
    if (step === 0 || step === 8) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(55, time)
      osc.frequency.exponentialRampToValueAtTime(30, time + 0.4)
      g.gain.setValueAtTime(0.8, time)
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.5)
      osc.connect(g)
      g.connect(bgmOut)
      osc.start(time)
      osc.stop(time + 0.55)
    }
  }, [])

  const scheduler = useCallback(() => {
    const ctx = audioCtxRef.current!
    while (nextNoteTimeRef.current < ctx.currentTime + SCHEDULE_AHEAD) {
      scheduleNote(currentBeatRef.current, nextNoteTimeRef.current)
      nextNoteTimeRef.current += SECONDS_PER_BEAT / 4 // 16th note
      currentBeatRef.current = (currentBeatRef.current + 1) % 16
    }
  }, [scheduleNote])

  const playMainTheme = useCallback(() => {
    if (isPlayingBGMRef.current) return
    const ctx = getCtx()
    if (ctx.state === 'suspended') ctx.resume()
    isPlayingBGMRef.current = true
    currentBeatRef.current = 0
    nextNoteTimeRef.current = ctx.currentTime + 0.05
    timerIDRef.current = setInterval(scheduler, 25)
  }, [getCtx, scheduler])

  const stopMainTheme = useCallback(() => {
    isPlayingBGMRef.current = false
    if (timerIDRef.current) {
      clearInterval(timerIDRef.current)
      timerIDRef.current = null
    }
  }, [])

  // ─── SFX: Coin click ───
  const playCoinSound = useCallback((pitchMultiplier: number = 1) => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const sfxOut = sfxGainRef.current!

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain1 = ctx.createGain()
    const gain2 = ctx.createGain()

    osc1.type = 'sine'
    osc2.type = 'triangle'

    const baseFreq = 1200 * pitchMultiplier
    osc1.frequency.setValueAtTime(baseFreq, t)
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.6, t + 0.12)
    osc2.frequency.setValueAtTime(baseFreq * 1.5, t)
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 0.8, t + 0.1)

    gain1.gain.setValueAtTime(0, t)
    gain1.gain.linearRampToValueAtTime(0.5, t + 0.01)
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.18)

    gain2.gain.setValueAtTime(0, t)
    gain2.gain.linearRampToValueAtTime(0.25, t + 0.005)
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.12)

    osc1.connect(gain1)
    osc2.connect(gain2)
    gain1.connect(sfxOut)
    gain2.connect(sfxOut)
    osc1.start(t)
    osc2.start(t)
    osc1.stop(t + 0.2)
    osc2.stop(t + 0.15)

    const bufferSize = ctx.sampleRate * 0.05
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const noiseGain = ctx.createGain()
    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'highpass'
    noiseFilter.frequency.value = 6000 * pitchMultiplier

    noiseGain.gain.setValueAtTime(0, t)
    noiseGain.gain.linearRampToValueAtTime(0.3, t + 0.002)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06)

    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(sfxOut)
    noise.start(t)
    noise.stop(t + 0.07)

    const subOsc = ctx.createOscillator()
    const subGain = ctx.createGain()
    subOsc.type = 'sine'
    subOsc.frequency.setValueAtTime(80, t)
    subOsc.frequency.exponentialRampToValueAtTime(40, t + 0.1)
    subGain.gain.setValueAtTime(0, t)
    subGain.gain.linearRampToValueAtTime(0.4, t + 0.005)
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15)
    subOsc.connect(subGain)
    subGain.connect(sfxOut)
    subOsc.start(t)
    subOsc.stop(t + 0.16)
  }, [getCtx])

  // 🎤 "돈 내놔!" 음성 합성
  const playVoice = useCallback((rate: number = 1) => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const sfxOut = sfxGainRef.current!

    const carrier = ctx.createOscillator()
    const modulator = ctx.createOscillator()
    const modGain = ctx.createGain()
    const voiceGain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    carrier.type = 'sawtooth'
    modulator.type = 'sine'
    filter.type = 'lowpass'
    filter.Q.value = 5

    const formant1 = 800 * rate
    const formant2 = 400 * rate

    carrier.frequency.setValueAtTime(formant1, t)
    carrier.frequency.exponentialRampToValueAtTime(formant2, t + 0.2)
    modulator.frequency.setValueAtTime(120 * rate, t)
    modGain.gain.setValueAtTime(300 * rate, t)
    filter.frequency.setValueAtTime(2000 * rate, t)
    filter.frequency.exponentialRampToValueAtTime(800 * rate, t + 0.25)
    voiceGain.gain.setValueAtTime(0, t)
    voiceGain.gain.linearRampToValueAtTime(0.4, t + 0.02)
    voiceGain.gain.setValueAtTime(0.4, t + 0.15)
    voiceGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35)

    modulator.connect(modGain)
    modGain.connect(carrier.frequency)
    carrier.connect(filter)
    filter.connect(voiceGain)
    voiceGain.connect(sfxOut)

    carrier.start(t)
    modulator.start(t)
    carrier.stop(t + 0.4)
    modulator.stop(t + 0.4)
  }, [getCtx])

  // 🚨 경찰 사이렌
  const playSiren = useCallback(() => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const sfxOut = sfxGainRef.current!

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(800, t)
    osc.frequency.linearRampToValueAtTime(600, t + 0.3)
    osc.frequency.linearRampToValueAtTime(800, t + 0.6)
    gain.gain.setValueAtTime(0.3, t)
    gain.gain.linearRampToValueAtTime(0, t + 0.8)
    osc.connect(gain)
    gain.connect(sfxOut)
    osc.start(t)
    osc.stop(t + 0.8)
  }, [getCtx])

  return { playMainTheme, stopMainTheme, playCoinSound, playVoice, playSiren }
}
