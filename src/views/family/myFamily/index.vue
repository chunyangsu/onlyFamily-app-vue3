<template>
  <view class="su-container my-family">
    <view class="main">
      <view v-for="item in list" :key="item.id" class="card-item" @click="changeFamily(item)">
        <view class="item-avatar">
          <SuImage v-if="item.avatarId > 0" :src="item.avatarUrl" />
          <SuImage v-else name="family-logo.webp" />
        </view>
        <view class="item-info">
          <view class="item-name text-overflow">{{ item.name }}</view>
          <view class="item-introduction text-overflow">{{ item.introduction }}</view>
        </view>
      </view>
    </view>
    <!-- 底部按钮 -->
    <!-- todo：创建家庭 -->
  </view>
</template>

<script setup lang="ts">
// 全局属性
// api
import { getFamilyListApi } from '@/api/modules/family'
// ts
import type { FamilyItem } from '@/api/modules/family/types'
// utils

const list = ref<FamilyItem[]>([])

// 获取家庭列表
const getFamilyList = async () => {
  list.value = await getFamilyListApi()
}

// 切换家庭
const changeFamily = (data: FamilyItem) => {
  console.log(data)
}

onLoad(getFamilyList)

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
        border-radius: 50%;
        overflow: hidden;
      }
      .item-info {
        flex: 1;
        min-width: 0;
        margin-left: 30rpx;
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
    }
  }
}
</style>
