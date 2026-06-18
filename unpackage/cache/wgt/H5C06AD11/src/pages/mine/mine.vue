<template>
  <view class="mine-page page-shell">
    <view :class="['mine-top', navCollapsed ? 'collapsed' : '']">
      <view class="menu-button" @click="showTodo('侧边菜单')">
        <text></text>
        <text></text>
        <text></text>
      </view>

      <view class="nav-center">
        <view v-if="navCollapsed" class="nav-user">
          <view class="nav-avatar">{{ avatarText }}</view>
          <text>{{ currentUser.name }}</text>
        </view>
        <text v-else class="status-text">+ 添加状态</text>
      </view>

      <view class="nav-actions">
        <button class="plus-button" @click="showTodo('发布状态')">+</button>
        <text class="search-button" @click="openSearch"></text>
        <button class="more-button" @click="showTodo('更多')">⋮</button>
      </view>
    </view>

    <scroll-view class="mine-scroll" scroll-y @scroll="handleMineScroll">
      <view class="hero-section">
        <view class="hero-shade"></view>

        <view class="profile-block">
          <view class="big-avatar">
            <view class="avatar-figure">
              <text>{{ avatarText }}</text>
            </view>
          </view>

          <view class="name-line">
            <text class="profile-name">{{ currentUser.name }}</text>
            <view class="vip-badge">
              <text class="vip-dot"></text>
              <text>VIP·伍</text>
            </view>
          </view>

          <view class="badge-line">
            <text class="gender-mark">♂</text>
            <text>17枚徽章</text>
            <text>{{ studentIdText }}</text>
          </view>

          <view class="profile-stats">
            <view v-for="item in stats" :key="item.label" class="stat-item">
              <text class="stat-value">{{ item.value }}</text>
              <text class="stat-label">{{ item.label }}</text>
            </view>
          </view>
        </view>

        <view class="quick-row">
          <view
            v-for="item in quickActions"
            :key="item.label"
            class="quick-pill"
            @click="handleFeatureClick(item)"
          >
            <view class="quick-symbol">{{ item.icon }}</view>
            <text>{{ item.label }}</text>
          </view>
        </view>
      </view>

      <view class="content-panel">
        <view class="main-tabs">
          <text
            v-for="tab in mainTabs"
            :key="tab"
            :class="['main-tab', activeMainTab === tab ? 'active' : '']"
            @click="activeMainTab = tab"
          >
            {{ tab }}
          </text>
        </view>

        <view v-if="activeMainTab === '音乐'" class="music-section">
          <view class="sub-tabs">
            <view class="sub-left">
              <text class="sub-tab active">近期</text>
              <text class="sub-tab">创建{{ playlistPreview.length }}</text>
              <text class="sub-tab">收藏{{ favoriteSongs.length }}</text>
            </view>
            <view class="sub-actions">
              <text class="mini-icon">▱</text>
              <text class="mini-icon">⋮</text>
            </view>
          </view>

          <view class="library-list">
            <view class="library-row liked-row" @click="openRoute('/pages/favorites/favorites')">
              <view class="liked-cover">
                <text>♥</text>
              </view>
              <view class="library-info">
                <text class="library-title">我喜欢的音乐</text>
                <text class="library-desc">{{ favoriteSongs.length || 160 }}首 · {{ 742 + recentSongs.length }}次播放</text>
              </view>
              <button class="heart-mode" @click.stop="showTodo('心动模式')">♡ 心动模式</button>
            </view>

            <view
              v-for="playlist in playlistRows"
              :key="playlist.id"
              class="library-row"
              @click="openPlaylist(playlist)"
            >
              <view
                :class="['playlist-cover', `cover-${playlist.tone}`]"
              >
                <text>{{ playlist.icon }}</text>
              </view>
              <view class="library-info">
                <text class="library-title">{{ playlist.title }}</text>
                <text class="library-desc">歌单 · {{ playlist.songCount }}首 · {{ currentUser.name }}</text>
              </view>
              <text class="row-more">⋮</text>
            </view>

            <view class="section-split"></view>

            <text class="recent-title">近期收听</text>
            <view
              v-for="(song, index) in recentRows"
              :key="`recent-${song.title}-${song.artist}-${index}`"
              class="library-row song-line"
              @click="playPreviewSong(song, index, recentRows)"
            >
              <view :class="['playlist-cover', `cover-${song.tone}`]">♪</view>
              <view class="library-info">
                <text class="library-title">{{ song.title }}</text>
                <text class="library-desc">歌曲 · {{ song.artist }}</text>
              </view>
              <text class="row-more">⋮</text>
            </view>
          </view>
        </view>

        <view v-else-if="activeMainTab === '播客'" class="empty-panel">
          <view class="empty-row">
            <view class="empty-cover">◷</view>
            <view>
              <text class="empty-title">最近更新</text>
              <text class="empty-copy">暂无更新，收藏播客查看最新单集</text>
            </view>
          </view>
          <view class="empty-row">
            <view class="empty-cover add">+</view>
            <text class="empty-title">添加播客和有声书</text>
          </view>
        </view>

        <view v-else class="note-panel">
          <view class="play-all-row">
            <button class="note-play">▶</button>
            <text>播放全部</text>
            <text class="note-list">☰</text>
          </view>
          <text class="note-empty">笔记为空，分享你的音乐生活吧</text>
          <button class="note-add" @click="showTodo('发布笔记')">+</button>
        </view>
      </view>
    </scroll-view>

    <mini-player />

    <view class="bottom-tabs">
      <view
        v-for="item in bottomTabs"
        :key="item"
        :class="['bottom-tab', item === '我的' ? 'active' : '']"
        @click="handleTabClick(item)"
      >
        <text>{{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getListeningRankFallback, myPlaylists } from '../../common/my-music-data'
import { playSongFromPage } from '../../common/play-service'
import { getCurrentUser, logoutUser } from '../../common/user-db'
import { getFavoriteSongs, getRecentSongs } from '../../common/user-music-store'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      currentUser: {
        name: '同学',
        studentId: '',
        createdAt: ''
      },
      favoriteSongs: [],
      recentSongs: [],
      navCollapsed: false,
      activeMainTab: '音乐',
      mainTabs: ['音乐', '播客', '笔记'],
      bottomTabs: ['首页', '搜索', '笔记', '我的'],
      quickActions: [
        { label: '最近', icon: '◷', route: '/pages/recent/recent' },
        { label: '本地', icon: '▣' },
        { label: '网盘', icon: '☁' },
        { label: '装扮', icon: '◆' }
      ]
    }
  },
  computed: {
    avatarText() {
      return (this.currentUser.name || '同学').slice(0, 1)
    },
    studentIdText() {
      if (this.currentUser.isGuest) {
        return '游客体验'
      }
      return this.currentUser.studentId ? `学号 ${this.currentUser.studentId}` : '云村用户'
    },
    stats() {
      return [
        { label: '关注', value: String(6 + this.recentSongs.length) },
        { label: '粉丝', value: String(Math.max(1, this.favoriteSongs.length)) },
        { label: 'Lv.7', value: '' },
        { label: '小时', value: String(765 + this.recentSongs.length) }
      ]
    },
    fallbackSongs() {
      return getListeningRankFallback()
    },
    recentRows() {
      const list = this.recentSongs.length ? this.recentSongs : this.fallbackSongs
      return list.slice(0, 4)
    },
    playlistPreview() {
      return myPlaylists.slice(0, 6)
    },
    playlistRows() {
      return this.playlistPreview.map((playlist, index) => ({
        ...playlist,
        songCount: String(playlist.songs ? playlist.songs.length + index * 7 : index + 12)
      }))
    }
  },
  onShow() {
    this.loadCurrentUser()
    this.loadMusicProfile()
  },
  methods: {
    handleMineScroll(event) {
      const top = event && event.detail ? Number(event.detail.scrollTop) || 0 : 0
      this.navCollapsed = top > 210
    },
    loadCurrentUser() {
      const user = getCurrentUser()
      if (!user) {
        uni.reLaunch({
          url: '/pages/login/login'
        })
        return
      }
      this.currentUser = user
    },
    loadMusicProfile() {
      this.favoriteSongs = getFavoriteSongs()
      this.recentSongs = getRecentSongs()
    },
    openSearch() {
      uni.reLaunch({
        url: '/pages/search/search'
      })
    },
    openRoute(route) {
      uni.navigateTo({
        url: route
      })
    },
    handleFeatureClick(item) {
      if (item.route) {
        this.openRoute(item.route)
        return
      }
      this.showTodo(item.label)
    },
    openPlaylist(playlist) {
      uni.navigateTo({
        url: `/pages/my-playlist-detail/my-playlist-detail?id=${playlist.id}`
      })
    },
    async playPreviewSong(song, index, queue) {
      await playSongFromPage(song, queue, index)
    },
    showTodo(label) {
      uni.showToast({
        title: `${label}将在后续阶段完善`,
        icon: 'none'
      })
    },
    handleLogout() {
      uni.showModal({
        title: '退出登录',
        content: '退出后会返回登录页，已创建账号和本地数据会保留。',
        confirmText: '退出',
        confirmColor: '#ec2d36',
        success: (res) => {
          if (!res.confirm) {
            return
          }
          logoutUser()
          uni.reLaunch({
            url: '/pages/login/login'
          })
        }
      })
    },
    handleTabClick(item) {
      const routes = {
        首页: '/pages/home/home',
        搜索: '/pages/search/search',
        笔记: '/pages/activity/activity',
        我的: '/pages/mine/mine'
      }
      if (routes[item]) {
        uni.reLaunch({
          url: routes[item]
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background: #f4f7fa;
}

button::after {
  border: 0;
}

.mine-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(var(--status-bar-height) + 18rpx) 28rpx 16rpx;
  color: #fff;
  background: transparent;
  transition: background 0.2s ease, color 0.2s ease;
}

.mine-top.collapsed {
  color: #15171c;
  background: rgba(247, 250, 253, 0.98);
  box-shadow: 0 8rpx 24rpx rgba(16, 22, 31, 0.06);
  backdrop-filter: blur(18rpx);
}

.menu-button {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9rpx;
  width: 58rpx;
  height: 58rpx;
}

.menu-button text {
  display: block;
  width: 42rpx;
  height: 5rpx;
  border-radius: 999rpx;
  background: currentColor;
}

.menu-button text:nth-child(2) {
  width: 34rpx;
}

.nav-center {
  position: absolute;
  left: 170rpx;
  right: 240rpx;
  display: flex;
  justify-content: center;
  min-width: 0;
}

.status-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 27rpx;
}

.nav-user {
  display: flex;
  align-items: center;
  min-width: 0;
  color: #15171c;
  font-size: 28rpx;
  font-weight: 900;
}

.nav-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  margin-right: 10rpx;
  border-radius: 50%;
  color: #ec2d36;
  font-size: 18rpx;
  background: #fde8ea;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.plus-button,
.more-button {
  margin: 0;
  padding: 0;
  color: currentColor;
  background: transparent;
}

.plus-button {
  position: relative;
  width: 54rpx;
  height: 54rpx;
  font-size: 54rpx;
  font-weight: 300;
  line-height: 48rpx;
}

.plus-button::after {
  content: '';
  position: absolute;
  right: 2rpx;
  top: 2rpx;
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #ff3f46;
}

.more-button {
  width: 32rpx;
  height: 54rpx;
  font-size: 46rpx;
  line-height: 44rpx;
}

.search-button {
  position: relative;
  width: 54rpx;
  height: 54rpx;
}

.search-button::before {
  content: '';
  position: absolute;
  left: 4rpx;
  top: 4rpx;
  width: 32rpx;
  height: 32rpx;
  border: 6rpx solid currentColor;
  border-radius: 50%;
}

.search-button::after {
  content: '';
  position: absolute;
  right: 2rpx;
  bottom: 8rpx;
  width: 22rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: currentColor;
  transform: rotate(45deg);
}

.mine-scroll {
  height: 100vh;
  background: #f4f7fa;
}

.hero-section {
  position: relative;
  min-height: 760rpx;
  overflow: hidden;
  padding: calc(var(--status-bar-height) + 116rpx) 30rpx 46rpx;
  color: #fff;
  background:
    radial-gradient(circle at 50% 18%, rgba(120, 60, 42, 0.34), transparent 30%),
    linear-gradient(180deg, #3a160d 0%, #220904 68%, #170603 100%);
}

.hero-shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent 36%),
    radial-gradient(circle at 50% 45%, rgba(255, 95, 80, 0.08), transparent 36%);
}

.profile-block {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  flex-direction: column;
}

.big-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 184rpx;
  height: 184rpx;
  border: 5rpx solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 18rpx 34rpx rgba(0, 0, 0, 0.28);
}

.avatar-figure {
  position: relative;
  width: 150rpx;
  height: 150rpx;
  overflow: hidden;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 39%, #ffd7dc 0 22rpx, transparent 23rpx),
    radial-gradient(ellipse at 50% 82%, #f5b9c1 0 54rpx, transparent 55rpx),
    #fff1f3;
}

.avatar-figure text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(236, 45, 54, 0.34);
  font-size: 48rpx;
  font-weight: 900;
}

.name-line {
  display: flex;
  align-items: center;
  margin-top: 48rpx;
}

.profile-name {
  color: #fff;
  font-size: 44rpx;
  font-weight: 900;
}

.vip-badge {
  display: flex;
  align-items: center;
  margin-left: 16rpx;
  padding: 7rpx 12rpx;
  border-radius: 999rpx;
  color: #e7d2c9;
  font-size: 21rpx;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.14);
}

.vip-dot {
  width: 18rpx;
  height: 18rpx;
  margin-right: 8rpx;
  border-radius: 50%;
  background: radial-gradient(circle, #ff4650 0 35%, #1c1515 40% 100%);
}

.badge-line {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 20rpx;
  color: rgba(255, 255, 255, 0.62);
  font-size: 23rpx;
}

.gender-mark {
  color: #6bb4ff;
  font-weight: 900;
}

.profile-stats {
  display: flex;
  align-items: center;
  gap: 42rpx;
  margin-top: 44rpx;
}

.stat-item {
  display: flex;
  align-items: baseline;
  color: rgba(255, 255, 255, 0.68);
}

.stat-value {
  margin-right: 8rpx;
  color: #fff;
  font-size: 35rpx;
  font-weight: 900;
}

.stat-label {
  font-size: 27rpx;
  font-weight: 700;
}

.quick-row {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 22rpx;
  margin-top: 48rpx;
}

.quick-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 82rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  border-radius: 12rpx;
  color: rgba(255, 255, 255, 0.74);
  font-size: 27rpx;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.09);
  backdrop-filter: blur(18rpx);
}

.quick-symbol {
  margin-right: 10rpx;
  color: rgba(255, 255, 255, 0.85);
  font-size: 27rpx;
}

.content-panel {
  position: relative;
  z-index: 2;
  min-height: 900rpx;
  margin-top: -14rpx;
  padding-bottom: calc(env(safe-area-inset-bottom) + 250rpx);
  overflow: hidden;
  border-radius: 20rpx 20rpx 0 0;
  background: #f4f7fa;
}

.main-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  height: 118rpx;
  border-bottom: 1rpx solid #e8edf3;
  background: #f4f7fa;
}

.main-tab {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #7f8791;
  font-size: 36rpx;
  font-weight: 800;
}

.main-tab.active {
  color: #11151b;
  font-size: 40rpx;
  font-weight: 900;
}

.main-tab.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 14rpx;
  width: 66rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: #11151b;
  transform: translateX(-50%);
}

.music-section {
  background: #f4f7fa;
}

.sub-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 82rpx;
  padding: 0 36rpx;
}

.sub-left,
.sub-actions {
  display: flex;
  align-items: center;
}

.sub-tab {
  margin-right: 48rpx;
  color: #8c939c;
  font-size: 28rpx;
  font-weight: 700;
}

.sub-tab.active {
  color: #11151b;
  font-weight: 900;
}

.mini-icon {
  margin-left: 30rpx;
  color: #9ba2aa;
  font-size: 38rpx;
}

.library-list {
  padding: 10rpx 30rpx 0;
}

.library-row {
  display: flex;
  align-items: center;
  min-height: 132rpx;
}

.liked-row {
  min-height: 148rpx;
}

.liked-cover,
.playlist-cover,
.empty-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 104rpx;
  height: 104rpx;
  border-radius: 10rpx;
  color: #fff;
  font-size: 32rpx;
  font-weight: 900;
}

.liked-cover {
  background:
    radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.92) 0 26rpx, transparent 27rpx),
    linear-gradient(135deg, #61707a, #182029);
}

.library-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  margin-left: 28rpx;
}

.library-title {
  overflow: hidden;
  color: #10141a;
  font-size: 33rpx;
  font-weight: 900;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.library-desc {
  margin-top: 13rpx;
  overflow: hidden;
  color: #8d949d;
  font-size: 25rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.heart-mode {
  flex-shrink: 0;
  height: 62rpx;
  margin: 0;
  padding: 0 24rpx;
  border-radius: 999rpx;
  color: #4f5863;
  font-size: 24rpx;
  line-height: 62rpx;
  background: #eef2f5;
}

.row-more {
  flex-shrink: 0;
  width: 44rpx;
  color: #b0b6bd;
  font-size: 42rpx;
  text-align: right;
}

.cover-red {
  background: linear-gradient(135deg, #ef3f48, #7c1119);
}

.cover-blue {
  background: linear-gradient(135deg, #6298d9, #162a4d);
}

.cover-purple {
  background: linear-gradient(135deg, #9d70ff, #3c1e67);
}

.cover-orange {
  background: linear-gradient(135deg, #ffb65b, #973416);
}

.section-split {
  height: 18rpx;
  margin: 20rpx -30rpx 0;
  background: #eef2f5;
}

.recent-title {
  display: block;
  margin: 28rpx 0 8rpx;
  color: #11151b;
  font-size: 32rpx;
  font-weight: 900;
}

.song-line {
  min-height: 118rpx;
}

.empty-panel,
.note-panel {
  min-height: 620rpx;
  padding: 34rpx 30rpx;
  background: #f4f7fa;
}

.empty-row {
  display: flex;
  align-items: center;
  min-height: 126rpx;
}

.empty-cover {
  color: #18202d;
  background: #e2e7ee;
}

.empty-cover.add {
  color: #8e969f;
  font-size: 54rpx;
}

.empty-title,
.empty-copy {
  display: block;
  margin-left: 26rpx;
}

.empty-title {
  color: #11151b;
  font-size: 32rpx;
  font-weight: 900;
}

.empty-copy {
  margin-top: 10rpx;
  color: #8d949d;
  font-size: 25rpx;
}

.play-all-row {
  display: flex;
  align-items: center;
  color: #737b85;
  font-size: 34rpx;
}

.note-play {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 74rpx;
  height: 74rpx;
  margin: 0 28rpx 0 0;
  padding: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 26rpx;
  background: #ff747c;
}

.note-list {
  margin-left: auto;
  color: #98a0a9;
}

.note-empty {
  display: block;
  margin-top: 190rpx;
  color: #a1a7af;
  font-size: 27rpx;
  text-align: center;
}

.note-add {
  position: absolute;
  right: 54rpx;
  bottom: 250rpx;
  width: 96rpx;
  height: 96rpx;
  margin: 0;
  padding: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 58rpx;
  line-height: 88rpx;
  background: #ff3f46;
  box-shadow: 0 14rpx 34rpx rgba(255, 63, 70, 0.34);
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
  background: rgba(244, 247, 250, 0.98);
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
