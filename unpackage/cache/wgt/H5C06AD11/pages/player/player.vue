<template>
  <view :class="playerPageClass">
    <view class="bg-flow"></view>
    <view class="bg-mask"></view>

    <view class="player-top">
      <button class="nav-button" @click="goBack">‹</button>
      <view class="top-title">
        <text class="title">正在播放</text>
        <text class="subtitle">{{ subtitleText }}</text>
      </view>
      <button class="nav-button" @click="showQueueSheet = true">≡</button>
    </view>

    <view class="player-content">
      <view class="disc-wrap">
        <view :class="['disc', playerState.isPlaying ? 'disc-playing' : '']">
          <view class="disc-art">
            <image
              v-if="playerState.currentSong.cover"
              class="disc-image"
              :src="playerState.currentSong.cover"
              mode="aspectFill"
            />
            <text v-else>♪</text>
          </view>
        </view>
      </view>

      <view class="song-block">
        <text class="song-title">{{ playerState.currentSong.title }}</text>
        <text class="song-artist">{{ playerState.currentSong.artist }}</text>
        <text :class="['source-badge', playerState.errorMessage ? 'error' : '']">
          {{ sourceBadgeText }}
        </text>
        <text v-if="playerState.errorMessage" class="error-text">
          {{ playerState.errorMessage }}
        </text>
      </view>

      <view class="action-row">
        <button
          :class="['circle-action', favoriteActive ? 'active' : '']"
          @click="toggleFavorite"
        >
          ♡
        </button>
        <button class="circle-action" @click="showTodo('评论功能后续完善')">评</button>
        <button class="circle-action" @click="showTodo('下载功能后续完善')">↓</button>
        <button class="circle-action" @click="showTodo('更多操作后续完善')">⋯</button>
      </view>

      <button class="effect-button" @click="showTodo('音效功能后续完善')">音效</button>

      <view class="lyric-panel">
        <text
          v-for="line in visibleLyricLines"
          :key="line.key"
          :class="['lyric-line', line.active ? 'active' : '']"
        >
          {{ line.text }}
        </text>
      </view>

      <view class="progress-area">
        <view class="progress-track">
          <view class="progress-fill" :style="{ width: progressPercent + '%' }">
            <view class="progress-thumb"></view>
          </view>
        </view>
        <view class="time-row">
          <text>{{ currentTimeText }}</text>
          <text>{{ durationText }}</text>
        </view>
      </view>

      <view class="control-row">
        <button class="mode-button" @click="cyclePlaybackMode">{{ modeLabel }}</button>
        <button class="control-button" @click="playPrevSong">‹‹</button>
        <button class="main-control" @click="togglePlay">
          {{ playerState.isPlaying ? '||' : '▶' }}
        </button>
        <button class="control-button" @click="playNextSong">››</button>
        <button class="mode-button" @click="showQueueSheet = true">队列</button>
      </view>
    </view>

    <view v-if="showQueueSheet" class="queue-mask" @click="showQueueSheet = false">
      <view class="queue-panel" @click.stop>
        <view class="queue-header">
          <view>
            <text class="queue-title">播放队列</text>
            <text class="queue-subtitle">{{ queueSongs.length }} 首 · {{ modeLabel }}</text>
          </view>
          <button class="queue-close" @click="showQueueSheet = false">×</button>
        </view>

        <scroll-view class="queue-list" scroll-y>
          <view
            v-for="(song, index) in queueSongs"
            :key="`${song.title}-${song.artist}-${index}`"
            :class="['queue-row', index === queueCurrentIndex ? 'active' : '']"
            @click="selectQueueSong(song, index)"
          >
            <text class="queue-index">{{ String(index + 1).padStart(2, '0') }}</text>
            <view class="queue-meta">
              <text class="queue-song">{{ song.title }}</text>
              <text class="queue-artist">{{ song.artist }}</text>
            </view>
            <text v-if="index === queueCurrentIndex" class="queue-playing">播放中</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import { getPlayerState, setPlaybackMode, tickPlayerState } from '../../common/player-store'
import {
  playNext,
  playPrevious,
  startSong,
  syncAudioState,
  togglePlayback
} from '../../common/audio-player'
import { isFavoriteSong, toggleFavoriteSong } from '../../common/user-music-store'

export default {
  data() {
    return {
      playerState: getPlayerState(),
      favoriteActive: false,
      showQueueSheet: false,
      timer: null
    }
  },
  computed: {
    playerPageClass() {
      return [
        'player-page',
        'page-shell',
        `tone-${this.playerState.currentSong.tone || 'red'}`,
        this.playerState.isPlaying ? 'is-flowing' : ''
      ]
    },
    progressPercent() {
      const duration = this.playerState.duration || this.playerState.currentSong.duration || 1
      return Math.min(100, (this.playerState.currentTime / duration) * 100)
    },
    currentTimeText() {
      return this.formatTime(this.playerState.currentTime)
    },
    durationText() {
      return this.formatTime(this.playerState.duration || this.playerState.currentSong.duration)
    },
    subtitleText() {
      if (this.playerState.errorMessage) {
        return '播放异常'
      }
      return this.playerState.currentSong.audioSrc ? '在线音乐' : '演示播放'
    },
    sourceBadgeText() {
      if (this.playerState.errorMessage) {
        return '音源异常'
      }
      return this.playerState.currentSong.audioSrc ? '真实音源播放中' : '演示播放模式'
    },
    modeLabel() {
      const labels = {
        sequence: '顺序',
        loop: '循环',
        single: '单曲'
      }
      return labels[this.playerState.playbackMode] || labels.sequence
    },
    queueSongs() {
      return this.playerState.queue.length
        ? this.playerState.queue
        : [this.playerState.currentSong]
    },
    queueCurrentIndex() {
      return this.playerState.queue.length
        ? Math.max(0, this.playerState.currentIndex)
        : 0
    },
    parsedLyricLines() {
      const lyric = this.playerState.currentSong.lyric || ''
      const lines = lyric.split('\n')
      const parsed = lines
        .map((line, index) => {
          const match = line.match(/^\[(\d{2}):(\d{2})(?:\.(\d{1,3}))?\](.*)$/)
          if (!match) {
            return null
          }
          const time = Number(match[1]) * 60 + Number(match[2])
          return {
            key: `${time}-${index}`,
            time,
            text: match[4].trim()
          }
        })
        .filter((line) => line && line.text)
      if (!parsed.length) {
        return [
          {
            key: 'empty',
            time: 0,
            text: this.playerState.currentSong.audioSrc
              ? '暂无歌词，先听听这首歌。'
              : '当前为演示播放，系统会优先尝试在线音源。'
          }
        ]
      }
      return parsed
    },
    activeLyricIndex() {
      const currentTime = this.playerState.currentTime || 0
      let activeIndex = 0
      this.parsedLyricLines.forEach((line, index) => {
        if (line.time <= currentTime) {
          activeIndex = index
        }
      })
      return activeIndex
    },
    visibleLyricLines() {
      const lines = this.parsedLyricLines
      if (lines.length <= 5) {
        return lines.map((line, index) => ({
          ...line,
          active: index === this.activeLyricIndex
        }))
      }
      const start = Math.max(0, this.activeLyricIndex - 2)
      return lines.slice(start, start + 5).map((line, index) => {
        const realIndex = start + index
        return {
          ...line,
          active: realIndex === this.activeLyricIndex
        }
      })
    }
  },
  onLoad() {
    this.playerState = getPlayerState()
    this.refreshFavoriteState()
    this.startTimer()
  },
  onShow() {
    this.playerState = getPlayerState()
    this.refreshFavoriteState()
  },
  onUnload() {
    this.stopTimer()
  },
  methods: {
    formatTime(seconds) {
      const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0))
      const minute = Math.floor(safeSeconds / 60)
      const second = safeSeconds % 60
      return `${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
    },
    startTimer() {
      this.stopTimer()
      this.timer = setInterval(() => {
        const state = getPlayerState()
        this.playerState = state.currentSong.audioSrc ? syncAudioState() : tickPlayerState()
        this.refreshFavoriteState()
      }, 700)
    },
    stopTimer() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    },
    togglePlay() {
      this.playerState = togglePlayback()
    },
    async playNextSong() {
      if (!this.playerState.queue.length) {
        this.showTodo('当前暂无播放队列')
        return
      }
      this.playerState = await playNext()
      this.refreshFavoriteState()
    },
    async playPrevSong() {
      if (!this.playerState.queue.length) {
        this.showTodo('当前暂无播放队列')
        return
      }
      this.playerState = await playPrevious()
      this.refreshFavoriteState()
    },
    cyclePlaybackMode() {
      const modes = ['sequence', 'loop', 'single']
      const currentIndex = modes.indexOf(this.playerState.playbackMode)
      const nextMode = modes[(currentIndex + 1 + modes.length) % modes.length]
      this.playerState = setPlaybackMode(nextMode)
    },
    async selectQueueSong(song, index) {
      this.playerState = await startSong(song, this.queueSongs, index)
      this.refreshFavoriteState()
      this.showQueueSheet = false
    },
    refreshFavoriteState() {
      this.favoriteActive = isFavoriteSong(this.playerState.currentSong)
    },
    toggleFavorite() {
      const result = toggleFavoriteSong(this.playerState.currentSong)
      this.favoriteActive = result.favored
      uni.showToast({
        title: result.favored ? '已加入我的收藏' : '已取消收藏',
        icon: 'none'
      })
    },
    showTodo(title) {
      uni.showToast({
        title,
        icon: 'none'
      })
    },
    goBack() {
      uni.navigateBack({
        fail() {
          uni.reLaunch({
            url: '/pages/home/home'
          })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.player-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: #f7f7f8;
  --tone-a: #ff5962;
  --tone-b: #df202b;
  --tone-c: #fff1f2;
  --tone-soft-a: rgba(255, 89, 98, 0.32);
  --tone-soft-b: rgba(223, 32, 43, 0.22);
  --tone-shadow: rgba(142, 21, 36, 0.24);
}

.tone-blue {
  --tone-a: #4fa8ff;
  --tone-b: #233d8f;
  --tone-c: #eef6ff;
  --tone-soft-a: rgba(79, 168, 255, 0.32);
  --tone-soft-b: rgba(35, 61, 143, 0.2);
  --tone-shadow: rgba(35, 61, 143, 0.22);
}

.tone-purple {
  --tone-a: #9d70ff;
  --tone-b: #462274;
  --tone-c: #f4efff;
  --tone-soft-a: rgba(157, 112, 255, 0.32);
  --tone-soft-b: rgba(70, 34, 116, 0.22);
  --tone-shadow: rgba(70, 34, 116, 0.24);
}

.tone-orange {
  --tone-a: #ffba5a;
  --tone-b: #e04c2e;
  --tone-c: #fff6e8;
  --tone-soft-a: rgba(255, 186, 90, 0.34);
  --tone-soft-b: rgba(224, 76, 46, 0.22);
  --tone-shadow: rgba(224, 76, 46, 0.22);
}

.bg-flow,
.bg-mask {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.bg-flow {
  z-index: 0;
  background:
    radial-gradient(circle at 18% 12%, var(--tone-soft-a), transparent 34%),
    radial-gradient(circle at 82% 20%, var(--tone-soft-b), transparent 32%),
    linear-gradient(135deg, var(--tone-c) 0%, #ffffff 46%, var(--tone-c) 100%);
  background-size: 150% 150%;
  filter: saturate(1.08);
  opacity: 0.95;
}

.is-flowing .bg-flow {
  animation: flowBackground 18s ease-in-out infinite alternate;
}

.bg-mask {
  z-index: 1;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.36), rgba(247, 247, 248, 0.88) 68%, #f7f7f8);
}

.player-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(var(--status-bar-height) + 18rpx) 28rpx 18rpx;
  background: rgba(255, 255, 255, 0.58);
  backdrop-filter: blur(20rpx);
}

.nav-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  color: #202226;
  font-size: 42rpx;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 10rpx 28rpx rgba(20, 20, 20, 0.06);
}

.top-title {
  display: flex;
  align-items: center;
  flex-direction: column;
}

.title {
  color: #17181a;
  font-size: 31rpx;
  font-weight: 800;
}

.subtitle {
  margin-top: 5rpx;
  color: #7a7f89;
  font-size: 21rpx;
}

.player-content {
  position: relative;
  z-index: 2;
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 132rpx) 48rpx 58rpx;
}

.disc-wrap {
  display: flex;
  justify-content: center;
  margin-top: 34rpx;
}

.disc {
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(68vw, 520rpx);
  height: min(68vw, 520rpx);
  border-radius: 50%;
  background:
    radial-gradient(circle, #111 0 11%, transparent 12%),
    repeating-radial-gradient(circle, #222 0 16rpx, #151515 17rpx 30rpx);
  box-shadow: 0 36rpx 90rpx var(--tone-shadow);
}

.disc-playing {
  animation: rotateDisc 14s linear infinite;
}

.disc-art {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58%;
  height: 58%;
  border: 16rpx solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: #fff;
  font-size: 80rpx;
  font-weight: 800;
  background: linear-gradient(135deg, var(--tone-a), var(--tone-b));
  overflow: hidden;
}

.disc-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.song-block {
  margin-top: 52rpx;
  text-align: center;
}

.song-title,
.song-artist,
.source-badge {
  display: block;
}

.song-title {
  color: #17181a;
  font-size: 46rpx;
  font-weight: 900;
}

.song-artist {
  margin-top: 14rpx;
  color: #747982;
  font-size: 25rpx;
}

.source-badge {
  width: fit-content;
  margin: 18rpx auto 0;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  color: var(--tone-b);
  font-size: 21rpx;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.7);
}

.source-badge.error {
  color: #ec2d36;
  background: #fff1f2;
}

.error-text {
  display: block;
  margin-top: 12rpx;
  color: #ec2d36;
  font-size: 22rpx;
}

.action-row {
  display: flex;
  justify-content: center;
  gap: 24rpx;
  margin-top: 42rpx;
}

.circle-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 70rpx;
  height: 70rpx;
  border-radius: 50%;
  color: #5b5f68;
  font-size: 28rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 12rpx 28rpx rgba(20, 20, 20, 0.06);
  transition: transform 0.18s ease, background 0.18s ease;
}

.circle-action:active {
  transform: scale(0.94);
}

.circle-action.active {
  color: #fff;
  background: linear-gradient(135deg, #ff5962, #df202b);
  box-shadow: 0 14rpx 30rpx rgba(236, 45, 54, 0.24);
}

.effect-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 136rpx;
  height: 56rpx;
  margin: 34rpx auto 0;
  border-radius: 999rpx;
  color: var(--tone-b);
  font-size: 24rpx;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.72);
}

.lyric-panel {
  min-height: 196rpx;
  margin-top: 34rpx;
  padding: 22rpx 26rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 12rpx 28rpx rgba(20, 20, 20, 0.05);
}

.lyric-line {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #8c9099;
  font-size: 23rpx;
  line-height: 1.8;
  text-align: center;
}

.lyric-line.active {
  color: #202226;
  font-size: 28rpx;
  font-weight: 900;
}

.progress-area {
  margin-top: 40rpx;
}

.progress-track {
  position: relative;
  height: 10rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.72);
}

.progress-fill {
  position: relative;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--tone-a), var(--tone-b));
}

.progress-thumb {
  position: absolute;
  top: 50%;
  right: -10rpx;
  width: 22rpx;
  height: 22rpx;
  border: 5rpx solid #fff;
  border-radius: 50%;
  background: var(--tone-b);
  box-shadow: 0 6rpx 18rpx rgba(236, 45, 54, 0.28);
  transform: translateY(-50%);
}

.time-row {
  display: flex;
  justify-content: space-between;
  margin-top: 18rpx;
  color: #747982;
  font-size: 22rpx;
}

.control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 54rpx;
}

.mode-button {
  min-width: 82rpx;
  color: #747982;
  font-size: 22rpx;
}

.control-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  color: #30333a;
  font-size: 32rpx;
  background: rgba(255, 255, 255, 0.82);
}

.main-control {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  color: #fff;
  font-size: 34rpx;
  font-weight: 900;
  background: linear-gradient(135deg, var(--tone-a), var(--tone-b));
  box-shadow: 0 18rpx 34rpx var(--tone-shadow);
}

.queue-mask {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: flex-end;
  background: rgba(20, 20, 20, 0.28);
}

.queue-panel {
  width: 100%;
  max-height: 72vh;
  padding: 28rpx 28rpx calc(env(safe-area-inset-bottom) + 28rpx);
  border-radius: 34rpx 34rpx 0 0;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 -18rpx 46rpx rgba(20, 20, 20, 0.16);
}

.queue-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 18rpx;
}

.queue-title,
.queue-subtitle {
  display: block;
}

.queue-title {
  color: #17181a;
  font-size: 34rpx;
  font-weight: 900;
}

.queue-subtitle {
  margin-top: 6rpx;
  color: #92969f;
  font-size: 22rpx;
}

.queue-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  color: #6f747d;
  font-size: 36rpx;
  background: #f4f4f6;
}

.queue-list {
  max-height: 56vh;
}

.queue-row {
  display: flex;
  align-items: center;
  min-height: 104rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.queue-row:last-child {
  border-bottom: 0;
}

.queue-row.active .queue-song,
.queue-row.active .queue-index {
  color: #ec2d36;
}

.queue-index {
  width: 56rpx;
  color: #b3b6bd;
  font-size: 23rpx;
  font-weight: 900;
}

.queue-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.queue-song {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #202226;
  font-size: 28rpx;
  font-weight: 800;
}

.queue-artist {
  margin-top: 8rpx;
  color: #92969f;
  font-size: 21rpx;
}

.queue-playing {
  margin-left: 18rpx;
  color: #ec2d36;
  font-size: 21rpx;
  font-weight: 800;
}

@keyframes rotateDisc {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@keyframes flowBackground {
  from {
    background-position: 0% 45%;
  }

  to {
    background-position: 100% 55%;
  }
}
</style>
