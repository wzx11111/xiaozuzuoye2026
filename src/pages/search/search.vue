<template>
  <view class="search-page page-shell">
    <view class="search-top">
      <view :class="[isSearchFocused ? 'search-back' : 'menu-button']" @click="isSearchFocused ? leaveSearchFocus() : null">
        <text v-if="isSearchFocused">‹</text>
        <template v-else>
        <text></text>
        <text></text>
        <text></text>
        </template>
      </view>
      <view class="search-bar">
        <text class="search-icon"></text>
        <input
          v-model="keyword"
          class="search-input"
          :placeholder="searchPlaceholder"
          confirm-type="search"
          @focus="isSearchFocused = true"
          @confirm="submitSearch"
        />
        <text class="scan-icon"></text>
      </view>
      <text v-if="!isSearchFocused" class="voice-button"></text>
      <text v-else class="search-submit" @click="submitSearch">搜索</text>
    </view>

    <view class="content">
      <view v-if="!searched && !isSearchFocused" class="discover-view">
        <view class="shortcut-grid">
          <view
            v-for="item in shortcutItems"
            :key="item.label"
            class="shortcut-item"
            @click="handleShortcut(item)"
          >
            <view :class="['shortcut-icon', `shortcut-${item.icon}`]">
              <text v-if="item.iconText">{{ item.iconText }}</text>
            </view>
            <text class="shortcut-label">{{ item.label }}</text>
          </view>
        </view>

        <view class="channel-grid">
          <view
            v-for="card in channelCards"
            :key="card.title"
            :class="['channel-card', `channel-${card.tone}`]"
            :style="{ backgroundImage: `url(${card.image})` }"
            @click="handleChannel(card)"
          >
            <view class="channel-blur"></view>
            <view class="channel-shade"></view>
            <view class="channel-copy">
              <text class="channel-title">{{ card.title }}</text>
              <text class="channel-desc">{{ card.desc }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-else-if="!searched" class="suggest-view">
        <view class="suggest-shortcuts">
          <text v-for="item in ['歌手', '曲风', '专区', '识曲']" :key="item">{{ item }}</text>
        </view>

        <view class="suggest-section">
          <view class="suggest-title-row"><text class="suggest-title">搜索历史</text><text class="clear-history" @click="clearHistory">⌫</text></view>
          <scroll-view class="history-rail" scroll-x :show-scrollbar="false">
            <text v-for="item in displayHistory" :key="item" class="history-chip" @click="applyKeyword(item)">{{ item }}</text>
          </scroll-view>
        </view>

        <view class="suggest-section guess-section">
          <view class="suggest-title-row"><text class="suggest-title">猜你喜欢</text><text class="refresh-guess" @click="rotateGuesses">↻</text></view>
          <view class="guess-grid">
            <text v-for="item in currentGuesses" :key="item" @click="applyKeyword(item)">{{ item }}</text>
          </view>
        </view>

        <scroll-view class="chart-rail" scroll-x :show-scrollbar="false">
          <view v-for="chart in searchCharts" :key="chart.title" class="chart-card">
            <view class="chart-head"><text>{{ chart.title }}</text><text class="chart-play">▶ 播放</text></view>
            <view v-for="(song, index) in chart.songs" :key="song" class="chart-row">
              <text :class="['chart-index', index < 3 ? 'hot' : '']">{{ index + 1 }}</text><text class="chart-song">{{ song }}</text><text v-if="index === 0" class="chart-mark">{{ chart.mark }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <view v-else class="result-panel">
        <view class="result-header">
          <button class="back-button" @click="resetSearch">‹</button>
          <view>
            <text class="result-title">搜索结果</text>
            <text class="result-count">{{ resultCountText }}</text>
          </view>
        </view>

        <view v-if="loading" class="state-card">
          <text class="state-title">正在搜索音乐</text>
          <text class="state-copy">连接在线音乐接口，请稍等一下。</text>
        </view>

        <view v-else-if="errorMessage" class="state-card">
          <text class="state-title">搜索失败</text>
          <text class="state-copy">{{ errorMessage }}</text>
        </view>

        <view v-else-if="searchResults.length" class="song-list">
          <view
            v-for="(song, index) in searchResults"
            :key="`${song.id}-${song.title}`"
            class="song-row"
            @click="playSelectedSong(song, index)"
          >
            <view :class="['song-cover', `cover-${song.tone}`]">
              <image v-if="song.cover" class="song-image" :src="song.cover" mode="aspectFill" />
              <text v-else>♪</text>
            </view>
            <view class="song-meta">
              <text class="song-name">{{ song.title }}</text>
              <text class="song-artist">{{ song.artist }} · {{ song.album }}</text>
            </view>
            <text class="song-badge">
              {{ loadingSongId === song.id ? '加载' : song.badge }}
            </text>
          </view>
        </view>

        <view v-else class="state-card">
          <text class="state-title">没有找到相关内容</text>
          <text class="state-copy">可以换一个关键词试试，比如“周杰伦”或“纯音乐”。</text>
        </view>

        <view class="hot-panel">
          <view class="panel-title">
            <text>热门搜索</text>
            <text class="panel-action">点击重新搜索</text>
          </view>
          <view class="hot-list">
            <text
              v-for="item in hotSearches.slice(0, 8)"
              :key="item"
              class="hot-chip"
              @click="applyKeyword(item)"
            >
              {{ item }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <mini-player />

    <view class="bottom-tabs">
      <view
        v-for="item in bottomTabs"
        :key="item"
        :class="['bottom-tab', item === '搜索' ? 'active' : '']"
        @click="handleTabClick(item)"
      >
        <text>{{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { hotSearches } from '../../common/music-data'
import { searchOnlineMusic } from '../../common/music-api'
import { playSongFromPage } from '../../common/play-service'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

const SEARCH_HISTORY_KEY = 'cloud_music_search_history'

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      keyword: '',
      hotSearches,
      bottomTabs: ['首页', '搜索', '笔记', '我的'],
      shortcutItems: [
        { label: '排行榜', icon: 'rank', iconText: '100', action: 'rank' },
        { label: '歌手', icon: 'artist', keyword: '周杰伦' },
        { label: '曲风', icon: 'style', keyword: '纯音乐' },
        { label: '新歌新碟', icon: 'album', keyword: '新歌' },
        { label: '听书', icon: 'book', keyword: '睡前电台' }
      ],
      channelCards: [
        { title: '漫游', desc: '多样频道无限畅听', tone: 'black', image: '/static/search/channels/vinyl.jpg', keyword: '私人FM' },
        { title: '歌单广场', desc: '2026 年度全网热播超绝...', tone: 'mint', image: '/static/search/channels/singer.jpg', keyword: '歌单' },
        { title: '华语', desc: '华语流行 音乐坐标', tone: 'red', image: '/static/search/channels/concert.jpg', keyword: '华语' },
        { title: '情歌', desc: '心动或心碎 这里总有你...', tone: 'road', image: '/static/search/channels/road.jpg', keyword: '情歌' },
        { title: '经典', desc: '历久弥新，重温旧时光', tone: 'classic', image: '/static/search/channels/vinyl.jpg', keyword: '经典' },
        { title: '热歌榜', desc: '玻璃 - Gareth.T', tone: 'dark', image: '/static/search/channels/band.jpg', action: 'rank' },
        { title: 'OST', desc: '听歌追剧好时光', tone: 'ost', image: '/static/search/channels/dj.jpg', keyword: 'OST' },
        { title: '民谣', desc: '在音乐中感受诗和远方', tone: 'folk', image: '/static/search/channels/desk.jpg', keyword: '民谣' },
        { title: '电子', desc: '节拍、律动和深夜能量', tone: 'neon', image: '/static/search/channels/dj.jpg', keyword: '电子' },
        { title: '古风', desc: '山河入梦，弦歌未央', tone: 'poem', image: '/static/search/channels/vinyl.jpg', keyword: '古风' },
        { title: '粤语', desc: '港风霓虹和粤语金曲', tone: 'cantonese', image: '/static/search/channels/cantonese.jpg', keyword: '粤语' },
        { title: '伤感', desc: '雨夜、失眠和循环播放', tone: 'sad', image: '/static/search/channels/sad.jpg', keyword: '伤感' },
        { title: '邓紫棋', desc: '高音现场与热歌合集', tone: 'gem', image: '/static/search/channels/singer.jpg', keyword: '邓紫棋' },
        { title: '孙燕姿', desc: '清亮声线里的青春记忆', tone: 'yanzi', image: '/static/search/channels/headphones.jpg', keyword: '孙燕姿' },
        { title: '摇滚', desc: '吉他、鼓点和现场能量', tone: 'rock', image: '/static/search/channels/band.jpg', keyword: '摇滚' },
        { title: '学习', desc: '专注、自习和安静陪伴', tone: 'study', image: '/static/search/channels/desk.jpg', keyword: '学习纯音乐' }
      ],
      historyList: [],
      guessOffset: 0,
      guessPool: ['Zyboy忠宇', '张杰', '薛之谦 新歌发布', '李健', '林俊杰', 'G.E.M.邓紫棋', '陈奕迅', '唯一'],
      searchCharts: [
        { title: '热搜榜', mark: '爆', songs: ['Angel', '第一次', '千禧回忆录', '野心家', '阴天', '海屿你', '玻璃', '许嵩 洛阳纸'] },
        { title: '热歌榜', mark: '热', songs: ['玻璃', '海屿你', '两难', 'Баллада', '恋人', '忘不掉的你', 'Angel', '雨过后的风'] },
        { title: '新歌榜', mark: '新', songs: ['如果呢', '唯一', '12.31', '起风了', '第一场雨', '云边来信', '慢冷', '岁月神偷'] }
      ],
      searchResults: [],
      loading: false,
      loadingSongId: '',
      errorMessage: '',
      isSearchFocused: false,
      searched: false
    }
  },
  computed: {
    searchPlaceholder() {
      return this.isSearchFocused ? '林俊杰 听歌周报 Top1' : '林俊杰 听歌周报 Top1'
    },
    resultCountText() {
      if (this.loading) {
        return '搜索中'
      }
      if (this.errorMessage) {
        return '失败'
      }
      return `${this.searchResults.length} 条结果`
    },
    displayHistory() {
      return this.historyList.length ? this.historyList : ['免费', '传奇', '张杰天下粤语', '张杰 天下']
    },
    currentGuesses() {
      const list = this.guessPool
      return Array.from({ length: 6 }, (_, index) => list[(index + this.guessOffset) % list.length])
    }
  },
  onLoad() {
    this.historyList = uni.getStorageSync(SEARCH_HISTORY_KEY) || []
  },
  methods: {
    handleShortcut(item) {
      if (item.action === 'rank') {
        uni.reLaunch({
          url: '/pages/home/home?tab=' + encodeURIComponent('排行榜')
        })
        return
      }
      this.applyKeyword(item.keyword || item.label)
    },
    handleChannel(card) {
      if (card.action === 'rank') {
        uni.reLaunch({
          url: '/pages/home/home?tab=' + encodeURIComponent('排行榜')
        })
        return
      }
      this.applyKeyword(card.keyword || card.title)
    },
    applyKeyword(value) {
      this.keyword = value
      this.submitSearch()
    },
    resetSearch() {
      this.keyword = ''
      this.searchResults = []
      this.errorMessage = ''
      this.loadingSongId = ''
      this.searched = false
      this.isSearchFocused = true
    },
    leaveSearchFocus() {
      this.isSearchFocused = false
      this.searched = false
      this.keyword = ''
    },
    clearHistory() {
      this.historyList = []
      uni.removeStorageSync(SEARCH_HISTORY_KEY)
    },
    rotateGuesses() {
      this.guessOffset = (this.guessOffset + 2) % this.guessPool.length
    },
    async submitSearch() {
      const value = this.keyword.trim()
      if (!value) {
        this.resetSearch()
        return
      }
      const nextHistory = [value, ...this.historyList.filter((item) => item !== value)].slice(0, 8)
      this.historyList = nextHistory
      uni.setStorageSync(SEARCH_HISTORY_KEY, nextHistory)
      this.loading = true
      this.errorMessage = ''
      this.searched = true
      try {
        this.searchResults = await searchOnlineMusic(value)
      } catch (error) {
        this.searchResults = []
        this.errorMessage = '在线接口暂时不可用，请稍后再试。'
      } finally {
        this.loading = false
      }
    },
    async playSelectedSong(song, index) {
      if (this.loadingSongId) {
        return
      }
      this.loadingSongId = song.id
      try {
        await playSongFromPage(song, this.searchResults, index)
      } catch (error) {
        uni.showToast({
          title: '当前歌曲暂不可播放，请换一首',
          icon: 'none'
        })
      } finally {
        this.loadingSongId = ''
      }
    },
    handleTabClick(item) {
      const routes = {
        首页: '/pages/home/home',
        搜索: '/pages/search/search',
        笔记: '/pages/activity/activity',
        我的: '/pages/mine/mine'
      }
      if (routes[item]) {
        uni.reLaunch({
          url: routes[item]
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.search-page {
  min-height: 100vh;
  background: #f3f6f8;
}

.search-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: calc(var(--status-bar-height) + 24rpx) 30rpx 20rpx;
  background: rgba(243, 246, 248, 0.96);
  backdrop-filter: blur(18rpx);
}

.menu-button,
.voice-button,
.search-back {
  flex-shrink: 0;
  position: relative;
  width: 58rpx;
  height: 58rpx;
}

.search-back {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #16191f;
  font-size: 66rpx;
  font-weight: 300;
  line-height: 1;
}

.search-submit {
  flex-shrink: 0;
  color: #181b21;
  font-size: 30rpx;
  font-weight: 700;
}

.menu-button {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10rpx;
}

.menu-button text {
  display: block;
  width: 42rpx;
  height: 5rpx;
  border-radius: 999rpx;
  background: #17181a;
}

.menu-button text:nth-child(2) {
  width: 34rpx;
}

.voice-button::before {
  content: '';
  position: absolute;
  left: 16rpx;
  top: 7rpx;
  width: 24rpx;
  height: 34rpx;
  border: 5rpx solid #17181a;
  border-radius: 18rpx;
}

.voice-button::after {
  content: '';
  position: absolute;
  left: 11rpx;
  bottom: 6rpx;
  width: 34rpx;
  height: 22rpx;
  border-bottom: 5rpx solid #17181a;
  border-left: 5rpx solid transparent;
  border-right: 5rpx solid transparent;
  border-radius: 0 0 18rpx 18rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  flex: 1;
  height: 86rpx;
  padding: 0 26rpx;
  border-radius: 999rpx;
  background: #eaedf1;
}

.search-icon {
  position: relative;
  flex-shrink: 0;
  width: 34rpx;
  height: 34rpx;
}

.search-icon::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid #5f6875;
  border-radius: 50%;
}

.search-icon::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 1rpx;
  width: 15rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: #5f6875;
  transform: rotate(45deg);
}

.search-input {
  flex: 1;
  min-width: 0;
  margin-left: 20rpx;
  color: #202226;
  font-size: 31rpx;
}

.scan-icon {
  position: relative;
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  margin-left: 14rpx;
}

.scan-icon::before,
.scan-icon::after {
  content: '';
  position: absolute;
  inset: 2rpx;
  border: 4rpx solid #5f6875;
  border-radius: 10rpx;
}

.scan-icon::before {
  clip-path: polygon(0 0, 38% 0, 38% 18%, 18% 18%, 18% 38%, 0 38%);
}

.scan-icon::after {
  clip-path: polygon(62% 0, 100% 0, 100% 38%, 82% 38%, 82% 18%, 62% 18%, 62% 82%, 82% 82%, 82% 62%, 100% 62%, 100% 100%, 62% 100%, 62% 82%, 38% 82%, 38% 100%, 0 100%, 0 62%, 18% 62%, 18% 82%, 38% 82%, 38% 18%);
}

.content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 132rpx) 30rpx
    calc(env(safe-area-inset-bottom) + 250rpx);
}

.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12rpx;
  padding: 30rpx 0 26rpx;
}

.shortcut-item {
  display: flex;
  align-items: center;
  flex-direction: column;
  min-width: 0;
}

.shortcut-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 86rpx;
  height: 72rpx;
  color: #7f8aa7;
  font-size: 32rpx;
  font-weight: 900;
  line-height: 1;
}

.shortcut-rank {
  font-size: 33rpx;
  letter-spacing: -5rpx;
}

.shortcut-rank::after {
  content: '';
  position: absolute;
  right: 11rpx;
  bottom: 10rpx;
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  background: rgba(127, 138, 167, 0.22);
}

.shortcut-artist::before {
  content: '';
  position: absolute;
  top: 9rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  background: #7f8aa7;
}

.shortcut-artist::after {
  content: '';
  position: absolute;
  bottom: 8rpx;
  width: 54rpx;
  height: 30rpx;
  border-radius: 30rpx 30rpx 12rpx 12rpx;
  background: #7f8aa7;
}

.shortcut-style::before {
  content: '';
  position: absolute;
  left: 22rpx;
  top: 11rpx;
  width: 30rpx;
  height: 38rpx;
  border-left: 7rpx solid #7f8aa7;
  border-top: 7rpx solid #7f8aa7;
  border-radius: 8rpx 0 0 0;
}

.shortcut-style::after {
  content: '';
  position: absolute;
  right: 20rpx;
  bottom: 11rpx;
  width: 22rpx;
  height: 22rpx;
  border-radius: 50%;
  background: #7f8aa7;
}

.shortcut-album::before {
  content: '';
  position: absolute;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #7f8aa7;
}

.shortcut-album::after {
  content: '';
  position: absolute;
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #f3f6f8;
}

.shortcut-book::before {
  content: '';
  position: absolute;
  width: 48rpx;
  height: 54rpx;
  border-radius: 10rpx;
  background: #7f8aa7;
}

.shortcut-book::after {
  content: '';
  position: absolute;
  left: 37rpx;
  top: 18rpx;
  width: 5rpx;
  height: 30rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 12rpx 0 0 rgba(255, 255, 255, 0.64);
}

.shortcut-label {
  margin-top: 10rpx;
  color: #17181a;
  font-size: 27rpx;
  font-weight: 600;
  white-space: nowrap;
}

.channel-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
}

.channel-card {
  position: relative;
  min-height: 236rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background-color: #d7dbe0;
  background-position: center;
  background-size: cover;
}

.channel-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: inherit;
  background-position: center;
  background-size: cover;
  transform: scale(1.04);
}

.channel-blur {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 76%;
  z-index: 1;
  backdrop-filter: blur(8rpx);
  background:
    linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.38) 0%,
      rgba(0, 0, 0, 0.3) 34%,
      rgba(0, 0, 0, 0.16) 62%,
      rgba(0, 0, 0, 0) 100%
    );
  mask-image: linear-gradient(90deg, #000 0%, #000 58%, rgba(0, 0, 0, 0.52) 78%, transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 58%, rgba(0, 0, 0, 0.52) 78%, transparent 100%);
}

.channel-shade {
  position: absolute;
  inset: 0;
  z-index: 2;
  background:
    linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.56) 0%,
      rgba(0, 0, 0, 0.38) 28%,
      rgba(0, 0, 0, 0.18) 58%,
      rgba(0, 0, 0, 0.04) 100%
    ),
    linear-gradient(180deg, rgba(0, 0, 0, 0.04) 0%, transparent 38%, rgba(0, 0, 0, 0.36) 100%);
}

.channel-copy {
  position: absolute;
  left: 30rpx;
  right: 22rpx;
  bottom: 30rpx;
  z-index: 3;
}

.channel-title,
.channel-desc {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.channel-title {
  color: #fff;
  font-size: 34rpx;
  font-weight: 900;
}

.channel-desc {
  margin-top: 14rpx;
  color: rgba(255, 255, 255, 0.78);
  font-size: 27rpx;
  font-weight: 500;
}

.channel-black::after,
.channel-dark::after,
.channel-neon::after,
.channel-rock::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(0, 0, 0, 0.18);
  pointer-events: none;
}

.channel-mint::after,
.channel-folk::after,
.channel-study::after,
.channel-yanzi::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(255, 255, 255, 0.08);
  pointer-events: none;
}

.channel-red::after,
.channel-classic::after,
.channel-cantonese::after,
.channel-gem::after,
.channel-poem::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(120, 20, 24, 0.16);
  pointer-events: none;
}

.channel-ost::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(255, 148, 0, 0.18);
  pointer-events: none;
}

.channel-sad::after,
.channel-road::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: rgba(18, 24, 32, 0.12);
  pointer-events: none;
}

.suggest-view {
  padding-top: 12rpx;
}

.suggest-shortcuts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 30rpx 12rpx 42rpx;
}

.suggest-shortcuts text {
  position: relative;
  color: #2d313a;
  font-size: 30rpx;
  font-weight: 700;
  text-align: center;
}

.suggest-shortcuts text:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 5rpx;
  width: 1rpx;
  height: 30rpx;
  background: #d3d7dd;
}

.suggest-section {
  margin-top: 16rpx;
}

.guess-section {
  margin-top: 54rpx;
}

.suggest-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.suggest-title {
  color: #171a20;
  font-size: 32rpx;
  font-weight: 900;
}

.clear-history,
.refresh-guess {
  color: #9aa0a8;
  font-size: 32rpx;
}

.history-rail {
  width: 100%;
  margin-top: 26rpx;
  white-space: nowrap;
}

.history-chip {
  display: inline-block;
  margin-right: 14rpx;
  padding: 12rpx 24rpx;
  border: 1rpx solid #dce0e5;
  border-radius: 999rpx;
  color: #343942;
  font-size: 25rpx;
  background: rgba(255, 255, 255, 0.28);
}

.guess-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 30rpx 42rpx;
  margin-top: 28rpx;
}

.guess-grid text {
  overflow: hidden;
  color: #363b44;
  font-size: 27rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chart-rail {
  width: calc(100% + 60rpx);
  margin: 58rpx -30rpx 0;
  padding-bottom: 8rpx;
  white-space: nowrap;
}

.chart-card {
  display: inline-block;
  box-sizing: border-box;
  width: 500rpx;
  min-height: 700rpx;
  margin-left: 28rpx;
  padding: 30rpx 34rpx;
  border-radius: 16rpx;
  background: #fff;
  vertical-align: top;
}

.chart-card:last-child {
  margin-right: 28rpx;
}

.chart-head {
  display: flex;
  align-items: center;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #e8ebef;
  color: #16191f;
  font-size: 34rpx;
  font-weight: 900;
}

.chart-play {
  margin-left: 12rpx;
  padding: 7rpx 13rpx;
  border-radius: 999rpx;
  color: #444a55;
  font-size: 21rpx;
  font-weight: 600;
  background: #f1f3f5;
}

.chart-row {
  display: flex;
  align-items: center;
  height: 70rpx;
  color: #20242b;
}

.chart-index {
  width: 48rpx;
  color: #69707a;
  font-size: 27rpx;
}

.chart-index.hot {
  color: #ef3942;
  font-weight: 900;
}

.chart-song {
  flex: 1;
  overflow: hidden;
  font-size: 28rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chart-mark {
  padding: 2rpx 6rpx;
  border-radius: 5rpx;
  color: #fff;
  font-size: 18rpx;
  background: #ff3e47;
}

.result-panel {
  padding-top: 8rpx;
}

.result-header {
  display: flex;
  align-items: center;
  margin-bottom: 22rpx;
}

.back-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  margin: 0 16rpx 0 0;
  border-radius: 50%;
  color: #202226;
  font-size: 48rpx;
  background: #fff;
}

.result-title,
.result-count {
  display: block;
}

.result-title {
  color: #17181a;
  font-size: 36rpx;
  font-weight: 900;
}

.result-count {
  margin-top: 6rpx;
  color: #8c929d;
  font-size: 22rpx;
}

.song-list,
.state-card,
.hot-panel {
  border-radius: 24rpx;
  background: #fff;
}

.song-list {
  padding: 8rpx 22rpx;
}

.song-row {
  display: flex;
  align-items: center;
  min-height: 118rpx;
  border-bottom: 1rpx solid #f0f1f3;
}

.song-row:last-child {
  border-bottom: 0;
}

.song-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 76rpx;
  height: 76rpx;
  border-radius: 18rpx;
  overflow: hidden;
  color: #fff;
  font-size: 28rpx;
  font-weight: 900;
}

.song-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.cover-red {
  background: linear-gradient(135deg, #ff5862, #8e1524);
}

.cover-blue {
  background: linear-gradient(135deg, #4fa8ff, #233d8f);
}

.cover-purple {
  background: linear-gradient(135deg, #9d70ff, #462274);
}

.cover-orange {
  background: linear-gradient(135deg, #ffba5a, #e04c2e);
}

.song-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 18rpx;
  min-width: 0;
}

.song-name {
  color: #202226;
  font-size: 28rpx;
  font-weight: 800;
}

.song-artist {
  margin-top: 8rpx;
  color: #92969f;
  font-size: 22rpx;
}

.song-badge {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #ec2d36;
  font-size: 20rpx;
  background: #fff1f2;
}

.state-card {
  padding: 50rpx 34rpx;
}

.state-title,
.state-copy {
  display: block;
}

.state-title {
  color: #17181a;
  font-size: 30rpx;
  font-weight: 900;
}

.state-copy {
  margin-top: 12rpx;
  color: #8c929d;
  font-size: 23rpx;
  line-height: 1.5;
}

.hot-panel {
  margin-top: 24rpx;
  padding: 26rpx;
}

.panel-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #17181a;
  font-size: 30rpx;
  font-weight: 900;
}

.panel-action {
  color: #969ca6;
  font-size: 21rpx;
  font-weight: 400;
}

.hot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-top: 20rpx;
}

.hot-chip {
  padding: 13rpx 20rpx;
  border-radius: 999rpx;
  color: #5d626b;
  font-size: 23rpx;
  background: #f5f6f8;
}

.bottom-tabs {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 14;
  display: flex;
  justify-content: space-around;
  min-height: 116rpx;
  padding: 14rpx 18rpx calc(env(safe-area-inset-bottom) + 12rpx);
  background: rgba(243, 246, 248, 0.98);
}

.bottom-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 92rpx;
  min-height: 70rpx;
  padding: 0 22rpx;
  color: #8f949c;
  font-size: 31rpx;
  font-weight: 700;
}

.bottom-tab.active {
  color: #17181a;
  font-size: 36rpx;
  font-weight: 900;
}
</style>
