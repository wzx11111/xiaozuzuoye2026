<template>
  <view class="rank-page page-shell">
    <view class="page-top">
      <button class="back-button" @click="goBack">‹</button>
      <view class="top-copy">
        <text class="page-title">听歌排行</text>
        <text class="page-subtitle">根据最近播放生成</text>
      </view>
    </view>

    <view class="page-content">
      <view class="rank-hero">
        <view>
          <text class="hero-eyebrow">个人音乐画像</text>
          <text class="hero-title">{{ heroTitle }}</text>
          <text class="hero-copy">排行数据优先读取本地最近播放，没有记录时使用默认歌曲展示。</text>
        </view>
        <view class="hero-score">
          <text>{{ rankSongs.length }}</text>
          <text>首</text>
        </view>
      </view>

      <view class="stat-grid">
        <view v-for="item in stats" :key="item.label" class="stat-card">
          <text class="stat-value">{{ item.value }}</text>
          <text class="stat-label">{{ item.label }}</text>
        </view>
      </view>

      <view class="section-title">
        <text>Top 10</text>
        <text class="section-action">点击播放</text>
      </view>

      <view class="rank-list">
        <view
          v-for="(song, index) in rankSongs"
          :key="`${song.title}-${song.artist}-${index}`"
          class="rank-row"
          @click="playSong(song, index)"
        >
          <text :class="['rank-number', index < 3 ? 'hot' : '']">
            {{ String(index + 1).padStart(2, '0') }}
          </text>
          <view :class="['song-cover', `cover-${song.tone}`]">♪</view>
          <view class="song-meta">
            <text class="song-name">{{ song.title }}</text>
            <text class="song-artist">{{ song.artist }}</text>
          </view>
          <text class="song-badge">{{ song.rankLabel || song.badge || '常听' }}</text>
        </view>
      </view>
    </view>

    <mini-player />
  </view>
</template>

<script>
import { getListeningRankFallback } from '../../common/my-music-data'
import { playSongFromPage } from '../../common/play-service'
import { getFavoriteSongs, getRecentSongs } from '../../common/user-music-store'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      recentSongs: [],
      favoriteSongs: []
    }
  },
  computed: {
    rankSongs() {
      const source = this.recentSongs.length ? this.recentSongs : getListeningRankFallback()
      return source.slice(0, 10).map((song, index) => ({
        ...song,
        rankLabel: index < 3 ? '高频' : song.rankLabel || '常听'
      }))
    },
    heroTitle() {
      return this.recentSongs.length ? '最近循环最多的歌曲' : '默认听歌排行预览'
    },
    stats() {
      return [
        { label: '最近播放', value: String(this.recentSongs.length) },
        { label: '收藏歌曲', value: String(this.favoriteSongs.length) },
        { label: '偏好风格', value: this.favoriteTone },
        { label: '排行来源', value: this.recentSongs.length ? '本地' : '模拟' }
      ]
    },
    favoriteTone() {
      const first = this.rankSongs[0]
      const toneMap = {
        red: '流行',
        blue: '专注',
        purple: '治愈',
        orange: '节奏'
      }
      return toneMap[first && first.tone] || '流行'
    }
  },
  onShow() {
    this.recentSongs = getRecentSongs()
    this.favoriteSongs = getFavoriteSongs()
  },
  methods: {
    goBack() {
      uni.navigateBack({
        fail: () => {
          uni.reLaunch({
            url: '/pages/mine/mine'
          })
        }
      })
    },
    playSong(song, index) {
      playSongFromPage(song, this.rankSongs, index)
    }
  }
}
</script>

<style lang="scss" scoped>
.rank-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 70% 0%, rgba(236, 45, 54, 0.14), transparent 34%),
    #f7f7f8;
}

.page-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: calc(var(--status-bar-height) + 18rpx) 28rpx 18rpx;
  background: rgba(247, 247, 248, 0.95);
  backdrop-filter: blur(18rpx);
  box-shadow: 0 12rpx 30rpx rgba(20, 20, 20, 0.04);
}

.back-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  color: #202226;
  font-size: 52rpx;
  line-height: 1;
  background: #fff;
  box-shadow: 0 8rpx 22rpx rgba(20, 20, 20, 0.05);
}

.top-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 20rpx;
  min-width: 0;
}

.page-title {
  color: #17181a;
  font-size: 38rpx;
  font-weight: 900;
}

.page-subtitle {
  margin-top: 6rpx;
  color: #92969f;
  font-size: 22rpx;
}

.page-content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 130rpx) 28rpx
    calc(env(safe-area-inset-bottom) + 142rpx);
}

.rank-hero {
  display: flex;
  justify-content: space-between;
  min-height: 238rpx;
  padding: 34rpx;
  border-radius: 32rpx;
  color: #fff;
  background: linear-gradient(135deg, #292b35 0%, #4b3144 54%, #d33b45 100%);
  box-shadow: 0 18rpx 42rpx rgba(35, 20, 28, 0.18);
}

.hero-eyebrow,
.hero-title,
.hero-copy,
.hero-score text {
  display: block;
}

.hero-eyebrow {
  font-size: 23rpx;
  opacity: 0.82;
}

.hero-title {
  margin-top: 14rpx;
  font-size: 40rpx;
  font-weight: 900;
}

.hero-copy {
  max-width: 470rpx;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 1.45;
  opacity: 0.82;
}

.hero-score {
  display: flex;
  align-items: center;
  align-self: center;
  flex-direction: column;
  justify-content: center;
  flex-shrink: 0;
  width: 132rpx;
  height: 132rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
}

.hero-score text:first-child {
  font-size: 42rpx;
  font-weight: 900;
}

.hero-score text:last-child {
  margin-top: 4rpx;
  font-size: 22rpx;
  opacity: 0.86;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14rpx;
  margin-top: 24rpx;
}

.stat-card {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  min-height: 118rpx;
  padding: 14rpx 8rpx;
  border-radius: 24rpx;
  background: #fff;
  box-shadow: 0 12rpx 28rpx rgba(20, 20, 20, 0.05);
}

.stat-value {
  color: #17181a;
  font-size: 28rpx;
  font-weight: 900;
}

.stat-label {
  margin-top: 8rpx;
  color: #969aa3;
  font-size: 20rpx;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 38rpx 0 18rpx;
  color: #17181a;
  font-size: 33rpx;
  font-weight: 900;
}

.section-action {
  color: #9a9ea6;
  font-size: 22rpx;
  font-weight: 400;
}

.rank-list {
  padding: 10rpx 22rpx;
  border-radius: 30rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.055);
}

.rank-row {
  display: flex;
  align-items: center;
  min-height: 118rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.rank-row:last-child {
  border-bottom: 0;
}

.rank-number {
  width: 54rpx;
  color: #b3b6bd;
  font-size: 24rpx;
  font-weight: 900;
}

.rank-number.hot {
  color: #ec2d36;
}

.song-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 900;
}

.cover-red {
  background: linear-gradient(135deg, #ff5962, #8e1524);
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
</style>
