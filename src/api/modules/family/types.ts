// 家庭列表
export interface FamilyItem {
  id: number
  name: string
  introduction: string
  avatarId: number
  avatarUrl: string
  expiresTime: number | null
}

/**
 * 新建家庭
 */
export interface CreateFamilyRequest {
  name: string // 名称
  introduction: string // 介绍
}
export interface CreateFamilyResponse {
  id: number
  name: string // 名称
  // 创建时使用默认头像，后续单独上传更新。
  avatarId: number
  avatarUrl: string
  expiresTime: number | null
}

// 家庭详情
export interface FamilyDetailResponse {
  id: number
  name: string
  avatarId: number
  avatarUrl: string
  expiresTime: number | null // url地址过期时间
  memberCount: number
}

// 家庭成员
export interface FamilyMemberItem {
  id: number
  nickname: string
  role: 'admin' | 'member'
  avatarId: number
  avatarUrl: string
  expiresTime: number | null
}

/**
 * 家庭头像
 */
// 请求参数
export interface FamilyAvatarRequest {
  avatarId: number
}

// 返回数据
export interface FamilyAvatarResponse {
  avatarId: number
  avatarUrl: string
  expiresTime: number | null // url地址过期时间
}

/**
 * 创建邀请码
 */
export interface InvitationCodeResponse {
  invitationId: number // 邀请链接id
  invitationCode: string // 邀请码
  expiresTime: number // 过期时间
}

/**
 * 获取邀请信息
 */
export interface InvitationDetailRequest {
  invitationCode: string //邀请码
}

export interface InvitationDetailResponse {
  inviterId: number
  inviterAvatarId: number
  inviterAvatarUrl: string
  inviterNickname: string
  familyId: number
  familyName: string
  familyAvatarId: number
  familyAvatarUrl: string
  status: string
  expiresTime: number | null
  isMember: boolean // 是否已是成员
}

/**
 * 加入家庭
 */
export interface JoinFamilyRequest {
  invitationCode: string //邀请码
}

export interface JoinFamilyResponse {
  id: number
  name: string
  avatarId: number
  avatarUrl: string
  expiresTime: number | null // 过期时间
  memberCount: number
  role: 'admin' | 'member'
  alreadyMember: boolean
}

/**
 * 删除家庭
 */
export interface DeleteFamilyResponse {
  id: number
}
