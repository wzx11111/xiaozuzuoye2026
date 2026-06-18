<template>
  <view class="home-page page-shell">
    <view class="home-top">
      <view class="menu-button" @click="showTodo('侧边菜单')">
        <text></text>
        <text></text>
        <text></text>
      </view>

      <scroll-view class="channel-scroll" scroll-x :show-scrollbar="false">
        <view
          v-for="tab in channels"
          :key="tab"
          :class="['channel-item', activeTab === tab ? 'active' : '']"
          @click="switchChannel(tab)"
        >
          <text>{{ tab }}</text>
        </view>
      </scroll-view>

      <text class="search-button" @click="openSearch"></text>
    </view>

    <scroll-view class="home-content" scroll-y>
      <view v-if="activeTab === '推荐'" class="recommend-page">
        <scroll-view class="feature-rail" scroll-x :show-scrollbar="false">
          <view
            v-for="card in featureCards"
            :key="card.title"
            class="feature-card"
            :style="{ backgroundImage: `url(${card.cover})` }"
            @click="handleFeatureCard(card)"
          >
            <view class="feature-mask"></view>
            <view class="feature-label">
              <text class="feature-icon">{{ card.icon }}</text>
              <text>{{ card.title }}</text>
            </view>
            <text class="feature-copy">{{ card.copy }}</text>
            <text class="feature-play">▶</text>
          </view>
        </scroll-view>

        <view class="song-section">
          <text class="section-title">猜你喜欢的「华语」好歌</text>
          <view class="song-stack">
            <view
              v-for="(song, index) in classicSongs"
              :key="`classic-${song.title}-${index}`"
              class="song-row"
              @click="playSelectedSong(song, index, classicSongs)"
            >
              <view
                :class="['song-cover', `cover-${song.tone}`]"
                :style="song.cover ? { backgroundImage: `url(${song.cover})` } : {}"
              >
                <text v-if="!song.cover">♪</text>
              </view>
              <view class="song-meta">
                <text class="song-name">{{ song.title }}</text>
                <view class="song-desc">
                  <text class="song-badge">{{ song.badge }}</text>
                  <text>{{ song.artist }}</text>
                </view>
              </view>
              <button class="play-button" @click.stop="playSelectedSong(song, index, classicSongs)">
                ▶
              </button>
            </view>
          </view>
        </view>

        <view class="section-head">
          <text class="section-title">推荐歌单</text>
          <text class="section-arrow">›</text>
        </view>
        <scroll-view class="playlist-rail" scroll-x :show-scrollbar="false">
          <view
            v-for="playlist in playlistCards"
            :key="playlist.id"
            class="playlist-item"
            @click="openPlaylist(playlist)"
          >
            <view
              class="playlist-cover"
              :style="{ backgroundImage: `url(${playlist.cover})` }"
            >
              <text class="playlist-tag">{{ playlist.tag }}</text>
              <text class="playlist-play">▶</text>
            </view>
            <text class="playlist-title">{{ playlist.title }}</text>
          </view>
        </scroll-view>

        <view class="section-head compact-head">
          <text class="section-title">最近常听</text>
        </view>
        <view class="recent-grid">
          <view
            v-for="card in recentCards"
            :key="card.title"
            class="recent-card"
            :style="{ backgroundImage: `url(${card.cover})` }"
            @click="openPlaylist(card)"
          >
            <view class="recent-mask"></view>
            <text class="recent-kicker">{{ card.kicker }}</text>
            <text class="recent-title">{{ card.title }}</text>
          </view>
        </view>

        <view class="song-section like-section">
          <text class="section-title">根据你喜爱的歌曲推荐</text>
          <view class="song-stack">
            <view
              v-for="(song, index) in likedSongs"
              :key="`liked-${song.title}-${index}`"
              class="song-row"
              @click="playSelectedSong(song, index, likedSongs)"
            >
              <view
                :class="['song-cover', `cover-${song.tone}`]"
                :style="song.cover ? { backgroundImage: `url(${song.cover})` } : {}"
              >
                <text v-if="!song.cover">♪</text>
              </view>
              <view class="song-meta">
                <text class="song-name">{{ song.title }}</text>
                <view class="song-desc">
                  <text class="song-badge hot">{{ song.badge }}</text>
                  <text>{{ song.artist }}</text>
                </view>
              </view>
              <button class="play-button" @click.stop="playSelectedSong(song, index, likedSongs)">
                ▶
              </button>
            </view>
          </view>
        </view>

        <view class="section-head">
          <text class="section-title">{{ displayName }}的雷达歌单</text>
          <text class="section-arrow">›</text>
        </view>
        <scroll-view class="radar-rail" scroll-x :show-scrollbar="false">
          <view
            v-for="card in radarCards"
            :key="card.title"
            class="radar-card"
            :style="{ backgroundImage: `url(${card.cover})` }"
            @click="openPlaylist(card)"
          >
            <view class="radar-shade"></view>
            <text class="radar-count">♡ {{ card.count }}</text>
            <text class="radar-title">{{ card.title }}</text>
            <text class="radar-play">▶</text>
          </view>
        </scroll-view>

        <view class="section-head trend-heading">
          <text class="section-title">每周新热趋势</text>
          <text class="section-arrow">›</text>
        </view>
        <scroll-view class="trend-rail" scroll-x :show-scrollbar="false">
          <view
            v-for="card in weeklyTrendCards"
            :key="card.title"
            class="trend-card"
            :style="{ backgroundImage: `url(${card.cover})` }"
            @click="openPlaylist(card)"
          >
            <view class="trend-mask"></view>
            <text class="trend-count">♬ {{ card.count }}</text>
            <text class="trend-label">{{ card.label }}</text>
            <text class="trend-title">{{ card.title }}</text>
            <text class="trend-play">▶</text>
          </view>
        </scroll-view>

        <view class="song-section vip-song-section">
          <view class="vip-section-title">
            <text class="section-title">黑胶 VIP 专属好歌</text>
            <text class="section-arrow">›</text>
          </view>
          <view class="song-stack">
            <view
              v-for="(song, index) in vipSongs"
              :key="`vip-${song.title}-${index}`"
              class="song-row"
              @click="playSelectedSong(song, index, vipSongs)"
            >
              <view
                :class="['song-cover', `cover-${song.tone}`]"
                :style="song.cover ? { backgroundImage: `url(${song.cover})` } : {}"
              >
                <text v-if="!song.cover">♪</text>
              </view>
              <view class="song-meta">
                <text class="song-name">{{ song.title }}</text>
                <view class="song-desc">
                  <text class="song-badge vip">{{ song.badge }}</text>
                  <text>{{ song.artist }}</text>
                </view>
              </view>
              <button class="play-button" @click.stop="playSelectedSong(song, index, vipSongs)">
                ▶
              </button>
            </view>
          </view>
        </view>
      </view>

      <view v-else-if="activeTab === '音乐'" class="music-page">
        <view
          class="music-banner"
          :style="{ backgroundImage: 'url(/static/search/channels/concert.jpg)' }"
          @click="openPlaylist(playlists[0])"
        >
          <view class="music-banner-mask"></view>
          <view class="music-banner-copy">
            <text class="music-banner-title">中文说唱音乐奖 · 5月盘点</text>
            <text class="music-banner-subtitle">一起揭晓五月瞩目热单与必听佳作</text>
          </view>
          <text class="music-banner-tag">独家策划</text>
          <view class="banner-dots">
            <text class="active"></text>
            <text></text>
            <text></text>
            <text></text>
          </view>
        </view>

        <view class="music-category-grid">
          <view
            v-for="item in musicCategories"
            :key="item.label"
            class="music-category"
            @click="handleMusicCategory(item)"
          >
            <text class="category-icon">{{ item.icon }}</text>
            <text>{{ item.label }}</text>
          </view>
        </view>

        <view class="section-head music-section-head">
          <text class="section-title">甄选歌单</text>
          <text class="section-arrow">›</text>
        </view>
        <scroll-view class="music-playlist-rail" scroll-x :show-scrollbar="false">
          <view
            v-for="playlist in musicPlaylistCards"
            :key="`music-${playlist.id}`"
            class="music-playlist-item"
            @click="openPlaylist(playlist)"
          >
            <view
              class="music-playlist-cover"
              :style="{ backgroundImage: `url(${playlist.cover})` }"
            >
              <text class="music-play-count">♬ {{ playlist.count }}</text>
              <text class="music-card-play">▶</text>
            </view>
            <text class="music-playlist-title">{{ playlist.title }}</text>
          </view>
        </scroll-view>

        <view class="song-section album-section">
          <view class="vip-section-title">
            <text class="section-title">新歌新碟</text>
            <text class="section-arrow">›</text>
          </view>
          <view class="song-stack">
            <view
              v-for="(song, index) in albumSongs"
              :key="`album-${song.title}-${index}`"
              class="song-row"
              @click="playSelectedSong(song, index, albumSongs)"
            >
              <view
                :class="['song-cover', `cover-${song.tone}`]"
                :style="song.cover ? { backgroundImage: `url(${song.cover})` } : {}"
              >
                <text v-if="!song.cover">♪</text>
              </view>
              <view class="song-meta">
                <text class="song-name">{{ song.title }}</text>
                <view class="song-desc">
                  <text class="song-badge">{{ song.badge }}</text>
                  <text>{{ song.artist }}</text>
                </view>
              </view>
              <button class="play-button" @click.stop="playSelectedSong(song, index, albumSongs)">
                ▶
              </button>
            </view>
          </view>
        </view>

        <view class="section-head music-block-head">
          <text class="section-title">排行榜</text>
          <text class="section-arrow">›</text>
        </view>
        <scroll-view class="square-rail" scroll-x :show-scrollbar="false">
          <view v-for="card in rankingCards" :key="card.title" class="square-item">
            <view :class="['ranking-cover', `ranking-${card.tone}`]">
              <text class="ranking-title">{{ card.title }}</text>
              <text class="ranking-play">▶</text>
            </view>
            <text class="square-copy">{{ card.copy }}</text>
          </view>
        </scroll-view>

        <view class="section-head music-block-head">
          <text class="section-title">数字专辑</text>
          <text class="section-arrow">›</text>
        </view>
        <scroll-view class="square-rail" scroll-x :show-scrollbar="false">
          <view v-for="album in digitalAlbums" :key="album.title" class="square-item">
            <image class="square-cover" :src="album.cover" mode="aspectFill" />
            <text class="album-name">{{ album.title }}</text>
            <text class="album-artist">{{ album.artist }}</text>
            <text class="album-price">{{ album.price }}</text>
          </view>
        </scroll-view>
      </view>

      <view v-else-if="activeTab === '播客'" class="podcast-page channel-page">
        <scroll-view class="quick-chip-rail" scroll-x :show-scrollbar="false">
          <view v-for="item in podcastQuickLinks" :key="item" class="quick-chip">{{ item }}</view>
        </scroll-view>

        <scroll-view class="podcast-spotlight-rail" scroll-x :show-scrollbar="false">
          <view v-for="card in podcastSpotlights" :key="card.title" class="podcast-spotlight">
            <image class="spotlight-cover" :src="card.cover" mode="aspectFill" />
            <view class="spotlight-copy">
              <text class="spotlight-title">{{ card.title }}</text>
              <text class="spotlight-count">{{ card.count }}</text>
              <text class="spotlight-desc">{{ card.desc }}</text>
            </view>
            <text class="round-play">▶</text>
          </view>
        </scroll-view>

        <scroll-view class="podcast-category-rail" scroll-x :show-scrollbar="false">
          <text v-for="item in podcastCategories" :key="item" :class="['podcast-category', item === '私人播客' ? 'active' : '']">{{ item }}</text>
        </scroll-view>

        <view class="section-head podcast-heading">
          <text class="section-title">为你推荐的专属播客</text>
          <text class="interest-link">兴趣定制</text>
        </view>
        <view class="media-grid">
          <view v-for="card in podcastRecommend" :key="card.title" class="media-grid-item">
            <image class="media-grid-cover" :src="card.cover" mode="aspectFill" />
            <text class="media-tag">{{ card.tag }}</text>
            <text class="media-title">{{ card.title }}</text>
          </view>
        </view>

        <template v-for="section in podcastSections" :key="section.title">
          <view class="section-head media-section-head"><text class="section-title">{{ section.title }}</text></view>
          <view class="media-grid">
            <view v-for="card in section.items" :key="card.title" class="media-grid-item">
              <view class="media-cover-wrap">
                <image class="media-grid-cover" :src="card.cover" mode="aspectFill" />
                <text class="media-count">♬ {{ card.count }}</text>
              </view>
              <text class="media-title two-line">{{ card.title }}</text>
            </view>
          </view>
        </template>
      </view>

      <view v-else-if="activeTab === '听书'" class="book-page channel-page">
        <view class="book-member-banner">
          <view><text class="member-title">Hi, 邀你畅听万本会员好书</text><text class="member-sub">畅享4项有声书权益</text></view>
          <text class="member-price">首月仅2元</text>
        </view>

        <scroll-view class="book-entry-rail" scroll-x :show-scrollbar="false">
          <view v-for="entry in bookEntries" :key="entry.label" class="book-entry">
            <text class="book-entry-icon">{{ entry.icon }}</text><text>{{ entry.label }}</text>
          </view>
        </scroll-view>

        <view class="book-rank-tabs">
          <text v-for="(tab, index) in bookRankTabs" :key="tab" :class="index === 0 ? 'active' : ''">{{ tab }}</text>
          <text class="book-more">更多›</text>
        </view>
        <view class="book-list">
          <view v-for="(book, index) in rankedBooks" :key="book.title" class="book-row">
            <image class="book-cover" :src="book.cover" mode="aspectFill" />
            <text class="book-rank">{{ index + 1 }}</text>
            <view class="book-meta"><text class="book-title">{{ book.title }}</text><text class="book-desc">{{ book.desc }}</text><text class="book-info">{{ book.tag }} · {{ book.plays }}</text></view>
            <text class="book-play">▶</text>
          </view>
        </view>

        <view class="section-head book-new-heading"><text class="section-title">新人都爱听</text></view>
        <scroll-view class="square-rail" scroll-x :show-scrollbar="false">
          <view v-for="book in newcomerBooks" :key="book.title" class="square-item">
            <view class="media-cover-wrap"><image class="square-cover" :src="book.cover" mode="aspectFill" /><text class="media-count">♬ {{ book.count }}</text></view>
            <text class="square-copy">{{ book.title }}</text>
          </view>
        </scroll-view>
      </view>

      <view v-else class="placeholder-page">
        <view class="placeholder-panel">
          <text class="placeholder-title">{{ activeTab }}</text>
          <text class="placeholder-copy">这个频道会在后续阶段按截图继续完善。</text>
        </view>
      </view>
    </scroll-view>

    <mini-player />

    <view class="bottom-tabs">
      <view
        v-for="item in bottomTabs"
        :key="item"
        :class="['bottom-tab', item === '首页' ? 'active' : '']"
        @click="handleTabClick(item)"
      >
        <text>{{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import {
  dailySongs,
  newSongs,
  playlists
} from '../../common/music-data'
import { playSongFromPage } from '../../common/play-service'
import { getPlayerState } from '../../common/player-store'
import { getCurrentUser } from '../../common/user-db'
import MiniPlayer from '../../components/mini-player/mini-player.vue'

const coverPool = [
  '/static/activity/notes/note-night.jpg',
  '/static/activity/notes/note-quote.jpg',
  '/static/activity/notes/note-girl.jpg',
  '/static/activity/notes/note-road.jpg',
  '/static/activity/notes/note-live.jpg',
  '/static/search/channels/vinyl.jpg',
  '/static/search/channels/concert.jpg',
  '/static/search/channels/sad.jpg'
]

const withCover = (song, cover, badge) => ({
  ...song,
  cover,
  badge: badge || song.badge
})

export default {
  components: {
    MiniPlayer
  },
  data() {
    return {
      displayName: '同学',
      activeTab: '推荐',
      channels: ['领福利', '心动', '推荐', '音乐', '播客', '听书', '午夜飞行'],
      bottomTabs: ['首页', '搜索', '笔记', '我的'],
      playerState: getPlayerState(),
      playlists,
      musicCategories: [
        { label: '排行榜', icon: '100', action: 'rank' },
        { label: '歌单', icon: '♫', action: 'playlist' },
        { label: '华语', icon: '中' },
        { label: '原创', icon: '创' },
        { label: 'VIP', icon: 'VIP' },
        { label: '情歌', icon: '♡' },
        { label: '经典', icon: '▣' },
        { label: 'OST', icon: '▶' }
      ],
      featureCards: [
        {
          title: '每日推荐',
          copy: '今日限定好歌推荐',
          icon: '日',
          type: 'daily',
          cover: '/static/search/channels/concert.jpg'
        },
        {
          title: '国风日推',
          copy: '你喜欢的国风歌曲',
          icon: '国',
          type: 'playlist',
          cover: '/static/search/channels/cantonese.jpg'
        },
        {
          title: '歌单推荐',
          copy: '把烦恼留在音乐里',
          icon: '♫',
          type: 'playlist',
          cover: '/static/activity/notes/note-road.jpg'
        }
      ],
      recentCards: [
        { id: 'commute-hits', kicker: '2026火遍全网', title: '热歌精选', cover: '/static/activity/notes/note-girl.jpg' },
        { id: 'late-night-cure', kicker: '♥ 红心歌单', title: '好时光', cover: '/static/search/channels/sad.jpg' },
        { id: 'focus-instrumental', kicker: 'KTV', title: '想你的夜', cover: '/static/search/channels/road.jpg' }
      ],
      rankingCards: [
        { title: '热歌榜', copy: '玻璃、海屿你、两难', tone: 'red' },
        { title: '全球说唱榜', copy: 'Make Them Know、Janice', tone: 'blue' },
        { title: '全民热推榜', copy: '粗糙、紫钗缘、挽红纱', tone: 'purple' },
        { title: '新歌榜', copy: '安静、雨后的风', tone: 'indigo' }
      ],
      digitalAlbums: [
        { title: 'QUINTESSENCE', artist: 'TAEYANG', price: '¥30', cover: '/static/search/channels/vinyl.jpg' },
        { title: 'Ascend-', artist: 'ZEROBASEONE', price: '¥20', cover: '/static/search/channels/desk.jpg' },
        { title: '一个人的游戏', artist: '西藏病人', price: '¥22', cover: '/static/activity/notes/note-quote.jpg' },
        { title: 'MOONLIGHT', artist: 'ITZY', price: '¥25', cover: '/static/search/channels/sad.jpg' }
      ],
      podcastQuickLinks: ['我的播客', '全部分类', '排行榜', '音乐百科'],
      podcastCategories: ['极速递', '人间剧场', '私人播客', '情感赫兹', '真实故事'],
      podcastSpotlights: [
        { title: '那些年（烟嗓版）', count: '128.3万次播放', desc: '互相喜欢也会错过', cover: '/static/activity/notes/note-road.jpg' },
        { title: '夜航电台', count: '86.9万次播放', desc: '晚风会记得你的声音', cover: '/static/activity/notes/note-night.jpg' }
      ],
      podcastRecommend: [
        { title: '2025抖音精选热门歌曲', tag: 'remix', cover: '/static/activity/notes/note-girl.jpg' },
        { title: '误闯天家 劝余放下手中', tag: 'DJ舞曲', cover: '/static/search/channels/band.jpg' },
        { title: '热门歌曲（小笨iiu7）', tag: '歌曲翻唱', cover: '/static/activity/notes/note-live.jpg' },
        { title: 'u伤 快手热门原声', tag: '歌曲翻唱', cover: '/static/activity/notes/note-desk.jpg' },
        { title: '一首歌，一个故事', tag: '收听更新', cover: '/static/activity/notes/note-quote.jpg' },
        { title: '灵气复苏 潮涌高燃异界', tag: '悬疑脑洞', cover: '/static/search/channels/concert.jpg' }
      ],
      podcastSections: [
        {
          title: '你常听的「电音」',
          items: [
            { title: 'DJ陆羽 感受音乐的魅力', count: '2390.3万', cover: '/static/search/channels/dj.jpg' },
            { title: '2026抖音热歌DJ排行榜', count: '1292.3万', cover: '/static/search/channels/vinyl.jpg' },
            { title: 'DJ阿东 音乐频道', count: '3311.5万', cover: '/static/search/channels/concert.jpg' }
          ]
        },
        {
          title: '你喜欢的「创作翻唱」',
          items: [
            { title: 'DL小任好困（官方）', count: '3837.9万', cover: '/static/activity/notes/note-live.jpg' },
            { title: '岁月如歌', count: '9.3亿', cover: '/static/search/channels/road.jpg' },
            { title: '快手热门音乐 永恒', count: '596.3万', cover: '/static/search/channels/band.jpg' }
          ]
        }
      ],
      bookEntries: [
        { icon: '100', label: '排行榜' },
        { icon: '▦', label: '全部分类' },
        { icon: '▣', label: '奇想剧场' },
        { icon: '♥', label: '浪漫言情' }
      ],
      bookRankTabs: ['推荐榜', '免费榜', '新品榜', 'VIP榜'],
      rankedBooks: [
        { title: '光阴之外｜耳根同名动漫', desc: '玄幻仙侠霸榜神作', tag: '限免 9.6', plays: '6279万次播放', cover: '/static/search/channels/concert.jpg' },
        { title: '掌控欲｜1V1双洁&高甜CP', desc: '西装暴徒疯批大佬', tag: '限免 9.4', plays: '3810万次播放', cover: '/static/activity/notes/note-live.jpg' },
        { title: '逻辑思维训练', desc: '逻辑是一切思考的基础', tag: '9.2 成长励志', plays: '58万次播放', cover: '/static/activity/notes/note-list.jpg' }
      ],
      newcomerBooks: [
        { title: '不良人｜热血江湖', count: '1亿', cover: '/static/search/channels/cantonese.jpg' },
        { title: '北派盗墓笔记', count: '12亿', cover: '/static/search/channels/vinyl.jpg' },
        { title: '灵境行者', count: '1亿', cover: '/static/search/channels/concert.jpg' },
        { title: '大奉打更人', count: '9.6亿', cover: '/static/search/channels/band.jpg' }
      ]
    }
  },
  computed: {
    classicSongs() {
      return [
        withCover(dailySongs[7], coverPool[1], '超42%人收藏'),
        withCover(playlists[3].songs[2], coverPool[6], '超79%人播放'),
        withCover(playlists[2].songs[0], coverPool[3], 'VIP')
      ]
    },
    likedSongs() {
      return [
        withCover(newSongs[4], coverPool[5], '悲伤时都在听'),
        withCover(newSongs[1], coverPool[2], '超76%人播放'),
        withCover(playlists[0].songs[9], coverPool[7], 'SQ')
      ]
    },
    playlistCards() {
      return playlists.slice(0, 5).map((playlist, index) => ({
        ...playlist,
        cover: coverPool[(index + 2) % coverPool.length],
        title: [
          '160首全网热榜热歌推荐',
          '一人一首封神作｜乐坛经典精选',
          '薛之谦｜少了一些天分',
          '通勤随身听｜下班释放心情',
          '华语情怀｜愿岁月皆静好'
        ][index] || playlist.title
      }))
    },
    radarCards() {
      return playlists.slice(0, 4).map((playlist, index) => ({
        ...playlist,
        cover: coverPool[index % coverPool.length],
        count: ['246.0亿', '6.9亿', '8.3亿', '3.4亿'][index],
        title: ['华语新歌雷达', '想你的夜晚', '深夜循环雷达', '新热趋势'][index] || playlist.title
      }))
    },
    weeklyTrendCards() {
      return playlists.slice(0, 4).map((playlist, index) => ({
        ...playlist,
        cover: coverPool[(index + 4) % coverPool.length],
        count: ['3.4亿', '3446万', '3204万', '18.9万'][index],
        label: ['新歌雷达', '华语 TREND', '影视 TREND', '毕业季 BGM'][index],
        title: [
          '韩红新歌快递请查收',
          '华语流行趋势｜本周热歌',
          '影视热歌趋势｜高能旋律',
          '六月的蝉鸣替我说再见'
        ][index]
      }))
    },
    vipSongs() {
      return [
        withCover(playlists[0].songs[6], coverPool[5], '超75%人播放'),
        withCover(playlists[3].songs[9], coverPool[4], 'Hi-Res'),
        withCover(playlists[2].songs[6], coverPool[1], 'VIP')
      ]
    },
    musicPlaylistCards() {
      return playlists.slice(0, 5).map((playlist, index) => ({
        ...playlist,
        cover: coverPool[(index + 3) % coverPool.length],
        title: [
          '毕业季 BGM｜六月的蝉鸣替我说再见',
          '通勤随身听｜上班下班释放压力',
          '华语情怀｜愿岁月皆静好',
          '经典流行｜一开口就是回忆',
          '影视原声｜旋律里的故事'
        ][index] || playlist.title
      }))
    },
    albumSongs() {
      return [
        withCover(newSongs[0], coverPool[0], '新歌'),
        withCover(newSongs[3], coverPool[2], '首发'),
        withCover(dailySongs[4], coverPool[4], 'Hi-Res'),
        withCover(playlists[0].songs[1], coverPool[6], '经典')
      ]
    }
  },
  onLoad(query) {
    if (query && query.tab && this.channels.includes(decodeURIComponent(query.tab))) {
      this.activeTab = decodeURIComponent(query.tab)
    }
  },
  onShow() {
    this.loadCurrentUser()
    this.playerState = getPlayerState()
  },
  methods: {
    loadCurrentUser() {
      const user = getCurrentUser()
      if (user && user.name) {
        this.displayName = user.name
      }
    },
    switchChannel(tab) {
      this.activeTab = tab
    },
    openSearch() {
      uni.reLaunch({
        url: '/pages/search/search'
      })
    },
    handleFeatureCard(card) {
      if (card.type === 'daily') {
        uni.navigateTo({ url: '/pages/daily/daily' })
        return
      }
      if (card.type === 'heart') {
        this.activeTab = '心动'
        return
      }
      if (card.type === 'playlist') {
        this.openPlaylist(this.playlists[0])
        return
      }
      uni.navigateTo({ url: '/pages/fm/fm' })
    },
    handleMusicCategory(item) {
      if (item.action === 'playlist') {
        this.openPlaylist(this.playlists[0])
        return
      }
      if (item.action === 'rank') {
        uni.navigateTo({
          url: '/pages/listening-rank/listening-rank'
        })
        return
      }
      this.showTodo(item.label)
    },
    openPlaylist(playlist) {
      uni.navigateTo({
        url: `/pages/playlist-detail/playlist-detail?id=${playlist.id}`
      })
    },
    async playSelectedSong(song, index, queue) {
      this.playerState = await playSongFromPage(song, queue, index)
    },
    showTodo(label) {
      uni.showToast({
        title: `${label}将在后续阶段完善`,
        icon: 'none'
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
.home-page {
  min-height: 100vh;
  background: #f3f6fa;
  color: #12151b;
}

button::after {
  border: 0;
}

.home-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 24;
  display: flex;
  align-items: center;
  padding: calc(var(--status-bar-height) + 18rpx) 28rpx 14rpx;
  background: rgba(243, 246, 250, 0.97);
  backdrop-filter: blur(18rpx);
}

.menu-button {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9rpx;
  flex-shrink: 0;
  width: 58rpx;
  height: 58rpx;
}

.menu-button text {
  display: block;
  width: 42rpx;
  height: 5rpx;
  border-radius: 999rpx;
  background: #11151b;
}

.menu-button text:nth-child(2) {
  width: 34rpx;
}

.channel-scroll {
  flex: 1;
  min-width: 0;
  margin: 0 20rpx;
  white-space: nowrap;
}

.channel-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  margin-right: 30rpx;
  color: #838a94;
  font-size: 34rpx;
  font-weight: 800;
  vertical-align: top;
}

.channel-item.active {
  color: #11151b;
  font-size: 38rpx;
  font-weight: 900;
}

.channel-item.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -2rpx;
  width: 72rpx;
  height: 7rpx;
  border-radius: 999rpx;
  background: #11151b;
  transform: translateX(-50%);
}

.search-button {
  position: relative;
  flex-shrink: 0;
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
  border: 6rpx solid #11151b;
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
  background: #11151b;
  transform: rotate(45deg);
}

.home-content {
  box-sizing: border-box;
  height: 100vh;
  padding: calc(var(--status-bar-height) + 122rpx) 0
    calc(env(safe-area-inset-bottom) + 250rpx);
}

.recommend-page {
  padding-bottom: 40rpx;
}

.feature-rail,
.playlist-rail,
.radar-rail,
.trend-rail {
  width: 100%;
  white-space: nowrap;
}

.feature-card {
  position: relative;
  display: inline-block;
  width: 286rpx;
  height: 358rpx;
  margin-left: 28rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background-position: center;
  background-size: cover;
  color: #fff;
  vertical-align: top;
}

.feature-card:last-child,
.playlist-item:last-child,
.radar-card:last-child {
  margin-right: 28rpx;
}

.feature-mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0.2), transparent 40%),
    linear-gradient(0deg, rgba(0, 0, 0, 0.68), transparent 50%);
}

.feature-label {
  position: absolute;
  left: 18rpx;
  top: 18rpx;
  display: flex;
  align-items: center;
  font-size: 31rpx;
  font-weight: 900;
}

.feature-icon {
  margin-right: 10rpx;
  font-size: 30rpx;
}

.feature-copy {
  position: absolute;
  left: 24rpx;
  right: 20rpx;
  bottom: 28rpx;
  overflow: hidden;
  font-size: 27rpx;
  font-weight: 900;
  line-height: 1.35;
  white-space: normal;
}

.feature-play {
  position: absolute;
  right: 24rpx;
  bottom: 106rpx;
  font-size: 42rpx;
  text-shadow: 0 6rpx 14rpx rgba(0, 0, 0, 0.28);
}

.song-section {
  margin-top: 72rpx;
  padding: 0 30rpx;
}

.like-section {
  margin-top: 78rpx;
}

.section-head {
  display: flex;
  align-items: center;
  margin: 74rpx 30rpx 22rpx;
}

.section-title {
  color: #11151b;
  font-size: 36rpx;
  font-weight: 900;
}

.section-arrow {
  margin-left: 8rpx;
  color: #11151b;
  font-size: 48rpx;
  font-weight: 800;
  line-height: 1;
}

.song-stack {
  margin-top: 22rpx;
}

.song-row {
  display: flex;
  align-items: center;
  min-height: 122rpx;
}

.song-cover {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 100rpx;
  height: 100rpx;
  overflow: hidden;
  border-radius: 8rpx;
  color: #fff;
  background-position: center;
  background-size: cover;
  font-size: 28rpx;
  font-weight: 900;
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

.song-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  margin-left: 28rpx;
}

.song-name {
  overflow: hidden;
  color: #11151b;
  font-size: 32rpx;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.song-desc {
  display: flex;
  align-items: center;
  min-width: 0;
  margin-top: 10rpx;
  overflow: hidden;
  color: #8c939c;
  font-size: 24rpx;
  white-space: nowrap;
}

.song-badge {
  flex-shrink: 0;
  margin-right: 10rpx;
  padding: 3rpx 8rpx;
  border-radius: 4rpx;
  color: #ec2d36;
  font-size: 22rpx;
  background: #ffe6e9;
}

.song-badge.hot {
  color: #ef3f48;
}

.play-button {
  flex-shrink: 0;
  width: 70rpx;
  height: 70rpx;
  margin: 0;
  padding: 0;
  color: #4b5260;
  font-size: 36rpx;
  line-height: 70rpx;
  background: transparent;
}

.playlist-item {
  display: inline-block;
  width: 276rpx;
  margin-left: 28rpx;
  vertical-align: top;
}

.playlist-cover {
  position: relative;
  width: 276rpx;
  height: 292rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background-position: center;
  background-size: cover;
}

.playlist-cover::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 45%, rgba(0, 0, 0, 0.28));
}

.playlist-tag {
  position: absolute;
  left: 14rpx;
  bottom: 16rpx;
  z-index: 1;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  color: #4a3420;
  font-size: 22rpx;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.9);
}

.playlist-play {
  position: absolute;
  right: 18rpx;
  bottom: 20rpx;
  z-index: 1;
  color: #fff;
  font-size: 42rpx;
}

.playlist-title {
  display: block;
  margin-top: 16rpx;
  color: #11151b;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
}

.radar-card {
  position: relative;
  display: inline-block;
  width: 300rpx;
  height: 230rpx;
  margin-left: 28rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background-position: center;
  background-size: cover;
  color: #fff;
  vertical-align: top;
}

.radar-shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0.18), transparent 38%),
    linear-gradient(0deg, rgba(0, 0, 0, 0.62), transparent 62%);
}

.radar-count {
  position: absolute;
  left: 16rpx;
  top: 14rpx;
  z-index: 1;
  font-size: 24rpx;
  font-weight: 900;
}

.radar-title {
  position: absolute;
  left: 20rpx;
  right: 70rpx;
  bottom: 24rpx;
  z-index: 1;
  overflow: hidden;
  font-size: 31rpx;
  font-weight: 900;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.radar-play {
  position: absolute;
  right: 18rpx;
  bottom: 22rpx;
  z-index: 1;
  font-size: 38rpx;
}

.trend-heading {
  margin-top: 82rpx;
}

.trend-card {
  position: relative;
  display: inline-block;
  width: 300rpx;
  height: 300rpx;
  margin-left: 28rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background-position: center;
  background-size: cover;
  color: #fff;
  vertical-align: top;
}

.trend-card:last-child {
  margin-right: 28rpx;
}

.trend-mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0.22), transparent 42%),
    linear-gradient(0deg, rgba(0, 0, 0, 0.7), transparent 58%);
}

.trend-count,
.trend-label,
.trend-title,
.trend-play {
  position: absolute;
  z-index: 1;
}

.trend-count {
  left: 16rpx;
  top: 14rpx;
  font-size: 23rpx;
  font-weight: 900;
}

.trend-label {
  left: 18rpx;
  bottom: 78rpx;
  font-size: 30rpx;
  font-weight: 900;
}

.trend-title {
  left: 18rpx;
  right: 48rpx;
  bottom: 24rpx;
  overflow: hidden;
  font-size: 24rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trend-play {
  right: 16rpx;
  bottom: 72rpx;
  font-size: 38rpx;
}

.vip-song-section {
  margin-top: 82rpx;
  padding-bottom: 30rpx;
}

.vip-section-title {
  display: flex;
  align-items: center;
}

.song-badge.vip {
  color: #c63a49;
  border: 1rpx solid rgba(198, 58, 73, 0.28);
  background: rgba(255, 242, 244, 0.8);
}

.compact-head {
  margin-top: 72rpx;
}

.recent-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20rpx;
  padding: 0 30rpx;
}

.recent-card {
  position: relative;
  height: 176rpx;
  overflow: hidden;
  border-radius: 10rpx;
  color: #fff;
  background-position: center;
  background-size: cover;
}

.recent-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.08));
}

.recent-kicker,
.recent-title {
  position: absolute;
  z-index: 1;
  left: 14rpx;
  right: 10rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-kicker {
  top: 16rpx;
  font-size: 23rpx;
  font-weight: 900;
}

.recent-title {
  bottom: 14rpx;
  font-size: 26rpx;
  font-weight: 800;
}

.music-page {
  padding: 0 0 40rpx;
}

.music-banner {
  position: relative;
  height: 382rpx;
  margin: 10rpx 30rpx 0;
  overflow: hidden;
  border-radius: 12rpx;
  background-position: center;
  background-size: cover;
}

.music-banner-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(255, 70, 20, 0.94), rgba(247, 60, 12, 0.74));
}

.music-banner-copy {
  position: absolute;
  left: 42rpx;
  right: 36rpx;
  top: 90rpx;
  z-index: 1;
  display: flex;
  flex-direction: column;
  color: #fff;
}

.music-banner-title {
  font-size: 48rpx;
  font-weight: 900;
  line-height: 1.2;
}

.music-banner-subtitle {
  margin-top: 24rpx;
  color: rgba(255, 255, 255, 0.78);
  font-size: 25rpx;
}

.music-banner-tag {
  position: absolute;
  right: 18rpx;
  bottom: 18rpx;
  z-index: 1;
  padding: 5rpx 12rpx;
  border-radius: 6rpx;
  color: #333842;
  font-size: 21rpx;
  background: rgba(255, 255, 255, 0.9);
}

.banner-dots {
  position: absolute;
  left: 28rpx;
  bottom: 22rpx;
  z-index: 1;
  display: flex;
  gap: 12rpx;
}

.banner-dots text {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.42);
}

.banner-dots text.active {
  background: #fff;
}

.music-category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20rpx;
  margin: 38rpx 30rpx 0;
}

.music-category {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 78rpx;
  border-radius: 8rpx;
  color: #15191f;
  font-size: 27rpx;
  font-weight: 900;
  background: rgba(255, 255, 255, 0.94);
}

.category-icon {
  margin-right: 8rpx;
  font-size: 21rpx;
  font-weight: 900;
}

.music-section-head {
  margin-top: 66rpx;
}

.music-playlist-rail {
  width: 100%;
  white-space: nowrap;
}

.music-playlist-item {
  display: inline-block;
  width: 236rpx;
  margin-left: 28rpx;
  vertical-align: top;
}

.music-playlist-item:last-child {
  margin-right: 28rpx;
}

.music-playlist-cover {
  position: relative;
  width: 236rpx;
  height: 236rpx;
  overflow: hidden;
  border-radius: 10rpx;
  background-position: center;
  background-size: cover;
}

.music-playlist-cover::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.18), transparent 44%);
}

.music-play-count,
.music-card-play {
  position: absolute;
  z-index: 1;
  color: #fff;
}

.music-play-count {
  left: 14rpx;
  top: 12rpx;
  font-size: 22rpx;
  font-weight: 900;
}

.music-card-play {
  right: 16rpx;
  bottom: 14rpx;
  font-size: 36rpx;
}

.music-playlist-title {
  display: block;
  margin-top: 14rpx;
  color: #171b21;
  font-size: 27rpx;
  line-height: 1.38;
  white-space: normal;
}

.album-section {
  margin-top: 74rpx;
}

.music-block-head,
.media-section-head,
.book-new-heading {
  margin-top: 78rpx;
}

.square-rail {
  width: 100%;
  white-space: nowrap;
}

.square-item {
  display: inline-flex;
  flex-direction: column;
  width: 220rpx;
  margin-left: 26rpx;
  vertical-align: top;
  white-space: normal;
}

.square-item:last-child {
  margin-right: 28rpx;
}

.ranking-cover,
.square-cover {
  width: 220rpx;
  height: 220rpx;
  border-radius: 10rpx;
}

.ranking-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #fff;
}

.ranking-red { background: linear-gradient(145deg, #ef3763, #ff857c); }
.ranking-blue { background: linear-gradient(145deg, #3188f1, #91d8ff); }
.ranking-purple { background: linear-gradient(145deg, #7f3ee8, #e66af2); }
.ranking-indigo { background: linear-gradient(145deg, #4e46d7, #9287ff); }

.ranking-title {
  font-size: 32rpx;
  font-weight: 900;
}

.ranking-play {
  position: absolute;
  right: 18rpx;
  bottom: 16rpx;
  font-size: 35rpx;
}

.square-copy,
.album-name {
  margin-top: 14rpx;
  color: #20242b;
  font-size: 27rpx;
  line-height: 1.35;
}

.album-name,
.album-artist,
.album-price {
  display: block;
}

.album-name {
  overflow: hidden;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.album-artist {
  margin-top: 4rpx;
  overflow: hidden;
  color: #8b929c;
  font-size: 23rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.album-price {
  margin-top: 4rpx;
  color: #f0373f;
  font-size: 25rpx;
  font-weight: 800;
}

.channel-page {
  padding-bottom: 40rpx;
}

.quick-chip-rail,
.book-entry-rail,
.podcast-spotlight-rail,
.podcast-category-rail {
  width: 100%;
  white-space: nowrap;
}

.quick-chip,
.book-entry {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 78rpx;
  margin-left: 20rpx;
  padding: 0 24rpx;
  border-radius: 9rpx;
  color: #252932;
  font-size: 30rpx;
  font-weight: 800;
  background: #e9edf2;
}

.quick-chip:first-child,
.book-entry:first-child {
  margin-left: 30rpx;
}

.quick-chip:last-child,
.book-entry:last-child {
  margin-right: 30rpx;
}

.podcast-spotlight-rail {
  margin-top: 38rpx;
}

.podcast-spotlight {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  width: 680rpx;
  min-height: 174rpx;
  margin-left: 30rpx;
  padding: 28rpx 30rpx;
  border-radius: 18rpx;
  background: rgba(255, 255, 255, 0.72);
  vertical-align: top;
}

.podcast-spotlight:last-child { margin-right: 30rpx; }
.spotlight-cover { width: 118rpx; height: 118rpx; border-radius: 14rpx; flex-shrink: 0; }
.spotlight-copy { display: flex; flex: 1; flex-direction: column; min-width: 0; margin-left: 22rpx; }
.spotlight-title { color: #554330; font-size: 31rpx; font-weight: 900; }
.spotlight-count,.spotlight-desc { margin-top: 8rpx; color: #9a9188; font-size: 23rpx; }
.round-play { display: flex; align-items: center; justify-content: center; width: 62rpx; height: 62rpx; border-radius: 50%; color: #9a6f42; background: #f3ede6; }

.podcast-category-rail { margin-top: 28rpx; text-align: center; }
.podcast-category { position: relative; display: inline-block; margin: 0 34rpx; padding: 16rpx 0 24rpx; color: #90959d; font-size: 29rpx; }
.podcast-category.active { color: #171a20; font-size: 34rpx; font-weight: 900; }
.podcast-category.active::after { content: ''; position: absolute; left: 50%; bottom: 0; width: 7rpx; height: 38rpx; border-radius: 999rpx 999rpx 0 0; background: #ff4149; transform: translateX(-50%); }

.podcast-heading { justify-content: space-between; margin-top: 54rpx; }
.interest-link { margin-left: auto; color: #7489a8; font-size: 25rpx; }
.media-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32rpx 18rpx; padding: 0 30rpx; }
.media-grid-cover { display: block; width: 100%; height: 228rpx; border-radius: 10rpx; }
.media-cover-wrap { position: relative; }
.media-tag { display: inline-block; margin-top: 10rpx; padding: 2rpx 5rpx; border: 1rpx solid #b8c5db; border-radius: 4rpx; color: #6e82a2; font-size: 19rpx; }
.media-title { display: block; margin-top: 7rpx; overflow: hidden; color: #20232a; font-size: 25rpx; line-height: 1.35; text-overflow: ellipsis; white-space: nowrap; }
.media-title.two-line { display: -webkit-box; white-space: normal; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.media-count { position: absolute; left: 10rpx; top: 9rpx; color: #fff; font-size: 21rpx; font-weight: 800; text-shadow: 0 2rpx 8rpx rgba(0,0,0,.4); }

.book-member-banner { display: flex; align-items: center; justify-content: space-between; margin: 10rpx 30rpx 48rpx; padding: 25rpx 26rpx; border-radius: 7rpx; color: #503a24; background: #fff0b3; }
.book-member-banner view { display: flex; flex-direction: column; }
.member-title { font-size: 29rpx; font-weight: 800; }
.member-sub { margin-top: 8rpx; font-size: 22rpx; }
.member-price { padding: 16rpx 22rpx; border-radius: 999rpx; font-size: 25rpx; font-weight: 800; background: rgba(255,255,255,.84); }
.book-entry { background: rgba(255,255,255,.9); }
.book-entry-icon { margin-right: 9rpx; color: #c89f2c; font-size: 23rpx; font-weight: 900; }
.book-rank-tabs { display: flex; align-items: center; margin: 68rpx 30rpx 18rpx; color: #92969e; font-size: 29rpx; }
.book-rank-tabs > text { margin-right: 28rpx; }
.book-rank-tabs .active { color: #1b1e24; font-size: 36rpx; font-weight: 900; }
.book-rank-tabs .book-more { margin-left: auto; margin-right: 0; }
.book-list { padding: 0 30rpx; }
.book-row { display: flex; align-items: center; min-height: 176rpx; }
.book-cover { width: 124rpx; height: 148rpx; border-radius: 7rpx; flex-shrink: 0; }
.book-rank { width: 54rpx; color: #db9820; font-size: 32rpx; font-weight: 900; text-align: center; }
.book-meta { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.book-title { overflow: hidden; color: #1c1f26; font-size: 29rpx; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.book-desc,.book-info { margin-top: 9rpx; overflow: hidden; color: #8e949d; font-size: 22rpx; text-overflow: ellipsis; white-space: nowrap; }
.book-info { color: #6d7e9b; }
.book-play { padding-left: 14rpx; color: #525866; font-size: 34rpx; }

.placeholder-page {
  padding: 60rpx 30rpx;
}

.placeholder-panel {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  min-height: 420rpx;
  border-radius: 24rpx;
  background: #fff;
}

.placeholder-title {
  color: #11151b;
  font-size: 42rpx;
  font-weight: 900;
}

.placeholder-copy {
  margin-top: 16rpx;
  color: #8c939c;
  font-size: 25rpx;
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
  background: rgba(243, 246, 250, 0.98);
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
