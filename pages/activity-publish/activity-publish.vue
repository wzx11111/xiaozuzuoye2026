<template>
  <view class="publish-page page-shell">
    <view class="publish-top">
      <button class="back-button" @click="goBack">‹</button>
      <view class="top-copy">
        <text class="page-title">发布动态</text>
        <text class="page-subtitle">分享一段音乐相关的日常</text>
      </view>
    </view>

    <view class="publish-content">
      <view class="form-card">
        <text class="field-label">选择分类</text>
        <view class="chip-row">
          <view
            v-for="item in categories"
            :key="item"
            :class="['chip', form.category === item ? 'active' : '']"
            @click="form.category = item"
          >
            {{ item }}
          </view>
        </view>

        <text class="field-label">动态内容</text>
        <textarea
          v-model="form.text"
          class="content-input"
          maxlength="160"
          placeholder="写下你和这首歌、这个歌单、这一刻有关的想法"
        />
        <text class="word-count">{{ form.text.length }}/160</text>

        <text class="field-label">心情标签</text>
        <view class="chip-row">
          <view
            v-for="item in tags"
            :key="item"
            :class="['chip', form.tag === item ? 'active' : '']"
            @click="form.tag = item"
          >
            #{{ item }}
          </view>
        </view>
      </view>

      <view class="form-card">
        <view class="section-title">
          <text>关联歌曲</text>
          <text class="section-action">可播放数据</text>
        </view>

        <view
          v-for="(song, index) in songs"
          :key="song.choiceId"
          :class="['song-row', selectedSongIndex === index ? 'active' : '']"
          @click="selectedSongIndex = index"
        >
          <view :class="['song-cover', `cover-${song.tone}`]">♪</view>
          <view class="song-meta">
            <text class="song-name">{{ song.title }}</text>
            <text class="song-artist">{{ song.artist }}</text>
          </view>
          <text class="selected-dot">{{ selectedSongIndex === index ? '已选' : '选择' }}</text>
        </view>
      </view>

      <button class="submit-button" @click="submitPost">发布动态</button>
    </view>
  </view>
</template>

<script>
import {
  activityCategories,
  addActivityPost,
  moodTags,
  songChoices
} from '../../common/activity-store'

export default {
  data() {
    return {
      categories: activityCategories,
      tags: moodTags,
      songs: songChoices,
      selectedSongIndex: 0,
      form: {
        category: '推荐',
        text: '',
        tag: '日常'
      }
    }
  },
  onLoad(query) {
    const category = decodeURIComponent(query.category || '')
    if (this.categories.includes(category)) {
      this.form.category = category
    }
  },
  methods: {
    goBack() {
      uni.navigateBack({
        fail: () => {
          uni.reLaunch({
            url: '/pages/activity/activity'
          })
        }
      })
    },
    submitPost() {
      const result = addActivityPost({
        ...this.form,
        song: this.songs[this.selectedSongIndex]
      })
      if (!result.ok) {
        uni.showToast({
          title: result.message,
          icon: 'none'
        })
        return
      }
      uni.showToast({
        title: '发布成功',
        icon: 'none'
      })
      setTimeout(() => {
        uni.navigateBack({
          fail: () => {
            uni.reLaunch({
              url: '/pages/activity/activity'
            })
          }
        })
      }, 450)
    }
  }
}
</script>

<style lang="scss" scoped>
.publish-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at 82% 0%, rgba(236, 45, 54, 0.14), transparent 34%),
    #f7f7f8;
}

.publish-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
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

.publish-content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 130rpx) 28rpx 52rpx;
}

.form-card {
  margin-bottom: 24rpx;
  padding: 28rpx;
  border-radius: 30rpx;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(20, 20, 20, 0.055);
}

.field-label {
  display: block;
  margin: 26rpx 0 16rpx;
  color: #17181a;
  font-size: 28rpx;
  font-weight: 900;
}

.field-label:first-child {
  margin-top: 0;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.chip {
  padding: 14rpx 22rpx;
  border-radius: 999rpx;
  color: #666b75;
  font-size: 23rpx;
  background: #f6f6f8;
}

.chip.active {
  color: #fff;
  font-weight: 800;
  background: #ec2d36;
}

.content-input {
  width: 100%;
  min-height: 220rpx;
  padding: 22rpx;
  border-radius: 24rpx;
  box-sizing: border-box;
  color: #202226;
  font-size: 26rpx;
  line-height: 1.55;
  background: #f7f7f8;
}

.word-count {
  display: block;
  margin-top: 10rpx;
  color: #a0a4ad;
  font-size: 20rpx;
  text-align: right;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14rpx;
  color: #17181a;
  font-size: 30rpx;
  font-weight: 900;
}

.section-action {
  color: #9a9ea6;
  font-size: 22rpx;
  font-weight: 400;
}

.song-row {
  display: flex;
  align-items: center;
  min-height: 112rpx;
  border-bottom: 1rpx solid #f0f0f2;
}

.song-row:last-child {
  border-bottom: 0;
}

.song-row.active .selected-dot {
  color: #ec2d36;
  background: #fff1f2;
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

.selected-dot {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #969aa3;
  font-size: 20rpx;
  background: #f6f6f8;
}

.submit-button {
  height: 88rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 14rpx 28rpx rgba(236, 45, 54, 0.22);
}
</style>
