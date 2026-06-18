const USER_DB_KEY = 'cloud_music_user_db'
const CURRENT_USER_KEY = 'cloud_music_current_user_id'

function nowText() {
  const date = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function normalizeStudentId(studentId) {
  return String(studentId || '').trim()
}

function normalizeName(name) {
  return String(name || '').trim()
}

function hashPassword(password) {
  const source = `cloud-music:${String(password || '')}`
  let hash = 0
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash << 5) - hash + source.charCodeAt(index)
    hash |= 0
  }
  return `h${Math.abs(hash).toString(36)}`
}

export function getUserDb() {
  const db = uni.getStorageSync(USER_DB_KEY)
  if (!db || !Array.isArray(db.users)) {
    return {
      users: []
    }
  }
  return db
}

export function saveUserDb(db) {
  uni.setStorageSync(USER_DB_KEY, {
    users: Array.isArray(db.users) ? db.users : []
  })
}

export function registerUser({ studentId, name, password, confirmPassword }) {
  const cleanStudentId = normalizeStudentId(studentId)
  const cleanName = normalizeName(name)
  const cleanPassword = String(password || '')
  const cleanConfirmPassword = String(confirmPassword || '')

  if (!cleanStudentId) {
    return { ok: false, message: '请输入学号' }
  }
  if (!cleanName) {
    return { ok: false, message: '请输入姓名' }
  }
  if (!cleanPassword) {
    return { ok: false, message: '请输入密码' }
  }
  if (cleanPassword !== cleanConfirmPassword) {
    return { ok: false, message: '两次密码不一致' }
  }

  const db = getUserDb()
  const exists = db.users.some((user) => user.studentId === cleanStudentId)
  if (exists) {
    return { ok: false, message: '该学号已注册，请直接登录' }
  }

  const user = {
    studentId: cleanStudentId,
    name: cleanName,
    passwordHash: hashPassword(cleanPassword),
    createdAt: nowText()
  }

  db.users.push(user)
  saveUserDb(db)
  uni.setStorageSync(CURRENT_USER_KEY, cleanStudentId)

  return { ok: true, user }
}

export function loginUser({ studentId, password }) {
  const cleanStudentId = normalizeStudentId(studentId)
  const cleanPassword = String(password || '')

  if (!cleanStudentId || !cleanPassword) {
    return { ok: false, message: '请输入学号和密码' }
  }

  const db = getUserDb()
  const user = db.users.find((item) => item.studentId === cleanStudentId)
  if (!user || user.passwordHash !== hashPassword(cleanPassword)) {
    return { ok: false, message: '账号或密码错误' }
  }

  uni.setStorageSync(CURRENT_USER_KEY, user.studentId)
  return { ok: true, user }
}

export function setGuestUser() {
  const guest = {
    studentId: 'guest',
    name: '游客',
    createdAt: nowText(),
    isGuest: true
  }
  uni.setStorageSync(CURRENT_USER_KEY, guest.studentId)
  uni.setStorageSync('cloud_music_guest_user', guest)
  return guest
}

export function getCurrentUser() {
  const currentUserId = uni.getStorageSync(CURRENT_USER_KEY)
  if (!currentUserId) {
    return null
  }
  if (currentUserId === 'guest') {
    return uni.getStorageSync('cloud_music_guest_user') || setGuestUser()
  }
  const db = getUserDb()
  return db.users.find((user) => user.studentId === currentUserId) || null
}

export function logoutUser() {
  uni.removeStorageSync(CURRENT_USER_KEY)
}
