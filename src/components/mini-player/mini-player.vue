<template>
  <view
    :class="['mini-player', playerState.isPlaying ? 'is-playing' : '']"
    @click="openPlayer"
  >
    <view :class="['mini-cover', `cover-${playerState.currentSong.tone}`]">
      <image
        v-if="playerState.currentSong.cover"
        class="cover-image"
        :src="playerState.currentSong.cover"
        mode="aspectFill"
      />
      <text v-else>♪</text>
    </view>
    <view class="mini-info">
      <view class="title-mask">
        <text :class="['mini-title', playerState.isPlaying ? 'title-flow' : '']">
          {{ playerState.currentSong.title }}
        </text>
      </view>
      <text class="mini-artist">{{ playerState.currentSong.artist }}</text>
    </view>
    <button
      :class="['mini-action', playerState.isPlaying ? 'is-playing' : '']"
      @click.stop="toggleMiniPlayer"
    >
      <text v-if="playerState.isPlaying" class="pause-icon"></text>
      <text v-else class="play-icon"></text>
    </button>
    <button class="mini-list" @click.stop="openPlayer">≡</button>
  </view>
</template>

<script>
import { togglePlayback } from '../../common/audio-player'
import { getPlayerState } from '../../common/player-store'

export default {
  data() {
    return {
      playerState: getPlayerState(),
      timer: null
    }
  },
  mounted() {
    this.startSync()
  },
  beforeUnmount() {
    this.stopSync()
  },
  methods: {
    startSync() {
      this.stopSync()
      this.timer = setInterval(() => {
        this.playerState = getPlayerState()
      }, 800)
    },
    stopSync() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    },
    openPlayer() {
      uni.navigateTo({
        url: '/pages/player/player'
      })
    },
    toggleMiniPlayer() {
      this.playerState = togglePlayback()
    }
  }
}
</script>

<style lang="scss" scoped>
.mini-player {
  position: fixed;
  left: 28rpx;
  right: 28rpx;
  bottom: calc(env(safe-area-inset-bottom) + 108rpx);
  z-index: 15;
  display: flex;
  align-items: center;
  height: 96rpx;
  padding: 14rpx 20rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 12rpx 38rpx rgba(20, 20, 20, 0.14);
  backdrop-filter: blur(16rpx);
  overflow: hidden;
}

.mini-player.is-playing {
  background: rgba(255, 255, 255, 0.98);
}

.mini-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  overflow: hidden;
  color: #fff;
  font-size: 26rpx;
}

.mini-cover::after {
  content: '';
  position: absolute;
  right: -22%;
  bottom: -22%;
  width: 82%;
  height: 82%;
  border: 16rpx solid rgba(255, 255, 255, 0.28);
  border-radius: 50%;
}

.cover-image {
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

.mini-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 16rpx;
  min-width: 0;
}

.title-mask {
  width: 100%;
  overflow: hidden;
}

.mini-title {
  display: inline-block;
  max-width: 100%;
  color: #202226;
  font-size: 26rpx;
  font-weight: 800;
  white-space: nowrap;
}

.title-flow {
  min-width: 100%;
  background: linear-gradient(90deg, #202226, #ec2d36, #202226);
  background-size: 200% 100%;
  color: transparent;
  background-clip: text;
  -webkit-background-clip: text;
  animation: textGradient 4.2s linear infinite;
}

.mini-artist {
  margin-top: 5rpx;
  color: #92969f;
  font-size: 20rpx;
}

.mini-action,
.mini-list {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54rpx;
  height: 54rpx;
  margin-left: 12rpx;
  border-radius: 50%;
  color: #ec2d36;
  font-size: 22rpx;
  background: #fff1f2;
}

.mini-action.is-playing {
  color: #fff;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 10rpx 22rpx rgba(236, 45, 54, 0.22);
}

.play-icon {
  width: 0;
  height: 0;
  margin-left: 5rpx;
  border-top: 12rpx solid transparent;
  border-bottom: 12rpx solid transparent;
  border-left: 18rpx solid currentColor;
}

.pause-icon {
  position: relative;
  width: 22rpx;
  height: 24rpx;
}

.pause-icon::before,
.pause-icon::after {
  content: '';
  position: absolute;
  top: 0;
  width: 7rpx;
  height: 24rpx;
  border-radius: 999rpx;
  background: currentColor;
}

.pause-icon::before {
  left: 1rpx;
}

.pause-icon::after {
  right: 1rpx;
}

@keyframes playerGradient {
  from {
    background-position: 0% 50%;
  }

  to {
    background-position: 240% 50%;
  }
}

@keyframes textGradient {
  from {
    background-position: 0% 50%;
  }

  to {
    background-position: 200% 50%;
  }
}
</style>
