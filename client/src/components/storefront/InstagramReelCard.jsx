import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { isPlayableVideoUrl } from '../../utils/social.js';

export const InstagramReelCard = ({ reel, fallbackInstaUrl, fallbackVideoUrl }) => {
  const videoRef = useRef(null);
  const isHoveredRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const candidateUrl = isPlayableVideoUrl(reel.videoUrl) ? reel.videoUrl : fallbackVideoUrl;
  const effectiveVideoUrl = !videoFailed ? (candidateUrl || fallbackVideoUrl || '') : (fallbackVideoUrl || '');
  const targetInstaUrl = reel.instaUrl || fallbackInstaUrl;

  useEffect(() => {
    setVideoFailed(false);
  }, [reel.videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Enforce DOM muted & defaultMuted properties so browsers permit hover autoplay
    video.defaultMuted = true;
    video.muted = isMuted;
  }, [isMuted, effectiveVideoUrl]);

  const attemptPlay = () => {
    const video = videoRef.current;
    if (!video || !effectiveVideoUrl) return;

    video.defaultMuted = true;
    video.muted = isMuted;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Retry muted if browser blocked unmuted playback
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    }
  };

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    attemptPlay();
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setIsPlaying(false);
  };

  const handleCanPlay = () => {
    if (isHoveredRef.current && videoRef.current?.paused) {
      attemptPlay();
    }
  };

  const handleTogglePlay = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const video = videoRef.current;
    if (!video || !effectiveVideoUrl) return;
    if (video.paused) {
      attemptPlay();
    } else {
      video.pause();
    }
  };

  const handleToggleMute = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress(Math.min(100, (video.currentTime / video.duration) * 100));
  };

  return (
    <a
      href={targetInstaUrl}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-brand-subtle shadow-sm hover:shadow-premium transition-all duration-300 bg-brand-forest-dark block cursor-pointer"
    >
      {/* Video layer (preloaded & plays cleanly on hover) */}
      {effectiveVideoUrl ? (
        <video
          ref={videoRef}
          src={effectiveVideoUrl}
          poster={reel.thumbnailUrl || '/images/bg_meghalaya.jpg'}
          muted={isMuted}
          loop
          playsInline
          preload="auto"
          onCanPlay={handleCanPlay}
          onPlaying={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onError={() => {
            if (!videoFailed) setVideoFailed(true);
          }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <img
          src={reel.thumbnailUrl || '/images/bg_meghalaya.jpg'}
          alt={reel.title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
        />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/20 group-hover:from-black/95 transition-all pointer-events-none" />

      {/* Top Controls: Play/Pause button + Mute toggle + External Link Icon */}
      <div className="absolute top-3.5 right-3.5 flex items-center gap-2 z-10">
        {effectiveVideoUrl && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
            className="bg-black/55 backdrop-blur-md text-white/95 p-1.5 rounded-full border border-white/25 hover:bg-black/80 transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
          </button>
        )}
        {effectiveVideoUrl && isPlaying && (
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            className="bg-black/55 backdrop-blur-md text-white/95 p-1.5 rounded-full border border-white/25 hover:bg-black/80 transition-colors"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        )}
        <span className="bg-black/45 backdrop-blur-md text-white/90 p-1.5 rounded-full border border-white/20 group-hover:bg-pink-600 group-hover:border-pink-500 transition-colors">
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Center Play Button (clickable on touch devices; fades cleanly while playing on hover) */}
      <div
        className={`absolute inset-0 flex items-center justify-center z-10 transition-all duration-300 ${
          isPlaying ? 'opacity-0 scale-125 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={`Play ${reel.title}`}
          className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/50 flex items-center justify-center text-white shadow-2xl group-hover:scale-110 group-hover:bg-pink-600/90 group-hover:border-pink-400 transition-all duration-300 cursor-pointer"
        >
          <Play className="w-7 h-7 fill-white translate-x-0.5" />
        </button>
      </div>

      {/* Bottom Title & Redirect CTA */}
      <div className="absolute bottom-0 inset-x-0 p-5 z-10 space-y-1.5">
        <h3 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug drop-shadow">
          {reel.title}
        </h3>
        {reel.caption && (
          <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
            {reel.caption}
          </p>
        )}
        <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-brand-gold-light group-hover:text-white transition-colors">
          <span>{isPlaying ? 'Playing · Click to Watch Full on Instagram' : 'Hover to Play · Click for Instagram'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      {/* Live playback progress bar */}
      {effectiveVideoUrl && (
        <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15 z-20">
          <div
            className="h-full bg-pink-500 transition-[width] duration-150 ease-linear"
            style={{ width: `${isPlaying ? progress : 0}%` }}
          />
        </div>
      )}
    </a>
  );
};

export default InstagramReelCard;
