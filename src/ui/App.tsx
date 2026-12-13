import { useCallback, useEffect, useRef, useState } from 'react';

type MediaItem = { id: string; file: File; url: string };
const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  return String(Math.floor(total / 60)) + ':' + String(total % 60).padStart(2, '0');
};

export default function App() {
  const video = useRef<HTMLVideoElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [message, setMessage] = useState('Select a video or audio file to start.');
  const current = items[index];

  useEffect(() => () => itemsRef.current.forEach(item => URL.revokeObjectURL(item.url)), []);

  useEffect(() => {
    const player = video.current;
    if (!player || !current) return;
    player.src = current.url;
    player.load();
    setCurrentTime(0);
    setDuration(0);
    setMessage(current.file.name);
    player.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [current?.id]);

  useEffect(() => {
    if (!playing || !controlsVisible) return;
    const timer = window.setTimeout(() => setControlsVisible(false), 3000);
    return () => window.clearTimeout(timer);
  }, [playing, controlsVisible]);

  const addFiles = useCallback((list: FileList | File[]) => {
    const accepted = Array.from(list).filter(file => file.type.startsWith('video/') || file.type.startsWith('audio/'));
    if (!accepted.length) {
      setMessage('No supported audio or video files were selected.');
      return;
    }
    const added = accepted.map(file => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }));
    setItems(old => {
      if (old.length === 0) setIndex(0);
      return old.concat(added);
    });
    setMessage(String(accepted.length) + ' file(s) added.');
    setControlsVisible(true);
  }, []);

  const selectTrack = (next: number) => {
    if (!items.length) return;
    setIndex((next + items.length) % items.length);
    setPlaylistOpen(false);
    setControlsVisible(true);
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
    const player = video.current;
    if (!player || !current) {
      picker.current?.click();
      return;
    }
    if (player.paused) player.play().catch(() => setMessage('This media format is not supported by the browser.'));
    else player.pause();
    setControlsVisible(true);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      else await document.exitFullscreen?.();
    } catch {
      setMessage('Fullscreen is not available in this browser.');
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) return;
      if (event.code === 'Space') { event.preventDefault(); togglePlayback(); }
      if (event.code === 'ArrowRight' && video.current) video.current.currentTime += 10;
      if (event.code === 'ArrowLeft' && video.current) video.current.currentTime -= 10;
      if (event.code === 'ArrowUp' && video.current) {
        const next = Math.min(1, video.current.volume + 0.05);
        video.current.volume = next;
        setVolume(next);
      }
      if (event.code === 'ArrowDown' && video.current) {
        const next = Math.max(0, video.current.volume - 0.05);
        video.current.volume = next;
        setVolume(next);
      }
      setControlsVisible(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current?.id]);

  return <main className="player-screen" onPointerMove={() => setControlsVisible(true)} onTouchStart={() => setControlsVisible(true)}>
    <video
      ref={video}
      className="video-surface"
      playsInline
      preload="metadata"
      onClick={() => setControlsVisible(value => !value)}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
      onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
      onEnded={() => items.length > 1 && selectTrack(index + 1)}
      onError={() => setMessage('This format or codec is not supported by the current browser.')}
    />

    {!current && <button className="empty-pick" onClick={() => picker.current?.click()}>
      <span className="empty-symbol">+</span>
      <strong>Open media</strong>
      <span>Choose a video or audio file from this device</span>
    </button>}

    <input ref={picker} className="hidden-picker" type="file" accept="audio/*,video/*" multiple onChange={event => {
      if (event.target.files) addFiles(event.target.files);
      event.currentTarget.value = '';
    }} />

    <div className={'player-overlay ' + (controlsVisible || !playing ? 'is-visible' : '')}>
      <div className="top-actions">
        <button onClick={() => picker.current?.click()}>Open</button>
        <button onClick={() => setPlaylistOpen(value => !value)}>Playlist {items.length ? '(' + items.length + ')' : ''}</button>
      </div>
      <div className="bottom-controls">
        <div className="media-title">{current?.file.name ?? message}</div>
        <div className="seek-row">
          <span>{formatTime(currentTime)}</span>
          <input aria-label="Seek" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} disabled={!duration} onChange={event => {
            if (video.current) video.current.currentTime = Number(event.target.value);
          }} />
          <span>{formatTime(duration)}</span>
        </div>
        <div className="control-row">
          <button disabled={!items.length} onClick={() => selectTrack(index - 1)} aria-label="Previous">|◀</button>
          <button className="play-control" onClick={togglePlayback} aria-label={playing ? 'Pause' : 'Play'}>{playing ? 'Ⅱ' : '▶'}</button>
          <button disabled={!items.length} onClick={() => selectTrack(index + 1)} aria-label="Next">▶|</button>
          <label className="volume-control">Volume
            <input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={event => {
              const next = Number(event.target.value);
              setVolume(next);
              if (video.current) video.current.volume = next;
            }} />
          </label>
          <button onClick={toggleFullscreen}>Fullscreen</button>
        </div>
        <div className="status-line" role="status">{message}</div>
      </div>
    </div>

    {playlistOpen && <aside className="playlist-panel">
      <div className="playlist-heading"><strong>Playlist</strong><button onClick={() => setPlaylistOpen(false)}>Close</button></div>
      {items.length === 0 && <p>No media added.</p>}
      {items.map((item, i) => <div className={i === index ? 'playlist-item selected' : 'playlist-item'} key={item.id}>
        <button className="playlist-select" onClick={() => selectTrack(i)}>{String(i + 1).padStart(2, '0')} · {item.file.name}</button>
        <button className="playlist-remove" onClick={() => removeTrack(i)} aria-label={'Remove ' + item.file.name}>×</button>
      </div>)}
      <button className="clear-playlist" disabled={!items.length} onClick={() => {
        items.forEach(item => URL.revokeObjectURL(item.url));
        setItems([]);
        setIndex(-1);
        setPlaying(false);
        setMessage('Playlist cleared.');
      }}>Clear playlist</button>
    </aside>}
  </main>;
}
