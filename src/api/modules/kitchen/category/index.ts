import request from '@/api/service'
import type { RecipeCategoryForm } from '@/api/modules/kitchen/category/types'

/**
 * 获取菜谱分类列表
 * @returns
 */
export const getRecipeCategoryListApi = () => {
  return request({
    url: '/api/recipeCategory/getList',
    method: 'GET'
  })
}

/**
 * 新建菜谱分类
 *
 * @param data
 */
export function createRecipeCategoryApi(data: RecipeCategoryForm) {
  return request({
    url: '/api/recipeCategory/create',
    method: 'POST',
    data: data
  })
}
