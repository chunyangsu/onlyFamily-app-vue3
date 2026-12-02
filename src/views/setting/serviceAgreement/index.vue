<template>
  <view class="su-container service-agreement">
    <view class="article-title">唯家 OnlyFamily 用户服务协议</view>
    <view class="article-date">更新日期：2026年12月2日</view>

    <view class="article-content">
      <view class="paragraph">欢迎使用唯家（OnlyFamily）！</view>
      <view class="paragraph">唯家是一款专属于家庭成员的日常生活管理与分享工具，旨在帮助家人共同管理家庭事务、记录生活点滴，让家庭生活更加简单、有序。</view>
      <view class="paragraph">在使用唯家之前，请您阅读并理解本协议。注册、登录或使用唯家服务，即表示您已阅读并同意本协议。</view>

      <view v-for="section in sections" :key="section.title" class="section">
        <view class="section-title">{{ section.title }}</view>
        <view v-if="section.introduction" class="paragraph">{{ section.introduction }}</view>
        <view class="clause-list">
          <view v-for="(item, index) in section.items" :key="item" class="clause-item">
            <text class="clause-marker">{{ section.unordered ? '•' : `${index + 1}.` }}</text>
            <text class="clause-text">{{ item }}</text>
          </view>
        </view>
        <view v-if="section.conclusion" class="paragraph section-conclusion">{{ section.conclusion }}</view>
      </view>
    </view>

    <view class="article-footer">
      <view class="brand">唯家 OnlyFamily</view>
      <!-- <view>让爱与生活，在家中汇聚。</view> -->
    </view>
  </view>
</template>

<script setup lang="ts">
interface AgreementSection {
  title: string
  introduction?: string
  unordered?: boolean
  items: string[]
  conclusion?: string
}

const sections: AgreementSection[] = [
  {
    title: '一、服务说明',
    items: [
      '唯家通过微信小程序为用户提供家庭生活管理服务。',
      '目前提供的功能包括家庭创建与管理、家庭菜谱、每日菜单、家庭内部点餐等，后续可能根据实际需要增加家庭收支、生活分享等功能。',
      '唯家主要面向家庭成员及受邀请的家庭用户使用，具体功能以小程序实际开放的内容为准。'
    ]
  },
  {
    title: '二、账号与家庭管理',
    items: [
      '用户通过微信授权登录方式使用唯家服务。',
      '用户可以创建家庭，也可以通过家庭成员分享的邀请信息加入其他家庭。',
      '一个用户可以加入多个家庭，不同家庭拥有独立的家庭空间。',
      '家庭管理员可以根据实际需要管理家庭资料、邀请成员及维护家庭成员关系。',
      '用户应妥善保管自己的账号，不得冒用他人身份或未经授权使用他人账号。',
      '用户退出家庭或被移出家庭后，将不再拥有该家庭空间的成员访问权限，相关历史数据按照平台规则及法律法规处理。'
    ]
  },
  {
    title: '三、用户行为规范',
    introduction: '用户在使用唯家期间，应遵守国家法律法规及相关平台规则，不得：',
    unordered: true,
    items: [
      '发布违法违规或违反公序良俗的内容。',
      '侵犯他人的隐私权、肖像权、名誉权及其他合法权益。',
      '未经允许收集、传播其他家庭成员的个人信息。',
      '利用平台从事欺诈、骚扰或其他损害他人权益的行为。',
      '通过技术手段干扰、破坏平台正常运行。'
    ],
    conclusion: '用户应对自己发布、上传和分享的内容负责。'
  },
  {
    title: '四、用户内容与数据',
    items: [
      '用户在唯家上传或发布的文字、图片及其他内容，其合法权利仍归用户或原权利人所有。',
      '为实现产品功能，用户同意我们在提供服务所必需的范围内存储、展示和处理相关内容。',
      '用户应确保自己上传或分享的内容来源合法，不侵犯其他人的合法权益。',
      '家庭空间内的信息可能向具有相应访问权限的家庭成员展示，请用户谨慎发布涉及个人隐私的内容。'
    ]
  },
  {
    title: '五、服务变更与免责声明',
    items: [
      '我们会尽合理努力保障唯家正常运行，但可能因系统维护、网络故障、技术升级或其他不可控因素导致服务暂时中断。',
      '我们有权根据产品发展需要调整、优化或增加功能，并在必要时通过适当方式告知用户。',
      '用户应妥善使用平台功能，并自行保存重要信息。',
      '因不可抗力、第三方服务故障或其他依法可以免责的原因造成的服务异常，我们将按照法律法规承担相应责任。'
    ]
  },
  {
    title: '六、其他事项',
    items: [
      '本协议适用中华人民共和国大陆地区现行有效的法律法规。',
      '我们可能根据产品功能和法律法规变化更新本协议，更新后将通过小程序适当方式告知用户。',
      '如果您对本协议有任何疑问或建议，可以通过唯家小程序提供的反馈渠道与我们联系。'
    ]
  }
]
</script>

<style lang="scss" scoped>
.service-agreement {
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

  .section-conclusion {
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
