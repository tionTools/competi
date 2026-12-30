import type { Messages } from './ru'

const messages: Messages = {
  language: { title: '网站语言' },
  home: {
    title: '今天谁来打球？',
    text: '和朋友一起打球，我们来安排对阵和计分。',
    enterCode: '输入代码加入',
    backToCompetition: '返回比赛',
    invitation: '想约朋友一起打？',
    create: '创建比赛',
    backToManaging: '返回比赛管理',
    install: '安装应用',
  },
  numberDialog: {
    titles: [
      '一起上场吧？',
      '来打一场？',
      '您要加入吗？',
      '快来加入！',
      '是时候展现实力了！',
      '人都到齐了吗？',
      '该上场了！',
    ],
    hint: '请输入四位数字代码。\n组织者会告诉您。',
    label: '比赛代码',
    searching: '正在查找比赛…',
    notFound: '没有找到该比赛',
  },
  scanner: {
    title: '扫描二维码',
    hint: '请将摄像头对准比赛二维码。\n组织者会向您出示。',
    denied: '无法使用摄像头。请在浏览器设置中允许访问，或手动输入代码。',
    enterCode: '输入代码',
    foreign: '这不是比赛二维码',
  },
}

export default messages
