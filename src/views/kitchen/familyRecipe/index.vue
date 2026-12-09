<template>
  <view class="su-container family-recipe">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <SuSearch v-model="searchQuery.name" placeholder="菜品名称" @search="searchRecipe" />
    </view>
    <scroll-view class="category-scroll" scroll-x :show-scrollbar="false">
      <view class="category-list">
        <view v-for="item in categoryList" :key="item.id" :class="[activedCategory === item.id ? 'active' : '', 'category-item']" @click="selectCategory(item.id)">
          <view class="category-name">{{ item.name }}</view>
        </view>
      </view>
    </scroll-view>
    <scroll-view
      class="recipe-list"
      scroll-y
      :scroll-top="recipeScrollTop"
      :show-scrollbar="false"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRecipeRefresh"
      @scroll="onRecipeScroll"
      @scrolltolower="loadMoreRecipes"
    >
      <view v-for="item in recipeList" :key="item.id" class="recipe-item">
        <!-- 主图 -->
        <view class="recipe-img">
          <SuImage :src="item.mainImageUrl" enable-preview />
        </view>
        <!-- 详情信息 -->
        <view class="recipe-content">
          <view class="recipe-name">{{ item.name }}</view>
          <view v-if="item.createId === userStore.userInfo.id" class="btn-bar">
            <view class="btn-delete btn-item" @click="deleteRecipe(item.id)">删除</view>
            <view class="btn-edit btn-item" @click="goToRecipeManage(item.id)">编辑</view>
          </view>
        </view>
      </view>
      <view v-if="loading" class="list-tip">加载中...</view>
      <view v-else-if="loadError" class="list-tip" @click="getRecipeList(recipeList.length > 0)">加载失败，点击重试</view>
      <view v-else-if="recipeList.length === 0" class="list-tip">暂无菜谱</view>
      <view v-else-if="!hasMore" class="list-tip">没有更多菜谱了</view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
// 全局属性
import { useUserStore } from '@/stores/useUserStore'
// api
import { getRecipeCategoryListApi } from '@/api/modules/kitchen/category'
import { getRecipeListApi, deleteRecipeApi } from '@/api/modules/kitchen/recipe'
// ts
import type { RecipeItem } from '@/api/modules/kitchen/recipe/types'
// utils

const pageProxy = getCurrentInstance()?.proxy as { getOpenerEventChannel?: () => UniApp.EventChannel } | null | undefined
const userStore = useUserStore()
const isMyRecipe = ref(false)

const searchQuery = ref({
  name: ''
})

// 搜索菜谱
const searchRecipe = () => {
  console.log(searchQuery.value.name)
  uni.showToast({
    title: '正在开发，敬请期待',
    icon: 'none'
  })
}

interface RecipeCategoryItem {
  id: number
  name: string
}

// 当前高亮分类
const activedCategory = ref<number>(0)
// 分类列表
const categoryList = ref<RecipeCategoryItem[]>([{ id: 0, name: '全部' }])

// 获取菜谱分类列表
const getRecipeCategoryList = async () => {
  try {
    const response = (await getRecipeCategoryListApi()) as RecipeCategoryItem[]
    categoryList.value = [{ id: 0, name: '全部' }, ...response.map((item) => ({ id: item.id, name: item.name }))]
  } catch (error) {
    console.error('获取菜谱分类失败', error)
  }
}

const recipeList = ref<RecipeItem[]>([])
const recipeScrollTop = ref(0)
let lastScrollTop = 0
const loading = ref(false)
const refreshing = ref(false)
const loadError = ref(false)
const hasMore = ref(true)
const pageSize = 20
let page = 0
let requestId = 0
let disposed = false
let recipeReloadPending = false
const deleting = ref(false)

// 获取菜谱列表
const getRecipeList = async (loadMore = false) => {
  if (disposed) return
  if (loadMore && (loading.value || !hasMore.value)) return

  if (!loadMore) {
    // 切换分类后，旧请求的响应不再更新当前列表。
    requestId += 1
    recipeList.value = []
    page = 0
    hasMore.value = true
  }
  const currentRequestId = requestId
  const nextPage = page + 1
  loading.value = true
  loadError.value = false
  const query = {
    createId: isMyRecipe.value ? userStore.userInfo.id : 0,
    name: '', // 名称
    categoryIds: activedCategory.value > 0 ? activedCategory.value.toString() : '', // 所属分类
    page: nextPage,
    pageSize
  }
  try {
    const response = await getRecipeListApi(query)
    if (currentRequestId !== requestId) return
    recipeList.value = loadMore ? [...recipeList.value, ...response.list] : response.list
    page = nextPage
    hasMore.value = response.list.length > 0 && recipeList.value.length < response.total
  } catch (error) {
    if (currentRequestId !== requestId) return
    loadError.value = true
    console.error('获取菜谱列表失败', error)
  } finally {
    if (currentRequestId === requestId) loading.value = false
  }
}

const selectCategory = (categoryId: number) => {
  if (activedCategory.value === categoryId) return
  activedCategory.value = categoryId
  // 先同步实际位置，再设置为 0，保证连续切换也能触发回顶。
  recipeScrollTop.value = lastScrollTop
  nextTick(() => {
    recipeScrollTop.value = 0
    lastScrollTop = 0
  })
  getRecipeList()
}

const onRecipeScroll = (event: { detail: { scrollTop: number } }) => {
  lastScrollTop = event.detail.scrollTop
}

const loadMoreRecipes = () => {
  if (!loadError.value && !refreshing.value) getRecipeList(true)
}

// 编辑、删除及下拉刷新都从当前分类的第一页重新加载。
const refreshRecipeList = async () => {
  if (disposed) return
  recipeScrollTop.value = lastScrollTop
  await nextTick()
  if (disposed) return
  recipeScrollTop.value = 0
  lastScrollTop = 0
  await getRecipeList()
}

const onRecipeRefresh = async () => {
  if (refreshing.value || disposed) return
  refreshing.value = true
  try {
    await refreshRecipeList()
  } finally {
    refreshing.value = false
  }
}

// 跳转"编辑菜谱"页面
const goToRecipeManage = (id: number) => {
  uni.navigateTo({
    url: `/views/kitchen/recipeManage/index?id=${id}`,
    events: {
      recipeUpdated: () => {
        if (disposed) return
        recipeReloadPending = true
        // 转发给厨房首页，返回厨房时同步菜单及购物车中的菜谱信息。
        pageProxy?.getOpenerEventChannel?.()?.emit('recipeUpdated')
      }
    }
  })
}

// 删除菜谱
const deleteRecipe = async (id: number) => {
  if (deleting.value || disposed) return
  deleting.value = true
  const eventChannel = pageProxy?.getOpenerEventChannel?.()
  try {
    const { confirm } = await uni.showModal({
      title: '删除菜谱',
      content: '确认删除该菜谱吗？删除后无法恢复。',
      confirmText: '确认',
      cancelText: '取消'
    })
    if (!confirm || disposed) return

    await deleteRecipeApi(id)
    // 通知来源页，返回厨房时重新加载菜单及购物车数据。
    eventChannel?.emit('recipeDeleted')
    if (disposed) return
    uni.showToast({ title: '删除成功', icon: 'success' })
    await refreshRecipeList()
  } catch (error) {
    console.error('删除菜谱失败', error)
    if (disposed) return
    const failure = error as { msg?: string; statusCode?: number }
    // 业务及网络错误已由请求封装提示，补充 HTTP 错误提示。
    if (failure?.statusCode && failure.statusCode !== 401) {
      uni.showToast({ title: failure.msg || '删除失败，请稍后重试', icon: 'none' })
    }
  } finally {
    deleting.value = false
  }
}

onLoad((options) => {
  isMyRecipe.value = options?.source === 'myRecipe'
  uni.setNavigationBarTitle({ title: isMyRecipe.value ? '我的菜谱' : '家庭菜谱' })
  getRecipeCategoryList()
  getRecipeList()
})

onShow(() => {
  if (!recipeReloadPending || disposed) return
  recipeReloadPending = false
  void refreshRecipeList()
})

onUnload(() => {
  disposed = true
  requestId += 1
})
</script>

<style lang="scss" scoped>
.family-recipe {
  position: fixed;
  top: var(--window-top, 0px);
  right: 0;
  bottom: var(--window-bottom, 0px);
  left: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  padding: 0 24rpx;
  padding-bottom: env(safe-area-inset-bottom);
  .search-bar {
    flex-shrink: 0;
  }

  .category-scroll {
    flex-shrink: 0;
    width: 100%;
    height: 120rpx;
    white-space: nowrap;
  }
  .category-list {
    display: flex;
    align-items: center;
    height: 100%;
    .category-item {
      flex-shrink: 0;
      white-space: nowrap;
      color: $textDefault;
      background-color: $themeBg;
      padding: 10rpx 28rpx 12rpx 28rpx;
      border-radius: 30rpx;
      margin-left: 16rpx;
    }
    .category-item:first-child {
      margin-left: 0;
    }
    .category-item.active {
      color: #fff;
      background-color: $theme;
    }
  }
  .recipe-list {
    flex: 1;
    height: 0;
    min-height: 0;
    overflow: hidden;
    margin-top: 20rpx;
    .list-tip {
      padding: 24rpx 0;
      text-align: center;
      color: $textLight;
    }
    .recipe-item {
      display: flex;
      margin-bottom: 16rpx;

      .recipe-img {
        flex-shrink: 0;
        width: 160rpx;
        height: 160rpx;
        text-align: center;
        line-height: 156rpx;
        background-color: #666;
        color: #fff;
        border-radius: 16rpx;
        overflow: hidden;
      }

      .recipe-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-width: 0;
        padding: 0 20rpx;
        border-bottom: 2rpx solid $line;

        .recipe-name {
          overflow-wrap: break-word;
          font-weight: bold;
          color: $textDark;
          margin-top: 24rpx;
          font-size: 32rpx;
        }
        .btn-bar {
          display: flex;
          justify-content: end;
          margin-bottom: 12rpx;
          .btn-item {
            padding: 2rpx 14rpx 4rpx 14rpx;
          }
          .btn-delete {
            color: $danger;
            border: 2rpx solid $danger;
            border-radius: 30rpx;
          }
          .btn-edit {
            margin-left: 20rpx;
            color: $theme;
            border: 2rpx solid $theme;
            border-radius: 30rpx;
          }
        }
      }
    }
  }
}
</style>
