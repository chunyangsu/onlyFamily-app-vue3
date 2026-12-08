import request from '@/api/service'
import type { RecipeQuery, RecipeItem, FoodMenuQuery, FoodMenuItem, RecipeForm, RecipeDetailResponse, DeleteRecipeResponse } from '@/api/modules/kitchen/recipe/types'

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
 * 编辑菜谱
 *
 * @param data
 */
export function editRecipeApi(data: RecipeForm) {
  return request({
    url: '/api/recipe/edit',
    method: 'PUT',
    data: data
  })
}

/**
 * 获取菜谱详情
 * @returns
 */
export const getRecipeDetailApi = (id: number): Promise<RecipeDetailResponse> => {
  return request<RecipeDetailResponse>({
    url: '/api/recipe/getDetail/' + id,
    method: 'GET'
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
