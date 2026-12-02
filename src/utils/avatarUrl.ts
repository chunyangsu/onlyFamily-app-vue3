import { getAttachmentListApi } from '@/api/common/attachment'
import type { AvatarUrlResponse } from '@/api/common/attachment/types'
import { getToken, getUserInfo } from '@/utils/user'

export const AVATAR_REFRESH_BEFORE = 5 * 60 * 1000

export const isAvatarUrlExpiring = (expiresTime: number | null | undefined) => {
  return typeof expiresTime !== 'number' || !Number.isFinite(expiresTime) || expiresTime <= Date.now() + AVATAR_REFRESH_BEFORE
}

// App 前台检查与组件计时共用请求，同一会话下同一附件只发起一次并发续签。
const pendingRequests = new Map<string, Promise<AvatarUrlResponse | null>>()

export const refreshAvatarUrl = (avatarId: number): Promise<AvatarUrlResponse | null> => {
  if (!Number.isInteger(avatarId) || avatarId <= 0) return Promise.resolve(null)
  const user = getUserInfo()
  const key = JSON.stringify([getToken(), user?.id, user?.familyId, avatarId])
  const pending = pendingRequests.get(key)
  if (pending) return pending

  const request = getAttachmentListApi({ ids: String(avatarId) })
    .then((list) => {
      const attachment = list.find((item) => item.id === avatarId)
      if (!attachment?.url || isAvatarUrlExpiring(attachment.expiresTime)) return null
      return { avatarId, avatarUrl: attachment.url, expiresTime: attachment.expiresTime }
    })
    .finally(() => {
      pendingRequests.delete(key)
    })
  pendingRequests.set(key, request)
  return request
}
