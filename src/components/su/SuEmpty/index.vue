<template>
  <view class="su-empty">
    <!-- 插槽 -->
    <slot>
      <view :style="{ color: props.color }">暂无数据</view>
    </slot>
  </view>
</template>

<script lang="ts">
export default {
  name: 'SuEmpty' // 空数据占位展示组件
}
</script>
<script setup lang="ts">
// 全局属性
// api
// ts
// utils

// props属性
interface Props {
  color?: string // 字体颜色
}

const props = withDefaults(defineProps<Props>(), {
  color: '#8d8d8d'
})
</script>

<style lang="scss" scoped>
.su-empty {
  font-size: 32rpx;
}
</style>
