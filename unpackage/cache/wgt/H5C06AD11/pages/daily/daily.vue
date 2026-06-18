<template>
  <view class="daily-page page-shell">
    <view class="daily-top">
      <button class="nav-button" @click="goBack">‹</button>
      <text class="top-title">每日推荐</text>
      <button class="nav-button" @click="showTodo">⋯</button>
    </view>

    <view class="content">
      <view class="date-card">
        <view>
          <text class="date-label">今天为你准备</text>
          <text class="date-title">{{ dayNumber }}</text>
          <text class="date-copy">根据最近收听、收藏和模拟偏好生成</text>
        </view>
        <view class="date-disc">♪</view>
      </view>

      <view class="summary-card">
        <view>
          <text class="summary-title">今日推荐 {{ dailySongs.length }} 首</text>
          <text class="summary-copy">偏华语、轻节奏、适合学习后放松</text>
        </view>
        <button class="play-all" @click="playAll">播放全部</button>
      </view>

      <view class="section-title">
        <text>推荐歌曲</text>
        <text class="section-action">点击切换播放</text>
      </view>

      <view class="song-list">
        <view
          v-for="(song, index) in dailySongs"
          :key="song.title"
          class="song-row"
          @click="playSelectedSong(song, index)"
        >
          <view class="song-index-wrap">
            <text class="song-index">{{ String(index + 1).padStart(2, '0') }}</text>
          </view>
          <view :class="['song-cover', `cover-${song.tone}`]">♪</view>
          <view class="song-meta">
            <text class="song-name">{{ song.title }}</text>
            <text class="song-artist">{{ song.artist }}</text>
          </view>
          <text class="song-badge">{{ song.badge }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { dailySongs } from '../../common/music-data'
import { playSongFromPage } from '../../common/play-service'

export default {
  data() {
    return {
      dailySongs
    }
  },
  computed: {
    dayNumber() {
      return new Date().getDate()
    }
  },
  methods: {
    goBack() {
      uni.navigateBack({
        fail() {
          uni.reLaunch({ url: '/pages/home/home' })
        }
      })
    },
    playSelectedSong(song, index) {
      playSongFromPage(song, this.dailySongs, index)
    },
    playAll() {
      this.playSelectedSong(this.dailySongs[0], 0)
    },
    showTodo() {
      uni.showToast({
        title: '该功能正在开发中',
        icon: 'none'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.daily-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 50% 0%, rgba(236, 45, 54, 0.16), transparent 36%),
    #f7f7f8;
}

.daily-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(var(--status-bar-height) + 18rpx) 28rpx 18rpx;
  background: rgba(247, 247, 248, 0.94);
  backdrop-filter: blur(18rpx);
  box-shadow: 0 12rpx 30rpx rgba(20, 20, 20, 0.04);
}

.nav-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  color: #202226;
  font-size: 40rpx;
  background: #fff;
  box-shadow: 0 8rpx 22rpx rgba(20, 20, 20, 0.05);
}

.top-title {
  color: #17181a;
  font-size: 32rpx;
  font-weight: 900;
}

.content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 126rpx) 28rpx 48rpx;
}

.date-card {
  display: flex;
  justify-content: space-between;
  min-height: 250rpx;
  padding: 36rpx;
  border-radius: 34rpx;
  color: #fff;
  background: linear-gradient(135deg, #ff606a 0%, #d71925 58%, #8b1119 100%);
  box-shadow: 0 18rpx 44rpx rgba(236, 45, 54, 0.22);
}

.date-label,
.date-title,
.date-copy {
  display: block;
}

.date-label {
  font-size: 24rpx;
  opacity: 0.84;
}

.date-title {
  margin-top: 12rpx;
  font-size: 92rpx;
  font-weight: 900;
  line-height: 1;
}

.date-copy {
  margin-top: 18rpx;
  font-size: 24rpx;
  opacity: 0.84;
}

.date-disc {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  width: 148rpx;
  height: 148rpx;
  border: 18rpx solid rgba(255, 255, 255, 0.24);
  border-radius: 50%;
  font-size: 44rpx;
  font-weight: 900;
  background: rgba(0, 0, 0, 0.16);
}

.summary-card,
.song-list {
  border-radius: 30rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.055);
}

.summary-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 26rpx;
  padding: 28rpx;
}

.summary-title,
.summary-copy {
  display: block;
}

.summary-title {
  color: #17181a;
  font-size: 31rpx;
  font-weight: 900;
}

.summary-copy {
  margin-top: 8rpx;
  color: #8c9099;
  font-size: 22rpx;
}

.play-all {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  margin-left: 20rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 23rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #ff515b, #df202b);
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

.song-list {
  padding: 10rpx 22rpx;
}

.song-row {
  display: flex;
  align-items: center;
  min-height: 118rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.song-row:last-child {
  border-bottom: 0;
}

.song-index-wrap {
  width: 58rpx;
}

.song-index {
  color: #b3b6bd;
  font-size: 23rpx;
  font-weight: 900;
}

.song-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  overflow: hidden;
  color: #fff;
  font-size: 28rpx;
  font-weight: 900;
}

.song-cover::after {
  content: '';
  position: absolute;
  right: -22%;
  bottom: -22%;
  width: 82%;
  height: 82%;
  border: 16rpx solid rgba(255, 255, 255, 0.28);
  border-radius: 50%;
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
</style>
