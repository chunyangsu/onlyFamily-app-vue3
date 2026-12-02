<template>
  <view class="su-avatar">
    <!-- 用户头像 -->
    <view v-if="props.module === 'user'" :class="[props.id > 0 ? 'user-img' : 'user-bg', 'user-avatar', 'avatar-container']">
      <view v-if="props.id > 0" class="avatar-img">
        <SuImage :src="localSrc" />
      </view>
      <view v-else class="icon">
        <SuImage name="avatar.webp" />
      </view>
    </view>
    <!-- 家庭头像 -->
    <view v-if="props.module === 'family'" :class="['family-avatar', 'avatar-container']">
      <view class="avatar-img">
        <SuImage v-if="props.id > 0" :src="localSrc" />
        <SuImage v-else name="family-logo.webp" />
      </view>
    </view>
  </view>
</template>

<script lang="ts">
export default {
  name: 'SuAvatar' // 头像展示组件
}
</script>
<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
// 全局属性
// api
import { getToken, getUserInfo } from '@/utils/user'
import { AVATAR_REFRESH_BEFORE, refreshAvatarUrl } from '@/utils/avatarUrl'
// ts
import type { AvatarUrlResponse } from '@/api/common/attachment/types'
// utils

// props属性
interface Props {
  module?: 'user' | 'family' // 所属业务模块
  id?: number // 头像id
  src?: string // 头像url地址
  expiresTime?: number | null // url地址过期时间
  refreshExpiresTime?: boolean // 是否需要刷新url地址过期时间
  width?: string // 宽度
  height?: string // 高度
}

const props = withDefaults(defineProps<Props>(), {
  module: 'user',
  id: 0,
  src: '',
  expiresTime: null,
  refreshExpiresTime: false,
  width: '100%',
  height: '100%'
})

const localSrc = ref('')

const emit = defineEmits<{
  (event: 'refresh', avatar: AvatarUrlResponse): void
}>()

const refreshBefore = AVATAR_REFRESH_BEFORE
let timer: ReturnType<typeof setTimeout> | undefined
let refreshing = false
let unmounted = false
// 清空刷新时间
const clearRefreshTimer = () => {
  if (timer !== undefined) {
    clearTimeout(timer)
    timer = undefined
  }
}

// 按接口返回的真实有效期，在到期前 5 分钟刷新，不按固定 12 小时推算
const scheduleRefresh = (expiresTime: number | null) => {
  clearRefreshTimer()
  if (unmounted || !props.refreshExpiresTime || props.id <= 0 || typeof expiresTime !== 'number' || !Number.isFinite(expiresTime) || expiresTime <= 0) return
  const delay = Math.max(0, expiresTime - Date.now() - refreshBefore)
  timer = setTimeout(() => {
    timer = undefined
    void refreshAvatar()
  }, delay)
}

// 刷新头像
const refreshAvatar = async () => {
  if (unmounted || refreshing || !props.refreshExpiresTime || props.id <= 0) return
  refreshing = true
  const avatarId = props.id
  const module = props.module
  const requestToken = getToken()
  const requestUser = getUserInfo()
  try {
    const avatar = await refreshAvatarUrl(avatarId)
    const currentUser = getUserInfo()
    if (
      unmounted ||
      !props.refreshExpiresTime ||
      props.id !== avatarId ||
      props.module !== module ||
      getToken() !== requestToken ||
      currentUser?.id !== requestUser?.id ||
      currentUser?.familyId !== requestUser?.familyId
    )
      return
    if (!avatar) return

    localSrc.value = avatar.avatarUrl
    emit('refresh', avatar)
    scheduleRefresh(avatar.expiresTime)
  } catch (error) {
    // 本阶段只实现正常续签，接口失败不自动重试
    console.error('[SuAvatar] 刷新头像地址失败:', error)
  } finally {
    refreshing = false
  }
}

watch(
  () => [props.module, props.id, props.src, props.expiresTime, props.refreshExpiresTime] as const,
  () => {
    localSrc.value = props.src
    scheduleRefresh(props.expiresTime)
  },
  { immediate: true }
)

// 从后台回到前台时按当前时间重新安排计时，临期或已过期则立即刷新。
const handleAppShow = () => {
  scheduleRefresh(props.expiresTime)
}

uni.onAppShow(handleAppShow)

onBeforeUnmount(() => {
  unmounted = true
  clearRefreshTimer()
  uni.offAppShow(handleAppShow)
})
</script>

<style lang="scss" scoped>
.su-avatar {
  width: 100%;
  height: 100%;
  .avatar-container {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    overflow: hidden;
  }
  .avatar-img {
    width: 100%;
    height: 100%;
  }
  // 用户头像
  .user-avatar {
    .icon {
      width: 64rpx;
      height: 70rpx;
    }
  }
  .user-img {
    border: 2rpx solid $line;
  }
  .user-bg {
    background-color: $subBg;
  }
  // 家庭头像
  .family-avatar {
  }
}
</style>
