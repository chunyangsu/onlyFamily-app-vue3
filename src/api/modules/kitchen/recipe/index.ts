import request from '@/api/service'
import type { RecipeQuery, RecipeItem, FoodMenuQuery, FoodMenuItem, RecipeForm, DeleteRecipeResponse } from '@/api/modules/kitchen/recipe/types'

/**
 * 获取菜谱列表
 * @returns
 */
export const getRecipeListApi = (query: RecipeQuery): Promise<$PageResult<RecipeItem[]>> => {
  return request<$PageResult<RecipeItem[]>>({
    url: '/api/recipe/getList',
    method: 'GET',
    data: query
  })
}

/**
 * 获取菜单列表
 * @returns
 */
export const getFoodMenuListApi = (query: FoodMenuQuery): Promise<$PageResult<FoodMenuItem[]>> => {
  return request<$PageResult<FoodMenuItem[]>>({
    url: '/api/recipe/getFoodMenuList',
    method: 'GET',
    data: query
  })
}

/**
 * 新建菜谱
 *
 * @param data
 */
export function createRecipeApi(data: RecipeForm) {
  return request({
    url: '/api/recipe/create',
    method: 'POST',
    data: data
  })
}

/**
 * 删除菜谱
 *
 * @param data
 */
export function deleteRecipeApi(id: number): Promise<DeleteRecipeResponse> {
  return request<DeleteRecipeResponse>({
    url: '/api/recipe/delete/' + id,
    method: 'DELETE'
  })
}
