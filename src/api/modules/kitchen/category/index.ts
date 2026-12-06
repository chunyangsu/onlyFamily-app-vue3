import request from '@/api/service'
import type { RecipeCategoryForm } from '@/api/modules/kitchen/category/types'

/**
 * 获取菜品分类列表
 * @returns
 */
export const getRecipeCategoryListApi = () => {
  return request({
    url: '/api/dishCategory/getList',
    method: 'GET'
  })
}

/**
 * 新建菜品分类
 *
 * @param data
 */
export function createRecipeCategoryApi(data: RecipeCategoryForm) {
  return request({
    url: '/api/dishCategory/create',
    method: 'POST',
    data: data
  })
}
