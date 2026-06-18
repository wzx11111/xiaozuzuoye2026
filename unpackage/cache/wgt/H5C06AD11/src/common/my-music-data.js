import { dailySongs, newSongs, playlists } from './music-data'

const cloneSong = (song, badge) => ({
  ...song,
  badge: badge || song.badge || '可播放'
})

export const myPlaylists = [
  {
    id: 'my-liked-pop',
    title: '我创建的歌单',
    subtitle: '课间、通勤都能听',
    description: '把常听的华语流行和近期热门歌曲放在一起，适合做课程项目里的个人歌单展示。',
    count: '18首',
    tone: 'red',
    tag: '创建',
    icon: '创',
    songs: [
      ...dailySongs.slice(0, 6),
      ...newSongs.slice(0, 4),
      ...playlists[0].songs.slice(0, 8)
    ].map((item) => cloneSong(item, '常听'))
  },
  {
    id: 'my-study-focus',
    title: '学习专注',
    subtitle: '写作业和做项目时播放',
    description: '轻音乐和纯音乐为主，适合晚自习、写报告、写代码时作为低打扰背景音乐。',
    count: '10首',
    tone: 'blue',
    tag: '专注',
    icon: '学',
    songs: playlists[1].songs.map((item) => cloneSong(item, '专注'))
  },
  {
    id: 'my-night-loop',
    title: '深夜循环',
    subtitle: '安静一点的旋律',
    description: '偏治愈和情绪向的歌曲，适合睡前、散步或者整理一天心情的时候听。',
    count: '10首',
    tone: 'purple',
    tag: '夜听',
    icon: '夜',
    songs: playlists[2].songs.map((item) => cloneSong(item, '循环'))
  },
  {
    id: 'my-commute-energy',
    title: '通勤节奏',
    subtitle: '出门路上的精神补给',
    description: '节奏更明显的歌曲集合，适合走路、坐车、跑步和需要提神的时候播放。',
    count: '10首',
    tone: 'orange',
    tag: '节奏',
    icon: '行',
    songs: playlists[3].songs.map((item) => cloneSong(item, '节奏'))
  },
  {
    id: 'my-collected-playlist',
    title: '我收藏的歌单',
    subtitle: '从推荐歌单里整理出来',
    description: '模拟用户收藏的歌单内容，歌曲可继续走现有在线音源和演示播放兜底逻辑。',
    count: '16首',
    tone: 'red',
    tag: '收藏',
    icon: '藏',
    songs: [
      ...playlists[4].songs.slice(0, 8),
      ...dailySongs.slice(4, 12)
    ].map((item) => cloneSong(item, '收藏'))
  }
]

export function findMyPlaylistById(id) {
  return myPlaylists.find((playlist) => playlist.id === id) || myPlaylists[0]
}

export function getListeningRankFallback() {
  return [
    ...dailySongs.slice(0, 6),
    ...newSongs.slice(0, 4)
  ].map((item, index) => ({
    ...item,
    rankLabel: index < 3 ? '高频' : '常听'
  }))
}
