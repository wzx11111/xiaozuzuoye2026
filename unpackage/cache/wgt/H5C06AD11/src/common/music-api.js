const API_BASE = 'https://api.bugpk.com/api/163_music'

const tones = ['red', 'blue', 'purple', 'orange']

function requestApi(params) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: API_BASE,
      method: 'GET',
      data: params,
      timeout: 12000,
      success(response) {
        const data = response.data
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve(data)
          return
        }
        reject(new Error(`请求失败：${response.statusCode}`))
      },
      fail(error) {
        reject(error)
      }
    })
  })
}

function toHttps(url) {
  return typeof url === 'string' ? url.replace(/^http:\/\//, 'https://') : ''
}

function secondsFromMilliseconds(value) {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return 225
  }
  return numberValue > 1000 ? Math.round(numberValue / 1000) : Math.round(numberValue)
}

function toneById(id) {
  const text = String(id || '')
  const seed = text.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return tones[seed % tones.length]
}

export async function searchOnlineMusic(keyword) {
  const value = keyword.trim()
  if (!value) {
    return []
  }
  const result = await requestApi({
    type: 'search',
    keywords: value
  })
  if (result.code !== 200 || !result.data || !Array.isArray(result.data.songs)) {
    throw new Error(result.msg || '搜索失败')
  }
  return result.data.songs.map((song) => ({
    id: String(song.id),
    title: song.name,
    artist: song.artists,
    album: song.album,
    cover: toHttps(song.picUrl),
    duration: secondsFromMilliseconds(song.duration),
    badge: '在线',
    tone: toneById(song.id),
    source: 'bugpk'
  }))
}

export async function getOnlineMusicDetail(song) {
  if (!song || !song.id) {
    throw new Error('缺少歌曲 ID')
  }
  const result = await requestApi({
    type: 'music',
    ids: song.id
  })
  if (result.status !== 200 || !result.url) {
    throw new Error(result.message || result.msg || '当前歌曲暂不可播放')
  }
  return {
    ...song,
    title: result.name || song.title,
    artist: result.ar_name || song.artist,
    album: result.al_name || song.album,
    cover: toHttps(result.pic || song.cover),
    audioSrc: toHttps(result.url),
    lyric: result.lyric || '',
    duration: song.duration || 225,
    badge: result.level || song.badge || '在线',
    source: 'bugpk'
  }
}

export function getApiBaseUrl() {
  return API_BASE
}
