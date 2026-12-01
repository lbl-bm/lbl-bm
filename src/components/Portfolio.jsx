import React, { useEffect, useRef, useState } from "react";
import { url } from "../lib/url";

const media = (filename) => url("films/" + filename);
export function Film({ panel }) {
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
    element.addEventListener("loadeddata", sync);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      element.removeEventListener("loadeddata", sync);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      element.pause();
    };
  }, []);
  useEffect(() => {
    if (!panel.mobileVideo) return;
    const screen = matchMedia("(max-width: 600px)");
    const element = ref.current;
    const updatePoster = () => {
      element.poster = media(screen.matches ? panel.mobileImage : panel.image);
    };
    const swap = () => {
      updatePoster();
      element.load();
    };
    updatePoster();
    screen.addEventListener("change", swap);
    return () => screen.removeEventListener("change", swap);
  }, [panel.mobileVideo, panel.image, panel.mobileImage]);
  const toggle = () => {
    choice.current = ref.current.paused;
    if (choice.current) ref.current.play().catch(() => {});
    else ref.current.pause();
  };
  return <figure className={"panel " + panel.style + (panel.mobileVideo ? " responsive-film" : "")}>
    <video ref={ref} poster={media(panel.image)} aria-label={panel.alt}
      loop muted playsInline preload="metadata" onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)} onError={() => setFailed(true)}>
      {panel.mobileVideo && <source media="(max-width: 600px)" src={media(panel.mobileVideo)} type="video/mp4" />}
      <source src={media(panel.video)} type="video/mp4" />
    </video>
    {!failed && <button className="film-control" type="button" onClick={toggle}
      aria-label={(playing ? "暂停" : "播放") + panel.alt}>{playing ? "暂停" : "播放"}</button>}
  </figure>;
}

export function Material() {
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
