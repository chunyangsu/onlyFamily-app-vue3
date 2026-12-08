<template>
  <view class="su-container recipe-manage">
    <!-- 表单 -->
    <view class="main">
      <view class="card-item">
        <SuFormItem title="菜品主图" required>
          <SuUpload v-model="attachmentIdArr" :data="attachmentList" module="kitchen" moduleType="recipe" accept="image" />
        </SuFormItem>
      </view>
      <view class="card-item">
        <SuFormItem title="菜品名称" required>
          <SuInput v-model="formData.name" placeholder="请输入菜品名称" />
        </SuFormItem>
      </view>
      <view class="card-item">
        <SuFormItem title="菜品分类" required>
          <wd-cell placeholder="请选择" :value="selectedCategoryLabel" is-link @click="show = true" />
          <wd-picker v-model="categoryArr" v-model:visible="show" :columns="categoryList" />
        </SuFormItem>
      </view>
      <view class="card-item">
        <SuFormItem title="菜品介绍">
          <SuInput v-model="formData.introduction" type="textarea" placeholder="请输入菜品介绍" />
        </SuFormItem>
      </view>
      <view class="card-item">
        <SuFormItem title="制作过程">
          <SuInput v-model="formData.makeProcess" type="textarea" placeholder="请输入制作过程" />
        </SuFormItem>
      </view>
      <view class="card-item">
        <SuFormItem title="价格" required>
          <view class="dish-price">
            <SuInputNumber v-model="formData.price" placeholder="请输入价格">
              <template #prefix>
                <view class="money-icon">￥</view>
              </template>
              <template #suffix>
                <view class="dish-unit">/ 份</view>
              </template>
            </SuInputNumber>
          </view>
        </SuFormItem>
      </view>
    </view>
    <!-- 底部按钮 -->
    <view class="footer" @click="saveData">确定</view>
  </view>
</template>

<script setup lang="ts">
// api
import { getRecipeCategoryListApi } from '@/api/modules/kitchen/category'
import { createRecipeApi, getRecipeDetailApi, editRecipeApi } from '@/api/modules/kitchen/recipe'
// ts
import type { RecipeCategoryItem } from '@/api/modules/kitchen/category/types'
import type { RecipeForm } from '@/api/modules/kitchen/recipe/types'

const pageProxy = getCurrentInstance()?.proxy as { getOpenerEventChannel?: () => UniApp.EventChannel } | null | undefined
const saving = ref(false)
let returnTimer: ReturnType<typeof setTimeout> | undefined

// 页面属性
const page = ref<$Page>({
  type: '',
  title: ''
})
// 表单数据
const formData = ref<RecipeForm>({
  id: 0,
  name: '',
  mainImageId: 0,
  categoryId: 0,
  introduction: '',
  makeProcess: '',
  price: ''
})

interface AttachmentItem {
  id: number
  url: string
}

// 初始化数据
const initData = () => {
  formData.value = {
    id: 0,
    name: '',
    mainImageId: 0,
    categoryId: 0,
    introduction: '',
    makeProcess: '',
    price: ''
  }
  attachmentIdArr.value = []
  attachmentList.value = []
  categoryArr.value = []
  categoryList.value = []
  show.value = false
}

// 已上传的附件id数组
const attachmentIdArr = ref<number[]>([])
// 附件列表
const attachmentList = ref<AttachmentItem[]>([])
const categoryArr = ref<string[]>(['1'])
const categoryList = ref<RecipeCategoryItem[]>([])

const show = ref(false)

// 获取菜谱分类列表
const getRecipeCategoryList = async () => {
  getRecipeCategoryListApi().then((res: any) => {
    categoryList.value = []
    res.forEach((item: any) => {
      categoryList.value.push({
        value: item.id.toString(),
        label: item.name
      })
    })
  })
}

const selectedCategoryLabel = computed(() => {
  return categoryList.value.find((item) => item.value === categoryArr.value[0])?.label || ''
})

// const categoryName = ref('')
// 新建菜品分类
// const createRecipeCategory = () => {
//   const params = {
//     name: categoryName.value
//   }
//   createRecipeCategoryApi(params).then((response) => { })
// }

// 获取详情
const getDetail = async (id: number) => {
  const response = await getRecipeDetailApi(id)
  attachmentList.value = []
  formData.value = {
    id: response.id,
    name: response.name,
    mainImageId: 0,
    categoryId: 0,
    introduction: response.introduction,
    makeProcess: response.makeProcess,
    price: response.price
  }
  categoryArr.value = [response.categoryId.toString()]
  attachmentIdArr.value = [response.mainImageId]
  attachmentList.value.push({
    id: response.mainImageId,
    url: response.mainImageUrl
  })
}

// 保存
const saveData = async () => {
  if (saving.value) return
  try {
    // 表单校验
    if (attachmentIdArr.value.length === 0) {
      uni.showToast({ title: '菜品主图不能为空', icon: 'none' })
      return
    }
    if (formData.value.name.trim() === '') {
      uni.showToast({ title: '菜品名称不能为空', icon: 'none' })
      return
    }
    if (categoryArr.value.length === 0) {
      uni.showToast({ title: '菜品分类不能为空', icon: 'none' })
      return
    }
    if (formData.value.price.trim() === '') {
      uni.showToast({ title: '价格不能为空', icon: 'none' })
      return
    }

    const tempData: RecipeForm = {
      id: page.value.type === 'edit' ? formData.value.id : 0,
      name: formData.value.name,
      mainImageId: attachmentIdArr.value[0],
      categoryId: Number(categoryArr.value[0]),
      introduction: formData.value.introduction,
      makeProcess: formData.value.makeProcess,
      price: formData.value.price
    }
    saving.value = true
    const request = page.value.type === 'create' ? createRecipeApi(tempData) : editRecipeApi(tempData)
    await request
    uni.showToast({
      title: page.value.type === 'create' ? '添加成功' : '编辑成功',
      icon: 'success'
    })

    // 保存成功后立即通知来源页；即使用户提前返回，也能刷新列表。
    const eventChannel = pageProxy?.getOpenerEventChannel?.()
    eventChannel?.emit(page.value.type === 'create' ? 'recipeCreated' : 'recipeUpdated')
    returnTimer = setTimeout(() => {
      // 返回上一页
      uni.navigateBack({
        delta: 1,
        fail: () => {
          saving.value = false
        }
      })
    }, 1000)
  } catch (err) {
    saving.value = false
    // 接口请求失败
    console.error(err)
  }
}

// 页面加载时触发
onLoad((options) => {
  initData()
  if (options?.id && Number(options?.id) > 0) {
    page.value.type = 'edit'
    page.value.title = '编辑菜谱'
    void getDetail(Number(options.id))
  } else {
    page.value.type = 'create'
    page.value.title = '添加菜谱'
  }
  uni.setNavigationBarTitle({ title: page.value.title })
  getRecipeCategoryList()
})

onUnload(() => {
  clearTimeout(returnTimer)
})
</script>

<style lang="scss" scoped>
.recipe-manage {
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
    z-index: 9;
  }
}
</style>
