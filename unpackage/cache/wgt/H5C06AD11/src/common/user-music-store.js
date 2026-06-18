import { getCurrentUser } from './user-db'

const FAVORITES_KEY = 'cloud_music_user_favorites'
const RECENT_KEY = 'cloud_music_user_recent_songs'
const RECENT_LIMIT = 50

function getUserId() {
  const user = getCurrentUser()
  return user && user.studentId ? user.studentId : 'guest'
}

function readBucket(key) {
  const value = uni.getStorageSync(key)
  return value && typeof value === 'object' ? value : {}
}

function writeBucket(key, bucket) {
  uni.setStorageSync(key, bucket && typeof bucket === 'object' ? bucket : {})
}

function getSongKey(song = {}) {
  const id = song.id || song.mid || song.songId
  if (id) {
    return String(id)
  }
  return `${song.title || song.name || 'unknown'}-${song.artist || song.singer || 'unknown'}`
}

function normalizeSong(song = {}) {
  return {
    id: song.id || song.mid || song.songId || getSongKey(song),
    title: song.title || song.name || '未知歌曲',
    artist: song.artist || song.singer || song.artists || '未知歌手',
    album: song.album || '云音乐推荐',
    tone: song.tone || 'red',
    badge: song.badge || '可播放',
    duration: song.duration || 240,
    cover: song.cover || song.pic || song.picUrl || song.picimg || '',
    audioSrc: song.audioSrc || song.url || '',
    lyric: song.lyric || '',
    source: song.source || 'mock',
    savedAt: song.savedAt || '',
    playedAt: song.playedAt || ''
  }
}

function getUserList(key) {
  const bucket = readBucket(key)
  const userId = getUserId()
  return Array.isArray(bucket[userId]) ? bucket[userId] : []
}

function setUserList(key, list) {
  const bucket = readBucket(key)
  bucket[getUserId()] = Array.isArray(list) ? list : []
  writeBucket(key, bucket)
  return bucket[getUserId()]
}

function nowText() {
  const date = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function getFavoriteSongs() {
  return getUserList(FAVORITES_KEY).map(normalizeSong)
}

export function isFavoriteSong(song) {
  const targetKey = getSongKey(song)
  return getFavoriteSongs().some((item) => getSongKey(item) === targetKey)
}

export function addFavoriteSong(song) {
  const nextSong = normalizeSong({
    ...song,
    savedAt: nowText()
  })
  const targetKey = getSongKey(nextSong)
  const list = getFavoriteSongs().filter((item) => getSongKey(item) !== targetKey)
  return setUserList(FAVORITES_KEY, [nextSong, ...list])
}

export function removeFavoriteSong(song) {
  const targetKey = getSongKey(song)
  return setUserList(
    FAVORITES_KEY,
    getFavoriteSongs().filter((item) => getSongKey(item) !== targetKey)
  )
}

export function toggleFavoriteSong(song) {
  if (isFavoriteSong(song)) {
    return {
      favored: false,
      list: removeFavoriteSong(song)
    }
  }
  return {
    favored: true,
    list: addFavoriteSong(song)
  }
}

export function getRecentSongs() {
  return getUserList(RECENT_KEY).map(normalizeSong)
}

export function addRecentSong(song) {
  const nextSong = normalizeSong({
    ...song,
    playedAt: nowText()
  })
  const targetKey = getSongKey(nextSong)
  const list = getRecentSongs().filter((item) => getSongKey(item) !== targetKey)
  return setUserList(RECENT_KEY, [nextSong, ...list].slice(0, RECENT_LIMIT))
}

export function clearRecentSongs() {
  return setUserList(RECENT_KEY, [])
}
