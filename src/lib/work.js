export const work = [
  { id: 'notebook', name: 'Personal NotebookLM', tag: 'AI · Knowledge Workbench', field: '个人产品', englishField: 'Independent product',
    cover: 'covers/notebook-1200.webp', summary: '从回答中的引用，回到论文里对应的原句。', english: 'Follow a citation from an answer to the passage that supports it.',
    note: '选中回答里的数字 1，来源栏随即高亮对应的论文原句。短片取自公开工作台的预置演示。', enNote: 'Select citation 1 to highlight its source passage. The film uses the public workbench and its prepared example.' },
  { id: 'social', name: 'social-weapp', tag: 'Taro · WeChat', field: '小程序前端', englishField: 'Mini program',
    cover: 'covers/social-1200.webp', summary: '在心墙翻到一张黑白壁纸，打开它下面的对话。', english: 'Find a monochrome wallpaper on the wall and open its conversation.',
    note: '演示取自小程序的网页版。筛选待办，或点开壁纸《折返》读评论。示例内容随应用提供，收藏与留言保存在当前设备。', enNote: 'Captured from the web build of the mini program. Filter to-dos or open the Fold wallpaper to read its comments. The sample feed, saves and comments work locally.' },
  { id: 'spotify', name: 'Spotifyse', tag: 'Web · Audio Player', field: '全栈学习作品', englishField: 'Full-stack study',
    cover: 'covers/spotify-1200.webp', summary: '从选择曲目到暂停和切歌，观察播放器的状态变化。', english: 'Select, pause and skip tracks in a working audio player.',
    note: '实录使用 Spotifyse 的曲目卡片和播放器，以及两首本地合成的样例音频。正式站提供自己的曲库与邮箱登录入口。', enNote: 'The player recording uses two locally synthesized sample tracks. Open the public player for its live catalog and email sign-in.' },
  { id: 'glass', name: 'Liquid Glass', tag: 'shadcn · AI interfaces', field: '开源组件库', englishField: 'UI library',
    cover: 'covers/glass-1200.webp', summary: '切换回答版本，核对引用，在同一处跟进工具调用。', english: 'Switch between responses, inspect citations and follow tool calls.',
    note: '按住版本箭头，再松开。回答卡片的折射和箭头的回弹使用 Glisse。回答版本、引用和操作审批均可通过 shadcn 安装。下方是项目早期的光学实验。', enNote: 'Press and release a version arrow. Glisse powers the lens and the button spring. Install response versions, citations and approval gates with shadcn. The original optics experiment is below.' }
];
export const gallery = [
  { title: 'Highlights', pictures: [
    ['social','films/social-wall-home.webp','心墙 · 壁纸动态','Heartwall · Wallpaper'],['glass','films/glass-library.webp','Liquid Glass · 组件库','Liquid Glass · Library'],['notebook','films/notebook-answer.webp','NotebookLM · 回答','NotebookLM · Answer']] },
  { title: 'Interfaces', pictures: [
    ['spotify','films/spotify-home.jpg','Spotifyse · 访客首页','Spotifyse · Home'],['notebook','films/notebook-source.webp','NotebookLM · 引用原句','NotebookLM · Citation'],['social','films/social-wall-comments.webp','心墙 · 评论','Heartwall · Comments']] },
  { title: 'In motion', pictures: [
    ['spotify','films/spotify-player-fixture.jpg','Spotifyse · 播放器','Spotifyse · Player'],['notebook','films/notebook-workbench.png','NotebookLM · 阅读路径','NotebookLM · Reading flow'],['glass','journal/optical-dark.png','Liquid Glass · 深色场景','Liquid Glass · Dark scene']] }
];
