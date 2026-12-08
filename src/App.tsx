import { useEffect, useMemo, useRef, useState } from "react";
import { Aperture, ArrowDown, ArrowUp, AudioLines, Circle, Download, Film, ImagePlus, Layers3, MousePointer2, Pause, Play, Plus, Redo2, Settings2, Shapes, Square, Type, Undo2, Video, X } from "lucide-react";

type Layer = { id: number; name: string; kind: "text" | "shape" | "image"; text?: string; color: string; x: number; y: number; start: number; end: number; visible: boolean };
const initial: Layer[] = [
  { id: 1, name: "Title — Eizora", kind: "text", text: "MAKE IT MOVE.", color: "#f5f6fb", x: 50, y: 44, start: 0, end: 5, visible: true },
  { id: 2, name: "Accent shape", kind: "shape", color: "#6d75ff", x: 50, y: 66, start: 0.5, end: 5, visible: true }
];
const fmt = (n: number) => `00:${String(Math.floor(n)).padStart(2, "0")}:${String(Math.round((n % 1) * 30)).padStart(2, "0")}`;

export default function App() {
  const [layers, setLayers] = useState<Layer[]>(initial);
  const [selected, setSelected] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(5);
  const [projectName, setProjectName] = useState("Untitled motion");
  const [zoom, setZoom] = useState(78);
  const [showGrid, setShowGrid] = useState(false);
  const [history, setHistory] = useState<Layer[][]>([]);
  const [future, setFuture] = useState<Layer[][]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const selectedLayer = layers.find(l => l.id === selected);
  const nextId = useMemo(() => Math.max(0, ...layers.map(l => l.id)) + 1, [layers]);

  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - time * 1000;
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (t >= duration) { setTime(duration); setPlaying(false); return; }
      setTime(t); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration]);

  const changeLayers = (next: Layer[]) => { setHistory(h => [...h.slice(-29), layers]); setFuture([]); setLayers(next); };
  const addLayer = (kind: Layer["kind"]) => {
    const layer: Layer = { id: nextId, name: kind === "text" ? "New text" : kind === "shape" ? "Shape layer" : "Image layer", kind, text: kind === "text" ? "Your text" : undefined, color: kind === "shape" ? "#6d75ff" : "#ffffff", x: 50, y: 50, start: 0, end: duration, visible: true };
    changeLayers([...layers, layer]); setSelected(layer.id);
  };
  const updateSelected = (patch: Partial<Layer>) => changeLayers(layers.map(l => l.id === selected ? { ...l, ...patch } : l));
  const undo = () => { if (!history.length) return; setFuture(f => [layers, ...f]); setLayers(history[history.length - 1]); setHistory(h => h.slice(0, -1)); };
  const redo = () => { if (!future.length) return; setHistory(h => [...h, layers]); setLayers(future[0]); setFuture(f => f.slice(1)); };
  const exportProject = () => {
    const data = JSON.stringify({ app: "Eizora Motion Studio", version: 1, projectName, duration, layers }, null, 2);
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "motion-project"}.eizora.json`; a.click(); URL.revokeObjectURL(a.href);
  };
  const importImage = (file?: File) => { if (!file) return; const url = URL.createObjectURL(file); const layer: Layer = { id: nextId, name: file.name, kind: "image", text: url, color: "#fff", x: 50, y: 50, start: 0, end: duration, visible: true }; changeLayers([...layers, layer]); setSelected(layer.id); };
  const exportFrame = () => {
    const canvas = document.createElement("canvas"); canvas.width = 1920; canvas.height = 1080;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    ctx.fillStyle = "#11131c"; ctx.fillRect(0, 0, 1920, 1080);
    layers.filter(l => l.visible && time >= l.start && time <= l.end).forEach(l => {
      if (l.kind === "text") { ctx.fillStyle = l.color; ctx.font = "800 112px Arial"; ctx.textAlign = "center"; ctx.fillText(l.text || "", 960 * l.x / 50, 1080 * l.y / 100); }
      else if (l.kind === "shape") { ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(1920 * l.x / 100, 1080 * l.y / 100, 105, 0, Math.PI * 2); ctx.fill(); }
    });
    canvas.toBlob(blob => { if (!blob) return; const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "eizora-frame.png"; a.click(); URL.revokeObjectURL(a.href); });
  };

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Aperture size={19}/></div><div><strong>EIZORA <span>MOTION</span></strong><small>STUDIO / EARLY ACCESS</small></div></div>
      <div className="project-name"><Film size={15}/><input value={projectName} onChange={e => setProjectName(e.target.value)} aria-label="Project name"/></div>
      <div className="top-actions"><button className="icon-btn" title="Undo" onClick={undo}><Undo2 size={16}/></button><button className="icon-btn" title="Redo" onClick={redo}><Redo2 size={16}/></button><span className="top-divider"/><button className="btn secondary" onClick={exportProject}><Download size={15}/> Save project</button><button className="btn primary" onClick={exportFrame}><Video size={15}/> Export frame</button></div>
    </header>
    <main className="workspace">
      <aside className="tool-rail">
        <button className="tool active" title="Select"><MousePointer2/><span>Select</span></button>
        <button className="tool" title="Text" onClick={() => addLayer("text")}><Type/><span>Text</span></button>
        <button className="tool" title="Shapes" onClick={() => addLayer("shape")}><Shapes/><span>Shape</span></button>
        <button className="tool" title="Import image" onClick={() => fileRef.current?.click()}><ImagePlus/><span>Image</span></button>
        <input ref={fileRef} hidden type="file" accept="image/*" onChange={e => importImage(e.target.files?.[0])}/>
      </aside>
      <section className="center-stage">
        <div className="stage-toolbar"><div className="stage-label"><span className="live-dot"/> CANVAS <span className="muted">1920 × 1080</span></div><div className="stage-controls"><button className={showGrid ? "mini active-mini" : "mini"} onClick={() => setShowGrid(!showGrid)}>Grid</button><select value={zoom} onChange={e => setZoom(Number(e.target.value))}><option value={50}>50%</option><option value={65}>65%</option><option value={78}>78%</option><option value={90}>90%</option><option value={100}>100%</option></select></div></div>
        <div className="canvas-wrap"><div className={showGrid ? "canvas grid-on" : "canvas"} style={{ transform: `scale(${zoom / 78})` }}>
          <div className="canvas-glow"/>
          {layers.filter(l => l.visible && time >= l.start && time <= l.end).map(l => <div key={l.id} className={`canvas-object ${l.kind} ${selected === l.id ? "chosen" : ""}`} style={{ left: `${l.x}%`, top: `${l.y}%`, color: l.color, background: l.kind === "shape" ? l.color : "transparent" }} onClick={() => setSelected(l.id)}>
            {l.kind === "text" ? l.text : l.kind === "image" ? <img src={l.text} alt="Imported layer"/> : null}
            {selected === l.id && <span className="selection-tag">{l.name}</span>}
          </div>)}
          <div className="canvas-watermark">EIZORA / MOTION</div>
        </div></div>
        <div className="transport"><div className="transport-left"><button className="transport-btn" onClick={() => setTime(0)}>↤</button><button className="play-btn" onClick={() => { if (time >= duration) setTime(0); setPlaying(!playing); }}>{playing ? <Pause size={17}/> : <Play size={17} fill="currentColor"/>}</button><button className="transport-btn" onClick={() => setTime(duration)}>↦</button><span className="time-readout">{fmt(time)} <span>/ {fmt(duration)}</span></span></div><div className="transport-right"><span>30 FPS</span><button className="mini" onClick={() => setDuration(d => Math.min(30, d + 1))}>+ 1s</button><button className="mini" onClick={() => setDuration(d => Math.max(1, d - 1))}>− 1s</button></div></div>
      </section>
      <aside className="inspector">
        <div className="panel-heading"><span>INSPECTOR</span><Settings2 size={15}/></div>
        {selectedLayer ? <><div className="inspector-section"><label>Layer name</label><input value={selectedLayer.name} onChange={e => updateSelected({ name: e.target.value })}/></div>
          {selectedLayer.kind === "text" && <div className="inspector-section"><label>Text content</label><textarea value={selectedLayer.text || ""} onChange={e => updateSelected({ text: e.target.value })}/></div>}
          <div className="inspector-section"><label>Color</label><div className="color-control"><input type="color" value={selectedLayer.color} onChange={e => updateSelected({ color: e.target.value })}/><code>{selectedLayer.color.toUpperCase()}</code></div></div>
          <div className="inspector-section"><label>Position</label><div className="two-fields"><div><small>X</small><input type="number" min="0" max="100" value={selectedLayer.x} onChange={e => updateSelected({ x: Number(e.target.value) })}/></div><div><small>Y</small><input type="number" min="0" max="100" value={selectedLayer.y} onChange={e => updateSelected({ y: Number(e.target.value) })}/></div></div></div>
          <div className="inspector-section"><label>Timing · seconds</label><div className="two-fields"><div><small>Start</small><input type="number" min="0" max={duration} step=".1" value={selectedLayer.start} onChange={e => updateSelected({ start: Number(e.target.value) })}/></div><div><small>End</small><input type="number" min="0" max={duration} step=".1" value={selectedLayer.end} onChange={e => updateSelected({ end: Number(e.target.value) })}/></div></div></div>
          <div className="inspector-section"><label>Visibility</label><button className="wide-control" onClick={() => updateSelected({ visible: !selectedLayer.visible })}>{selectedLayer.visible ? "Visible · click to hide" : "Hidden · click to show"}</button></div>
          <button className="delete-layer" onClick={() => { changeLayers(layers.filter(l => l.id !== selected)); setSelected(layers.find(l => l.id !== selected)?.id || 0); }}><X size={14}/> Delete layer</button>
        </> : <div className="empty-inspector">Select a layer on the canvas or timeline to edit its properties.</div>}
      </aside>
    </main>
    <section className="timeline">
      <div className="timeline-head"><div className="timeline-title"><Layers3 size={16}/> TIMELINE <span>{layers.length} LAYERS</span></div><div className="timeline-actions"><button className="mini" onClick={() => addLayer("text")}><Plus size={13}/> Text</button><button className="mini" onClick={() => addLayer("shape")}><Plus size={13}/> Shape</button><button className="mini" onClick={() => fileRef.current?.click()}><Plus size={13}/> Image</button></div></div>
      <div className="timeline-body"><div className="layer-list">{layers.map(l => <div className={selected === l.id ? "layer-row selected-row" : "layer-row"} key={l.id} onClick={() => setSelected(l.id)}><span className="layer-icon">{l.kind === "text" ? <Type size={13}/> : l.kind === "shape" ? <Circle size={12}/> : <ImagePlus size={13}/>}</span><span className="layer-name">{l.name}</span><button className="visibility" onClick={e => { e.stopPropagation(); changeLayers(layers.map(x => x.id === l.id ? {...x, visible: !x.visible} : x)); }}>{l.visible ? "●" : "○"}</button></div>)}</div>
        <div className="tracks"><div className="ruler">{Array.from({ length: duration + 1 }, (_, i) => <span key={i} style={{ left: `${i / duration * 100}%` }}>{i}s</span>)}</div><div className="track-area" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setTime(Math.max(0, Math.min(duration, (e.clientX - r.left) / r.width * duration))); }}>{layers.map(l => <div className={selected === l.id ? "clip selected-clip" : "clip"} key={l.id} style={{ left: `${l.start / duration * 100}%`, width: `${Math.max(1, (l.end - l.start) / duration * 100)}%`, top: layers.indexOf(l) * 38 + 8, background: l.kind === "text" ? "#626cf0" : l.color }} onClick={e => { e.stopPropagation(); setSelected(l.id); }}><span>{l.name}</span></div>)}<div className="playhead" style={{ left: `${time / duration * 100}%` }}><i/></div></div></div></div>
    </section>
    <footer className="statusbar"><span><span className="live-dot"/> ALL CHANGES LOCAL</span><span>PROJECT · {projectName.toUpperCase()}</span><span>BUILD 0.1.0 · FOUNDATION</span></footer>
  </div>;
}