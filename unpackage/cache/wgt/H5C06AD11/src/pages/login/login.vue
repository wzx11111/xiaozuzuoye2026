<template>
  <view class="login-page page-shell">
    <view class="login-bg login-bg-a"></view>
    <view class="login-bg login-bg-b"></view>

    <view class="login-card">
      <view class="brand-mark">
        <text class="brand-wave">♪</text>
      </view>
      <text class="title">{{ isRegisterMode ? '创建云音乐账号' : '云音乐登录' }}</text>
      <text class="subtitle">
        {{ isRegisterMode ? '使用学号注册，避免重复创建' : '欢迎回来，开启今日推荐' }}
      </text>

      <view class="mode-switch">
        <button
          :class="['mode-button', !isRegisterMode ? 'active' : '']"
          @click="switchMode(false)"
        >
          登录
        </button>
        <button
          :class="['mode-button', isRegisterMode ? 'active' : '']"
          @click="switchMode(true)"
        >
          创建账号
        </button>
      </view>

      <view class="form">
        <view class="field">
          <text class="field-label">学号</text>
          <input
            v-model="form.studentId"
            class="field-input"
            placeholder="请输入学号"
            placeholder-class="placeholder"
          />
        </view>

        <view v-if="isRegisterMode" class="field">
          <text class="field-label">姓名</text>
          <input
            v-model="form.name"
            class="field-input"
            placeholder="请输入姓名"
            placeholder-class="placeholder"
          />
        </view>

        <view class="field">
          <text class="field-label">密码</text>
          <input
            v-model="form.password"
            class="field-input"
            password
            placeholder="请输入密码"
            placeholder-class="placeholder"
          />
        </view>

        <view v-if="isRegisterMode" class="field">
          <text class="field-label">确认密码</text>
          <input
            v-model="form.confirmPassword"
            class="field-input"
            password
            placeholder="请再次输入密码"
            placeholder-class="placeholder"
          />
        </view>
      </view>

      <checkbox-group @change="handleAgreementChange">
        <label class="agreement">
          <checkbox
            value="agreed"
            :checked="form.agreed"
            color="#ec2d36"
            style="transform: scale(0.72)"
          />
          <text>已阅读并同意用户协议和隐私政策</text>
        </label>
      </checkbox-group>

      <button class="login-button" @click="handleSubmit">
        {{ isRegisterMode ? '创建并登录' : '登录' }}
      </button>
      <button class="guest-button" @click="enterAsGuest">游客体验</button>
    </view>
  </view>
</template>

<script>
import { loginUser, registerUser, setGuestUser } from '../../common/user-db'

export default {
  data() {
    return {
      isRegisterMode: false,
      form: {
        studentId: '',
        name: '',
        password: '',
        confirmPassword: '',
        agreed: false
      }
    }
  },
  methods: {
    showMessage(title) {
      uni.showToast({
        title,
        icon: 'none'
      })
    },
    switchMode(isRegisterMode) {
      this.isRegisterMode = isRegisterMode
      this.form.password = ''
      this.form.confirmPassword = ''
    },
    validateAgreement() {
      if (!this.form.agreed) {
        this.showMessage('请先同意用户协议和隐私政策')
        return false
      }
      return true
    },
    handleSubmit() {
      if (!this.validateAgreement()) {
        return
      }

      const result = this.isRegisterMode
        ? registerUser(this.form)
        : loginUser(this.form)

      if (!result.ok) {
        this.showMessage(result.message)
        return
      }

      uni.reLaunch({
        url: '/pages/home/home'
      })
    },
    enterAsGuest() {
      setGuestUser()
      uni.reLaunch({
        url: '/pages/home/home'
      })
    },
    handleAgreementChange(event) {
      this.form.agreed = event.detail.value.includes('agreed')
    }
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  padding: 86rpx 44rpx 54rpx;
}

.login-bg {
  position: absolute;
  border-radius: 999rpx;
  filter: blur(4rpx);
  opacity: 0.9;
}

.login-bg-a {
  top: -180rpx;
  right: -180rpx;
  width: 430rpx;
  height: 430rpx;
  background: linear-gradient(135deg, #ff5560, #ffd7db);
}

.login-bg-b {
  left: -160rpx;
  bottom: 80rpx;
  width: 300rpx;
  height: 300rpx;
  background: linear-gradient(135deg, #ffe9d8, #fff6f3);
}

.login-card {
  position: relative;
  z-index: 1;
  min-height: 850rpx;
  padding: 64rpx 42rpx 46rpx;
  border-radius: 42rpx;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 28rpx 70rpx rgba(178, 36, 45, 0.14);
  backdrop-filter: blur(18rpx);
}

.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 116rpx;
  height: 116rpx;
  margin: 0 auto 30rpx;
  border-radius: 38rpx;
  background: linear-gradient(145deg, #ff4b55, #d71925);
  box-shadow: 0 18rpx 34rpx rgba(236, 45, 54, 0.28);
}

.brand-wave {
  color: #fff;
  font-size: 56rpx;
  font-weight: 800;
}

.title,
.subtitle {
  display: block;
  text-align: center;
}

.title {
  font-size: 46rpx;
  font-weight: 800;
  color: #161719;
}

.subtitle {
  margin-top: 16rpx;
  color: #878b94;
  font-size: 26rpx;
}

.mode-switch {
  display: flex;
  margin-top: 38rpx;
  padding: 8rpx;
  border-radius: 999rpx;
  background: #f4f4f6;
}

.mode-button {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 66rpx;
  border-radius: 999rpx;
  color: #8c9099;
  font-size: 25rpx;
  font-weight: 700;
}

.mode-button.active {
  color: #fff;
  background: #ec2d36;
  box-shadow: 0 10rpx 22rpx rgba(236, 45, 54, 0.2);
}

.form {
  margin-top: 36rpx;
}

.field {
  margin-bottom: 24rpx;
  padding: 22rpx 26rpx;
  border: 2rpx solid #efeff3;
  border-radius: 24rpx;
  background: #fbfbfc;
}

.field-label {
  display: block;
  margin-bottom: 10rpx;
  color: #999da5;
  font-size: 22rpx;
}

.field-input {
  width: 100%;
  height: 48rpx;
  color: #17181a;
  font-size: 31rpx;
  font-weight: 600;
}

.placeholder {
  color: #c4c7ce;
  font-weight: 400;
}

.agreement {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
  color: #8d929b;
  font-size: 23rpx;
}

.login-button {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 92rpx;
  margin-top: 42rpx;
  border-radius: 999rpx;
  color: #fff;
  font-size: 31rpx;
  font-weight: 700;
  background: linear-gradient(135deg, #ff515b, #df202b);
  box-shadow: 0 18rpx 30rpx rgba(236, 45, 54, 0.25);
}

.guest-button {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  margin-top: 20rpx;
  color: #8c9099;
  font-size: 27rpx;
}
</style>
