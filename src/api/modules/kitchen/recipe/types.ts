// 菜谱查询参数
export interface RecipeQuery {
  page?: number // 页码
  pageSize?: number // 每页条数
  createId: number // 创建人id：为0时获取全部数据
  name: string // 名称
  categoryIds?: string // 所属分类，不传时获取全部分类
}

// 菜谱列表字段
export interface RecipeItem {
  id: number
  name: string // 名称
  mainImageId: number // 菜品主图id
  mainImageUrl: string // 菜品主图url地址
  categoryId: number // 分类id
  categoryName: string // 分类名称
  introduction: string // 介绍
  makeProcess: string // 制作过程
  createId: number // 创建人id
}

// 菜单查询参数
export interface FoodMenuQuery {
  name: string // 菜品名称
  categoryIds: string // 所属分类
}

// 菜单列表字段
export interface FoodMenuItem {
  categoryId: number
  categoryName: string
  dishList: DishItem[]
}

// 菜谱列表字段
export interface DishItem {
  id: number
  name: string // 名称
  mainImageId: number // 菜品主图id
  mainImageUrl: string // 菜品主图url地址
  price: string // 价格
  saleNum: number // 销量
  cartNum: number // 购物车数量(临时暂存)
}

// 菜谱表单
export interface RecipeForm {
  id: number
  name: string // 名称
  mainImageId: number // 菜品主图id
  categoryId: number // 分类id
  introduction: string // 介绍
  makeProcess: string // 制作过程
  price: string // 价格
}

/**
 * 菜谱详情
 */
export interface RecipeDetailResponse {
  id: number
  name: string
  mainImageId: number
  mainImageUrl: string
  categoryId: number
  categoryName: string
  introduction: string
  makeProcess: string
  isPublish: boolean
  price: string
}

/**
 * 删除菜谱
 */
export interface DeleteRecipeResponse {
  id: number
  name: string
}
