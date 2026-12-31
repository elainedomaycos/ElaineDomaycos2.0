import { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import './LoadingScreen.css';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const { profile } = usePortfolio();
  const { name, role, portraitImage } = profile;
  const stageRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState({
    open: false,
    flipped: false,
    zoom: false,
    done: false,
  });
  const [stageTransform, setStageTransform] = useState<string | undefined>(undefined);

  useEffect(() => {
    document.body.classList.add('locked');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.remove('locked');
      onComplete();
      return;
    }

    const t1 = window.setTimeout(() => setPhase((p) => ({ ...p, open: true })), 350);
    const t2 = window.setTimeout(() => setPhase((p) => ({ ...p, flipped: true })), 1150);
    const t3 = window.setTimeout(() => {
      const stage = stageRef.current;
      if (stage) {
        const { width, height } = stage.getBoundingClientRect();
        const scale = Math.max(window.innerWidth / width, window.innerHeight / height) * 1.06;
        setStageTransform(`scale(${scale})`);
      }
      setPhase((p) => ({ ...p, zoom: true }));
    }, 1600);
    const t4 = window.setTimeout(() => {
      setPhase((p) => ({ ...p, done: true }));
      document.body.classList.remove('locked');
    }, 2100);
    const t5 = window.setTimeout(() => {
      onComplete();
    }, 2550);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
      document.body.classList.remove('locked');
    };
  }, [onComplete]);

  const handleSkip = () => {
    setPhase((p) => ({ ...p, done: true }));
    document.body.classList.remove('locked');
    window.setTimeout(onComplete, 350);
  };

  const classes = [
    phase.open ? 'open' : '',
    phase.flipped ? 'flipped' : '',
    phase.zoom ? 'zoom' : '',
    phase.done ? 'done' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div id="loader" className={classes} aria-label="Loading portfolio">
      <div
        ref={stageRef}
        className="stage"
        style={stageTransform ? { transform: stageTransform } : undefined}
      >
        <div className="prop paper">Ideas, sketches &amp; wireframes</div>
        <div className="prop photo">
          <span className="tape" />
          <i
            style={
              portraitImage
                ? { backgroundImage: `url('${portraitImage}')` }
                : undefined
            }
          />
          hello!
        </div>
        <div className="back" />
        <div className="sheet" />
        <div className="pocket">
          <b>{name}</b>
          <span>{role}</span>
        </div>
        <div className="flap" />
        <svg className="thr" viewBox="0 0 700 500" aria-hidden="true">
          <circle cx="350" cy="214" r="27" fill="#0002" />
          <circle cx="350" cy="210" r="27" fill="#F7F6F2" stroke="#C9C9C6" />
          <circle cx="350" cy="210" r="19" fill="none" stroke="#DDDCD8" />
          <circle cx="350" cy="334" r="27" fill="#0002" />
          <circle cx="350" cy="330" r="27" fill="#F7F6F2" stroke="#C9C9C6" />
          <circle cx="350" cy="330" r="19" fill="none" stroke="#DDDCD8" />
          <path
            className="wrap"
            pathLength={1}
            d="M350 210C316 240 384 300 350 330C384 352 316 352 339 330C384 300 316 240 350 210C316 188 384 188 350 210C308 240 392 300 350 330C392 352 308 352 336 330C392 300 308 240 350 210C308 188 392 188 350 210C322 240 378 300 350 330C378 352 322 352 341 330C378 300 322 240 350 210C322 188 378 188 350 210C390 232 420 222 462 250"
          />
          <circle cx="350" cy="210" r="8" fill="#5A5D66" stroke="#B8BBC3" strokeWidth="4" />
          <circle cx="350" cy="330" r="8" fill="#5A5D66" stroke="#B8BBC3" strokeWidth="4" />
        </svg>
        <div className="prop sticky">
          <span className="tape" />
          A showcase of my selected works
        </div>
        <div className="prop card">Design + manage</div>
        <div className="prop year">2026</div>
        <svg
          className="clip"
          viewBox="0 0 24 64"
          fill="none"
          stroke="#1B36E3"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M7 18v32a5 5 0 0 0 10 0V12a8 8 0 0 0-16 0v40a11 11 0 0 0 22 0V18" />
        </svg>
      </div>
      <div className="bar" />
      <button type="button" className="skip" onClick={handleSkip}>
        Skip intro
      </button>
    </div>
  );
}
