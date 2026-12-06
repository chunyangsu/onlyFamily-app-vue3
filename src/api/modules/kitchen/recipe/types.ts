// 菜品查询参数
export interface RecipeQuery {
  name: string // 菜品名称
}

// 菜品列表字段
export interface RecipeItem {
  id: number
  name: string // 名称
  mainImageId: number // 菜品主图id
  mainImageUrl: string // 菜品主图url地址
  price: string // 价格
  saleNum: number // 销量
  cartNum: number // 购物车数量(临时暂存)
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
  dishList: RecipeItem[]
}

// 菜谱表单
export interface RecipeForm {
  name: string // 名称
  mainImageId: number // 菜品主图id
  categoryId: number // 分类id
  introduction: string // 介绍
  makeProcess: string // 制作过程
  price: string // 价格
}
