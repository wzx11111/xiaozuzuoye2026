import {
  getNextQueueSong,
  getPlayerState,
  playSong,
  savePlayerState,
  setPlayerQueue,
  togglePlayerState,
  updatePlayerState
} from './player-store'
import { getOnlineMusicDetail, searchOnlineMusic } from './music-api'
import { addRecentSong } from './user-music-store'

let audioContext = null
let audioReady = false

function getAudioContext() {
  if (audioContext || typeof uni === 'undefined' || !uni.createInnerAudioContext) {
    return audioContext
  }
  audioContext = uni.createInnerAudioContext()
  audioContext.autoplay = false

  audioContext.onPlay(() => {
    updatePlayerState({
      isPlaying: true,
      errorMessage: ''
    })
  })

  audioContext.onPause(() => {
    updatePlayerState({
      isPlaying: false
    })
  })

  audioContext.onStop(() => {
    updatePlayerState({
      isPlaying: false
    })
  })

  audioContext.onTimeUpdate(() => {
    const state = getPlayerState()
    const duration = Number(audioContext.duration || state.duration || state.currentSong.duration)
    updatePlayerState({
      currentTime: Math.floor(audioContext.currentTime || 0),
      duration: Number.isFinite(duration) && duration > 0 ? Math.floor(duration) : state.duration
    })
  })

  audioContext.onEnded(() => {
    const state = getPlayerState()
    if (state.playbackMode === 'single') {
      startSong(state.currentSong, state.queue, state.currentIndex)
      return
    }
    if (
      state.playbackMode === 'sequence' &&
      state.queue.length &&
      state.currentIndex >= state.queue.length - 1
    ) {
      updatePlayerState({
        isPlaying: false,
        currentTime: 0
      })
      return
    }
    playNext()
  })

  audioContext.onError(() => {
    updatePlayerState({
      isPlaying: false,
      errorMessage: '当前歌曲暂不可播放，请换一首'
    })
    uni.showToast({
      title: '当前歌曲暂不可播放，请换一首',
      icon: 'none'
    })
  })

  audioReady = true
  return audioContext
}

async function ensurePlayableSong(song) {
  if (song.audioSrc) {
    return song
  }
  if (song.source === 'bugpk' || song.id) {
    try {
      return await getOnlineMusicDetail(song)
    } catch (error) {
      return song
    }
  }
  const keyword = [song.title, song.artist].filter(Boolean).join(' ')
  if (!keyword) {
    return song
  }
  try {
    const results = await searchOnlineMusic(keyword)
    if (!results.length) {
      return song
    }
    return getOnlineMusicDetail(results[0])
  } catch (error) {
    return song
  }
}

function updateQueueSong(song, index, queue) {
  if (!Array.isArray(queue) || index < 0 || index >= queue.length) {
    return queue
  }
  const nextQueue = queue.slice()
  nextQueue[index] = song
  return nextQueue
}

export async function startSong(song, queue = [], currentIndex = -1) {
  const playableSong = await ensurePlayableSong(song)
  const audio = getAudioContext()
  const nextQueue = updateQueueSong(playableSong, currentIndex, queue)
  addRecentSong(playableSong)

  if (!playableSong.audioSrc || !audio) {
    const state = playSong(playableSong)
    if (nextQueue.length) {
      return savePlayerState({
        ...state,
        queue: nextQueue,
        currentIndex
      })
    }
    return state
  }

  audio.stop()
  audio.src = playableSong.audioSrc
  const nextState = savePlayerState({
    ...getPlayerState(),
    currentSong: playableSong,
    queue: nextQueue,
    currentIndex,
    currentTime: 0,
    duration: playableSong.duration,
    isPlaying: true,
    errorMessage: ''
  })
  audio.play()
  return nextState
}

export async function startPlaylist(queue, currentIndex = 0) {
  const state = setPlayerQueue(queue, currentIndex)
  return startSong(state.currentSong, state.queue, state.currentIndex)
}

export function togglePlayback() {
  const state = getPlayerState()
  const audio = getAudioContext()
  if (!state.currentSong.audioSrc || !audio) {
    return togglePlayerState()
  }
  if (state.isPlaying) {
    audio.pause()
    return updatePlayerState({ isPlaying: false })
  }
  if (state.currentSong.audioSrc && audio.src !== state.currentSong.audioSrc) {
    audio.src = state.currentSong.audioSrc
  }
  audio.play()
  return updatePlayerState({
    isPlaying: true,
    errorMessage: ''
  })
}

export async function playNext() {
  const next = getNextQueueSong(1)
  if (!next) {
    return togglePlayerState()
  }
  return startSong(next.song, next.queue, next.index)
}

export async function playPrevious() {
  const next = getNextQueueSong(-1)
  if (!next) {
    return togglePlayerState()
  }
  return startSong(next.song, next.queue, next.index)
}

export function seekTo(seconds) {
  const audio = getAudioContext()
  if (!audio || !audioReady) {
    return getPlayerState()
  }
  audio.seek(Number(seconds) || 0)
  return updatePlayerState({
    currentTime: Number(seconds) || 0
  })
}

export function syncAudioState() {
  const state = getPlayerState()
  const audio = getAudioContext()
  if (!audio || !state.currentSong.audioSrc) {
    return state
  }
  return updatePlayerState({
    currentTime: Math.floor(audio.currentTime || state.currentTime || 0),
    duration: Math.floor(audio.duration || state.duration || state.currentSong.duration || 0),
    isPlaying: !audio.paused
  })
}
