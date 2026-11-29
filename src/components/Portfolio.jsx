import React, { useEffect, useRef, useState } from "react";
import { url } from "../lib/url";

const media = (filename) => url("films/" + filename);
export const projects = [
  {
    id: "notebook", name: "Personal NotebookLM", role: "个人产品",
    copy: "读到一个答案，也能找到它的出处。点击回答里的引用，工作台会翻到论文对应的位置，高亮那一句原文。",
    action: "查看工作台", href: url("projects/notebook/"),
    panels: [
      { video: "notebook-steps.mp4", image: "notebook-steps.png", alt: "工作台引导条从看回答切换到核对原文", style: "paper-detail" },
      { video: "notebook-close.mp4", image: "notebook-close.jpg", alt: "工作台实录，点击引用并返回来源列表", style: "workbench" },
      { image: "notebook-brand.svg", alt: "个人知识工作台的折角书页标志", style: "paper-mark" }
    ]
  },
  {
    id: "social", name: "social-weapp", role: "兼职前端",
    copy: "心墙把附近的想法和日常放在一起。从动态列表点开「此刻」，评论会在底部抽屉展开。",
    action: "查看小程序案例", href: url("projects/social/"),
    panels: [
      { image: "social-notes-crop.png", alt: "心墙里筛选出的四条文字动态", style: "wall-index" },
      { video: "social-notes-close.mp4", image: "social-notes-close.png", alt: "本地 H5 实录，打开并收起动态详情", style: "wall-motion" },
      { image: "social-detail-crop.png", alt: "动态详情中的评论和回复", style: "wall-detail" }
    ]
  },
  {
    id: "spotify", name: "Spotifyse", role: "全栈学习作品",
    copy: "选一首歌，暂停，再切到下一首。中间是播放器组件实录，使用本地合成曲目。两侧是公开站的访客界面。",
    action: "打开 Spotifyse", href: "https://spotifyse.vercel.app",
    panels: [
      { image: "spotify-home.jpg", alt: "Spotifyse 音乐首页与喜欢的歌曲入口", style: "music-home" },
      { video: "spotify-player-fixture.mp4", image: "spotify-player-fixture.jpg", alt: "本地合成曲目，实际选择、暂停和切换 Spotifyse 播放器", style: "music-motion" },
      { image: "spotify-dialog.jpg", alt: "Spotifyse 登录窗口", style: "music-login" }
    ]
  }
];

function Film({ panel }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const choice = useRef(null);
  useEffect(() => {
    const element = ref.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && (choice.current ?? !reduced.matches)) {
        element.play().catch(() => {});
      } else element.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync();
    }, { threshold: [0, .2] });
    observer.observe(element);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      element.pause();
    };
  }, []);
  const toggle = () => {
    choice.current = ref.current.paused;
    if (choice.current) ref.current.play().catch(() => {});
    else ref.current.pause();
  };
  return <figure className={"panel " + panel.style}>
    <video ref={ref} src={media(panel.video)} poster={media(panel.image)} aria-label={panel.alt}
      loop muted playsInline preload="metadata" onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
    {!failed && <button className="film-control" type="button" onClick={toggle}
      aria-label={(playing ? "暂停" : "播放") + panel.alt}>{playing ? "暂停" : "播放"}</button>}
  </figure>;
}

function Project({ project }) {
  return <section id={project.id} className="project" aria-labelledby={project.id + "-title"}>
    <div className="panels">{project.panels.map(panel => panel.video
      ? <Film key={panel.style} panel={panel} />
      : <figure key={panel.style} className={"panel " + panel.style}><img src={media(panel.image)} alt={panel.alt} /></figure>)}</div>
    <div className="caption">
      <div><h2 id={project.id + "-title"}><a href={url("projects/" + project.id + "/")}>{project.name}</a></h2><p className="meta">{project.role}</p></div>
      <div className="description"><p>{project.copy}</p><a className="detail-link" href={project.href}>{project.action}</a></div>
    </div>
  </section>;
}

function Material() {
  useEffect(() => {
    if (document.querySelector("script[data-glass]")) return;
    const script = document.createElement("script");
    script.dataset.glass = "";
    script.src = url("glass.js");
    document.body.append(script);
  }, []);
  return <section className="project desk-lab" id="lab" aria-labelledby="lab-title">
    <div className="glass-playground">
      <div className="glass-vector" aria-hidden="true"></div>
      <div className="glass-widget" role="group" aria-label="玻璃工具栏">
        <button className="glass-handle" aria-label="拖动玻璃，或使用方向键移动，Home 居中">
          <svg width="18" height="18" aria-hidden="true"><use href={url("assets/icons/reicon.svg#grip")}/></svg>
        </button>
        <button id="glass-theme" aria-pressed="false">钴蓝</button>
        <button id="glass-pattern" aria-pressed="false">纹理</button>
        <button id="glass-reset">复位</button>
      </div>
    </div>
    <div className="caption"><div><h2 id="lab-title">Liquid Glass</h2><p className="meta">交互实验</p></div>
      <div className="glass-controls"><p>拖动玻璃，观察文字穿过边沿时的变化。</p>
      <button type="button" id="glass-preview" hidden>预览透明效果</button>
      {[["refraction","折射",40,24,1],["blur","雾化",5,1,.5],["tint","染色",1.5,1,.05]].map(([key,label,max,value,step]) =>
        <label key={key}>{label}<input id={"glass-"+key} type="range" min="0" max={max} step={step} defaultValue={value}/><output htmlFor={"glass-"+key}>{value}</output></label>)}
      </div></div>
    <span className="sr-only" role="status" id="demo-status"></span>
  </section>;
}

const caseNotes = {
  notebook: "这段实录来自工作台的公开演示。左栏可以在资料列表和原文之间切换，中间保留回答上下文。演示使用预置论文与回答。",
  social: "这段实录来自本地运行的 Taro H5 页面。选择 todolist 后点开「此刻」，可以查看评论并收起抽屉。画面使用项目内置的匿名示例数据。",
  spotify: "播放实录使用 Spotifyse 原有的曲目卡片和播放器组件。两首样例音频在本地合成。下面的访客演示来自公开站，展示搜索和登录入口。"
};

export function CaseView({ id }) {
  const project = projects.find(item => item.id === id);
  const film = project.id === "notebook"
    ? { ...project.panels[1], video: "notebook-citation.mp4", image: "notebook-workbench.png" }
    : project.panels[1];
  return <main className="case-view" id="main">
    <Film panel={film}/>
    <div className="case-meta">
      <div><h1>{project.name}</h1><p className="meta">{project.role}</p></div>
      <div className="case-description"><p>{caseNotes[project.id]}</p>
        {project.id === "notebook" && <p><a className="detail-link" href={media("notebook-source-detail.png")}>查看被引用的原文</a></p>}
        {project.id === "spotify" && <p><a className="detail-link" href={media("spotify-search-login.mp4")}>观看访客演示</a></p>}
        {project.id !== "notebook" && <p><a className="detail-link" href={project.id === "social" ? "https://github.com/lbl-bm/social-weapp" : "https://github.com/lbl-bm/spotifyse"}>源代码</a></p>}
        {project.id === "notebook" && <p><a className="detail-link" href={url("assets/notebook/product-demo.mp4")}>观看完整演示</a></p>}
        <p><a className="detail-link" href={url("#" + project.id)}>返回作品</a></p>
      </div>
    </div>
  </main>;
}

export function Info() {
  return <main className="bio" id="main">
    <div className="card-stage">
      <address className="contact-card"><a href="mailto:lblbaimu666@gmail.com" aria-label="写邮件给李伯龙">
        <span className="card-top"><span>李伯龙</span><span>个人作品集</span></span>
        <strong>Frontend &amp; AI</strong>
        <span className="card-bottom"><span>lblbaimu666@gmail.com</span><span>lbl-bm</span></span>
      </a></address>
    </div>
    <div className="bio-content">
      <section><h2>About</h2><div><p>李伯龙。做前端，也做自己的产品。</p><p>最近在做 Personal NotebookLM，关注一个回答如何连回它的资料来源。</p></div></section>
      <section><h2>Work</h2><ul>{projects.map(p => <li key={p.id}><a href={url("#" + p.id)}>{p.name}</a><span>{p.role}</span></li>)}<li><a href={url("#lab")}>Liquid Glass</a><span>交互实验</span></li></ul></section>
      <section><h2>Blog</h2><div><a className="detail-link" href={url("blog/")}>阅读项目手记</a></div></section>
      <section><h2>Contact</h2><ul><li><a href="mailto:lblbaimu666@gmail.com">lblbaimu666@gmail.com</a></li><li><a href="https://github.com/lbl-bm">GitHub · lbl-bm</a></li><li><a href="https://steamcommunity.com/profiles/76561199083380305/">Steam</a></li></ul></section>
    </div>
  </main>;
}


export function Home() {
  return <main id="main">
    <div id="work">{projects.map(project => <Project key={project.id} project={project}/>)}</div>
    <Material/>
  </main>;
}
