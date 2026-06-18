export const categoryTabs = ['推荐', '播客', '私人漫游', '排行榜']

export const quickActions = [
  { label: '每日推荐', icon: '15' },
  { label: '私人FM', icon: 'FM' },
  { label: '歌单', icon: '♪' },
  { label: '排行榜', icon: '榜' },
  { label: '听歌识曲', icon: '识' }
]

const song = (title, artist, badge, tone, duration = 240) => ({
  title,
  artist,
  badge,
  tone,
  duration,
  source: 'mock'
})

export const playlists = [
  {
    id: 'mandarin-pop',
    title: '华语流行热歌',
    count: '486万',
    tone: 'red',
    tag: '热歌',
    creator: '云音乐编辑部',
    description: '收录近年高传唱度华语流行歌曲，适合通勤、散步和日常循环。',
    followers: '32.8万',
    songs: [
      song('晴天', '周杰伦', '经典', 'red', 269),
      song('七里香', '周杰伦', '热门', 'orange', 299),
      song('修炼爱情', '林俊杰', '情歌', 'blue', 287),
      song('演员', '薛之谦', '热歌', 'purple', 261),
      song('小幸运', '田馥甄', '青春', 'red', 265),
      song('红色高跟鞋', '蔡健雅', '循环', 'orange', 206),
      song('年少有为', '李荣浩', '热评', 'blue', 279),
      song('告白气球', '周杰伦', '甜歌', 'red', 215),
      song('可惜没如果', '林俊杰', '经典', 'purple', 298),
      song('爱情转移', '陈奕迅', '粤语', 'orange', 263)
    ]
  },
  {
    id: 'focus-instrumental',
    title: '学习专注纯音乐',
    count: '208万',
    tone: 'blue',
    tag: '专注',
    creator: '白噪音研究所',
    description: '少人声、低打扰，适合晚自习、写报告和做课程设计时播放。',
    followers: '16.4万',
    songs: [
      song('River Flows In You', 'Yiruma', '钢琴', 'blue', 185),
      song('Kiss The Rain', 'Yiruma', '纯音', 'purple', 250),
      song('The Truth That You Leave', 'Pianoboy', '经典', 'orange', 227),
      song('Flower Dance', 'DJ OKAWARI', '轻音乐', 'red', 276),
      song('Canon in D', 'Johann Pachelbel', '古典', 'blue', 300),
      song('Luv Letter', 'DJ OKAWARI', '治愈', 'purple', 270),
      song('Summer', '久石让', '纯音', 'orange', 225),
      song('A Little Story', 'Valentin', '钢琴', 'red', 182),
      song('Croatian Rhapsody', 'Maksim Mrvica', '古典', 'blue', 213),
      song('Merry Christmas Mr. Lawrence', '坂本龙一', '经典', 'purple', 284)
    ]
  },
  {
    id: 'late-night-cure',
    title: '深夜治愈旋律',
    count: '315万',
    tone: 'purple',
    tag: '治愈',
    creator: '南城耳机',
    description: '适合睡前、独处和安静复盘一天的时候听。',
    followers: '24.6万',
    songs: [
      song('后来', '刘若英', '经典', 'purple', 341),
      song('慢慢喜欢你', '莫文蔚', '温柔', 'red', 221),
      song('岁月神偷', '金玟岐', '治愈', 'orange', 243),
      song('遥远的她', '张学友', '粤语', 'blue', 287),
      song('说散就散', 'JC', '热评', 'purple', 231),
      song('体面', '于文文', '电影', 'red', 282),
      song('我怀念的', '孙燕姿', '情歌', 'blue', 284),
      song('给我一首歌的时间', '周杰伦', '经典', 'orange', 251),
      song('暧昧', '薛之谦', '深夜', 'purple', 306),
      song('富士山下', '陈奕迅', '粤语', 'red', 259)
    ]
  },
  {
    id: 'commute-hits',
    title: '通勤路上的节奏',
    count: '276万',
    tone: 'orange',
    tag: '节奏',
    creator: '晚风同学',
    description: '出门、坐车、散步都能提起精神的流行节奏集合。',
    followers: '18.9万',
    songs: [
      song('孤勇者', '陈奕迅', '热歌', 'orange', 256),
      song('Mojito', '周杰伦', '轻快', 'red', 185),
      song('平凡之路', '朴树', '旅行', 'blue', 302),
      song('无名之辈', '陈雪燃', '燃向', 'purple', 262),
      song('逆战', '张杰', '节奏', 'orange', 233),
      song('夜空中最亮的星', '逃跑计划', '乐队', 'red', 252),
      song('本草纲目', '周杰伦', '律动', 'blue', 209),
      song('光辉岁月', 'Beyond', '乐队', 'orange', 299),
      song('倔强', '五月天', '高能', 'purple', 263),
      song('追梦赤子心', 'GALA', '燃向', 'red', 321)
    ]
  },
  {
    id: 'new-generation',
    title: '新声代流行',
    count: '193万',
    tone: 'red',
    tag: '新声',
    creator: '热歌观察站',
    description: '聚合短视频、校园和流媒体平台里讨论度较高的热门歌曲。',
    followers: '13.7万',
    songs: [
      song('起风了', '买辣椒也用券', '热门', 'red', 325),
      song('哪里都是你', '队长', '循环', 'purple', 221),
      song('嘉宾', '张远', '热歌', 'blue', 275),
      song('句号', 'G.E.M.邓紫棋', '流行', 'orange', 235),
      song('光年之外', 'G.E.M.邓紫棋', '电影', 'red', 235),
      song('海底', '一支榴莲', '治愈', 'purple', 246),
      song('可能', '程响', '流行', 'blue', 214),
      song('删了吧', '烟嗓少年', '热门', 'orange', 239),
      song('哪里都是你', '队长', '循环', 'purple', 221),
      song('就让这大雨全都落下', '容祖儿', '热歌', 'red', 253)
    ]
  }
]

export const newSongs = [
  song('起风了', '买辣椒也用券', '热门', 'red', 325),
  song('哪里都是你', '队长', '推荐', 'purple', 221),
  song('嘉宾', '张远', '热歌', 'blue', 275),
  song('句号', 'G.E.M.邓紫棋', '流行', 'orange', 235),
  song('孤勇者', '陈奕迅', '高能', 'red', 256),
  song('Mojito', '周杰伦', '轻快', 'orange', 185)
]

export const dailySongs = [
  song('晴天', '周杰伦', '经典', 'red', 269),
  song('七里香', '周杰伦', '热门', 'orange', 299),
  song('修炼爱情', '林俊杰', '情歌', 'blue', 287),
  song('江南', '林俊杰', '回忆', 'purple', 268),
  song('光年之外', 'G.E.M.邓紫棋', '电影', 'red', 235),
  song('句号', 'G.E.M.邓紫棋', '流行', 'orange', 235),
  song('演员', '薛之谦', '热歌', 'purple', 261),
  song('后来', '刘若英', '经典', 'blue', 341),
  song('红色高跟鞋', '蔡健雅', '循环', 'red', 206),
  song('小幸运', '田馥甄', '青春', 'orange', 265),
  song('平凡之路', '朴树', '旅行', 'blue', 302),
  song('夜空中最亮的星', '逃跑计划', '乐队', 'purple', 252)
]

export const hotSearches = [
  '周杰伦',
  '林俊杰',
  'G.E.M.邓紫棋',
  '陈奕迅',
  '纯音乐',
  '起风了',
  '孤勇者',
  '晴天',
  '七里香',
  '修炼爱情'
]

export const searchSongs = [
  ...newSongs,
  ...dailySongs,
  ...playlists.flatMap((playlist) => playlist.songs)
]

export function findPlaylistById(id) {
  return playlists.find((playlist) => playlist.id === id) || playlists[0]
}
