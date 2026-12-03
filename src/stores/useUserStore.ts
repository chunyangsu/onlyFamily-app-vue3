import { defineStore } from 'pinia'
import { isAvatarUrlExpiring, refreshAvatarUrl } from '@/utils/avatarUrl'
// api
import { loginApi } from '@/api/modules/user'
import { getFamilyDetailApi, getFamilyMemberListApi } from '@/api/modules/family'
// ts
import type { LoginRequest, UserInfo, UserAvatarResponse, UserNicknameResponse } from '@/api/modules/user/types'
import type { CreateFamilyResponse, FamilyAvatarResponse, FamilyItem, JoinFamilyResponse } from '@/api/modules/family/types'
// utils
import { getToken, setToken, removeToken, getUserInfo, setUserInfo, removeUserInfo, getFamilyInfo, setFamilyInfo, removeFamilyInfo, removeFamilyInvitation } from '@/utils/user'

interface FamilyInfo {
  id: number
  name: string
  avatarId: number
  avatarUrl: string
  expiresTime: number | null // url地址过期时间
  memberCount: number
}

export const useUserStore = defineStore('user', () => {
  // token
  const token = ref('')
  // 用户信息
  const userInfo = ref<UserInfo>({
    id: 0,
    familyCount: 0,
    familyId: 0,
    nickname: '',
    avatarId: 0,
    avatarUrl: '',
    expiresTime: null,
    role: 'member'
  })
  // 当前家庭信息
  const familyInfo = ref<FamilyInfo>({
    id: 0,
    name: '',
    avatarId: 0,
    avatarUrl: '',
    expiresTime: null,
    memberCount: 0
  })

  // 切换家庭或重置账号后，未完成的家庭详情请求不得再写入状态和缓存。
  let familyDetailRequestVersion = 0

  // 登录
  const login = async () => {
    // 1. 获取微信登录凭证
    const loginResult = await uni.login({
      provider: 'weixin'
    })
    if (!loginResult.code) {
      throw new Error('获取微信登录凭证失败')
    }

    // 2. 调用后端微信登录接口
    const params: LoginRequest = {
      code: loginResult.code
    }
    const response = await loginApi(params)

    if (!response.token || !response.userInfo.id) {
      throw new Error('登录响应数据异常')
    }
    // 更新缓存中的状态
    familyDetailRequestVersion++
    token.value = response.token
    userInfo.value = {
      id: response.userInfo.id,
      familyCount: response.userInfo.familyCount,
      // 查询到用户有且仅有一个所属家庭时，会自动返回家庭id
      familyId: response.userInfo.familyId,
      nickname: response.userInfo.nickname,
      avatarId: response.userInfo.avatarId,
      avatarUrl: response.userInfo.avatarUrl,
      expiresTime: response.userInfo.expiresTime,
      role: response.userInfo.role
    }
    setToken(token.value)
    setUserInfo(userInfo.value)
    familyInfo.value = { id: 0, name: '', avatarId: 0, avatarUrl: '', expiresTime: null, memberCount: 0 }
    removeFamilyInfo()
  }

  // 获取当前家庭详情
  const getFamilyDetail = async (id: number) => {
    const requestVersion = ++familyDetailRequestVersion
    const requestToken = token.value
    const requestUserId = userInfo.value.id
    const response = await getFamilyDetailApi(id)
    if (requestVersion !== familyDetailRequestVersion || token.value !== requestToken || userInfo.value.id !== requestUserId || userInfo.value.familyId !== id) return
    familyInfo.value = {
      id: response.id,
      name: response.name,
      avatarId: response.avatarId,
      avatarUrl: response.avatarUrl,
      expiresTime: response.expiresTime,
      memberCount: response.memberCount
    }
    setFamilyInfo(familyInfo.value)
  }

  // 加入已成功：先同步家庭 ID 和缓存，再读取该家庭的成员资料
  const applyJoinedFamily = async (data: JoinFamilyResponse): Promise<boolean> => {
    const requestVersion = ++familyDetailRequestVersion
    const requestToken = token.value
    const sameFamily = userInfo.value.familyId === data.id
    const nextUserInfo: UserInfo = {
      ...userInfo.value,
      familyId: data.id,
      familyCount: Math.max(1, (userInfo.value.familyCount || 0) + (!sameFamily && !data.alreadyMember ? 1 : 0)),
      role: data.role,
      // 跨家庭时不能沿用旧家庭的昵称、头像。
      ...(!sameFamily ? { nickname: '', avatarId: 0, avatarUrl: '', expiresTime: null } : {})
    }
    const nextFamilyInfo = { id: data.id, name: data.name, avatarId: data.avatarId, avatarUrl: data.avatarUrl, expiresTime: data.expiresTime, memberCount: data.memberCount }
    setUserInfo(nextUserInfo)
    setFamilyInfo(nextFamilyInfo)
    userInfo.value = nextUserInfo
    familyInfo.value = nextFamilyInfo
    try {
      const members = await getFamilyMemberList(data.id)
      if (requestVersion !== familyDetailRequestVersion || token.value !== requestToken || userInfo.value.id !== nextUserInfo.id || userInfo.value.familyId !== data.id) return false
      const member = members.find((item) => item.id === nextUserInfo.id)
      if (!member) return false
      const nextMemberInfo = { ...nextUserInfo, nickname: member.nickname, avatarId: member.avatarId, avatarUrl: member.avatarUrl, expiresTime: member.expiresTime }
      setUserInfo(nextMemberInfo)
      userInfo.value = nextMemberInfo
      return true
    } catch (error) {
      // 登录失效不能降级为普通资料加载失败，否则页面会继续跳首页覆盖登录跳转。
      if ((error as { statusCode?: number })?.statusCode === 401) throw error
      // 成员资料加载失败不回滚已成功的家庭切换，也不误报加入失败。
      return false
    }
  }

  // 创建成功后立即切换当前家庭；昵称和头像以新家庭的成员记录为准
  const applyCreatedFamily = (data: CreateFamilyResponse): Promise<boolean> => {
    return applyJoinedFamily({ ...data, memberCount: 1, role: 'admin', alreadyMember: false })
  }

  // 先同步家庭 ID 和缓存，后续接口的权限校验及请求头才能使用新家庭。
  const changeFamily = async (data: FamilyItem) => {
    familyDetailRequestVersion++
    userInfo.value = {
      ...userInfo.value,
      familyId: data.id,
      nickname: '',
      avatarId: 0,
      avatarUrl: '',
      expiresTime: null,
      role: 'member'
    }
    familyInfo.value = { id: data.id, name: data.name, avatarId: data.avatarId, avatarUrl: data.avatarUrl, expiresTime: data.expiresTime, memberCount: 0 }
    setUserInfo(userInfo.value)
    setFamilyInfo(familyInfo.value)

    await getFamilyDetail(data.id)
    const members = await getFamilyMemberList(data.id)
    const member = members.find((item) => item.id === userInfo.value.id)
    if (member) {
      userInfo.value = { ...userInfo.value, nickname: member.nickname, avatarId: member.avatarId, avatarUrl: member.avatarUrl, expiresTime: member.expiresTime, role: member.role }
      setUserInfo(userInfo.value)
    }
  }

  // 获取成员列表后同步当前家庭人数及缓存，忽略切换家庭或账号前的旧请求
  const getFamilyMemberList = async (id: number) => {
    const requestVersion = familyDetailRequestVersion
    const requestToken = token.value
    const requestUserId = userInfo.value.id
    const members = await getFamilyMemberListApi(id)
    if (requestVersion === familyDetailRequestVersion && token.value === requestToken && userInfo.value.id === requestUserId && userInfo.value.familyId === id && familyInfo.value.id === id) {
      const nextFamilyInfo = { ...familyInfo.value, memberCount: members.length }
      setFamilyInfo(nextFamilyInfo)
      familyInfo.value = nextFamilyInfo
    }
    return members
  }

  // 绑定成功后同步头像，保留其他用户信息
  const updateUserAvatar = (data: UserAvatarResponse) => {
    if (!Number.isInteger(data.avatarId) || data.avatarId <= 0 || !data.avatarUrl?.trim()) {
      throw new Error('头像更新响应数据异常')
    }
    const tempUserInfo = { ...userInfo.value, avatarId: data.avatarId, avatarUrl: data.avatarUrl, expiresTime: data.expiresTime }
    setUserInfo(tempUserInfo)
    userInfo.value = tempUserInfo
  }

  // 保存成功后同步昵称，保留头像等其他用户信息
  const updateUserNickname = (data: UserNicknameResponse) => {
    if (!data.nickname?.trim()) throw new Error('昵称更新响应数据异常')
    const tempUserInfo = { ...userInfo.value, nickname: data.nickname }
    setUserInfo(tempUserInfo)
    userInfo.value = tempUserInfo
  }

  // 绑定成功后同步家庭头像，保留家庭名称等信息
  const updateFamilyAvatar = (data: FamilyAvatarResponse) => {
    if (!Number.isInteger(data.avatarId) || data.avatarId <= 0 || !data.avatarUrl?.trim()) {
      throw new Error('家庭头像更新响应数据异常')
    }
    const tempFamilyInfo = { ...familyInfo.value, avatarId: data.avatarId, avatarUrl: data.avatarUrl, expiresTime: data.expiresTime ?? null }
    setFamilyInfo(tempFamilyInfo)
    familyInfo.value = tempFamilyInfo
  }

  // App 恢复缓存后检查两个头像；不依赖任何页面的头像组件是否挂载。
  const refreshExpiringAvatars = async () => {
    if (!token.value || userInfo.value.id <= 0 || userInfo.value.familyId <= 0) return
    const requestToken = token.value
    const requestUserId = userInfo.value.id
    const requestFamilyId = userInfo.value.familyId
    const requestVersion = familyDetailRequestVersion
    const sameSession = () => token.value === requestToken && userInfo.value.id === requestUserId && userInfo.value.familyId === requestFamilyId && familyDetailRequestVersion === requestVersion
    const userAvatarId = userInfo.value.avatarId
    const familyAvatarId = familyInfo.value.avatarId
    const tasks: Promise<void>[] = []

    if (userAvatarId > 0 && isAvatarUrlExpiring(userInfo.value.expiresTime)) {
      tasks.push(
        refreshAvatarUrl(userAvatarId).then((avatar) => {
          if (avatar && sameSession() && userInfo.value.avatarId === userAvatarId) updateUserAvatar(avatar)
        })
      )
    }
    if (familyInfo.value.id === requestFamilyId && familyAvatarId > 0 && isAvatarUrlExpiring(familyInfo.value.expiresTime)) {
      tasks.push(
        refreshAvatarUrl(familyAvatarId).then((avatar) => {
          if (avatar && sameSession() && familyInfo.value.id === requestFamilyId && familyInfo.value.avatarId === familyAvatarId) updateFamilyAvatar(avatar)
        })
      )
    }
    const results = await Promise.allSettled(tasks)
    results.forEach((result) => {
      if (result.status === 'rejected') console.error('[Avatar] 前台检查刷新失败:', result.reason)
    })
  }

  // 退出登录
  const logout = () => {
    // 主动退出才清理邀请，初始化未登录状态时仍保留待处理邀请码
    removeFamilyInvitation()
    resetUserStore()
    uni.reLaunch({
      url: '/pages/login/index'
    })
  }

  // 重置(清空)用户状态
  const resetUserStore = () => {
    familyDetailRequestVersion++
    removeToken()
    removeUserInfo()
    removeFamilyInfo()

    token.value = ''
    userInfo.value = {
      id: 0,
      familyCount: 0,
      nickname: '',
      familyId: 0,
      avatarId: 0,
      avatarUrl: '',
      expiresTime: null,
      role: 'member'
    }
    familyInfo.value = {
      id: 0,
      name: '',
      avatarId: 0,
      avatarUrl: '',
      expiresTime: null,
      memberCount: 0
    }
  }

  // 初始化登录状态
  const initUserStore = async (): Promise<void> => {
    const cacheToken = getToken()
    if (!cacheToken) {
      resetUserStore()
      return
    }
    token.value = cacheToken

    const cacheUserInfo = getUserInfo()
    const cacheFamilyInfo = getFamilyInfo()
    if (!cacheUserInfo) {
      resetUserStore()
      return
    }
    userInfo.value = cacheUserInfo
    // 新用户尚未加入家庭，或家庭信息尚未缓存，不代表登录失效。
    familyInfo.value =
      cacheUserInfo.familyId > 0 && cacheFamilyInfo?.id === cacheUserInfo.familyId
        ? { ...cacheFamilyInfo, expiresTime: cacheFamilyInfo.expiresTime ?? null }
        : { id: 0, name: '', avatarId: 0, avatarUrl: '', expiresTime: null, memberCount: 0 }
    // todo:通过后端验证 Token
    // try {
    //   const userInfo = await getUserProfileApi()
    //   userState.userInfo = userInfo
    //   userState.isLoggedIn = true
    //   setUserInfo(userInfo)
    // } catch (error) {
    //   // Token 无效、过期或用户状态异常
    //   resetUserState()
    // } finally {
    //   userState.isReady = true
    // }
  }

  return {
    token,
    userInfo,
    familyInfo,
    login,
    logout,
    initUserStore,
    getFamilyDetail,
    getFamilyMemberList,
    applyJoinedFamily,
    applyCreatedFamily,
    changeFamily,
    updateUserAvatar,
    updateUserNickname,
    updateFamilyAvatar,
    refreshExpiringAvatars
  }
})
