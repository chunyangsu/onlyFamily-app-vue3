import { getToken, getUserInfo, getFamilyInfo, getFamilyInvitation, removeFamilyInvitation } from '@/utils/user'
import { getFamilyListApi } from '@/api/modules/family'
import { useUserStore } from '@/stores/useUserStore'

let redirecting: Promise<boolean> | null = null

/**
 * 登录后的跳转入口：邀请优先，已选家庭直接进入首页，否则按家庭数量处理。
 * 跳转时读取最新缓存，只恢复固定邀请页，不接受外部传入任意返回地址。
 * 仅跳转不消费邀请码，401 再次登录时仍可恢复；并发调用共用一次跳转。
 */
export const redirectAfterLogin = (): Promise<boolean> => {
  const pages = getCurrentPages()
  if (pages[pages.length - 1]?.route !== 'pages/login/index' || !getToken() || !getUserInfo()?.id) {
    return Promise.resolve(false)
  }
  if (redirecting) return redirecting

  redirecting = (async () => {
    const code = getFamilyInvitation()
    const validCode = typeof code === 'string' && /^[A-Za-z0-9_-]{43}$/.test(code)
    if (code && !validCode) removeFamilyInvitation()
    let url: string
    if (validCode) {
      url = `/views/family/joinFamily/index?invitationCode=${encodeURIComponent(code)}`
    } else {
      const userInfo = getUserInfo()
      if (userInfo.familyId > 0) {
        // 刷新时沿用已选家庭；首次登录或详情缓存缺失时先补齐家庭信息。
        if (getFamilyInfo()?.id !== userInfo.familyId) {
          await useUserStore().getFamilyDetail(userInfo.familyId)
        }
        url = '/pages/home/index'
      } else if (userInfo.familyCount === 0) {
        url = '/views/family/createFamily/index?fromLogin=1'
      } else if (userInfo.familyCount === 1) {
        const families = await getFamilyListApi()
        const family = families[0]
        if (family) {
          // changeFamily 会先同步家庭 ID 和缓存，再加载详情及成员资料。
          await useUserStore().changeFamily(family)
          url = '/pages/home/index'
        } else {
          url = '/views/family/createFamily/index?fromLogin=1'
        }
      } else {
        url = '/views/family/myFamily/index?fromLogin=1'
      }
    }
    // 等待家庭详情期间若已退出登录或离开登录页，不覆盖新的页面。
    const currentPages = getCurrentPages()
    if (!getToken() || currentPages[currentPages.length - 1]?.route !== 'pages/login/index') return false
    return new Promise<boolean>((resolve) => {
      uni.reLaunch({
        url,
        success: () => resolve(true),
        fail: () => {
          uni.showToast({ title: '页面跳转失败，请重试', icon: 'none' })
          resolve(false)
        }
      })
    })
  })()
    .catch((error) => {
      if ((error as { statusCode?: number })?.statusCode !== 401) {
        uni.showToast({ title: '家庭信息加载失败，请重试', icon: 'none' })
      }
      return false
    })
    .finally(() => {
      redirecting = null
    })
  return redirecting
}
