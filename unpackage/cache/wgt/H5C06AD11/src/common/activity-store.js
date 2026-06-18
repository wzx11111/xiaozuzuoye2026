import { getCurrentUser } from './user-db'
import { dailySongs, newSongs, playlists } from './music-data'

const USER_POSTS_KEY = 'cloud_music_activity_user_posts'
const LIKES_KEY = 'cloud_music_activity_likes'
const COMMENTS_KEY = 'cloud_music_activity_comments'

export const activityCategories = ['关注', '推荐', '热评', '歌单']
export const moodTags = ['日常', '推荐', '循环', '学习', '通勤']

export const songChoices = [
  dailySongs[0],
  dailySongs[2],
  dailySongs[4],
  newSongs[0],
  newSongs[4],
  playlists[1].songs[0],
  playlists[2].songs[1],
  playlists[3].songs[2]
].map((song, index) => ({
  ...song,
  choiceId: `choice-${index}`
}))

function nowText() {
  const date = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function getUser() {
  const user = getCurrentUser()
  return user || {
    studentId: 'guest',
    name: '游客',
    isGuest: true
  }
}

function getUserId() {
  return getUser().studentId || 'guest'
}

function readObject(key) {
  const value = uni.getStorageSync(key)
  return value && typeof value === 'object' ? value : {}
}

function writeObject(key, value) {
  uni.setStorageSync(key, value && typeof value === 'object' ? value : {})
}

function getUserBucket(key) {
  const bucket = readObject(key)
  const userId = getUserId()
  return {
    bucket,
    userId,
    list: Array.isArray(bucket[userId]) ? bucket[userId] : []
  }
}

const defaultComments = {
  'rec-1': [
    { id: 'rec-1-c1', author: '南城耳机', text: '这首很适合晚自习后听。', time: '刚刚' },
    { id: 'rec-1-c2', author: '白噪音研究所', text: '路上听会很有画面感。', time: '12分钟前' }
  ],
  'hot-1': [
    { id: 'hot-1-c1', author: '林小北', text: '前奏一出来就懂了。', time: '8分钟前' }
  ],
  'playlist-1': [
    { id: 'playlist-1-c1', author: '晚风同学', text: '这个歌单写报告的时候很稳。', time: '20分钟前' }
  ]
}

const defaultPosts = [
  {
    id: 'follow-vip',
    category: '关注',
    avatar: 'V',
    author: '云音乐VIP',
    time: '昨天 12:00',
    text: '会员日周年庆专属福利已就位——优惠券、免单券、实物好礼等专属福利重磅登场，丰厚惊喜等你来解锁！',
    song: '免费领限定挂件',
    artist: '网易云音乐 · 黑胶VIP',
    tag: '循环',
    tone: 'red',
    likes: 520,
    shares: 36
  },
  {
    id: 'follow-1',
    category: '关注',
    avatar: '晚',
    author: '晚风同学',
    time: '刚刚',
    text: '刚收藏了一首适合回宿舍路上听的歌，耳机里一响，整个人都慢下来了。',
    song: '平凡之路',
    artist: '朴树',
    tag: '通勤',
    tone: 'blue',
    likes: 42,
    shares: 2
  },
  {
    id: 'follow-2',
    category: '关注',
    avatar: '林',
    author: '林小北',
    time: '18分钟前',
    text: '把最近循环的歌整理成了一个小歌单，写代码的时候听刚刚好。',
    song: '学习专注纯音乐',
    artist: '专注歌单',
    tag: '学习',
    tone: 'purple',
    likes: 61,
    shares: 4
  },
  {
    id: 'rec-1',
    category: '推荐',
    avatar: '南',
    author: '南城耳机',
    time: '34分钟前',
    text: '今天的私人推荐连续命中三首，准备把这组歌整理成学习歌单。',
    song: '起风了',
    artist: '买辣椒也用券',
    tag: '推荐',
    tone: 'orange',
    likes: 86,
    shares: 5
  },
  {
    id: 'rec-2',
    category: '推荐',
    avatar: '白',
    author: '白噪音研究所',
    time: '2小时前',
    text: '如果需要专注半小时，可以试试这首。节奏很稳，不会抢走注意力。',
    song: 'River Flows In You',
    artist: 'Yiruma',
    tag: '学习',
    tone: 'blue',
    likes: 156,
    shares: 9
  },
  {
    id: 'hot-1',
    category: '热评',
    avatar: '陈',
    author: '陈粒耳机铺',
    time: '1小时前',
    text: '有些歌不是好听，是刚好懂你。听到副歌的时候，突然原谅了今天所有的小崩溃。',
    song: '年少有为',
    artist: '李荣浩',
    tag: '循环',
    tone: 'purple',
    likes: 203,
    shares: 12
  },
  {
    id: 'hot-2',
    category: '热评',
    avatar: '姜',
    author: '姜茶音乐日记',
    time: '今天 09:20',
    text: '早餐店里听到一首很轻快的歌，突然觉得今天也没有那么难开始。',
    song: 'Mojito',
    artist: '周杰伦',
    tag: '日常',
    tone: 'orange',
    likes: 94,
    shares: 3
  },
  {
    id: 'playlist-1',
    category: '歌单',
    avatar: '学',
    author: '自习室歌单墙',
    time: '昨天 22:48',
    text: '分享一个晚自习专注歌单：轻节奏、少人声，适合刷题和写报告。',
    song: '学习专注纯音乐',
    artist: '歌单推荐',
    tag: '学习',
    tone: 'blue',
    likes: 177,
    shares: 7
  },
  {
    id: 'playlist-2',
    category: '歌单',
    avatar: '夜',
    author: '夜听便利店',
    time: '昨天 20:15',
    text: '深夜循环歌单更新了，适合睡前慢慢听，不吵，但很有陪伴感。',
    song: '深夜治愈旋律',
    artist: '歌单推荐',
    tag: '循环',
    tone: 'purple',
    likes: 133,
    shares: 6
  }
]

function normalizePost(post) {
  return {
    id: post.id,
    category: post.category || '推荐',
    avatar: post.avatar || '音',
    author: post.author || '听友',
    time: post.time || '刚刚',
    text: post.text || '',
    song: post.song || '未关联歌曲',
    artist: post.artist || '云音乐',
    tag: post.tag || '日常',
    tone: post.tone || 'red',
    likes: Number(post.likes) || 0,
    shares: Number(post.shares) || 0,
    mine: !!post.mine
  }
}

function getUserPosts() {
  return getUserBucket(USER_POSTS_KEY).list.map(normalizePost)
}

function getLikedIds() {
  return getUserBucket(LIKES_KEY).list
}

function getStoredComments(postId) {
  const map = readObject(COMMENTS_KEY)
  const comments = map[postId]
  return Array.isArray(comments) ? comments : []
}

export function getActivityPosts(category = '推荐') {
  const likedIds = getLikedIds()
  const allPosts = [...getUserPosts(), ...defaultPosts.map(normalizePost)]
  return allPosts
    .filter((post) => post.category === category)
    .map((post) => {
      const comments = getPostComments(post.id)
      const liked = likedIds.includes(post.id)
      return {
        ...post,
        liked,
        likeCount: post.likes + (liked ? 1 : 0),
        commentCount: comments.length
      }
    })
}

export function getPostComments(postId) {
  return [
    ...(defaultComments[postId] || []),
    ...getStoredComments(postId)
  ]
}

export function togglePostLike(postId) {
  const { bucket, userId, list } = getUserBucket(LIKES_KEY)
  const liked = list.includes(postId)
  bucket[userId] = liked
    ? list.filter((id) => id !== postId)
    : [...list, postId]
  writeObject(LIKES_KEY, bucket)
  return !liked
}

export function addPostComment(postId, text) {
  const cleanText = String(text || '').trim()
  if (!cleanText) {
    return { ok: false, message: '请输入评论内容' }
  }
  const user = getUser()
  const map = readObject(COMMENTS_KEY)
  const current = Array.isArray(map[postId]) ? map[postId] : []
  const comment = {
    id: `comment-${Date.now()}`,
    author: user.name || '听友',
    text: cleanText,
    time: nowText()
  }
  map[postId] = [...current, comment]
  writeObject(COMMENTS_KEY, map)
  return { ok: true, comment }
}

export function addActivityPost({ category, text, tag, song }) {
  const cleanText = String(text || '').trim()
  if (!cleanText) {
    return { ok: false, message: '请输入动态内容' }
  }
  const user = getUser()
  const selectedSong = song || songChoices[0]
  const { bucket, userId, list } = getUserBucket(USER_POSTS_KEY)
  const post = normalizePost({
    id: `post-${Date.now()}`,
    category: activityCategories.includes(category) ? category : '推荐',
    avatar: (user.name || '音').slice(0, 1),
    author: user.name || '听友',
    time: nowText(),
    text: cleanText,
    song: selectedSong.title,
    artist: selectedSong.artist,
    tag: tag || '日常',
    tone: selectedSong.tone || 'red',
    likes: 0,
    shares: 0,
    mine: true
  })
  bucket[userId] = [post, ...list]
  writeObject(USER_POSTS_KEY, bucket)
  return { ok: true, post }
}
