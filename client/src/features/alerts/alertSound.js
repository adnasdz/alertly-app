import alertSoundUrl from './proximity-alert.mp3'

let audioContext
let alertBuffer

export async function unlockAlertSound() {
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext
    if (!AudioContext) return

    audioContext ??= new AudioContext()
    await audioContext.resume()

    if (alertBuffer) return

const response = await fetch(alertSoundUrl)

    if (!response.ok) {
      throw new Error(`Could not load alert sound (${response.status})`)
    }

    alertBuffer = await audioContext.decodeAudioData(
      await response.arrayBuffer(),
    )
  } catch (error) {
    console.warn('Alert sound unavailable:', error)
  }
}

export function playAlertSound() {
  if (audioContext?.state !== 'running' || !alertBuffer) return

  const sound = audioContext.createBufferSource()
  sound.buffer = alertBuffer
  sound.connect(audioContext.destination)
  sound.start()
}