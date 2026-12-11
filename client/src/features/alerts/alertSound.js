import alertSoundUrl from './proximity-alert.mp3'

let audioContext
let preparation
let activeSound
let playbackRequest = 0

export function prepareAlertSound() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContext) return

  try {
    audioContext ??= new AudioContext()
    if (audioContext.state === 'running' && preparation) return

    const resumed = audioContext.resume()
    const buffer = preparation ?? fetch(alertSoundUrl).then(async (response) => {
      if (!response.ok) throw new Error(`Could not load alert sound (${response.status})`)
      return audioContext.decodeAudioData(await response.arrayBuffer())
    })
    preparation = Promise.all([resumed, buffer]).then(([, decoded]) => decoded).catch((error) => {
      preparation = undefined
      console.warn('Alert sound unavailable:', error)
    })
  } catch (error) {
    console.warn('Alert sound unavailable:', error)
  }
}

export function stopAlertSound() {
  playbackRequest += 1
  activeSound?.stop()
  activeSound = undefined
}

export async function playAlertSound() {
  stopAlertSound()
  const request = playbackRequest
  const buffer = await preparation
  if (request !== playbackRequest || audioContext?.state !== 'running' || !buffer) return

  const sound = audioContext.createBufferSource()
  sound.buffer = buffer
  sound.connect(audioContext.destination)
  sound.onended = () => {
    sound.disconnect()
    if (activeSound === sound) activeSound = undefined
  }
  activeSound = sound
  sound.start()
}
