const PLAYER_STATE_KEY = 'cloud_music_player_state'

const defaultState = {
  currentSong: {
    title: '晴天',
    artist: '周杰伦',
    tone: 'purple',
    duration: 269,
    album: '云音乐推荐',
    cover: '/static/search/channels/vinyl.jpg',
    audioSrc: '',
    lyric: '',
    source: 'mock'
  },
  queue: [],
  currentIndex: -1,
  isPlaying: true,
  playbackMode: 'sequence',
  currentTime: 78,
  duration: 225,
  errorMessage: ''
}

function normalizeSong(song = {}) {
  const duration = Number(song.duration)
  return {
    ...defaultState.currentSong,
    ...song,
    title: song.title || song.name || defaultState.currentSong.title,
    artist: song.artist || song.artists || song.singer || defaultState.currentSong.artist,
    tone: song.tone || defaultState.currentSong.tone,
    duration: Number.isFinite(duration) && duration > 0
      ? duration
      : defaultState.currentSong.duration,
    cover: song.cover || song.pic || song.picUrl || song.picimg || defaultState.currentSong.cover,
    audioSrc: song.audioSrc || song.url || '',
    lyric: song.lyric || '',
    source: song.source || defaultState.currentSong.source
  }
}

function normalizeState(state) {
  if (!state || !state.currentSong) {
    return {
      ...defaultState,
      currentSong: { ...defaultState.currentSong },
      queue: []
    }
  }
  const currentSong = normalizeSong(state.currentSong)
  const duration = Number(state.duration || currentSong.duration)
  return {
    currentSong,
    queue: Array.isArray(state.queue) ? state.queue.map(normalizeSong) : [],
    currentIndex: Number.isFinite(Number(state.currentIndex)) ? Number(state.currentIndex) : -1,
    isPlaying: typeof state.isPlaying === 'boolean' ? state.isPlaying : defaultState.isPlaying,
    playbackMode: ['sequence', 'loop', 'single'].includes(state.playbackMode)
      ? state.playbackMode
      : defaultState.playbackMode,
    currentTime: Number.isFinite(Number(state.currentTime))
      ? Number(state.currentTime)
      : defaultState.currentTime,
    duration: Number.isFinite(duration) && duration > 0 ? duration : currentSong.duration,
    errorMessage: state.errorMessage || ''
  }
}

export function getPlayerState() {
  return normalizeState(uni.getStorageSync(PLAYER_STATE_KEY))
}

export function savePlayerState(state) {
  const nextState = normalizeState(state)
  uni.setStorageSync(PLAYER_STATE_KEY, nextState)
  return nextState
}

export function updatePlayerState(patch) {
  return savePlayerState({
    ...getPlayerState(),
    ...patch
  })
}

export function togglePlayerState() {
  const state = getPlayerState()
  return savePlayerState({
    ...state,
    isPlaying: !state.isPlaying
  })
}

export function setPlaybackMode(playbackMode) {
  return updatePlayerState({
    playbackMode
  })
}

export function playSong(song) {
  const currentSong = normalizeSong(song)
  return savePlayerState({
    ...getPlayerState(),
    currentSong,
    currentTime: 0,
    duration: currentSong.duration,
    isPlaying: true,
    errorMessage: ''
  })
}

export function setPlayerQueue(queue, currentIndex = 0) {
  const nextQueue = Array.isArray(queue) ? queue.map(normalizeSong) : []
  const safeIndex = nextQueue.length
    ? Math.max(0, Math.min(Number(currentIndex) || 0, nextQueue.length - 1))
    : -1
  const currentSong = safeIndex >= 0 ? nextQueue[safeIndex] : normalizeSong()
  return savePlayerState({
    ...getPlayerState(),
    queue: nextQueue,
    currentIndex: safeIndex,
    currentSong,
    currentTime: 0,
    duration: currentSong.duration,
    isPlaying: true,
    errorMessage: ''
  })
}

export function getNextQueueSong(step = 1) {
  const state = getPlayerState()
  if (!state.queue.length) {
    return null
  }
  const currentIndex = state.currentIndex >= 0 ? state.currentIndex : 0
  const nextIndex = (currentIndex + step + state.queue.length) % state.queue.length
  return {
    song: state.queue[nextIndex],
    index: nextIndex,
    queue: state.queue
  }
}

export function tickPlayerState() {
  const state = getPlayerState()
  if (!state.isPlaying) {
    return state
  }
  if (state.currentSong.audioSrc) {
    return state
  }
  const duration = state.currentSong.duration || defaultState.currentSong.duration
  if (state.currentTime >= duration) {
    if (state.playbackMode === 'single' || state.playbackMode === 'loop') {
      return savePlayerState({
        ...state,
        currentTime: 0
      })
    }
    return savePlayerState({
      ...state,
      currentTime: duration,
      isPlaying: false
    })
  }
  const currentTime = state.currentTime + 1
  return savePlayerState({
    ...state,
    currentTime
  })
}
