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
    <scroll-view class="recipe-list" scroll-y :scroll-top="recipeScrollTop" :show-scrollbar="false" @scroll="onRecipeScroll" @scrolltolower="loadMoreRecipes">
      <view v-for="item in recipeList" :key="item.id" class="recipe-item">
        <!-- 主图 -->
        <view class="recipe-img">
          <SuImage :src="item.mainImageUrl" />
        </view>
        <!-- 详情信息 -->
        <view class="recipe-content">
          <view class="recipe-name">{{ item.name }}</view>
        </view>
        <view class="arrow">
          <wd-icon name="right" :size="20" />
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
import { getRecipeListApi } from '@/api/modules/kitchen/recipe'
// ts
import type { RecipeItem } from '@/api/modules/kitchen/recipe/types'
// utils

const userStore = useUserStore()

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
const loadError = ref(false)
const hasMore = ref(true)
const pageSize = 20
let page = 0
let requestId = 0

// 获取菜谱列表
const getRecipeList = async (loadMore = false) => {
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
    createId: userStore.userInfo.id,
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
  if (!loadError.value) getRecipeList(true)
}

onLoad(() => {
  getRecipeCategoryList()
  getRecipeList()
})

onUnload(() => {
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
      }
      .arrow {
        display: flex;
        align-items: center;
        color: $textLight;
      }
    }
  }
}
</style>
