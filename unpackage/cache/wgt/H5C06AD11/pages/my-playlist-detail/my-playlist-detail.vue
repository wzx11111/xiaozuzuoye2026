<template>
  <view class="detail-page page-shell">
    <view class="page-top">
      <button class="back-button" @click="goBack">‹</button>
      <view class="top-copy">
        <text class="page-title">{{ playlist.title }}</text>
        <text class="page-subtitle">{{ playlist.count }} · {{ playlist.subtitle }}</text>
      </view>
    </view>

    <view class="page-content">
      <view class="hero-card">
        <view :class="['hero-cover', `cover-${playlist.tone}`]">
          <text class="hero-icon">{{ playlist.icon }}</text>
          <text class="hero-tag">{{ playlist.tag }}</text>
        </view>
        <view class="hero-copy">
          <text class="hero-title">{{ playlist.title }}</text>
          <text class="hero-desc">{{ playlist.description }}</text>
        </view>
      </view>

      <view class="action-row">
        <button class="play-all" @click="playAll">播放全部</button>
        <button class="ghost-button" @click="showTodo">编辑歌单</button>
      </view>

      <view class="section-title">
        <text>歌曲列表</text>
        <text class="section-action">点击播放</text>
      </view>

      <view class="song-list">
        <view
          v-for="(song, index) in playlist.songs"
          :key="`${song.title}-${song.artist}-${index}`"
          class="song-row"
          @click="playSong(song, index)"
        >
          <text class="song-index">{{ String(index + 1).padStart(2, '0') }}</text>
          <view :class="['song-cover', `cover-${song.tone}`]">♪</view>
          <view class="song-meta">
            <text class="song-name">{{ song.title }}</text>
            <text class="song-artist">{{ song.artist }}</text>
          </view>
          <text class="song-badge">{{ song.badge }}</text>
        </view>
      </view>
    </view>

    <mini-player />
  </view>
</template>

<script>
import { findMyPlaylistById } from '../../common/my-music-data'
import { playSongFromPage } from '../../common/play-service'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      playlist: findMyPlaylistById()
    }
  },
  onLoad(query) {
    this.playlist = findMyPlaylistById(query.id)
  },
  methods: {
    goBack() {
      uni.navigateBack({
        fail: () => {
          uni.navigateTo({
            url: '/pages/my-playlists/my-playlists'
          })
        }
      })
    },
    playSong(song, index) {
      playSongFromPage(song, this.playlist.songs, index)
    },
    playAll() {
      this.playSong(this.playlist.songs[0], 0)
    },
    showTodo() {
      uni.showToast({
        title: '编辑功能后续完善',
        icon: 'none'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 72% 0%, rgba(236, 45, 54, 0.13), transparent 34%),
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
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #17181a;
  font-size: 34rpx;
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

.hero-card,
.song-list {
  border-radius: 30rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.055);
}

.hero-card {
  display: flex;
  padding: 28rpx;
}

.hero-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 206rpx;
  height: 206rpx;
  border-radius: 32rpx;
  color: #fff;
  overflow: hidden;
  box-shadow: 0 12rpx 26rpx rgba(20, 20, 20, 0.12);
}

.hero-cover::after,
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

.hero-icon {
  position: relative;
  z-index: 1;
  font-size: 54rpx;
  font-weight: 900;
}

.hero-tag {
  position: absolute;
  left: 18rpx;
  top: 16rpx;
  z-index: 1;
  font-size: 23rpx;
  opacity: 0.9;
}

.hero-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 24rpx;
  min-width: 0;
}

.hero-title {
  color: #17181a;
  font-size: 36rpx;
  font-weight: 900;
}

.hero-desc {
  margin-top: 14rpx;
  color: #6c717a;
  font-size: 23rpx;
  line-height: 1.55;
}

.action-row {
  display: flex;
  gap: 18rpx;
  margin-top: 26rpx;
}

.play-all,
.ghost-button {
  flex: 1;
  height: 78rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 900;
}

.play-all {
  color: #fff;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 14rpx 28rpx rgba(236, 45, 54, 0.22);
}

.ghost-button {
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

.song-index {
  width: 50rpx;
  color: #b3b6bd;
  font-size: 23rpx;
  font-weight: 900;
}

.song-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  overflow: hidden;
  color: #fff;
  font-size: 28rpx;
  font-weight: 900;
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
