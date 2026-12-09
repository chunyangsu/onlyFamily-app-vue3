<template>
  <view v-if="props.enablePreview" class="su-image" @click.stop>
    <wd-img :width="props.width" :height="props.height" :src="localSrc" :preview-src="props.previewSrc" enable-preview />
  </view>
  <view v-else class="su-image">
    <wd-img :width="props.width" :height="props.height" :src="localSrc" />
  </view>
</template>

<script lang="ts">
export default {
  name: 'SuImage' // 图片展示组件
}
</script>
<script setup lang="ts">
// 全局属性
// api
// ts
// utils

// props属性
interface Props {
  id?: number // 获取图片的数据id
  src?: string // 图片地址
  enablePreview?: boolean // 是否支持点击预览
  previewSrc?: string // 预览原图地址，未传则使用当前图片地址
  name?: string // 图片名称
  type?: string // 类型
  width?: string // 宽度
  height?: string // 高度
  module?: string // 所属业务模块
  access?: 'private' | 'public' // 权限：私有、公有
  source?: 'local' | 'oss' // 来源
}

const props = withDefaults(defineProps<Props>(), {
  id: 0,
  src: '',
  enablePreview: false,
  previewSrc: '',
  name: '',
  type: '',
  width: '100%',
  height: '100%',
  module: '',
  access: 'private',
  source: 'oss'
})

// 获取本地图片地址
const getImageUrl = (name: string) => {
  const src = `/static/images/${name}`
  return src
}

const localSrc = computed(() => {
  if (props.src !== '') {
    // 指定地址
    return props.src
  }
  if (props.name !== '') {
    // 图片名称
    if (props.source === 'oss') {
      // 阿里云OSS
      return 'https://only-family-static.oss-cn-shanghai.aliyuncs.com/' + props.name
    }
    // 本地
    return getImageUrl(props.name)
  }
  return ''
})
</script>

<style lang="scss" scoped>
.su-image {
  // display: flex;
  width: 100%;
  height: 100%;
}
</style>
