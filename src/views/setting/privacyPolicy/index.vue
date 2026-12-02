<template>
  <view class="su-container privacy-policy">
    <view class="article-title">唯家 OnlyFamily 隐私政策</view>
    <view class="article-date">更新日期：2026年12月2日</view>

    <view class="article-content">
      <view class="paragraph">欢迎使用唯家（OnlyFamily）！</view>
      <view class="paragraph">我们重视每一位用户的个人信息和隐私保护。本隐私政策用于说明您在使用唯家微信小程序时，我们如何收集、使用、存储和保护您的个人信息，以及您享有的相关权利。</view>
      <view class="paragraph">请您在使用服务前仔细阅读本政策。</view>

      <view v-for="section in sections" :key="section.title" class="section">
        <view class="section-title">{{ section.title }}</view>
        <view v-if="section.introduction" class="paragraph">{{ section.introduction }}</view>
        <view v-for="detail in section.details" :key="detail.title" class="detail">
          <view v-if="detail.inline" class="paragraph">
            <text class="detail-label">{{ detail.title }}</text>
            <text> {{ detail.text }}</text>
          </view>
          <view v-else>
            <view class="detail-title">{{ detail.title }}</view>
            <view class="paragraph">{{ detail.text }}</view>
          </view>
        </view>
        <view v-if="section.items" class="clause-list">
          <view v-for="(item, index) in section.items" :key="item" class="clause-item">
            <text class="clause-marker">{{ section.unordered ? '•' : `${index + 1}.` }}</text>
            <text class="clause-text">{{ item }}</text>
          </view>
        </view>
        <view v-for="paragraph in section.paragraphs" :key="paragraph" class="paragraph section-paragraph">{{ paragraph }}</view>
      </view>
    </view>

    <view class="article-footer">
      <view class="brand">唯家 OnlyFamily</view>
      <!-- <view>让爱与生活，在家中汇聚。</view> -->
    </view>
  </view>
</template>

<script setup lang="ts">
interface PrivacySection {
  title: string
  introduction?: string
  details?: { title: string; text: string; inline?: boolean }[]
  items?: string[]
  unordered?: boolean
  paragraphs?: string[]
}

const sections: PrivacySection[] = [
  {
    title: '一、我们收集和使用的信息',
    introduction: '为了向您提供家庭生活管理服务，我们可能根据实际功能需要处理以下信息：',
    details: [
      {
        title: '1. 账号信息',
        text: '当您使用微信登录时，我们会根据微信登录机制获取必要的用户标识，用于身份验证和账号关联。'
      },
      {
        title: '2. 个人资料',
        text: '当您主动完善个人资料时，我们会保存您提供的昵称、头像等信息，用于个人身份展示。'
      },
      {
        title: '3. 家庭信息',
        text: '当您创建或加入家庭时，我们会处理家庭名称、家庭头像、家庭简介、成员关系及相关权限信息，用于家庭管理和成员身份识别。'
      },
      {
        title: '4. 家庭业务信息',
        text: '当您使用相关功能时，我们会处理您主动创建或提交的菜品、菜单、点餐记录等信息。未来开放家庭收支、生活分享等功能后，也可能根据实际功能处理相应数据。'
      },
      {
        title: '5. 图片信息',
        text: '当您主动选择或拍摄头像、菜品图片及其他照片时，我们会将您选择的图片上传并保存，用于对应功能的展示。'
      },
      {
        title: '6. 服务运行信息',
        text: '为了保障服务正常运行和排查故障，我们可能处理必要的请求日志、访问时间及相关技术信息。'
      }
    ],
    paragraphs: ['我们仅在提供服务所必需的范围内处理相关信息，不会主动收集与产品功能无关的信息。']
  },
  {
    title: '二、信息存储与保护',
    items: [
      '唯家的业务数据目前存储在阿里云服务器及数据库中，用户主动上传的图片和附件存储在阿里云对象存储服务（OSS）中。',
      '目前相关数据存储于中国境内的云服务资源中。',
      '我们会采取合理的技术措施和访问权限管理机制，保护用户信息，防止未经授权的访问、泄露、篡改或丢失。',
      '我们仅在提供服务所必要的期限内保存相关信息。超过必要保存期限后，将依法删除或进行匿名化处理；法律法规另有规定的除外。'
    ]
  },
  {
    title: '三、信息共享与披露',
    items: [
      '我们不会随意向无关第三方出售或共享用户个人信息。',
      '为提供服务器、数据库和图片存储等基础服务，我们会使用阿里云相关服务。相关服务提供商仅在提供服务所必需的范围内处理相关数据。',
      '您加入家庭后，家庭空间内的信息可能按照功能权限向该家庭其他成员展示。',
      '不同家庭空间相互独立，用户只能在相应权限范围内访问家庭信息。',
      '除法律法规要求或取得合法授权等情形外，我们不会主动向其他第三方公开披露您的个人信息。'
    ]
  },
  {
    title: '四、您的个人信息权利',
    introduction: '您依法享有对个人信息进行访问、更正、删除及撤回授权等权利。',
    items: [
      '您可以通过个人资料页面修改昵称、头像等信息。',
      '您可以根据产品提供的功能管理自己的家庭资料及相关内容。',
      '您可以通过微信或手机系统的权限管理设置，关闭相机、相册等相关权限。',
      '如您希望删除个人信息或注销账号，可以通过小程序提供的相关功能或反馈渠道向我们提出申请。',
      '对于依法需要保留的信息，我们将在法律法规允许的范围内进行必要处理。'
    ]
  },
  {
    title: '五、设备权限说明',
    introduction: '唯家可能根据功能需要申请以下设备权限：',
    details: [
      {
        title: '相机权限：',
        text: '用于拍摄个人头像、家庭头像、菜品图片及其他需要上传的照片。'
      },
      {
        title: '相册权限：',
        text: '用于选择手机中已有的图片并上传至唯家。',
        inline: true
      }
    ],
    paragraphs: ['上述权限仅在您主动使用对应功能时申请。您可以自主决定是否授权，并随时通过系统设置调整相关权限。', '拒绝相关权限不会影响不依赖这些权限的其他功能正常使用。']
  },
  {
    title: '六、未成年人保护',
    introduction: '唯家重视未成年人个人信息保护。',
    paragraphs: ['如果您是不满十四周岁的未成年人，应在父母或其他监护人的同意和指导下使用唯家服务。', '如监护人发现未成年人个人信息存在不当处理情况，可以通过本政策提供的联系方式与我们联系。']
  },
  {
    title: '七、联系我们',
    introduction: '如果您对本隐私政策有任何疑问、意见或建议，或者需要申请访问、更正、删除个人信息，可以通过以下方式联系我们：',
    unordered: true,
    items: ['产品名称：唯家 OnlyFamily', '运营主体：苏春阳', '联系方式：1565604827@qq.com'],
    paragraphs: ['我们将依法核实并处理您的相关请求。']
  }
]
</script>

<style lang="scss" scoped>
.privacy-policy {
  padding: 24rpx 24rpx 48rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
  color: $textGrey;
  font-size: 32rpx;
  line-height: 1.8;
  overflow-wrap: break-word;

  .article-title {
    margin-bottom: 24rpx;
    color: $textDefault;
    font-size: 40rpx;
    font-weight: 700;
    line-height: 1.5;
  }

  .article-date {
    margin-bottom: 32rpx;
    font-weight: 700;
  }

  .paragraph {
    margin-bottom: 24rpx;
  }

  .section {
    margin-top: 36rpx;
  }

  .section-title {
    margin-bottom: 20rpx;
    color: $textDefault;
    font-size: 36rpx;
    font-weight: 700;
    line-height: 1.6;
  }

  .detail-title {
    margin-bottom: 16rpx;
    font-weight: 700;
  }

  .detail-label {
    font-weight: 700;
  }

  .clause-list {
    padding-left: 16rpx;
  }

  .clause-item {
    display: flex;
    align-items: flex-start;

    & + .clause-item {
      margin-top: 16rpx;
    }
  }

  .clause-marker {
    flex: 0 0 40rpx;
  }

  .clause-text {
    flex: 1;
    min-width: 0;
  }

  .section-paragraph {
    margin-top: 24rpx;
    margin-bottom: 0;
  }

  .article-footer {
    margin-top: 40rpx;
    padding-top: 32rpx;
    border-top: 1rpx solid $line;
  }

  .brand {
    margin-bottom: 20rpx;
    font-weight: 700;
  }
}
</style>
