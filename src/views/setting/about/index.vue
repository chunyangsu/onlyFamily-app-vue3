<template>
  <view class="su-container about">
    <!-- <view class="title">唯家 · OnlyFamily</view> -->
    <view class="content">
      <view class="paragraph">唯家（OnlyFamily）是一个专属于家庭成员的私密生活空间，致力于让家庭生活变得更加简单、有序和温暖。</view>
      <view class="paragraph">我们希望通过数字化的方式，将家庭日常生活中的各种事务连接起来，让每一个家庭成员都能参与其中，共同记录、分享和经营属于自己的家庭生活。 </view>
      <view class="paragraph">
        从一日三餐到家庭收支，从生活点滴到家庭记忆，唯家希望成为每个家庭日常生活中的小帮手，让家庭成员之间的沟通更加顺畅，让家庭生活中的每一件小事都变得更加有序。
        在这里，每个家庭都可以拥有一个独立的空间，每位家庭成员都可以找到属于自己的位置。
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
// 全局属性
// api
// ts
// utils
</script>

<style lang="scss" scoped>
.about {
  padding: 24rpx 20rpx 0 24rpx;
  // .title {
  //   font-size: 32rpx;
  //   font-weight: bold;
  //   text-align: center;
  // }
  .content {
    // background-color: #fff;
    // border-radius: 24rpx;
    // padding: 24rpx;
    color: $textGrey;
    font-size: 32rpx;
    .paragraph {
      text-indent: 1em;
      line-height: 1.8;
    }
  }
}
</style>
