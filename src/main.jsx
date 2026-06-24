import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const HOTSPOTS = [
  { label: 'Find the cart', href: '#find-the-cart', className: 'find-cart' },
  { label: 'Candy club', href: '#candy-club', className: 'candy-club' },
  { label: 'Book an event', href: '#book-event', className: 'book-event' },
  { label: 'Buy candy', href: '#buy-candy', className: 'buy-candy' },
  { label: 'Join for free', href: '#join-free', className: 'join-free' },
  { label: 'Join the club', href: '#join-club', className: 'join-club' },
  { label: 'Browse more', href: '#browse-more', className: 'browse-more' },
];

const LOADER_CANDIES = [
  { x: 7, size: 72, delay: 0, duration: 1240, spin: 360 },
  { x: 14, size: 58, delay: 90, duration: 1320, spin: -360 },
  { x: 21, size: 82, delay: 170, duration: 1200, spin: 540 },
  { x: 29, size: 64, delay: 250, duration: 1370, spin: -540 },
  { x: 36, size: 88, delay: 330, duration: 1280, spin: 540 },
  { x: 45, size: 62, delay: 420, duration: 1340, spin: -360 },
  { x: 53, size: 78, delay: 510, duration: 1220, spin: 360 },
  { x: 62, size: 56, delay: 600, duration: 1400, spin: -540 },
  { x: 70, size: 84, delay: 690, duration: 1260, spin: 540 },
  { x: 78, size: 66, delay: 790, duration: 1350, spin: -360 },
  { x: 87, size: 80, delay: 890, duration: 1240, spin: 360 },
  { x: 94, size: 60, delay: 980, duration: 1380, spin: -540 },
  { x: 11, size: 74, delay: 1080, duration: 1200, spin: 540 },
  { x: 24, size: 62, delay: 1180, duration: 1320, spin: -360 },
  { x: 41, size: 86, delay: 1280, duration: 1250, spin: 360 },
  { x: 58, size: 64, delay: 1380, duration: 1370, spin: -540 },
  { x: 73, size: 76, delay: 1480, duration: 1270, spin: 540 },
  { x: 90, size: 90, delay: 1580, duration: 1220, spin: -360 },
];

const BUCKET_FILL_CANDIES = LOADER_CANDIES.map((candy, index) => {
  const row = Math.floor(index / 6);
  const column = index % 6;
  const rowOffsets = [0, 14, -6];
  const fillSize = 22 + ((index * 5) % 12);

  return {
    x: 60 + column * 28 + rowOffsets[row],
    y: 125 - row * 18 + ((column % 2) * 5),
    size: fillSize,
    delay: candy.delay + candy.duration - 160,
    rotate: (index % 2 === 0 ? 1 : -1) * (18 + index * 3),
  };
});

const BENEFIT_TITLE = 'Your gut knows, so does your Candy';

let uiAudioContext;

function useInView({ rootMargin = '0px 0px -14% 0px', threshold = 0.24 } = {}) {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || isInView) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isInView, rootMargin, threshold]);

  return [ref, isInView];
}

function getUIAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  if (!uiAudioContext || uiAudioContext.state === 'closed') {
    uiAudioContext = new AudioContext();
  }
  if (uiAudioContext.state === 'suspended') {
    uiAudioContext.resume();
  }
  return uiAudioContext;
}

function playCandyLoaderDrops() {
  const audio = getUIAudioContext();
  if (!audio) return false;

  const now = audio.currentTime;
  const master = audio.createGain();
  const compressor = audio.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.knee.value = 16;
  compressor.ratio.value = 6;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.16;
  master.gain.setValueAtTime(0.46, now);
  master.connect(compressor);
  compressor.connect(audio.destination);

  LOADER_CANDIES.forEach((candy, index) => {
    const start = now + candy.delay / 1000 + candy.duration / 1000 - 0.18;
    const duration = 0.055 + (index % 4) * 0.008;
    const osc = audio.createOscillator();
    const toneGain = audio.createGain();
    const click = audio.createBufferSource();
    const clickFilter = audio.createBiquadFilter();
    const clickGain = audio.createGain();
    const bufferSize = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);

    for (let sample = 0; sample < bufferSize; sample += 1) {
      const fade = 1 - sample / bufferSize;
      data[sample] = (Math.random() * 2 - 1) * fade * fade;
    }

    osc.type = index % 3 === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(420 + (index % 6) * 74, start);
    osc.frequency.exponentialRampToValueAtTime(170 + (index % 5) * 26, start + duration);
    toneGain.gain.setValueAtTime(0.0001, start);
    toneGain.gain.exponentialRampToValueAtTime(0.12 + (index % 3) * 0.035, start + 0.008);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    click.buffer = buffer;
    clickFilter.type = 'bandpass';
    clickFilter.frequency.setValueAtTime(900 + (index % 7) * 210, start);
    clickFilter.Q.value = 7 + (index % 5);
    clickGain.gain.setValueAtTime(0.0001, start);
    clickGain.gain.exponentialRampToValueAtTime(0.18 + (index % 4) * 0.04, start + 0.005);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(toneGain);
    toneGain.connect(master);
    click.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(master);

    const bucketTone = audio.createOscillator();
    const bucketGain = audio.createGain();
    const bucketFilter = audio.createBiquadFilter();
    bucketTone.type = 'triangle';
    bucketTone.frequency.setValueAtTime(160 + (index % 5) * 18, start + 0.012);
    bucketTone.frequency.exponentialRampToValueAtTime(82 + (index % 4) * 12, start + duration + 0.05);
    bucketFilter.type = 'lowpass';
    bucketFilter.frequency.setValueAtTime(560 + (index % 4) * 70, start + 0.012);
    bucketFilter.Q.value = 1.2;
    bucketGain.gain.setValueAtTime(0.0001, start + 0.012);
    bucketGain.gain.exponentialRampToValueAtTime(0.18 + (index % 3) * 0.04, start + 0.025);
    bucketGain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.08);
    bucketTone.connect(bucketFilter);
    bucketFilter.connect(bucketGain);
    bucketGain.connect(master);

    osc.start(start);
    osc.stop(start + duration + 0.02);
    click.start(start);
    click.stop(start + duration + 0.02);
    bucketTone.start(start + 0.012);
    bucketTone.stop(start + duration + 0.1);
    osc.onended = () => {
      osc.disconnect();
      toneGain.disconnect();
    };
    click.onended = () => {
      click.disconnect();
      clickFilter.disconnect();
      clickGain.disconnect();
    };
    bucketTone.onended = () => {
      bucketTone.disconnect();
      bucketFilter.disconnect();
      bucketGain.disconnect();
    };
  });

  window.setTimeout(() => {
    master.disconnect();
    compressor.disconnect();
  }, 3000);

  return audio.state !== 'suspended';
}

function playCandyClickSound() {
  const audio = getUIAudioContext();
  if (!audio) return;

  const now = audio.currentTime;
  const master = audio.createGain();
  const click = audio.createBufferSource();
  const clickFilter = audio.createBiquadFilter();
  const clickGain = audio.createGain();
  const pop = audio.createOscillator();
  const popGain = audio.createGain();
  const duration = 0.065;
  const bufferSize = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    const fade = 1 - i / bufferSize;
    data[i] = (Math.random() * 2 - 1) * fade * fade;
  }

  master.gain.setValueAtTime(0.34, now);
  master.connect(audio.destination);

  click.buffer = buffer;
  clickFilter.type = 'bandpass';
  clickFilter.frequency.setValueAtTime(1550, now);
  clickFilter.frequency.exponentialRampToValueAtTime(980, now + duration);
  clickFilter.Q.value = 7;
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.exponentialRampToValueAtTime(0.22, now + 0.006);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  pop.type = 'sine';
  pop.frequency.setValueAtTime(880, now);
  pop.frequency.exponentialRampToValueAtTime(360, now + 0.09);
  popGain.gain.setValueAtTime(0.0001, now);
  popGain.gain.exponentialRampToValueAtTime(0.13, now + 0.012);
  popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

  click.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(master);
  pop.connect(popGain);
  popGain.connect(master);
  click.start(now);
  click.stop(now + duration + 0.02);
  pop.start(now);
  pop.stop(now + 0.12);

  window.setTimeout(() => {
    click.disconnect();
    clickFilter.disconnect();
    clickGain.disconnect();
    pop.disconnect();
    popGain.disconnect();
    master.disconnect();
  }, 180);
}

function playUmbrellaMoveSound(intensity = 0.5) {
  const audio = getUIAudioContext();
  if (!audio) return;

  const now = audio.currentTime;
  const duration = 0.14;
  const bufferSize = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    const fade = 1 - i / bufferSize;
    data[i] = (Math.random() * 2 - 1) * fade;
  }

  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  const shimmer = audio.createOscillator();
  const shimmerGain = audio.createGain();
  const volume = 0.08 + Math.min(1, intensity) * 0.12;

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(460 + intensity * 240, now);
  filter.frequency.exponentialRampToValueAtTime(1250 + intensity * 550, now + duration);
  filter.Q.value = 0.9;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  shimmer.type = 'triangle';
  shimmer.frequency.setValueAtTime(170 + intensity * 80, now);
  shimmer.frequency.exponentialRampToValueAtTime(120 + intensity * 50, now + duration);
  shimmerGain.gain.setValueAtTime(0.0001, now);
  shimmerGain.gain.exponentialRampToValueAtTime(volume * 0.28, now + 0.025);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  shimmer.connect(shimmerGain);
  shimmerGain.connect(audio.destination);
  source.start(now);
  source.stop(now + duration);
  shimmer.start(now);
  shimmer.stop(now + duration);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
  shimmer.onended = () => {
    shimmer.disconnect();
    shimmerGain.disconnect();
  };
}

function playUmbrellaRainHitSound(intensity = 0.55) {
  const audio = getUIAudioContext();
  if (!audio) return;

  const now = audio.currentTime;
  const drops = 6;

  for (let i = 0; i < drops; i += 1) {
    const start = now + i * 0.018 + Math.random() * 0.014;
    const duration = 0.045 + Math.random() * 0.035;
    const bufferSize = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);

    for (let sample = 0; sample < bufferSize; sample += 1) {
      const fade = 1 - sample / bufferSize;
      data[sample] = (Math.random() * 2 - 1) * fade;
    }

    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    const tone = audio.createOscillator();
    const toneGain = audio.createGain();
    const volume = 0.035 + Math.min(1, intensity) * 0.075;

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850 + Math.random() * 1200, start);
    filter.Q.value = 3.5 + Math.random() * 2;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    tone.type = 'sine';
    tone.frequency.setValueAtTime(540 + Math.random() * 220, start);
    tone.frequency.exponentialRampToValueAtTime(280 + Math.random() * 120, start + duration);
    toneGain.gain.setValueAtTime(0.0001, start);
    toneGain.gain.exponentialRampToValueAtTime(volume * 0.32, start + 0.008);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    source.buffer = buffer;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    tone.connect(toneGain);
    toneGain.connect(audio.destination);
    source.start(start);
    source.stop(start + duration + 0.01);
    tone.start(start);
    tone.stop(start + duration + 0.02);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    tone.onended = () => {
      tone.disconnect();
      toneGain.disconnect();
    };
  }
}

function playCandyClatter() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audio = new AudioContext();
  const master = audio.createGain();
  const compressor = audio.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.knee.value = 18;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.002;
  compressor.release.value = 0.18;
  master.gain.value = 0.9;
  master.connect(compressor);
  compressor.connect(audio.destination);

  const now = audio.currentTime;
  const hits = 24;

  for (let i = 0; i < hits; i += 1) {
    const start = now + i * 0.018 + Math.random() * 0.035;
    const duration = 0.045 + Math.random() * 0.05;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const filter = audio.createBiquadFilter();

    osc.type = i % 3 === 0 ? 'triangle' : 'square';
    osc.frequency.value = 520 + Math.random() * 1700;
    filter.type = 'bandpass';
    filter.frequency.value = 900 + Math.random() * 2600;
    filter.Q.value = 8 + Math.random() * 14;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.42 + Math.random() * 0.24, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  window.setTimeout(() => audio.close(), 900);
}

function playBubblePop() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0.58;
  master.connect(audio.destination);

  const now = audio.currentTime;

  for (let i = 0; i < 9; i += 1) {
    const start = now + i * 0.035 + Math.random() * 0.016;
    const duration = 0.07 + Math.random() * 0.05;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const filter = audio.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180 + Math.random() * 720, start);
    osc.frequency.exponentialRampToValueAtTime(260 + Math.random() * 180, start + duration);
    filter.type = 'bandpass';
    filter.frequency.value = 720 + Math.random() * 1500;
    filter.Q.value = 5 + Math.random() * 6;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.2 + Math.random() * 0.16, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  window.setTimeout(() => audio.close(), 900);
}

function playCandyShatterSound() {
  const audio = getUIAudioContext();
  if (!audio) return;

  const now = audio.currentTime;
  const master = audio.createGain();
  const compressor = audio.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 14;
  compressor.ratio.value = 7;
  compressor.attack.value = 0.002;
  compressor.release.value = 0.12;
  master.gain.setValueAtTime(0.58, now);
  master.connect(compressor);
  compressor.connect(audio.destination);

  Array.from({ length: 18 }).forEach((_, index) => {
    const start = now + index * 0.012 + Math.random() * 0.018;
    const duration = 0.045 + Math.random() * 0.06;
    const noise = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    const buffer = audio.createBuffer(1, Math.max(1, Math.floor(audio.sampleRate * duration)), audio.sampleRate);
    const data = buffer.getChannelData(0);

    for (let sample = 0; sample < data.length; sample += 1) {
      const fade = 1 - sample / data.length;
      data[sample] = (Math.random() * 2 - 1) * fade * fade;
    }

    noise.buffer = buffer;
    filter.type = index % 2 ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(820 + Math.random() * 2600, start);
    filter.Q.value = 4 + Math.random() * 7;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16 + Math.random() * 0.16, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start(start);
    noise.stop(start + duration + 0.02);
    noise.onended = () => {
      noise.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  });

  window.setTimeout(() => {
    master.disconnect();
    compressor.disconnect();
  }, 900);
}

function SweetBurst() {
  const [pieces, setPieces] = useState([]);
  const [isSplitting, setIsSplitting] = useState(false);
  const [splitRotation, setSplitRotation] = useState(0);
  const burstId = useRef(0);
  const containerRef = useRef(null);
  const splitTimerRef = useRef(null);
  const lastTapRef = useRef(0);
  const lastBurstRef = useRef(0);

  const burst = () => {
    const now = performance.now();
    if (now - lastBurstRef.current < 2400) return;
    lastBurstRef.current = now;
    window.clearTimeout(splitTimerRef.current);
    setSplitRotation(((now % 3800) / 3800) * 360);
    setIsSplitting(true);
    playCandyClatter();
    const nextBurst = burstId.current + 1;
    burstId.current = nextBurst;
    const bounds = containerRef.current?.getBoundingClientRect();
    const width = bounds?.width || 425;
    const height = bounds?.height || 500;
    const spread = Math.min(width, height);

    const next = Array.from({ length: 30 }, (_, index) => {
      const angle = -170 + Math.random() * 340;
      const distance = spread * (0.2 + Math.random() * 0.36);
      const size = spread * (0.05 + Math.random() * 0.03);
      const x = Math.cos((angle * Math.PI) / 180) * distance;
      const y = Math.sin((angle * Math.PI) / 180) * distance;
      const fallX = x * 0.78 + (Math.random() - 0.5) * spread * 0.18;
      const fallY = height / 2 - size * 0.48 + Math.random() * size * 0.18;
      const midX = (x + fallX) / 2;
      const midY = (y + fallY) / 2 - spread * 0.025;
      const bounceY = fallY - spread * (0.045 + Math.random() * 0.035);
      return {
        id: `${nextBurst}-${index}`,
        angle,
        delay: 170 + Math.random() * 90,
        duration: 1080 + Math.random() * 520,
        rotation: (Math.random() > 0.5 ? 1 : -1) * (220 + Math.random() * 560),
        rotationEnd: (Math.random() > 0.5 ? 1 : -1) * (680 + Math.random() * 760),
        size,
        x,
        y,
        fallX,
        fallY,
        midX,
        midY,
        bounceY,
      };
    });

    setPieces(next);
    splitTimerRef.current = window.setTimeout(() => {
      setPieces((current) => current.filter((piece) => !piece.id.startsWith(`${nextBurst}-`)));
      setIsSplitting(false);
    }, 2220);
  };

  useEffect(() => () => window.clearTimeout(splitTimerRef.current), []);

  const handlePointerUp = () => {
    const now = performance.now();
    if (now - lastTapRef.current < 330) {
      lastTapRef.current = 0;
      burst();
      return;
    }
    lastTapRef.current = now;
  };

  return (
    <div className="sweet-container" ref={containerRef}>
      <button
        className="sweet-button"
        type="button"
        onPointerUp={handlePointerUp}
        onDoubleClick={burst}
        aria-label="Celebrate with candy confetti"
      >
        <span>Celebrate with candy confetti</span>
      </button>
      <div
        className={`sweet-stage${isSplitting ? ' is-splitting' : ''}`}
        aria-hidden="true"
        style={{ '--split-rotation': `${splitRotation}deg` }}
      >
        <img className="rolling-sweet" src="/assets/grid-green.png" alt="" draggable="false" />
        <img className="sweet-half sweet-half-left" src="/assets/grid-green.png" alt="" draggable="false" />
        <img className="sweet-half sweet-half-right" src="/assets/grid-green.png" alt="" draggable="false" />
        <span className="sweet-crack"></span>
      </div>
      <div className="sweet-confetti" aria-hidden="true">
        {pieces.map((piece) => (
          <img
            key={piece.id}
            className="sweet-piece"
            src="/assets/grid-green.png"
            alt=""
            draggable="false"
            style={{
              '--tx': `${piece.x}px`,
              '--ty': `${piece.y}px`,
              '--tx-end': `${piece.fallX}px`,
              '--ty-end': `${piece.fallY}px`,
              '--tx-mid': `${piece.midX}px`,
              '--ty-mid': `${piece.midY}px`,
              '--ty-bounce': `${piece.bounceY}px`,
              '--rot': `${piece.rotation}deg`,
              '--rot-end': `${piece.rotationEnd}deg`,
              '--rot-mid': `${(piece.rotation + piece.rotationEnd) / 2}deg`,
              '--size': `${piece.size}px`,
              '--delay': `${piece.delay}ms`,
              '--duration': `${piece.duration}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function BubbleTile() {
  const [bubbles, setBubbles] = useState([]);
  const burstId = useRef(0);
  const tileRef = useRef(null);

  const burst = (event) => {
    playBubblePop();
    const nextBurst = burstId.current + 1;
    burstId.current = nextBurst;

    const bounds = tileRef.current?.getBoundingClientRect();
    const width = bounds?.width || 420;
    const height = bounds?.height || 280;
    const originX = bounds ? event.clientX - bounds.left : width * 0.5;
    const originY = bounds ? event.clientY - bounds.top : height * 0.55;
    const spread = Math.min(width, height);

    const next = Array.from({ length: 24 }, (_, index) => {
      const size = spread * (0.035 + Math.random() * 0.05);
      const angle = -160 + Math.random() * 140;
      const distance = spread * (0.22 + Math.random() * 0.45);
      const tx = Math.cos((angle * Math.PI) / 180) * distance;
      const ty = -spread * (0.18 + Math.random() * 0.58);

      return {
        id: `${nextBurst}-${index}`,
        x: originX + (Math.random() - 0.5) * spread * 0.16,
        y: originY + (Math.random() - 0.5) * spread * 0.14,
        tx,
        ty,
        size,
        delay: Math.random() * 120,
        duration: 840 + Math.random() * 540,
      };
    });

    setBubbles(next);
    window.setTimeout(() => {
      setBubbles((current) => current.filter((bubble) => !bubble.id.startsWith(`${nextBurst}-`)));
    }, 1650);
  };

  return (
    <div className="real-tile real-blue-tile" ref={tileRef} onDoubleClick={burst}>
      <img src="/assets/grid-blue.png" alt="Candy landscape" />
      <div className="bubble-burst" aria-hidden="true">
        {bubbles.map((bubble) => (
          <span
            key={bubble.id}
            className="bubble-pop"
            style={{
              '--x': `${bubble.x}px`,
              '--y': `${bubble.y}px`,
              '--tx': `${bubble.tx}px`,
              '--ty': `${bubble.ty}px`,
              '--size': `${bubble.size}px`,
              '--delay': `${bubble.delay}ms`,
              '--duration': `${bubble.duration}ms`,
            }}
          ></span>
        ))}
      </div>
    </div>
  );
}

const BAG_SHARD_CLIPS = [
  '50% 50%, 42% 8%, 57% 0%, 66% 39%',
  '50% 50%, 66% 39%, 100% 17%, 100% 41%',
  '50% 50%, 100% 41%, 91% 61%, 68% 56%',
  '50% 50%, 68% 56%, 83% 100%, 58% 93%',
  '50% 50%, 58% 93%, 42% 100%, 38% 65%',
  '50% 50%, 38% 65%, 8% 88%, 0% 63%',
  '50% 50%, 0% 63%, 0% 37%, 34% 43%',
  '50% 50%, 34% 43%, 14% 8%, 42% 8%',
  '34% 43%, 0% 37%, 0% 0%, 14% 8%',
  '42% 8%, 14% 8%, 0% 0%, 57% 0%',
  '66% 39%, 57% 0%, 100% 0%, 100% 17%',
  '91% 61%, 100% 41%, 100% 100%, 83% 100%',
  '58% 93%, 83% 100%, 42% 100%',
  '38% 65%, 42% 100%, 8% 88%',
  '34% 43%, 38% 65%, 0% 63%, 0% 37%',
  '50% 50%, 34% 43%, 42% 8%',
  '50% 50%, 57% 0%, 66% 39%',
  '50% 50%, 91% 61%, 83% 100%, 68% 56%',
  '50% 50%, 8% 88%, 38% 65%',
  '50% 50%, 42% 100%, 58% 93%',
];

function ShatterBagTile() {
  const [shards, setShards] = useState([]);
  const [isShattering, setIsShattering] = useState(false);
  const [breakRotation, setBreakRotation] = useState(0);
  const burstId = useRef(0);
  const lastTapRef = useRef(0);
  const shatterLockRef = useRef(false);

  const shatter = () => {
    if (shatterLockRef.current) return;
    shatterLockRef.current = true;
    const nextBurst = burstId.current + 1;
    burstId.current = nextBurst;
    setBreakRotation(((performance.now() % 18000) / 18000) * 360);
    setIsShattering(true);
    playCandyShatterSound();

    const next = BAG_SHARD_CLIPS.map((clip, index) => {
      const angle = (index / BAG_SHARD_CLIPS.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
      const force = 115 + Math.random() * 170;
      const lift = index % 3 === 0 ? -70 : -30;
      return {
        id: `${nextBurst}-${index}`,
        clip,
        originX: 38 + Math.random() * 24,
        originY: 36 + Math.random() * 28,
        delay: Math.random() * 42,
        duration: 860 + Math.random() * 360,
        tx: Math.cos(angle) * force,
        ty: Math.sin(angle) * force + lift + Math.random() * 170,
        rx: (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 42),
        ry: (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 48),
        rot: (Math.random() > 0.5 ? 1 : -1) * (260 + Math.random() * 720),
      };
    });

    setShards(next);
    window.setTimeout(() => {
      setShards((current) => current.filter((shard) => !shard.id.startsWith(`${nextBurst}-`)));
      setIsShattering(false);
      shatterLockRef.current = false;
    }, 1350);
  };

  const handlePointerUp = () => {
    const now = performance.now();
    if (now - lastTapRef.current < 330) {
      lastTapRef.current = 0;
      shatter();
      return;
    }
    lastTapRef.current = now;
  };

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    shatter();
  };

  return (
    <div
      className={`real-tile real-bag${isShattering ? ' is-shattering' : ''}`}
      style={{ '--bag-break-rotation': `${breakRotation}deg` }}
      role="button"
      tabIndex={0}
      aria-label="Break the bubblegum image"
      onPointerUp={handlePointerUp}
      onDoubleClick={shatter}
      onKeyDown={handleKeyDown}
    >
      <img src="/assets/grid-bag.png" alt="Pink bubblegum candy" draggable="false" />
      <div className="bag-cracks" aria-hidden="true"></div>
      <div className="bag-shards" aria-hidden="true">
        {shards.map((shard) => (
          <img
            key={shard.id}
            className="bag-shard"
            src="/assets/grid-bag.png"
            alt=""
            draggable="false"
            style={{
              '--clip': shard.clip,
              '--origin-x': `${shard.originX}%`,
              '--origin-y': `${shard.originY}%`,
              '--tx-anticipate': `${shard.tx * -0.035}px`,
              '--ty-anticipate': `${shard.ty * -0.035}px`,
              '--tx-mid': `${shard.tx * 0.42}px`,
              '--ty-mid': `${shard.ty * -0.3}px`,
              '--tx': `${shard.tx}px`,
              '--ty': `${shard.ty}px`,
              '--rx': `${shard.rx}deg`,
              '--ry': `${shard.ry}deg`,
              '--rot': `${shard.rot}deg`,
              '--rot-mid': `${shard.rot * 0.4}deg`,
              '--delay': `${shard.delay}ms`,
              '--duration': `${shard.duration}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

const ORANGE_LOLLIPOPS = [
  { className: 'red large', x: 78, y: 12, size: 72, angle: 10, delay: -0.2 },
  { className: 'green large', x: 64, y: 19, size: 62, angle: 9, delay: -1.1 },
  { className: 'orange large', x: 88, y: 14, size: 58, angle: -8, delay: -1.8 },
  { className: 'red medium', x: 69, y: 37, size: 42, angle: -5, delay: -0.7 },
  { className: 'pink medium', x: 84, y: 38, size: 40, angle: 6, delay: -1.4 },
  { className: 'yellow small', x: 75, y: 52, size: 32, angle: 4, delay: -2.2 },
  { className: 'red small', x: 26, y: 39, size: 39, angle: -10, delay: -0.9 },
  { className: 'pink tiny', x: 18, y: 68, size: 28, angle: 8, delay: -1.9 },
  { className: 'green hidden', x: 15, y: 8, size: 56, angle: -12, delay: -0.4 },
];

const UMBRELLA_RAIN_DROPS = [
  { x: 4, delay: -0.1, length: 1.05 },
  { x: 14, delay: -0.42, length: 0.86 },
  { x: 25, delay: -0.24, length: 1.12 },
  { x: 37, delay: -0.61, length: 0.92 },
  { x: 49, delay: -0.34, length: 1.18 },
  { x: 61, delay: -0.02, length: 0.82 },
  { x: 72, delay: -0.5, length: 1.04 },
  { x: 84, delay: -0.18, length: 0.95 },
  { x: 96, delay: -0.74, length: 1.1 },
];

function OrangeCandyTile() {
  const [umbrellas, setUmbrellas] = useState(ORANGE_LOLLIPOPS);
  const [draggingIndex, setDraggingIndex] = useState(null);
  const tileRef = useRef(null);
  const dragRef = useRef(null);
  const lastSoundRef = useRef(0);

  const moveUmbrella = (index, x, y) => {
    setUmbrellas((current) => current.map((pop, popIndex) => (popIndex === index ? { ...pop, x, y } : pop)));
  };

  const dragUmbrella = (event) => {
    const drag = dragRef.current;
    const tile = tileRef.current;
    if (!drag || !tile) return;

    const bounds = tile.getBoundingClientRect();
    const rawX = ((event.clientX - bounds.left - drag.offsetX) / bounds.width) * 100;
    const rawY = ((event.clientY - bounds.top - drag.offsetY) / bounds.height) * 100;
    const safeX = Math.max(drag.minX, Math.min(drag.maxX, rawX));
    const safeY = Math.max(drag.minY, Math.min(drag.maxY, rawY));
    moveUmbrella(drag.index, safeX, safeY);

    const now = performance.now();
    if (now - lastSoundRef.current > 95) {
      const velocity = Math.hypot(event.clientX - drag.lastX, event.clientY - drag.lastY) / Math.max(1, now - drag.lastTime);
      const intensity = Math.min(1, velocity * 1.8);
      playUmbrellaMoveSound(intensity);
      playUmbrellaRainHitSound(intensity);
      lastSoundRef.current = now;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.lastTime = now;
    }
  };

  const stopDrag = (event) => {
    if (!dragRef.current) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    dragRef.current = null;
    setDraggingIndex(null);
  };

  const startDrag = (event, index, pop) => {
    const tile = tileRef.current;
    if (!tile) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);

    const bounds = tile.getBoundingClientRect();
    const umbrellaBounds = event.currentTarget.getBoundingClientRect();
    const umbrellaWidth = umbrellaBounds.width;
    const umbrellaHeight = umbrellaBounds.height;
    const currentX = (pop.x / 100) * bounds.width;
    const currentY = (pop.y / 100) * bounds.height;
    const minX = ((umbrellaWidth * 0.58) / bounds.width) * 100;
    const maxX = 100 - minX;
    const minY = 2;
    const maxY = 100 - ((umbrellaHeight + 4) / bounds.height) * 100;

    dragRef.current = {
      index,
      offsetX: event.clientX - bounds.left - currentX,
      offsetY: event.clientY - bounds.top - currentY,
      minX,
      maxX,
      minY,
      maxY: Math.max(minY, maxY),
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
    };
    lastSoundRef.current = 0;
    setDraggingIndex(index);
    playUmbrellaMoveSound(0.75);
    playUmbrellaRainHitSound(0.7);
  };

  const nudgeUmbrella = (event, index, pop) => {
    const keys = {
      ArrowLeft: [-2, 0],
      ArrowRight: [2, 0],
      ArrowUp: [0, -2],
      ArrowDown: [0, 2],
    };
    const move = keys[event.key];
    if (!move) return;
    event.preventDefault();
    const nextX = Math.max(4, Math.min(96, pop.x + move[0]));
    const nextY = Math.max(2, Math.min(82, pop.y + move[1]));
    moveUmbrella(index, nextX, nextY);
    playUmbrellaMoveSound(0.45);
    playUmbrellaRainHitSound(0.45);
  };

  return (
    <div className="real-tile real-orange" ref={tileRef}>
      <img src="/assets/grid-orange.png" alt="Candy sky" />
      <div className="orange-lollipops" aria-label="Draggable beach umbrellas">
        {umbrellas.map((pop, index) => (
          <span
            key={`${pop.className}-${index}`}
            className={`orange-lollipop ${pop.className}${draggingIndex === index ? ' is-dragging' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Drag umbrella"
            onPointerDown={(event) => startDrag(event, index, pop)}
            onPointerMove={dragUmbrella}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
            onKeyDown={(event) => nudgeUmbrella(event, index, pop)}
            style={{
              '--x': `${pop.x}%`,
              '--y': `${pop.y}%`,
              '--size': `clamp(${Math.round(pop.size * 0.72)}px, ${(pop.size / 9.4).toFixed(2)}vw, ${Math.round(pop.size * 1.25)}px)`,
              '--angle': `${pop.angle}deg`,
              '--delay': `${pop.delay}s`,
            }}
          >
            <svg className="umbrella-head" viewBox="0 0 120 76" aria-hidden="true" focusable="false">
              <path className="umbrella-canopy" d="M4 54 C9 23 31 7 60 7 C89 7 111 23 116 54 C108 48 100 48 92 56 C84 48 76 48 68 56 C61 48 53 48 45 56 C37 48 29 48 21 56 C15 49 9 49 4 54 Z" />
              <path className="umbrella-panel" d="M60 7 C48 17 41 33 37 53 C40 53 43 54 45 56 C50 39 55 20 60 7 Z" />
              <path className="umbrella-panel" d="M60 7 C72 17 79 33 83 53 C78 53 73 54 68 56 C66 38 63 19 60 7 Z" />
              <path className="umbrella-panel" d="M60 7 C85 12 104 30 116 54 C108 48 100 48 92 56 C84 32 72 16 60 7 Z" />
              <path className="umbrella-neck" d="M60 43 L60 74" />
              <path className="umbrella-rib" d="M60 8 L21 56 M60 8 L45 56 M60 8 L68 56 M60 8 L92 56" />
              <path className="umbrella-edge" d="M4 54 C9 49 15 49 21 56 C29 48 37 48 45 56 C53 48 61 48 68 56 C76 48 84 48 92 56 C100 48 108 48 116 54" />
              <circle className="umbrella-cap" cx="60" cy="8" r="5" />
            </svg>
            {draggingIndex === index && (
              <span className="umbrella-rain" aria-hidden="true">
                {UMBRELLA_RAIN_DROPS.map((drop, dropIndex) => (
                  <i
                    key={dropIndex}
                    className="umbrella-rain-drop"
                    style={{
                      '--drop-x': `${drop.x}%`,
                      '--drop-delay': `${drop.delay}s`,
                      '--drop-length': drop.length,
                    }}
                  ></i>
                ))}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function Button({ children, className = '' }) {
  return (
    <a className={`real-button ${className}`} href="#" onClick={playCandyClickSound}>
      <span>{children}</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

function CandyIntroLoader({ onComplete }) {
  useEffect(() => {
    let hasPlayed = false;

    const playOnce = () => {
      if (hasPlayed) return;
      hasPlayed = playCandyLoaderDrops();
    };

    playOnce();
    window.addEventListener('pointerdown', playOnce, { once: true });
    window.addEventListener('keydown', playOnce, { once: true });

    const timer = window.setTimeout(onComplete, 3100);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', playOnce);
      window.removeEventListener('keydown', playOnce);
    };
  }, [onComplete]);

  return (
    <div className="candy-loader" role="status" aria-label="Candi is loading">
      <div className="candy-loader-rain" aria-hidden="true">
        {LOADER_CANDIES.map((candy, index) => (
          <span
            key={`loader-candi-${index}`}
            className="loader-candy"
            style={{
              '--x': `${candy.x}%`,
              '--bucket-x': `${50 - candy.x}vw`,
              '--bucket-x-soft': `${(50 - candy.x) * 0.86}vw`,
              '--size': `${candy.size}px`,
              '--half-size': `${candy.size / 2}px`,
              '--delay': `${candy.delay}ms`,
              '--duration': `${candy.duration}ms`,
              '--spin': `${candy.spin}deg`,
            }}
          >
            <img src="/assets/grid-green.png" alt="" draggable="false" />
          </span>
        ))}
      </div>
      <svg className="candy-loader-bucket" viewBox="0 0 260 190" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="bucketBody" x1="38" y1="32" x2="222" y2="168" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffccda" />
            <stop offset="0.48" stopColor="#f7679a" />
            <stop offset="1" stopColor="#b1164d" />
          </linearGradient>
          <linearGradient id="bucketRim" x1="42" y1="35" x2="218" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff8f3" />
            <stop offset="0.45" stopColor="#ffd8e5" />
            <stop offset="1" stopColor="#e04778" />
          </linearGradient>
          <radialGradient id="bucketCandyShine" cx="35%" cy="30%" r="70%">
            <stop offset="0" stopColor="#fff8f3" />
            <stop offset="0.38" stopColor="#ffd6e3" />
            <stop offset="1" stopColor="#ff6a9b" />
          </radialGradient>
          <clipPath id="bucketFillClip">
            <path d="M48 60 C65 42 195 42 212 62 L194 142 C175 156 85 156 66 142 Z" />
          </clipPath>
        </defs>
        <path className="bucket-shadow" d="M38 168 C66 184 196 184 224 168 C196 155 68 155 38 168 Z" />
        <path className="bucket-handle" d="M49 70 C64 18 196 18 211 70" />
        <ellipse className="bucket-back-rim" cx="130" cy="62" rx="102" ry="32" />
        <path className="bucket-mouth-cavity" d="M28 62 C45 32 215 32 232 62 C213 92 47 92 28 62 Z" />
        <path className="bucket-body" d="M50 66 L210 66 L190 168 C174 181 86 181 70 168 Z" />
        <g className="bucket-fill-candies" clipPath="url(#bucketFillClip)">
          {BUCKET_FILL_CANDIES.map((candy, index) => (
            <image
              key={`bucket-fill-${index}`}
              className="bucket-fill-candy"
              href="/assets/grid-green.png"
              x={candy.x - candy.size / 2}
              y={candy.y - candy.size / 2}
              width={candy.size}
              height={candy.size}
              preserveAspectRatio="xMidYMid meet"
              style={{
                '--fill-delay': `${candy.delay}ms`,
                '--fill-rotate': `${candy.rotate}deg`,
              }}
            />
          ))}
        </g>
        <ellipse className="bucket-front-rim" cx="130" cy="68" rx="104" ry="33" />
        <path className="bucket-mouth" d="M28 62 C45 92 215 92 232 62 C214 77 46 77 28 62 Z" />
        <path className="bucket-label" d="M79 95 C103 86 157 86 181 95 L172 135 C150 143 110 143 88 135 Z" />
        <text className="bucket-text" x="130" y="122" textAnchor="middle">CANDI</text>
        <path className="bucket-highlight" d="M73 82 C86 92 91 130 84 158" />
      </svg>
      <svg className="candy-loader-bucket-front" viewBox="0 0 260 190" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="bucketFrontBody" x1="38" y1="32" x2="222" y2="168" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffccda" />
            <stop offset="0.48" stopColor="#f7679a" />
            <stop offset="1" stopColor="#b1164d" />
          </linearGradient>
        </defs>
        <path className="bucket-front-wall" d="M29 68 C47 96 213 96 231 68 L190 168 C174 181 86 181 70 168 Z" />
        <ellipse className="bucket-front-lip" cx="130" cy="68" rx="104" ry="33" />
        <path className="bucket-front-opening" d="M31 62 C51 80 209 80 229 62 C209 91 51 91 31 62 Z" />
      </svg>
    </div>
  );
}

function NavLinks({ className = '', grouped = false }) {
  const links = (
    <>
      <a href="#">FIND THE CART</a>
      <a href="#">CANDY CLUB</a>
      <a href="#">BOOK AN EVENT</a>
      <a href="#">BUY CANDY</a>
    </>
  );

  if (grouped) {
    return (
      <div className={`real-links ${className}`}>
        <div className="real-link-group">{links}</div>
        <div className="real-cta-group">
          <Button className="real-menu-cta">JOIN FOR FREE</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`real-links ${className}`}>
      {links}
      <Button className="real-menu-cta">JOIN FOR FREE</Button>
    </div>
  );
}

const HERO_TITLE = 'The Swedish Candi Cart Of Your Dreams';

function AnimatedHeroTitle() {
  let characterIndex = 0;
  const words = HERO_TITLE.split(' ');

  return (
    <h1 className="real-hero-title" aria-label={HERO_TITLE}>
      {words.map((word, wordIndex) => (
        <React.Fragment key={`${word}-${wordIndex}`}>
          <span className="title-word" aria-hidden="true">
            {[...word].map((character) => {
              const delay = 240 + characterIndex * 38;
              characterIndex += 1;
              return (
                <span className="title-char" key={`${word}-${characterIndex}`} style={{ '--char-delay': `${delay}ms` }}>
                  {character}
                </span>
              );
            })}
          </span>
          {wordIndex < words.length - 1 && <span className="title-space" aria-hidden="true"> </span>}
        </React.Fragment>
      ))}
    </h1>
  );
}

function ScrollTypingHeading({ text }) {
  const [ref, isVisible] = useInView();
  let characterIndex = 0;
  const words = text.split(' ');

  return (
    <h2 ref={ref} className={`scroll-type-heading${isVisible ? ' is-visible' : ''}`} aria-label={text}>
      {words.map((word, wordIndex) => (
        <React.Fragment key={`${word}-${wordIndex}`}>
          <span className="scroll-title-word" aria-hidden="true">
            {[...word].map((character) => {
              const delay = characterIndex * 34;
              characterIndex += 1;
              return (
                <span className="scroll-title-char" key={`${word}-${characterIndex}`} style={{ '--char-delay': `${delay}ms` }}>
                  {character}
                </span>
              );
            })}
          </span>
          {wordIndex < words.length - 1 && <span className="scroll-title-space" aria-hidden="true"> </span>}
        </React.Fragment>
      ))}
    </h2>
  );
}

function FadeInOnScroll({ as: Tag = 'div', children, className = '', delay = 0 }) {
  const [ref, isVisible] = useInView();

  return (
    <Tag
      ref={ref}
      className={`scroll-fade${isVisible ? ' is-visible' : ''}${className ? ` ${className}` : ''}`}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

function HeroVisual() {
  const [labelPosition, setLabelPosition] = useState({ x: 70, y: 15 });
  const [isDragging, setIsDragging] = useState(false);
  const visualRef = useRef(null);
  const dragRef = useRef(null);

  const moveLabel = (x, y) => {
    const visual = visualRef.current;
    const drag = dragRef.current;
    if (!visual || !drag) return;

    const bounds = visual.getBoundingClientRect();
    const rawX = ((x - bounds.left - drag.offsetX) / bounds.width) * 100;
    const rawY = ((y - bounds.top - drag.offsetY) / bounds.height) * 100;
    setLabelPosition({
      x: Math.max(drag.minX, Math.min(drag.maxX, rawX)),
      y: Math.max(drag.minY, Math.min(drag.maxY, rawY)),
    });
  };

  const startDrag = (event) => {
    const visual = visualRef.current;
    if (!visual) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);

    const bounds = visual.getBoundingClientRect();
    const labelBounds = event.currentTarget.getBoundingClientRect();
    const currentX = (labelPosition.x / 100) * bounds.width;
    const currentY = (labelPosition.y / 100) * bounds.height;
    const minX = ((labelBounds.width * 0.52) / bounds.width) * 100;
    const maxX = 100 - minX;
    const minY = ((labelBounds.height * 0.52) / bounds.height) * 100;
    const maxY = 100 - minY;

    dragRef.current = {
      offsetX: event.clientX - bounds.left - currentX,
      offsetY: event.clientY - bounds.top - currentY,
      minX,
      maxX,
      minY,
      maxY,
    };
    setIsDragging(true);
  };

  const dragLabel = (event) => {
    if (!dragRef.current) return;
    moveLabel(event.clientX, event.clientY);
  };

  const stopDrag = (event) => {
    if (!dragRef.current) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    dragRef.current = null;
    setIsDragging(false);
  };

  const nudgeLabel = (event) => {
    const moves = {
      ArrowLeft: [-2, 0],
      ArrowRight: [2, 0],
      ArrowUp: [0, -2],
      ArrowDown: [0, 2],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setLabelPosition((position) => ({
      x: Math.max(8, Math.min(92, position.x + move[0])),
      y: Math.max(6, Math.min(92, position.y + move[1])),
    }));
  };

  return (
    <div className="real-hero-visual" ref={visualRef}>
      <img className="real-cart" src="/assets/cart.png" alt="Candi candy cart" />
      <img className="real-swoosh" src="/assets/swoosh.svg" alt="" />
      <div
        className={`real-label${isDragging ? ' is-dragging' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Move Candilicious label"
        onPointerDown={startDrag}
        onPointerMove={dragLabel}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onKeyDown={nudgeLabel}
        style={{ '--label-x': `${labelPosition.x}%`, '--label-y': `${labelPosition.y}%` }}
      >
        CANDILICIOUS
      </div>
      <div className="real-rocky" aria-hidden="true">ROCKY</div>
      <img className="real-sticker" src="/assets/sticker.svg" alt="" />
    </div>
  );
}

function DancingBrand({ text }) {
  return (
    <strong className="footer-brand-dance" aria-label={text}>
      {[...text].map((character, index) => (
        <span key={`${character}-${index}`} aria-hidden="true" style={{ '--dance-delay': `${index * 72}ms` }}>
          {character}
        </span>
      ))}
    </strong>
  );
}

function ResponsiveSite() {
  return (
    <div className="responsive-site">
      <header className="real-header">
        <div className="real-announcement">CANDY CLUB IS GETTING BOOKED UNTIL JULY! JOIN THE PROJECT WAITLIST →</div>
        <nav className="real-nav" aria-label="Main navigation">
          <a className="real-logo" href="#">CANDi</a>
          <NavLinks className="real-links-inline" grouped />
          <details className="real-menu">
            <summary aria-label="Open navigation menu">
              <span></span>
              <span></span>
              <span></span>
            </summary>
            <NavLinks className="real-links-dropdown" />
          </details>
        </nav>
      </header>

      <section className="real-hero">
        <img className="real-hero-pattern" src="/assets/hero-pattern.png" alt="" />
        <div className="real-hero-card">
          <div className="real-hero-copy">
            <AnimatedHeroTitle />
            <p>Your go-to cart to cll for events and catering, monthly candy club deliverables, online candy and more.</p>
            <Button className="real-blue">JOIN THE CLUB</Button>
          </div>
          <HeroVisual />
        </div>
        <div className="real-wave" aria-hidden="true"></div>
      </section>

      <section className="real-benefits">
        <div className="real-section-heading">
          <div>
            <p>BENEFIT</p>
            <ScrollTypingHeading text={BENEFIT_TITLE} />
          </div>
          <Button>BROWSE MORE</Button>
        </div>
        <div className="real-grid">
          <div className="real-tile real-jar"><img src="/assets/grid-jar.png" alt="Rainbow candy strip" /></div>
          <FadeInOnScroll className="real-tile real-quote pink">One candy a day makes the mind rich, and the body strong!</FadeInOnScroll>
          <div className="real-tile real-sweet-tile"><SweetBurst /></div>
          <ShatterBagTile />
          <BubbleTile />
          <FadeInOnScroll className="real-tile real-quote cream">Join the free club for access to healthy candies and gum.</FadeInOnScroll>
          <OrangeCandyTile />
        </div>
      </section>

      <footer className="real-footer">
        <div className="real-footer-grid">
          <FadeInOnScroll delay={0}>
            <h3>For Treats</h3>
            <a href="#">SHOP CANDY</a>
            <a href="#">CATERING</a>
            <a href="#">MONTHLY CANDY CLUB</a>
            <a href="#">GIFT CANDY</a>
          </FadeInOnScroll>
          <FadeInOnScroll delay={90}>
            <h3>For Friends</h3>
            <a href="#">RESOURCE SHOP</a>
            <a href="#">DESIGN COURSE</a>
            <a href="#">THE BLOG</a>
            <a href="#">MENTORSHIP CALLS</a>
          </FadeInOnScroll>
          <FadeInOnScroll delay={160}>
            <h3>Important Stuff</h3>
            <a href="#">PARTNERSHIPS</a>
            <a href="#">CONTACT ME</a>
            <a href="#">PRIVACY POLICY</a>
          </FadeInOnScroll>
          <FadeInOnScroll as="form" className="real-newsletter" delay={250}>
            <h3>Join the Newsletter</h3>
            <p>Sweet deals straight to your inbox. Loved by 5k+ candy lovers and counting!</p>
            <input type="email" aria-label="Email Address" placeholder="Email Address" />
            <button type="submit" onClick={playCandyClickSound}>JOIN →</button>
          </FadeInOnScroll>
        </div>
        <DancingBrand text="candi-licious" />
        <p>Copyright Candilicious LLC 2026 · Site Credit · Candilicious</p>
      </footer>
    </div>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <main className={`page-shell${isLoading ? ' is-loading' : ' is-ready'}`} aria-label="Candi">
      {isLoading && <CandyIntroLoader onComplete={() => setIsLoading(false)} />}
      <ResponsiveSite />
      <section className="design-frame" aria-label="Candi landing page">
        <img
          className="design-export"
          src="/assets/candi-source.svg"
          alt="Candi landing page with candy cart hero, benefits grid, and footer newsletter"
          width="1440"
          height="2788"
          draggable="false"
        />
        <SweetBurst />
        <div className="hotspots" aria-label="Page links">
          {HOTSPOTS.map((spot) => (
            <a key={spot.label} className={`hotspot ${spot.className}`} href={spot.href}>
              <span>{spot.label}</span>
            </a>
          ))}
        </div>
        <form className="newsletter-hotspot" aria-label="Join the newsletter">
          <label>
            <span>Email Address</span>
            <input type="email" name="email" autoComplete="email" />
          </label>
          <button type="submit">Join newsletter</button>
        </form>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
