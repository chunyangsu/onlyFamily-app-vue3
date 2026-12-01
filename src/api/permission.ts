import { removeToken, removeUserInfo } from '@/utils/user'

// 登录接口白名单：无需token
const loginWhitelist = new Set(['/api/user/login'])

// 家庭接口白名单：需要token，但不需要家庭id
const familyWhitelist = new Set(['/api/family/getList', '/api/family/create', '/api/family/invitation/getDetail', '/api/family/invitation/join'])

interface RequestUserInfo {
  id?: number
  familyId?: number
}

/** 请求前校验
 * 抛出的错误由请求Promise自动拒绝，阻止继续发送请求
 */
export const checkRequestPermission = (url: string, token: string, userInfo: RequestUserInfo | null | undefined): void => {
  const path = url.split('?')[0]
  if (loginWhitelist.has(path)) return

  if (!token || !userInfo?.id) {
    handleUnauthorized('请先登录')
    throw { code: 'LOGIN_REQUIRED', statusCode: 401, msg: '请先登录' }
  }

  if (!familyWhitelist.has(path) && !((userInfo.familyId ?? 0) > 0)) {
    uni.showToast({ title: '请先创建或加入家庭', icon: 'none' })
    throw { code: 'FAMILY_REQUIRED', msg: '请先创建或加入家庭' }
  }
}

// 是否完成重定向：防止重复跳转登录页的标识
let isRedirecting = false

/**
 * 没有权限后的处理：清空token和用户信息，跳转登录页
 * 接口请求前校验、接口返回401
 */
export const handleUnauthorized = (title = '身份凭证无效或过期') => {
  removeToken()
  removeUserInfo()

  const pages = getCurrentPages()
  if (isRedirecting || pages[pages.length - 1]?.route === 'pages/login/index') return

  isRedirecting = true
  uni.reLaunch({
    url: '/pages/login/index',
    complete: () => {
      isRedirecting = false
      uni.showToast({ title, icon: 'none' })
    }
  })
}
