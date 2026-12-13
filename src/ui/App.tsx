import { useCallback, useEffect, useRef, useState } from 'react';
import { ThreeScene } from '../web/ThreeScene';
import { Parallax } from '../spatial/Parallax';
import LegalPage from './LegalPage';

type MediaItem = { id: string; file: File; url: string };
const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

export default function App() {
  const path = window.location.pathname;
  if (path === '/privacy') return <LegalPage kind="privacy" />;
  if (path === '/terms') return <LegalPage kind="terms" />;

  const sceneHost = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLVideoElement>(null);
  const parallax = useRef(new Parallax());
  const fileInput = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const [index, setIndex] = useState(-1);
  const [gyro, setGyro] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [message, setMessage] = useState('Choose local media to begin.');
  const current = items[index];

  useEffect(() => {
    if (!sceneHost.current) return;
    const host = sceneHost.current;
    const scene = new ThreeScene(host);
    let raf = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(40, now - previous);
      previous = now;
      const p = parallax.current.update(delta);
      scene.motion(p.x / 7, p.y / -5);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const move = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      parallax.current.input((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5);
    };
    const reset = () => parallax.current.reset();
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', reset);
      scene.dispose();
    };
  }, []);

  useEffect(() => () => itemsRef.current.forEach(item => URL.revokeObjectURL(item.url)), []);

  useEffect(() => {
    const player = media.current;
    if (!player || !current) return;
    player.src = current.url;
    player.load();
    setCurrentTime(0);
    setDuration(0);
    setMessage(current.file.name);
    player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [current?.id]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const accepted = Array.from(list).filter(file => file.type.startsWith('video/') || file.type.startsWith('audio/'));
    if (!accepted.length) {
      setMessage('No supported audio or video files were selected.');
      return;
    }
    const added = accepted.map(file => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }));
    setItems(old => {
      const next = [...old, ...added];
      if (old.length === 0) setIndex(0);
      return next;
    });
    setMessage(`${accepted.length} file(s) added to the playlist.`);
  }, []);

  const selectTrack = (next: number) => {
    if (!items.length) return;
    setIndex((next + items.length) % items.length);
  };
  const removeTrack = (removeIndex: number) => {
    const removed = items[removeIndex];
    if (!removed) return;
    URL.revokeObjectURL(removed.url);
    setItems(old => old.filter((_, i) => i !== removeIndex));
    setIndex(oldIndex => {
      if (items.length <= 1) return -1;
      if (removeIndex < oldIndex) return oldIndex - 1;
      if (removeIndex === oldIndex) return Math.min(removeIndex, items.length - 2);
      return oldIndex;
    });
  };
  const togglePlayback = () => {
    const player = media.current;
    if (!player || !current) return;
    if (player.paused) player.play().catch(() => setMessage('This file could not be played by the current browser.'));
    else player.pause();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.code === 'Space') { event.preventDefault(); togglePlayback(); }
      if (event.code === 'ArrowRight' && media.current) media.current.currentTime += 10;
      if (event.code === 'ArrowLeft' && media.current) media.current.currentTime -= 10;
      if (event.code === 'ArrowUp' && media.current) media.current.volume = Math.min(1, media.current.volume + 0.05);
      if (event.code === 'ArrowDown' && media.current) media.current.volume = Math.max(0, media.current.volume - 0.05);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current?.id]);

  const enableMotion = async () => {
    try {
      const Orientation = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
      if (Orientation.requestPermission && await Orientation.requestPermission() !== 'granted') {
        setMessage('Motion permission was not granted.');
        return;
      }
      const onOrientation = (event: DeviceOrientationEvent) => {
        if (event.gamma !== null && event.beta !== null) parallax.current.input(event.gamma / 45, (event.beta - 45) / 90);
      };
      window.addEventListener('deviceorientation', onOrientation);
      setGyro(true);
      setMessage('Device motion is enabled.');
    } catch {
      setMessage('Motion controls are unavailable in this browser.');
    }
  };

  return <div className="app">
    <header><a className="brand" href="/">NOVA</a><span className="header-note">SPATIAL MEDIA PLAYER</span></header>
    <section className="hero">
      <small>LOCAL MEDIA PLAYBACK / SPATIAL INTERACTION</small>
      <h1>Your media.<br/><em>More dimension.</em></h1>
      <p>Open audio and video files stored on this device. Playback support depends on the browser and the media codec.</p>
    </section>
    <section className="grid">
      <div className="visual"><div ref={sceneHost} className="three"/><label>SPATIAL VIEW / PARALLAX DEPTH</label></div>
      <div className="player">
        <video ref={media} controls playsInline preload="metadata"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
          onError={() => setMessage('This format or codec is not supported by the current browser.')}
        />
        <div className="now-playing"><span>NOW PLAYING</span><strong>{current?.file.name ?? 'No media selected'}</strong></div>
        <div className="transport">
          <button disabled={!items.length} onClick={() => selectTrack(index - 1)}>Previous</button>
          <button disabled={!current} onClick={togglePlayback}>{playing ? 'Pause' : 'Play'}</button>
          <button disabled={!items.length} onClick={() => selectTrack(index + 1)}>Next</button>
          <button onClick={() => fileInput.current?.click()}>Add media</button>
          <input ref={fileInput} type="file" accept="audio/*,video/*" multiple onChange={event => { if (event.target.files) addFiles(event.target.files); event.currentTarget.value = ''; }} />
        </div>
        <div className="timeline"><span>{formatTime(currentTime)}</span><input aria-label="Seek" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} disabled={!duration} onChange={event => { if (media.current) media.current.currentTime = Number(event.target.value); }}/><span>{formatTime(duration)}</span></div>
        <div className="secondary-controls"><button onClick={enableMotion} disabled={gyro}>{gyro ? 'Motion enabled' : 'Enable motion'}</button><button disabled={!items.length} onClick={() => { items.forEach(item => URL.revokeObjectURL(item.url)); setItems([]); setIndex(-1); setPlaying(false); setMessage('Playlist cleared.'); }}>Clear playlist</button></div>
        <p className="status" role="status">{message}</p>
        <h3>PLAYLIST <span>{items.length} FILES</span></h3>
        <div className="playlist">{items.map((item, i) => <div className={i === index ? 'track active' : 'track'} key={item.id}>
          <button className="track-select" onClick={() => selectTrack(i)} aria-current={i === index ? 'true' : undefined}><span>{String(i + 1).padStart(2, '0')}</span>{item.file.name}</button>
          <button className="remove-track" aria-label={`Remove ${item.file.name}`} onClick={() => removeTrack(i)}>Remove</button>
        </div>)}</div>
        <p className="keyboard-help">Keyboard: Space play/pause, ←/→ seek 10 seconds, ↑/↓ volume.</p>
      </div>
    </section>
    <footer className="site-footer"><span>Playback support depends on your browser and device.</span><nav><a href="/privacy.html">Privacy Policy</a><a href="/terms.html">Terms and Conditions</a></nav></footer>
  </div>;
}
