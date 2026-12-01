<template>
  <view class="su-container my-family">
    <view class="main">
      <view class="family-count">家庭成员（{{ list.length }}人）</view>
      <view class="member-list">
        <view v-for="item in list" :key="item.id" class="member-item">
          <view class="item-avatar">
            <SuAvatar :id="item.avatarId" :src="item.avatarUrl" module="family" />
          </view>
          <view class="item-info">
            <view class="item-name">{{ item.nickname }}</view>
            <view class="item-role">
              <view v-if="item.role === 'admin'" class="role-admin role-item">管理员</view>
              <view v-else class="role-member role-item">成员</view>
            </view>
          </view>
          <!-- <view class="item-arrow">
            <wd-icon name="right" :size="20" />
          </view> -->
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
import { getFamilyMemberListApi } from '@/api/modules/family'
// ts
import type { FamilyMemberItem } from '@/api/modules/family/types'
import { useUserStore } from '@/stores/useUserStore'
// utils

const userStore = useUserStore()

// 列表
const list = ref<FamilyMemberItem[]>([])

// 获取家庭成员列表
const getFamilyMemberList = async () => {
  list.value = []
  if (userStore.familyInfo.id > 0) {
    const params = {
      id: userStore.familyInfo.id
    }
    list.value = await getFamilyMemberListApi(params.id)
  }
}

onLoad(() => {
  getFamilyMemberList()
})

onPullDownRefresh(async () => {
  try {
    getFamilyMemberList()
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
    background-color: #fff;
    border-radius: 24rpx;
    padding: 24rpx;
    .family-count {
      color: $textDefault;
      font-size: 34rpx;
      font-weight: bold;
    }
    .member-list {
      margin-top: 40rpx;
      .member-item {
        display: flex;
        align-items: center;
        margin-bottom: 24rpx;
        .item-avatar {
          width: 120rpx;
          height: 120rpx;
          flex-shrink: 0;
        }
        .item-info {
          flex: 1;
          display: flex;
          align-items: center;
          margin-left: 30rpx;
          height: 120rpx;
          border-bottom: 2rpx solid $line;
          .item-name {
            font-size: 32rpx;
            color: $textDefault;
            font-weight: bold;
          }
          .item-role {
            margin-left: 24rpx;
            .role-item {
              padding: 6rpx 18rpx 8rpx 18rpx;
              border-radius: 26rpx;
            }
            .role-admin {
              color: $theme;
              background-color: $themeBg;
            }
            .role-member {
              color: $textGrey;
              background-color: $line;
            }
          }
        }
      }
    }
  }
}
</style>
