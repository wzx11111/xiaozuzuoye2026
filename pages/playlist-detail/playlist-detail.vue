<template>
  <view class="playlist-page page-shell">
    <view class="detail-top">
      <button class="nav-button" @click="goBack">‹</button>
      <text class="top-title">歌单</text>
      <button class="nav-button" @click="showTodo">⋯</button>
    </view>

    <view class="content">
      <view class="hero-card">
        <view :class="['playlist-cover', `cover-${playlist.tone}`]">
          <text class="cover-tag">{{ playlist.tag }}</text>
          <text class="cover-count">▶ {{ playlist.count }}</text>
        </view>
        <view class="hero-info">
          <text class="playlist-title">{{ playlist.title }}</text>
          <text class="creator">by {{ playlist.creator }}</text>
          <text class="description">{{ playlist.description }}</text>
          <view class="meta-row">
            <text>{{ playlist.followers }} 收藏</text>
            <text>{{ playlist.songs.length }} 首</text>
          </view>
        </view>
      </view>

      <view class="action-row">
        <button class="primary-button" @click="playAll">播放全部</button>
        <button class="ghost-button" @click="showTodo">收藏歌单</button>
      </view>

      <view class="section-title">
        <text>歌曲列表</text>
        <text class="section-action">统一播放</text>
      </view>

      <view class="song-list">
        <view
          v-for="(song, index) in playlist.songs"
          :key="song.title"
          class="song-row"
          @click="playSelectedSong(song, index)"
        >
          <text class="song-index">{{ index + 1 }}</text>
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
import { findPlaylistById } from '../../common/music-data'
import { playSongFromPage } from '../../common/play-service'

export default {
  data() {
    return {
      playlist: findPlaylistById()
    }
  },
  onLoad(query) {
    this.playlist = findPlaylistById(query.id)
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
      playSongFromPage(song, this.playlist.songs, index)
    },
    playAll() {
      this.playSelectedSong(this.playlist.songs[0], 0)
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
.playlist-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 80% 0%, rgba(236, 45, 54, 0.14), transparent 34%),
    #f7f7f8;
}

.detail-top {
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

.playlist-cover {
  position: relative;
  flex-shrink: 0;
  width: 220rpx;
  height: 220rpx;
  padding: 18rpx;
  border-radius: 30rpx;
  overflow: hidden;
  box-shadow: 0 12rpx 26rpx rgba(20, 20, 20, 0.12);
}

.playlist-cover::after,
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

.cover-tag,
.cover-count {
  position: relative;
  z-index: 1;
  display: block;
  color: #fff;
}

.cover-tag {
  font-size: 34rpx;
  font-weight: 900;
}

.cover-count {
  position: absolute;
  right: 18rpx;
  top: 18rpx;
  font-size: 21rpx;
}

.hero-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 24rpx;
  min-width: 0;
}

.playlist-title {
  color: #17181a;
  font-size: 36rpx;
  font-weight: 900;
  line-height: 1.28;
}

.creator,
.description {
  margin-top: 12rpx;
  color: #8c9099;
  font-size: 23rpx;
  line-height: 1.45;
}

.description {
  color: #5d626b;
}

.meta-row {
  display: flex;
  gap: 18rpx;
  margin-top: auto;
  color: #9a9ea6;
  font-size: 21rpx;
}

.action-row {
  display: flex;
  gap: 18rpx;
  margin-top: 26rpx;
}

.primary-button,
.ghost-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 78rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 900;
}

.primary-button {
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
  width: 48rpx;
  color: #b3b6bd;
  font-size: 24rpx;
  font-weight: 800;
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
