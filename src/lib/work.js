export const work = [
  { id: 'notebook', name: 'Personal NotebookLM', tag: 'AI · Knowledge Workbench', field: '个人产品', englishField: 'Independent product',
    cover: 'films/notebook-workbench.png', summary: '从回答中的引用，回到论文里对应的原句。', english: 'Follow a citation from an answer to the passage that supports it.',
    note: '这段工作台实录使用预置论文与回答。点击引用，来源栏会切换至原文，高亮被引用的句子；返回时，中间的回答仍留在眼前。', enNote: 'This recording uses a prepared paper and answer. Opening a citation highlights the source passage without losing the answer.' },
  { id: 'social', name: 'social-weapp', tag: 'Taro · Mobile Web', field: '兼职前端', englishField: 'Frontend work',
    cover: 'films/social-notes-close.png', summary: '在心墙浏览一条动态，再打开它下面的对话。', english: 'Open a post on the community wall and follow its conversation.',
    note: '本地 Taro H5 实录使用项目内置的匿名示例数据。从 todolist 筛选进入「此刻」，评论抽屉在当前页面展开。', enNote: 'Recorded from the local Taro H5 build with anonymous fixture data. The comment drawer opens in place on a filtered post.' },
  { id: 'spotify', name: 'Spotifyse', tag: 'Web · Audio Player', field: '全栈学习作品', englishField: 'Full-stack study',
    cover: 'films/spotify-home.jpg', summary: '从选择曲目到暂停和切歌，观察播放器的状态变化。', english: 'Select, pause and skip tracks in a working audio player.',
    note: '实录使用 Spotifyse 的曲目卡片和播放器，以及两首本地合成的样例音频。访客录屏另行展示公开站的搜索和登录入口。', enNote: 'The player recording uses two locally synthesized sample tracks. A separate public-site recording shows the guest search and login flow.' },
  { id: 'glass', name: 'Liquid Glass', tag: 'Optics · Interaction', field: '交互实验', englishField: 'Interaction study',
    cover: 'journal/optical-default.png', summary: '把透明工具栏推过文字与圆形，观察边缘的折射。', english: 'Move a glass toolbar across type and a circle to see edge refraction.',
    note: '拖动手柄，或聚焦后用方向键移动。保持位置，分别改变折射、雾化和染色，比较同一处边沿。', enNote: 'Drag the handle, or focus it and use the arrow keys. Compare refraction, blur and tint at the same edge.' }
];
export const gallery = [
  { title: 'Highlights', pictures: [
    ['social','films/social-notes-crop.png','心墙 · 动态列表','The wall'],['glass','journal/optical-default.png','Liquid Glass · 折射','Liquid Glass · Refraction'],['notebook','films/notebook-workbench.png','NotebookLM · 工作台','NotebookLM · Workspace']] },
  { title: 'Interfaces', pictures: [
    ['spotify','films/spotify-home.jpg','Spotifyse · 访客首页','Spotifyse · Home'],['notebook','films/notebook-source-detail.png','NotebookLM · 引用原句','NotebookLM · Citation'],['social','films/social-detail-crop.png','心墙 · 评论抽屉','The comment drawer']] },
  { title: 'In motion', pictures: [
    ['spotify','films/spotify-player-fixture.jpg','Spotifyse · 播放器','Spotifyse · Player'],['notebook','films/notebook-close.jpg','NotebookLM · 阅读路径','NotebookLM · Reading flow'],['glass','journal/optical-dark.png','Liquid Glass · 深色场景','Liquid Glass · Dark scene']] }
];
