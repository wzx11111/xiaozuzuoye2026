<template>
  <view class="my-playlists-page page-shell">
    <view class="page-top">
      <button class="back-button" @click="goBack">‹</button>
      <view class="top-copy">
        <text class="page-title">我的歌单</text>
        <text class="page-subtitle">创建、收藏和常听歌单</text>
      </view>
    </view>

    <view class="page-content">
      <view class="summary-card">
        <view>
          <text class="summary-title">个人音乐库</text>
          <text class="summary-copy">这些歌单使用项目已有歌曲数据，点击歌曲时会继续尝试真实音源播放。</text>
        </view>
        <view class="summary-count">
          <text>{{ playlists.length }}</text>
          <text>个歌单</text>
        </view>
      </view>

      <view class="playlist-grid">
        <view
          v-for="playlist in playlists"
          :key="playlist.id"
          class="playlist-card"
          @click="openPlaylist(playlist)"
        >
          <view :class="['playlist-cover', `cover-${playlist.tone}`]">
            <text class="cover-icon">{{ playlist.icon }}</text>
            <text class="cover-tag">{{ playlist.tag }}</text>
          </view>
          <view class="playlist-info">
            <text class="playlist-title">{{ playlist.title }}</text>
            <text class="playlist-subtitle">{{ playlist.subtitle }}</text>
            <text class="playlist-count">{{ playlist.count }}</text>
          </view>
        </view>
      </view>
    </view>

    <mini-player />
  </view>
</template>

<script>
import { myPlaylists } from '../../common/my-music-data'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      playlists: myPlaylists
    }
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
    openPlaylist(playlist) {
      uni.navigateTo({
        url: `/pages/my-playlist-detail/my-playlist-detail?id=${playlist.id}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.my-playlists-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 78% 0%, rgba(236, 45, 54, 0.14), transparent 34%),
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

.summary-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-radius: 30rpx;
  color: #fff;
  background: linear-gradient(135deg, #ff5962 0%, #df202b 56%, #8e1524 100%);
  box-shadow: 0 18rpx 42rpx rgba(236, 45, 54, 0.22);
}

.summary-title,
.summary-copy,
.summary-count text {
  display: block;
}

.summary-title {
  font-size: 38rpx;
  font-weight: 900;
}

.summary-copy {
  max-width: 460rpx;
  margin-top: 12rpx;
  font-size: 23rpx;
  line-height: 1.45;
  opacity: 0.86;
}

.summary-count {
  flex-shrink: 0;
  text-align: center;
}

.summary-count text:first-child {
  font-size: 42rpx;
  font-weight: 900;
}

.summary-count text:last-child {
  margin-top: 4rpx;
  font-size: 21rpx;
  opacity: 0.86;
}

.playlist-grid {
  display: grid;
  gap: 20rpx;
  margin-top: 28rpx;
}

.playlist-card {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.05);
}

.playlist-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 132rpx;
  height: 132rpx;
  border-radius: 30rpx;
  color: #fff;
  overflow: hidden;
}

.playlist-cover::after {
  content: '';
  position: absolute;
  right: -24rpx;
  bottom: -24rpx;
  width: 88rpx;
  height: 88rpx;
  border: 12rpx solid rgba(255, 255, 255, 0.25);
  border-radius: 50%;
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

.cover-icon {
  position: relative;
  z-index: 1;
  font-size: 38rpx;
  font-weight: 900;
}

.cover-tag {
  position: absolute;
  left: 14rpx;
  top: 12rpx;
  z-index: 1;
  font-size: 20rpx;
  opacity: 0.88;
}

.playlist-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 22rpx;
  min-width: 0;
}

.playlist-title {
  color: #202226;
  font-size: 30rpx;
  font-weight: 900;
}

.playlist-subtitle {
  margin-top: 9rpx;
  color: #747982;
  font-size: 23rpx;
}

.playlist-count {
  width: fit-content;
  margin-top: 14rpx;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #ec2d36;
  font-size: 20rpx;
  background: #fff1f2;
}
</style>
