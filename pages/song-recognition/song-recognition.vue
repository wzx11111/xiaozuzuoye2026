<template>
  <view class="recognition-page page-shell">
    <view class="recognition-top">
      <button class="nav-button" @click="goBack">‹</button>
      <view class="top-title">
        <text class="title">听歌识曲</text>
        <text class="subtitle">大模型识曲能力预留</text>
      </view>
      <button class="nav-button" @click="showInfo">?</button>
    </view>

    <view class="recognition-content">
      <view class="recognition-card">
        <view :class="['listen-orb', recognizing ? 'listening' : '']">
          <view class="orb-inner">识</view>
        </view>
        <text class="recognition-title">
          {{ recognizing ? '正在模拟识别...' : '点击开始听歌识曲' }}
        </text>
        <text class="recognition-copy">
          当前阶段为模拟识别流程，后续可接入大模型音频或文字识曲接口。
        </text>
        <button class="recognition-button" @click="startRecognition">
          {{ recognizing ? '识别中' : '开始识别' }}
        </button>
      </view>

      <view v-if="resultSong" class="result-card">
        <view class="section-title compact-title">
          <text>识别结果</text>
          <text class="section-action">模拟结果</text>
        </view>
        <view class="result-song" @click="playResult">
          <view :class="['song-cover', `cover-${resultSong.tone}`]">♪</view>
          <view class="song-meta">
            <text class="song-name">{{ resultSong.title }}</text>
            <text class="song-artist">{{ resultSong.artist }}</text>
            <text class="confidence">匹配度 {{ confidence }}%</text>
          </view>
          <text class="play-tag">播放</text>
        </view>
      </view>

      <view class="section-title">
        <text>识别历史</text>
        <text class="section-action">本地模拟</text>
      </view>

      <view class="history-list">
        <view
          v-for="(song, index) in historySongs"
          :key="`${song.title}-${index}`"
          class="history-row"
          @click="playHistory(song, index)"
        >
          <text class="history-index">{{ index + 1 }}</text>
          <view :class="['song-cover small-cover', `cover-${song.tone}`]">♪</view>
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
import { dailySongs, newSongs } from '../../common/music-data'
import { playSongFromPage } from '../../common/play-service'

export default {
  data() {
    return {
      recognizing: false,
      resultSong: null,
      confidence: 92,
      candidateSongs: [
        dailySongs[0],
        dailySongs[2],
        dailySongs[4],
        newSongs[0],
        newSongs[4]
      ],
      historySongs: [
        dailySongs[1],
        newSongs[1],
        dailySongs[8]
      ]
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
    startRecognition() {
      if (this.recognizing) {
        return
      }
      this.recognizing = true
      this.resultSong = null
      setTimeout(() => {
        const index = Math.floor(Math.random() * this.candidateSongs.length)
        this.resultSong = this.candidateSongs[index]
        this.confidence = 88 + (index % 8)
        this.historySongs = [
          this.resultSong,
          ...this.historySongs.filter((song) => song.title !== this.resultSong.title)
        ].slice(0, 6)
        this.recognizing = false
      }, 1800)
    },
    playResult() {
      if (!this.resultSong) {
        return
      }
      playSongFromPage(this.resultSong, this.candidateSongs, this.candidateSongs.indexOf(this.resultSong))
    },
    playHistory(song, index) {
      playSongFromPage(song, this.historySongs, index)
    },
    showInfo() {
      uni.showToast({
        title: '当前为一阶段模拟识曲',
        icon: 'none'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.recognition-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 50% 0%, rgba(236, 45, 54, 0.14), transparent 36%),
    #f7f7f8;
}

.recognition-top {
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
  font-size: 38rpx;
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

.recognition-content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 132rpx) 28rpx 52rpx;
}

.recognition-card,
.result-card,
.history-list {
  border-radius: 32rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.055);
}

.recognition-card {
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 50rpx 34rpx 42rpx;
  text-align: center;
}

.listen-orb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 220rpx;
  height: 220rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(236, 45, 54, 0.16), rgba(157, 112, 255, 0.16));
}

.listen-orb.listening {
  animation: pulseOrb 1.2s ease-in-out infinite;
}

.orb-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  color: #fff;
  font-size: 44rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 18rpx 34rpx rgba(236, 45, 54, 0.28);
}

.recognition-title,
.recognition-copy {
  display: block;
}

.recognition-title {
  margin-top: 32rpx;
  color: #202226;
  font-size: 34rpx;
  font-weight: 900;
}

.recognition-copy {
  max-width: 560rpx;
  margin-top: 14rpx;
  color: #8c9099;
  font-size: 23rpx;
  line-height: 1.5;
}

.recognition-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 280rpx;
  height: 76rpx;
  margin-top: 34rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 26rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 14rpx 28rpx rgba(236, 45, 54, 0.22);
}

.result-card {
  margin-top: 26rpx;
  padding: 28rpx;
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

.compact-title {
  margin: 0 0 20rpx;
}

.section-action {
  color: #9a9ea6;
  font-size: 22rpx;
  font-weight: 400;
}

.result-song,
.history-row {
  display: flex;
  align-items: center;
}

.history-list {
  padding: 10rpx 22rpx;
}

.history-row {
  min-height: 112rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.history-row:last-child {
  border-bottom: 0;
}

.history-index {
  width: 48rpx;
  color: #b3b6bd;
  font-size: 24rpx;
  font-weight: 900;
}

.song-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 82rpx;
  height: 82rpx;
  border-radius: 24rpx;
  color: #fff;
  font-size: 30rpx;
  font-weight: 900;
}

.small-cover {
  width: 72rpx;
  height: 72rpx;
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

.song-artist,
.confidence {
  margin-top: 8rpx;
  color: #92969f;
  font-size: 22rpx;
}

.confidence {
  color: #ec2d36;
}

.play-tag,
.song-badge {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #ec2d36;
  font-size: 20rpx;
  background: #fff1f2;
}

@keyframes pulseOrb {
  0%,
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(236, 45, 54, 0.2);
  }

  50% {
    transform: scale(1.05);
    box-shadow: 0 0 0 26rpx rgba(236, 45, 54, 0.04);
  }
}
</style>
