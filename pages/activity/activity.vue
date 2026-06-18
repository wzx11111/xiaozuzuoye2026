<template>
  <view class="activity-page page-shell">
    <view class="note-top">
      <view class="menu-button">
        <text></text>
        <text></text>
        <text></text>
      </view>

      <view class="note-tabs">
        <text
          v-for="tab in tabs"
          :key="tab"
          :class="['note-tab', activeTab === tab ? 'active' : '']"
          @click="switchTab(tab)"
        >
          {{ tab }}
        </text>
      </view>

      <view class="top-actions">
        <text class="search-button" @click="openSearch"></text>
        <button class="publish-button" @click="openPublish">+</button>
      </view>
    </view>

    <view class="note-content">
      <view v-if="activeTab === '关注' && noteItems.length" class="follow-view">
        <view class="follow-people">
          <scroll-view class="friend-scroll" scroll-x :show-scrollbar="false">
            <view
              v-for="friend in listeningFriends"
              :key="friend.name"
              class="friend-item"
            >
              <view
                :class="['friend-avatar', friend.logo ? 'fan-logo' : '', `avatar-${friend.tone}`]"
                :style="friend.cover ? { backgroundImage: `url(${friend.cover})` } : {}"
              >
                <text v-if="!friend.cover && !friend.logo">{{ friend.avatar }}</text>
              </view>
              <text class="friend-name">{{ friend.name }}</text>
            </view>
          </scroll-view>
        </view>

        <view class="privacy-tip">
          <text>可在这里看到活跃好友，你随时可调整隐私设置</text>
          <text class="tip-close">×</text>
        </view>

        <view class="follow-filter">
          <text class="follow-title">我的关注</text>
          <view class="filter-tabs">
            <text class="filter-active">全部</text>
            <text class="filter-split">|</text>
            <text>音乐人</text>
            <text class="filter-split">|</text>
            <text>朋友</text>
          </view>
        </view>

        <view class="follow-feed">
          <view
            v-for="post in noteItems"
            :key="post.id"
            class="follow-post"
            @click="openComments(post)"
          >
            <view :class="['follow-avatar', `avatar-${post.tone}`]">{{ post.avatar }}</view>
            <view class="follow-main">
              <view class="follow-head">
                <view class="follow-user">
                  <view class="follow-name-row">
                    <text class="follow-author">{{ post.author }}</text>
                    <text v-if="post.tag === '循环'" class="vip-badge">VIP · 染</text>
                  </view>
                  <text class="follow-time">{{ post.time }}</text>
                </view>
              </view>

              <text class="follow-copy">{{ getFollowLead(post) }}</text>
              <text class="follow-copy regular">{{ post.text }}</text>

              <view class="follow-expand">
                <text>😍 {{ getFollowBenefit(post) }}</text>
                <text class="expand-link">展开</text>
              </view>

              <view class="topic-line">
                <text>#{{ post.tag }}</text>
                <text>#{{ post.song }}</text>
              </view>

              <view
                class="follow-image"
                :style="{ backgroundImage: `url(${post.cover})` }"
              >
                <view class="image-copy">
                  <text class="image-title">{{ post.song }}</text>
                  <text class="image-subtitle">{{ post.artist }}</text>
                </view>
              </view>

              <view class="follow-actions">
                <button
                  :class="['follow-like', post.liked ? 'active' : '']"
                  @click.stop="toggleLike(post)"
                >
                  ♡ {{ post.likeText }}
                </button>
                <button class="follow-comment" @click.stop="openComments(post)">
                  评论 {{ post.commentCount }}
                </button>
                <text class="follow-share">分享 {{ post.shares }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view v-else-if="noteItems.length" class="waterfall">
        <view class="waterfall-column">
          <view
            v-for="(post, index) in leftNotes"
            :key="post.id"
            class="note-card"
            @click="openComments(post)"
          >
            <view
              :class="['note-cover', `cover-height-${post.coverSize}`]"
              :style="{ backgroundImage: `url(${post.cover})` }"
            ></view>
            <view class="note-body">
              <view class="note-song">
                <text class="music-icon">♪</text>
                <text class="song-name">{{ post.song }}</text>
              </view>
              <text class="note-title">{{ post.title }}</text>
              <view class="note-footer">
                <view class="author">
                  <view :class="['author-avatar', `avatar-${post.tone}`]">{{ post.avatar }}</view>
                  <text class="author-name">{{ post.author }}</text>
                </view>
                <button
                  :class="['like-button', post.liked ? 'active' : '']"
                  @click.stop="toggleLike(post)"
                >
                  ♡ {{ post.likeText }}
                </button>
              </view>
            </view>
          </view>
        </view>

        <view class="waterfall-column">
          <view
            v-for="(post, index) in rightNotes"
            :key="post.id"
            class="note-card"
            @click="openComments(post)"
          >
            <view
              :class="['note-cover', `cover-height-${post.coverSize}`]"
              :style="{ backgroundImage: `url(${post.cover})` }"
            ></view>
            <view class="note-body">
              <view class="note-song">
                <text class="music-icon">♪</text>
                <text class="song-name">{{ post.song }}</text>
              </view>
              <text class="note-title">{{ post.title }}</text>
              <view class="note-footer">
                <view class="author">
                  <view :class="['author-avatar', `avatar-${post.tone}`]">{{ post.avatar }}</view>
                  <text class="author-name">{{ post.author }}</text>
                </view>
                <button
                  :class="['like-button', post.liked ? 'active' : '']"
                  @click.stop="toggleLike(post)"
                >
                  ♡ {{ post.likeText }}
                </button>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view v-else class="empty-card">
        <text class="empty-title">还没有笔记</text>
        <text class="empty-copy">发布一条音乐笔记后，它会出现在这里。</text>
        <button class="empty-button" @click="openPublish">去发布</button>
      </view>
    </view>

    <view v-if="commentPanelVisible" class="comment-mask" @click="closeComments">
      <view class="comment-panel" @click.stop>
        <view class="comment-header">
          <view>
            <text class="comment-title">{{ activePost.title || getNoteTitle(activePost) }}</text>
            <text class="comment-subtitle">{{ activePost.commentCount }} 条讨论 · {{ activePost.song }}</text>
          </view>
          <button class="comment-close" @click="closeComments">×</button>
        </view>

        <scroll-view class="comment-list" scroll-y>
          <view
            v-for="comment in comments"
            :key="comment.id"
            class="comment-row"
          >
            <view class="comment-avatar">{{ comment.author.slice(0, 1) }}</view>
            <view class="comment-main">
              <text class="comment-author">{{ comment.author }}</text>
              <text class="comment-text">{{ comment.text }}</text>
              <text class="comment-time">{{ comment.time }}</text>
            </view>
          </view>
        </scroll-view>

        <view class="comment-input-row">
          <input
            v-model="commentText"
            class="comment-input"
            confirm-type="send"
            placeholder="写下你的评论"
            @confirm="submitComment"
          />
          <button class="send-button" @click="submitComment">发送</button>
        </view>
      </view>
    </view>

    <mini-player />

    <view class="bottom-tabs">
      <view
        v-for="item in bottomTabs"
        :key="item"
        :class="['bottom-tab', item === '笔记' ? 'active' : '']"
        @click="handleTabClick(item)"
      >
        <text>{{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import {
  addPostComment,
  getActivityPosts,
  getPostComments,
  togglePostLike
} from '../../common/activity-store'
import { getCurrentUser } from '../../common/user-db'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

const noteCovers = [
  '/static/activity/notes/note-night.jpg',
  '/static/activity/notes/note-quote.jpg',
  '/static/activity/notes/note-list.jpg',
  '/static/activity/notes/note-girl.jpg',
  '/static/activity/notes/note-live.jpg',
  '/static/activity/notes/note-road.jpg',
  '/static/activity/notes/note-desk.jpg',
  '/static/activity/notes/note-band.jpg'
]

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      activeTab: '推荐',
      tabs: ['关注', '推荐'],
      posts: [],
      currentUser: null,
      bottomTabs: ['首页', '搜索', '笔记', '我的'],
      listeningFriends: [
        { name: '乐迷团', avatar: '乐', tone: 'red', logo: true },
        { name: '烟嗓...', avatar: '烟', tone: 'purple', cover: '/static/activity/notes/note-girl.jpg' },
        { name: '李袁杰', avatar: '李', tone: 'blue', cover: '/static/activity/notes/note-band.jpg' },
        { name: '网易 C...', avatar: '网', tone: 'orange', cover: '/static/activity/notes/note-desk.jpg' },
        { name: '佳鹏', avatar: '佳', tone: 'red', cover: '/static/activity/notes/note-night.jpg' },
        { name: 'Zyb...', avatar: 'Z', tone: 'purple', cover: '/static/activity/notes/note-road.jpg' }
      ],
      commentPanelVisible: false,
      activePost: null,
      comments: [],
      commentText: ''
    }
  },
  computed: {
    noteItems() {
      return this.posts.map((post, index) => ({
        ...post,
        title: this.getNoteTitle(post),
        cover: noteCovers[index % noteCovers.length],
        coverSize: ['tall', 'medium', 'large', 'tall', 'medium'][index % 5],
        likeText: this.formatLike(post.likeCount)
      }))
    },
    leftNotes() {
      return this.noteItems.filter((_, index) => index % 2 === 0)
    },
    rightNotes() {
      return this.noteItems.filter((_, index) => index % 2 === 1)
    }
  },
  onShow() {
    this.currentUser = getCurrentUser()
    this.loadPosts()
  },
  methods: {
    loadPosts() {
      if (this.activeTab === '关注') {
        this.posts = getActivityPosts('关注')
        return
      }
      this.posts = [
        ...getActivityPosts('推荐'),
        ...getActivityPosts('热评'),
        ...getActivityPosts('歌单')
      ]
    },
    switchTab(tab) {
      this.activeTab = tab
      this.loadPosts()
    },
    getNoteTitle(post) {
      const text = String(post.text || '').trim()
      if (!text) {
        return `${post.song}，今天循环很多遍`
      }
      return text.length > 18 ? text.slice(0, 18) : text
    },
    formatLike(value) {
      const count = Number(value) || 0
      if (count >= 10000) {
        return `${(count / 10000).toFixed(1)}w`
      }
      return String(count)
    },
    getFollowLead(post) {
      const map = {
        通勤: '【今日推荐】这首歌适合路上慢慢听',
        学习: '【学习歌单】专注时刻可以循环这一首',
        循环: '【会员日】周年庆专属好礼等你来领！',
        日常: '【音乐日记】今天也被一首歌悄悄治愈'
      }
      return map[post.tag] || `【${post.tag}】${post.song} 正在被好友推荐`
    },
    getFollowBenefit(post) {
      const map = {
        通勤: '耳机一戴上，回宿舍的路都变短了...',
        学习: '低打扰、轻节奏，写作业时很稳...',
        循环: '全员免费领：限定挂件、听歌权益、专属福利...',
        日常: '这句歌词刚好撞上今天的心情...'
      }
      return map[post.tag] || `${post.song} 的听感分享，更多内容...`
    },
    openPublish() {
      uni.navigateTo({
        url: `/pages/activity-publish/activity-publish?category=${encodeURIComponent(this.activeTab)}`
      })
    },
    openSearch() {
      uni.reLaunch({
        url: '/pages/search/search'
      })
    },
    followUser(name) {
      uni.showToast({
        title: `已关注 ${name}`,
        icon: 'none'
      })
    },
    toggleLike(post) {
      togglePostLike(post.id)
      this.loadPosts()
      if (this.activePost && this.activePost.id === post.id) {
        this.activePost = this.noteItems.find((item) => item.id === post.id) || post
      }
    },
    openComments(post) {
      this.activePost = post
      this.comments = getPostComments(post.id)
      this.commentText = ''
      this.commentPanelVisible = true
    },
    closeComments() {
      this.commentPanelVisible = false
      this.activePost = null
      this.comments = []
      this.commentText = ''
    },
    submitComment() {
      if (!this.activePost) {
        return
      }
      const result = addPostComment(this.activePost.id, this.commentText)
      if (!result.ok) {
        uni.showToast({
          title: result.message,
          icon: 'none'
        })
        return
      }
      this.commentText = ''
      this.comments = getPostComments(this.activePost.id)
      this.loadPosts()
      this.activePost = this.noteItems.find((post) => post.id === this.activePost.id) || this.activePost
    },
    handleTabClick(item) {
      const routes = {
        首页: '/pages/home/home',
        搜索: '/pages/search/search',
        笔记: '/pages/activity/activity',
        我的: '/pages/mine/mine'
      }
      if (routes[item]) {
        uni.reLaunch({ url: routes[item] })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.activity-page {
  min-height: 100vh;
  background: #f3f6f8;
}

.note-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(var(--status-bar-height) + 18rpx) 30rpx 16rpx;
  border-bottom: 1rpx solid rgba(218, 224, 231, 0.78);
  background: rgba(245, 248, 251, 0.98);
  backdrop-filter: blur(18rpx);
}

.menu-button {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10rpx;
  width: 58rpx;
  height: 58rpx;
}

.menu-button text {
  display: block;
  width: 42rpx;
  height: 5rpx;
  border-radius: 999rpx;
  background: #17181a;
}

.menu-button text:nth-child(2) {
  width: 34rpx;
}

.note-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 58rpx;
}

.note-tab {
  position: relative;
  padding: 16rpx 2rpx 22rpx;
  color: #8d939c;
  font-size: 36rpx;
  font-weight: 900;
}

.note-tab.active {
  color: #17181a;
  font-size: 40rpx;
}

.note-tab.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 72rpx;
  height: 3rpx;
  background: #181b20;
  transform: translateX(-50%);
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 26rpx;
}

.search-button {
  position: relative;
  width: 56rpx;
  height: 56rpx;
}

.search-button::before {
  content: '';
  position: absolute;
  left: 4rpx;
  top: 4rpx;
  width: 34rpx;
  height: 34rpx;
  border: 6rpx solid #17181a;
  border-radius: 50%;
}

.search-button::after {
  content: '';
  position: absolute;
  right: 2rpx;
  bottom: 6rpx;
  width: 22rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: #17181a;
  transform: rotate(45deg);
}

.publish-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60rpx;
  height: 60rpx;
  margin: 0;
  padding: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 50rpx;
  font-weight: 300;
  line-height: 54rpx;
  background: #ff3f46;
}

.note-content {
  min-height: 100vh;
  padding: calc(var(--status-bar-height) + 124rpx) 12rpx
    calc(env(safe-area-inset-bottom) + 250rpx);
}

.follow-view {
  padding: 0 18rpx 0;
}

.follow-people {
  margin: 0 -18rpx;
  padding: 24rpx 0 20rpx;
  border-bottom: 1rpx solid rgba(226, 231, 237, 0.66);
  background: #f5f8fb;
}

.friend-scroll {
  width: 100%;
  white-space: nowrap;
}

.friend-item {
  display: inline-flex;
  align-items: center;
  flex-direction: column;
  width: 128rpx;
  margin-left: 22rpx;
  vertical-align: top;
}

.friend-avatar,
.follow-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  color: #fff;
  background-position: center;
  background-size: cover;
  font-weight: 900;
}

.friend-avatar {
  width: 98rpx;
  height: 98rpx;
  font-size: 30rpx;
}

.friend-avatar.fan-logo {
  background:
    radial-gradient(circle at 52% 45%, rgba(255, 255, 255, 0.88) 0 18%, transparent 19%),
    radial-gradient(circle at 36% 44%, rgba(255, 255, 255, 0.76) 0 13%, transparent 14%),
    radial-gradient(circle at 68% 44%, rgba(255, 255, 255, 0.76) 0 13%, transparent 14%),
    linear-gradient(135deg, #ff7185 0%, #a77cff 100%);
}

.friend-name {
  max-width: 128rpx;
  margin-top: 14rpx;
  overflow: hidden;
  color: #727984;
  font-size: 25rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.privacy-tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 22rpx 0 28rpx;
  min-height: 58rpx;
  padding: 0 24rpx 0 28rpx;
  border-radius: 999rpx;
  color: #8c939d;
  font-size: 25rpx;
  background: rgba(225, 229, 235, 0.72);
}

.tip-close {
  color: #8b919a;
  font-size: 38rpx;
  line-height: 1;
}

.follow-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28rpx;
}

.follow-title {
  color: #1a1d22;
  font-size: 32rpx;
  font-weight: 900;
}

.filter-tabs {
  display: flex;
  align-items: center;
  gap: 18rpx;
  color: #818892;
  font-size: 28rpx;
}

.filter-active {
  color: #1a1d22;
  font-weight: 900;
}

.filter-split {
  color: #d5d9df;
  font-size: 24rpx;
}

.follow-feed {
  padding-bottom: 16rpx;
}

.follow-post {
  display: flex;
  align-items: flex-start;
  margin-bottom: 46rpx;
}

.follow-avatar {
  width: 90rpx;
  height: 90rpx;
  margin-top: 4rpx;
  font-size: 30rpx;
}

.follow-main {
  flex: 1;
  min-width: 0;
  margin-left: 22rpx;
}

.follow-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.follow-user {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.follow-name-row {
  display: flex;
  align-items: center;
  min-width: 0;
}

.follow-author {
  max-width: 330rpx;
  overflow: hidden;
  color: #15181d;
  font-size: 35rpx;
  font-weight: 900;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vip-badge {
  margin-left: 12rpx;
  padding: 4rpx 10rpx;
  border-radius: 999rpx;
  color: #f6d7b1;
  font-size: 18rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #17131a, #5b3b30);
}

.follow-time {
  margin-top: 8rpx;
  color: #8d939c;
  font-size: 27rpx;
}

.follow-copy {
  display: block;
  margin-top: 32rpx;
  color: #141820;
  font-size: 35rpx;
  font-weight: 900;
  line-height: 1.46;
}

.follow-copy.regular {
  margin-top: 14rpx;
  font-weight: 500;
}

.follow-expand {
  display: flex;
  align-items: center;
  margin-top: 38rpx;
  color: #15181d;
  font-size: 32rpx;
  line-height: 1.35;
}

.expand-link {
  flex-shrink: 0;
  margin-left: 12rpx;
  color: #627e97;
}

.topic-line {
  display: flex;
  flex-wrap: wrap;
  gap: 18rpx;
  margin-top: 24rpx;
  color: #5d87aa;
  font-size: 31rpx;
}

.follow-image {
  position: relative;
  width: 360rpx;
  height: 430rpx;
  margin-top: 30rpx;
  overflow: hidden;
  border-radius: 18rpx;
  background-position: center;
  background-size: cover;
}

.follow-image::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(18, 24, 34, 0.22)),
    linear-gradient(135deg, rgba(255, 255, 255, 0.44), transparent 52%);
}

.image-copy {
  position: absolute;
  left: 28rpx;
  right: 28rpx;
  bottom: 30rpx;
  z-index: 1;
  display: flex;
  flex-direction: column;
  color: #fff;
  text-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.3);
}

.image-title {
  font-size: 34rpx;
  font-weight: 900;
}

.image-subtitle {
  margin-top: 8rpx;
  font-size: 24rpx;
}

.follow-actions {
  display: flex;
  align-items: center;
  gap: 32rpx;
  margin-top: 24rpx;
}

.follow-like,
.follow-comment {
  margin: 0;
  padding: 0;
  color: #777d86;
  font-size: 25rpx;
  background: transparent;
}

.follow-like.active {
  color: #ec2d36;
}

.follow-share {
  color: #777d86;
  font-size: 25rpx;
}

.waterfall {
  display: flex;
  gap: 10rpx;
  align-items: flex-start;
}

.waterfall-column {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16rpx;
  min-width: 0;
}

.note-card {
  overflow: hidden;
  border-radius: 6rpx;
  background: #fff;
}

.note-cover {
  width: 100%;
  background-color: #d9dde2;
  background-position: center;
  background-size: cover;
}

.cover-height-tall {
  height: 410rpx;
}

.cover-height-large {
  height: 360rpx;
}

.cover-height-medium {
  height: 300rpx;
}

.note-body {
  padding: 20rpx 24rpx 22rpx;
}

.note-song {
  display: flex;
  align-items: center;
  min-width: 0;
}

.music-icon {
  flex-shrink: 0;
  color: #6e747d;
  font-size: 28rpx;
  font-weight: 900;
}

.song-name {
  flex: 1;
  min-width: 0;
  margin-left: 10rpx;
  overflow: hidden;
  color: #7a7f88;
  font-size: 27rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-title {
  display: -webkit-box;
  margin-top: 20rpx;
  overflow: hidden;
  color: #17181a;
  font-size: 31rpx;
  font-weight: 900;
  line-height: 1.35;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.note-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22rpx;
}

.author {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.author-avatar,
.comment-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  color: #fff;
  font-weight: 900;
}

.author-avatar {
  width: 48rpx;
  height: 48rpx;
  font-size: 19rpx;
}

.author-name {
  flex: 1;
  min-width: 0;
  margin-left: 10rpx;
  overflow: hidden;
  color: #858b94;
  font-size: 24rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.like-button {
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  color: #666c75;
  font-size: 28rpx;
  background: transparent;
}

.like-button.active {
  color: #ec2d36;
}

.avatar-blue {
  background: linear-gradient(135deg, #4fa8ff, #233d8f);
}

.avatar-orange {
  background: linear-gradient(135deg, #ffba5a, #e04c2e);
}

.avatar-red {
  background: linear-gradient(135deg, #ff5962, #8e1524);
}

.avatar-purple {
  background: linear-gradient(135deg, #9d70ff, #462274);
}

.empty-card {
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 50rpx 20rpx 0;
  padding: 70rpx 38rpx;
  border-radius: 24rpx;
  background: #fff;
}

.empty-title {
  color: #17181a;
  font-size: 32rpx;
  font-weight: 900;
}

.empty-copy {
  margin-top: 14rpx;
  color: #8c9099;
  font-size: 24rpx;
  text-align: center;
}

.empty-button {
  margin-top: 30rpx;
  height: 76rpx;
  padding: 0 36rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 25rpx;
  font-weight: 800;
  background: #ec2d36;
}

.comment-mask {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: flex-end;
  background: rgba(20, 20, 20, 0.28);
}

.comment-panel {
  width: 100%;
  max-height: 74vh;
  padding: 28rpx 28rpx calc(env(safe-area-inset-bottom) + 24rpx);
  border-radius: 34rpx 34rpx 0 0;
  background: rgba(255, 255, 255, 0.98);
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.comment-title,
.comment-subtitle {
  display: block;
}

.comment-title {
  max-width: 580rpx;
  overflow: hidden;
  color: #17181a;
  font-size: 32rpx;
  font-weight: 900;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.comment-subtitle {
  margin-top: 6rpx;
  color: #92969f;
  font-size: 22rpx;
}

.comment-close {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  color: #6f747d;
  font-size: 36rpx;
  background: #f4f4f6;
}

.comment-list {
  max-height: 44vh;
  margin-top: 20rpx;
}

.comment-row {
  display: flex;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f2;
}

.comment-row:last-child {
  border-bottom: 0;
}

.comment-avatar {
  width: 62rpx;
  height: 62rpx;
  font-size: 23rpx;
  background: linear-gradient(135deg, #ff5962, #df202b);
}

.comment-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 16rpx;
  min-width: 0;
}

.comment-author {
  color: #202226;
  font-size: 25rpx;
  font-weight: 900;
}

.comment-text {
  margin-top: 8rpx;
  color: #30333a;
  font-size: 24rpx;
  line-height: 1.45;
}

.comment-time {
  margin-top: 8rpx;
  color: #a0a4ad;
  font-size: 20rpx;
}

.comment-input-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 20rpx;
}

.comment-input {
  flex: 1;
  height: 72rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  color: #202226;
  font-size: 24rpx;
  background: #f6f6f8;
}

.send-button {
  width: 110rpx;
  height: 72rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 24rpx;
  font-weight: 800;
  background: #ec2d36;
}

.bottom-tabs {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 14;
  display: flex;
  justify-content: space-around;
  min-height: 116rpx;
  padding: 14rpx 18rpx calc(env(safe-area-inset-bottom) + 12rpx);
  background: rgba(243, 246, 248, 0.98);
}

.bottom-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 92rpx;
  min-height: 70rpx;
  padding: 0 22rpx;
  color: #8f949c;
  font-size: 31rpx;
  font-weight: 700;
}

.bottom-tab.active {
  color: #17181a;
  font-size: 36rpx;
  font-weight: 900;
}
</style>
