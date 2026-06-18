<template>
  <view class="list-page page-shell">
    <view class="page-top">
      <button class="back-button" @click="goBack">‹</button>
      <view class="top-copy">
        <text class="page-title">我的收藏</text>
        <text class="page-subtitle">{{ songs.length }} 首喜欢的歌曲</text>
      </view>
    </view>

    <view class="page-content">
      <view v-if="songs.length" class="song-list">
        <view
          v-for="(song, index) in songs"
          :key="song.id || `${song.title}-${song.artist}`"
          class="song-row"
          @click="playSong(song, index)"
        >
          <view :class="['song-cover', `cover-${song.tone}`]">
            <text>心</text>
          </view>
          <view class="song-meta">
            <text class="song-name">{{ song.title }}</text>
            <text class="song-artist">{{ song.artist }}</text>
          </view>
          <view class="song-extra">
            <text class="song-badge">{{ song.source === 'online' ? '在线' : '演示' }}</text>
            <text v-if="song.savedAt" class="time-text">{{ song.savedAt }}</text>
          </view>
        </view>
      </view>

      <view v-else class="empty-card">
        <view class="empty-icon">心</view>
        <text class="empty-title">还没有收藏歌曲</text>
        <text class="empty-copy">第二阶段给播放器加上收藏按钮后，喜欢的歌曲会出现在这里。</text>
        <button class="empty-action" @click="goHome">去首页听歌</button>
      </view>
    </view>

    <mini-player />
  </view>
</template>

<script>
import { getFavoriteSongs } from '../../common/user-music-store'
import { playSongFromPage } from '../../common/play-service'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      songs: []
    }
  },
  onShow() {
    this.songs = getFavoriteSongs()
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
    goHome() {
      uni.reLaunch({
        url: '/pages/home/home'
      })
    },
    async playSong(song, index) {
      await playSongFromPage(song, this.songs, index)
    }
  }
}
</script>

<style lang="scss" scoped>
.list-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 72% 0%, rgba(236, 45, 54, 0.14), transparent 34%),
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

.song-list {
  padding: 10rpx 22rpx;
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.05);
}

.song-row {
  display: flex;
  align-items: center;
  min-height: 122rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.song-row:last-child {
  border-bottom: 0;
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
  font-size: 22rpx;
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
  margin-left: 20rpx;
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

.song-extra {
  display: flex;
  align-items: flex-end;
  flex-direction: column;
  margin-left: 16rpx;
}

.song-badge {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #ec2d36;
  font-size: 20rpx;
  background: #fff1f2;
}

.time-text {
  margin-top: 8rpx;
  color: #b0b4bc;
  font-size: 18rpx;
}

.empty-card {
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 72rpx 42rpx;
  border-radius: 32rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.05);
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 116rpx;
  height: 116rpx;
  border-radius: 38rpx;
  color: #ec2d36;
  font-size: 36rpx;
  font-weight: 900;
  background: #fff1f2;
}

.empty-title {
  margin-top: 28rpx;
  color: #17181a;
  font-size: 32rpx;
  font-weight: 900;
}

.empty-copy {
  margin-top: 14rpx;
  color: #8c9099;
  font-size: 24rpx;
  line-height: 1.55;
  text-align: center;
}

.empty-action {
  margin-top: 34rpx;
  height: 76rpx;
  padding: 0 36rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 25rpx;
  font-weight: 800;
  background: #ec2d36;
}
</style>
