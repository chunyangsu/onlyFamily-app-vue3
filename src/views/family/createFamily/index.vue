<template>
  <view class="su-container create-family">
    <!-- 表单 -->
    <view class="main">
      <!-- <view class="card-item">
        <SuFormItem title="家庭头像" required>
          <SuUpload v-model="attachmentList" module="family" moduleType="avatar" accept="image" />
        </SuFormItem>
      </view> -->
      <view class="card-item">
        <SuFormItem title="家庭名称" required>
          <SuInput v-model="formData.name" placeholder="请输入家庭名称" />
        </SuFormItem>
      </view>
      <view class="card-item">
        <SuFormItem title="家庭简介">
          <SuInput v-model="formData.introduction" type="textarea" placeholder="请输入家庭简介" />
        </SuFormItem>
      </view>
    </view>
    <!-- 底部按钮 -->
    <view class="footer" @click="saveData">确定</view>
  </view>
</template>

<script setup lang="ts">
// api
import { createFamilyApi } from '@/api/modules/family/index'
// ts
import type { CreateFamilyRequest, CreateFamilyResponse } from '@/api/modules/family/types'
import { useUserStore } from '@/stores/useUserStore'

const userStore = useUserStore()
const saving = ref(false)
const fromLogin = ref(false)

// 表单数据
const formData = ref<CreateFamilyRequest>({
  name: '',
  introduction: ''
})

// const attachmentList = ref<number[]>([])

// 保存
const saveData = async () => {
  if (saving.value) return
  saving.value = true
  let navigationScheduled = false
  try {
    // 表单校验
    // if (attachmentList.value.length === 0) {
    //   uni.showToast({ title: '家庭头像不能为空', icon: 'none' })
    //   return
    // }
    if (formData.value.name.trim() === '') {
      uni.showToast({ title: '家庭名称不能为空', icon: 'none' })
      return
    }

    const tempData: CreateFamilyRequest = {
      name: formData.value.name,
      introduction: formData.value.introduction
    }
    const response: CreateFamilyResponse = await createFamilyApi(tempData)
    const profileLoaded = await userStore.applyCreatedFamily(response)
    if (!userStore.token || userStore.userInfo.familyId !== response.id) return
    uni.showToast({
      title: profileLoaded ? '创建成功' : '已创建家庭，成员资料暂未加载',
      icon: profileLoaded ? 'success' : 'none'
    })

    const currentToken = userStore.token
    const familyId = response.id
    setTimeout(() => {
      if (userStore.token !== currentToken || userStore.userInfo.familyId !== familyId) return
      uni.reLaunch({
        url: fromLogin.value ? '/pages/home/index' : '/pages/my/index',
        fail: () => {
          saving.value = false
        }
      })
    }, 1000)
    navigationScheduled = true
  } catch (err) {
    // if ((err as { statusCode?: number })?.statusCode === 401) return
    console.error(err)
  } finally {
    // 跳转等待期间继续阻止重复点击
    if (!navigationScheduled) saving.value = false
  }
}

// 页面加载时触发
onLoad((options) => {
  fromLogin.value = options?.fromLogin === '1'
})
</script>

<style lang="scss" scoped>
.create-family {
  display: flex;
  flex-direction: column;
  padding: 0 24rpx;
  padding-bottom: 160rpx;

  .main {
    .card-item {
      margin-bottom: 24rpx;
    }

    .dish-price {
      .money-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 64rpx;
        height: 100%;
        background-color: #f8f8f8;
        font-size: 32rpx;
      }

      .dish-unit {
        display: flex;
        align-items: center;
        height: 100%;
        padding-right: 24rpx;
      }
    }
  }

  .footer {
    position: fixed;
    bottom: 48rpx;
    font-size: 32rpx;
    width: calc(100% - 48rpx);
    padding: 18rpx 0;
    border-radius: 50rpx;
    background-color: $theme;
    text-align: center;
    color: #fff;
  }
}
</style>
