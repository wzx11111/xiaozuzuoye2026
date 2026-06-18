<template>
  <view class="fm-page page-shell">
    <view class="fm-top">
      <button class="nav-button" @click="goBack">‹</button>
      <view class="top-title">
        <text class="title">私人FM</text>
        <text class="subtitle">根据你的听歌偏好推荐</text>
      </view>
      <button class="nav-button" @click="showTodo">⋯</button>
    </view>

    <view class="fm-content">
      <view class="fm-hero">
        <view :class="['fm-disc', currentSong.tone ? `cover-${currentSong.tone}` : 'cover-red']">
          <text>FM</text>
        </view>
        <text class="fm-label">正在推荐第 {{ currentIndex + 1 }} 首</text>
        <text class="fm-title">{{ currentSong.title }}</text>
        <text class="fm-artist">{{ currentSong.artist }}</text>
        <text class="fm-reason">{{ currentReason }}</text>
      </view>

      <view class="fm-controls">
        <button class="fm-secondary" @click="skipSong">不喜欢</button>
        <button class="fm-primary" @click="playCurrentSong">
          {{ hasStarted ? '重新播放' : '开始播放' }}
        </button>
        <button class="fm-secondary" @click="nextSong">下一首</button>
      </view>

      <view class="section-title">
        <text>即将播放</text>
        <text class="section-action">{{ fmSongs.length }} 首</text>
      </view>

      <view class="queue-card">
        <view
          v-for="(song, index) in fmSongs"
          :key="`${song.title}-${song.artist}`"
          :class="['queue-row', index === currentIndex ? 'active' : '']"
          @click="selectSong(index)"
        >
          <text class="queue-index">{{ String(index + 1).padStart(2, '0') }}</text>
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
import { dailySongs, playlists } from '../../common/music-data'
import { playSongFromPage } from '../../common/play-service'

export default {
  data() {
    return {
      currentIndex: 0,
      hasStarted: false,
      reasons: [
        '因为你常听华语流行，为你继续推荐相似歌曲。',
        '这首适合通勤和散步时播放。',
        '节奏不吵，适合学习后放松一会儿。',
        '根据深夜治愈歌单生成的推荐。'
      ],
      fmSongs: [
        dailySongs[0],
        playlists[0].songs[2],
        playlists[4].songs[0],
        playlists[2].songs[1],
        playlists[3].songs[0],
        playlists[1].songs[0],
        dailySongs[10],
        playlists[0].songs[8]
      ]
    }
  },
  computed: {
    currentSong() {
      return this.fmSongs[this.currentIndex] || this.fmSongs[0]
    },
    currentReason() {
      return this.reasons[this.currentIndex % this.reasons.length]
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
    async playCurrentSong() {
      this.hasStarted = true
      await playSongFromPage(this.currentSong, this.fmSongs, this.currentIndex)
    },
    async nextSong() {
      this.currentIndex = (this.currentIndex + 1) % this.fmSongs.length
      if (this.hasStarted) {
        await this.playCurrentSong()
      }
    },
    async skipSong() {
      uni.showToast({
        title: '已减少相似推荐',
        icon: 'none'
      })
      await this.nextSong()
    },
    async selectSong(index) {
      this.currentIndex = index
      await this.playCurrentSong()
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
.fm-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 50% 0%, rgba(236, 45, 54, 0.16), transparent 36%),
    #f7f7f8;
}

.fm-top {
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
  display: flex;
  align-items: center;
  flex-direction: column;
}

.title {
  color: #17181a;
  font-size: 32rpx;
  font-weight: 900;
}

.subtitle {
  margin-top: 5rpx;
  color: #9a9ea6;
  font-size: 21rpx;
}

.fm-content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 132rpx) 28rpx 52rpx;
}

.fm-hero {
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 48rpx 34rpx;
  border-radius: 36rpx;
  color: #fff;
  text-align: center;
  background: linear-gradient(135deg, #ff5962 0%, #9d70ff 58%, #292b35 100%);
  box-shadow: 0 20rpx 48rpx rgba(236, 45, 54, 0.2);
}

.fm-disc {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 220rpx;
  height: 220rpx;
  border: 18rpx solid rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  font-size: 44rpx;
  font-weight: 900;
  box-shadow: 0 18rpx 38rpx rgba(20, 20, 20, 0.16);
}

.fm-label,
.fm-title,
.fm-artist,
.fm-reason {
  display: block;
}

.fm-label {
  margin-top: 32rpx;
  font-size: 23rpx;
  opacity: 0.84;
}

.fm-title {
  margin-top: 14rpx;
  font-size: 44rpx;
  font-weight: 900;
}

.fm-artist {
  margin-top: 12rpx;
  font-size: 25rpx;
  opacity: 0.86;
}

.fm-reason {
  max-width: 560rpx;
  margin-top: 22rpx;
  font-size: 23rpx;
  line-height: 1.5;
  opacity: 0.86;
}

.fm-controls {
  display: flex;
  gap: 18rpx;
  margin-top: 28rpx;
}

.fm-primary,
.fm-secondary {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 76rpx;
  border-radius: 999rpx;
  font-size: 25rpx;
  font-weight: 900;
}

.fm-primary {
  flex: 1.2;
  color: #fff;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 14rpx 28rpx rgba(236, 45, 54, 0.22);
}

.fm-secondary {
  flex: 1;
  color: #ec2d36;
  background: #fff1f2;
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

.queue-card {
  padding: 10rpx 22rpx;
  border-radius: 30rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.055);
}

.queue-row {
  display: flex;
  align-items: center;
  min-height: 118rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.queue-row:last-child {
  border-bottom: 0;
}

.queue-row.active .song-name,
.queue-row.active .queue-index {
  color: #ec2d36;
}

.queue-index {
  width: 54rpx;
  color: #b3b6bd;
  font-size: 24rpx;
  font-weight: 900;
}

.song-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 900;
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
