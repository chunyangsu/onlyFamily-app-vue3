<template>
  <view class="su-container food-order">
    <view class="tab-menu">
      <view class="tab-item" :class="{ active: activeTab === 'all' }" @click="switchTab('all')">全部订单</view>
      <view class="tab-item" :class="{ active: activeTab === 'mine' }" @click="switchTab('mine')">我的订单</view>
    </view>
    <view v-if="loading" class="no-data">加载中...</view>
    <view v-else-if="orderList.length > 0" class="order-list">
      <view v-for="item in orderList" :key="item.id" class="order-item">
        <view class="order-header">
          <view class="user-info">
            <view class="user-avatar">
              <SuAvatar :id="item.createUser.avatarId" :src="item.createUser.avatarUrl" :expires-time="item.createUser.expiresTime" />
            </view>
            <view class="user-name">{{ item.createUser.nickname }}</view>
          </view>
          <view class="order-time">{{ item.createTime }}</view>
        </view>
        <!-- 菜品列表 -->
        <view class="dish-list">
          <view v-for="(val, index) in item.dishArr" :key="index" class="dish-item">
            <view class="dish-img">
              <SuImage :src="val.mainImageUrl" enable-preview />
            </view>
            <view class="dish-content">
              <view class="dish-name">{{ val.name }}</view>
              <view class="price-num">
                <view class="dish-price">￥ {{ val.price }}</view>
                <view class="dish-num">×{{ val.num }}</view>
              </view>
            </view>
          </view>
        </view>
        <!-- 备注 -->
        <view class="order-remark">
          <view v-if="item.remark !== ''">备注：{{ item.remark }}</view>
          <view v-else class="no-remark">暂无备注</view>
        </view>
        <!-- 订单进度 -->
        <!-- <view class="order-progress">订单进度</view> -->
        <!-- 操作栏 -->
        <!-- <view class="btn-bar">
          <view class="cancel btn-item">取消订单</view>
          <view class="delete btn-item">删除订单</view>
          <view class="complete btn-item">完成订单</view>
        </view> -->
      </view>
    </view>
    <view v-else class="no-data"><SuEmpty /></view>
  </view>
</template>

<script setup lang="ts">
// 全局属性
import { useUserStore } from '@/stores/useUserStore'
// api
import { getFoodOrderListApi } from '@/api/modules/kitchen/foodOrder'
// ts
import type { FoodOrderItem } from '@/api/modules/kitchen/foodOrder/types'
// utils
import { parseTime } from '@/utils/time'

const userStore = useUserStore()
// 订单列表
const activeTab = ref<'all' | 'mine'>('all')
const orderList = ref<FoodOrderItem[]>([])
const loading = ref(false)
let requestVersion = 0

// 切换订单范围
const switchTab = (tab: 'all' | 'mine') => {
  if (activeTab.value === tab) return
  if (tab === 'mine' && !(userStore.userInfo.id > 0)) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    return
  }
  activeTab.value = tab
  getFoodOrderList()
}

// 获取食物订单列表
const getFoodOrderList = async () => {
  const currentRequest = ++requestVersion
  const query = {
    createId: activeTab.value === 'mine' ? userStore.userInfo.id : 0
  }
  loading.value = true
  orderList.value = []
  try {
    const response = await getFoodOrderListApi(query)
    if (currentRequest !== requestVersion) return
    orderList.value = response.map((item) => ({
      ...item,
      dishArr: item.dishArr || [],
      createTime: parseTime(item.createTime, '{y}-{m}-{d} {h}:{i}:{s}')
    }))
  } catch (err) {
    if (currentRequest === requestVersion) console.error('获取食物订单列表失败', err)
  } finally {
    if (currentRequest === requestVersion) loading.value = false
  }
}

// 页面加载时触发
onLoad(() => {
  getFoodOrderList()
})
</script>

<style lang="scss" scoped>
.food-order {
  padding: 0 24rpx;
  padding-bottom: 40rpx;

  .tab-menu {
    position: sticky;
    top: 0; // 设置吸顶阈值，固定在页面内容区顶部
    z-index: 10;
    background-color: $pageBg; // 防止下面的订单内容透出来
    display: flex;
    gap: 8rpx;
    padding-bottom: 36rpx;

    .tab-item {
      flex: 1;
      font-size: 32rpx;
      color: $textDefault;
      border-radius: 28rpx;
      background-color: #f6f2ec;
      padding: 16rpx 0;
      text-align: center;
      transition:
        background-color 0.2s,
        color 0.2s;
    }

    .tab-item.active {
      color: #fff;
      background-color: $theme;
      font-weight: bold;
    }
  }

  .order-list {
    .order-item {
      margin-bottom: 36rpx;
      background-color: #fff;
      border-radius: 24rpx;
      padding: 24rpx;

      .order-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 2rpx solid $line;
        padding-bottom: 8rpx;

        .user-info {
          display: flex;
          align-items: center;

          .user-avatar {
            width: 80rpx;
            height: 80rpx;
          }

          .user-name {
            margin-left: 16rpx;
          }
        }

        .order-time {
          color: $textLight;
        }
      }

      .dish-list {
        .dish-item {
          display: flex;
          margin-top: 16rpx;

          .dish-img {
            width: 160rpx;
            height: 160rpx;
            text-align: center;
            line-height: 156rpx;
            background-color: #666;
            color: #fff;
            border-radius: 16rpx;
            overflow: hidden;
          }

          .dish-content {
            flex: 1;
            padding: 0 20rpx;

            .dish-name {
              color: $textDefault;
              height: 100rpx;
              font-size: 30rpx;
              font-weight: bold;
            }

            .price-num {
              display: flex;
              justify-content: space-between;

              .dish-price {
                color: $theme;
                font-size: 32rpx;
                font-weight: bold;
              }

              .dish-num {
                color: $textLight;
                font-size: 30rpx;
              }
            }
          }
        }

        .dish-item:last-child {
          margin-bottom: 0;
        }
      }

      .order-remark {
        margin-top: 16rpx;

        .no-remark {
          color: $textLight;
        }
      }

      .order-progress {
        margin-top: 16rpx;
      }

      .btn-bar {
        display: flex;
        justify-content: end;
        margin-top: 8rpx;

        .btn-item {
          padding: 8rpx 18rpx;
          border-radius: 38rpx;
        }

        .cancel {
          border: 2rpx solid $line;
        }

        .delete {
          margin-left: 8rpx;
          border: 2rpx solid $line;
        }

        .complete {
          margin-left: 8rpx;
          color: #fff;
          background-color: $theme;
        }
      }
    }
  }
  .no-data {
    margin-top: 40rpx;
    display: flex;
    justify-content: center;
  }
}
</style>
