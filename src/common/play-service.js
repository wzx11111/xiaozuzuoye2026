import { startPlaylist } from './audio-player'
import { setPlayerQueue, updatePlayerState } from './player-store'
import { addRecentSong } from './user-music-store'

function normalizeQueue(song, queue) {
  if (Array.isArray(queue) && queue.length) {
    return queue
  }
  return song ? [song] : []
}

function showPlaybackToast(state, source) {
  if (!state.currentSong.audioSrc) {
    uni.showToast({
      title: '当前为演示播放，暂未获取到真实音源',
      icon: 'none'
    })
    return
  }
  if (source === 'mock') {
    uni.showToast({
      title: '已切换到在线音源',
      icon: 'none'
    })
  }
}

export async function playSongFromPage(song, queue = [], index = 0) {
  const nextQueue = normalizeQueue(song, queue)
  const safeIndex = Math.max(0, Math.min(Number(index) || 0, nextQueue.length - 1))
  const originalSource = song && song.source ? song.source : 'mock'

  try {
    const state = await startPlaylist(nextQueue, safeIndex)
    if (!state.currentSong.audioSrc) {
      updatePlayerState({
        errorMessage: '当前为演示播放，暂未获取到真实音源'
      })
    }
    showPlaybackToast(state, originalSource)
    uni.navigateTo({
      url: '/pages/player/player'
    })
    return state
  } catch (error) {
    const state = setPlayerQueue(nextQueue, safeIndex)
    addRecentSong(state.currentSong)
    updatePlayerState({
      errorMessage: '当前为演示播放，暂未获取到真实音源'
    })
    uni.showToast({
      title: '在线音源不可用，已进入演示播放',
      icon: 'none'
    })
    uni.navigateTo({
      url: '/pages/player/player'
    })
    return state
  }
}

export async function playQueueFromPage(queue = [], index = 0) {
  return playSongFromPage(queue[index], queue, index)
}
