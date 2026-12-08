<template>
  <view class="su-container my-family">
    <view class="main">
      <view v-for="item in list" :key="item.id" class="card-item" @click="changeFamily(item)">
        <view class="item-avatar">
          <SuAvatar :id="item.avatarId" :src="item.avatarUrl" :expires-time="item.expiresTime" module="family" />
        </view>
        <view class="item-info">
          <view class="item-name text-overflow">{{ item.name }}</view>
          <view class="item-introduction text-overflow">{{ item.introduction }}</view>
        </view>
        <view class="item-arrow">
          <wd-icon name="right" :size="20" />
        </view>
      </view>
    </view>
    <!-- 底部按钮 -->
    <!-- todo：创建家庭 -->
  </view>
</template>

<script setup lang="ts">
// 全局属性
import { useUserStore } from '@/stores/useUserStore'
// api
import { getFamilyListApi } from '@/api/modules/family'
// ts
import type { FamilyItem } from '@/api/modules/family/types'
// utils

const userStore = useUserStore()
const switching = ref(false)
const list = ref<FamilyItem[]>([])
const fromLogin = ref(false)

// 获取家庭列表
const getFamilyList = async () => {
  list.value = []
  list.value = await getFamilyListApi()
}

// 切换家庭
const changeFamily = async (data: FamilyItem) => {
  if (switching.value) return
  switching.value = true
  try {
    await userStore.changeFamily(data)
    // 重建 tab 页面，清除旧家庭的页面数据及购物车
    await uni.reLaunch({ url: fromLogin.value ? '/pages/home/index' : '/pages/my/index' })
  } catch (error) {
    if ((error as { statusCode?: number })?.statusCode === 401) return
    uni.showToast({ title: '家庭信息加载失败，请重试', icon: 'none' })
  } finally {
    switching.value = false
  }
}

onLoad((options) => {
  fromLogin.value = options?.fromLogin === '1'
  return getFamilyList()
})

onPullDownRefresh(async () => {
  try {
    await getFamilyList()
  } finally {
    uni.stopPullDownRefresh()
  }
})
</script>

<style lang="scss" scoped>
.my-family {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 0 24rpx;
  padding-bottom: env(safe-area-inset-bottom);
  .main {
    .card-item {
      display: flex;
      align-items: center;
      background-color: #fff;
      border-radius: 24rpx;
      padding: 24rpx;
      margin-bottom: 24rpx;
      .item-avatar {
        width: 150rpx;
        height: 150rpx;
        flex-shrink: 0;
      }
      .item-info {
        flex: 1;
        min-width: 0;
        margin-left: 30rpx;
        margin-right: 12rpx;
        .item-name {
          font-size: 36rpx;
          color: $textDefault;
          font-weight: bold;
        }
        .item-introduction {
          margin-top: 12rpx;
          font-size: 32rpx;
          color: $textLight;
        }
      }
      .item-arrow {
        display: flex;
        color: $textLight;
      }
    }
  }
}
</style>
