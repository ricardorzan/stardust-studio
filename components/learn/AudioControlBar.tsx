'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/react/slider';
import { Toggle } from '@ui-sdk/react/toggle';
import { Play, Pause, Volume2, VolumeX, RotateCcw, Gauge, Loader2 } from 'lucide-react';

interface AudioControlBarProps {
  audioUrl?: string;
  artist?: string;
  title?: string;
  onTimeUpdate?: (currentTime: number) => void;
  seekTime?: number | null;
  onSeekConsumed?: () => void;
  isPlaying?: boolean;
  onPlayStateChange?: (isPlaying: boolean) => void;
  onAudioResolved?: (url: string) => void;
}

export const AudioControlBar: React.FC<AudioControlBarProps> = ({
  audioUrl: initialAudioUrl,
  artist,
  title,
  onTimeUpdate,
  seekTime,
  onSeekConsumed,
  isPlaying: externalIsPlaying,
  onPlayStateChange,
  onAudioResolved,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | undefined>(initialAudioUrl);
  const [isResolvingAudio, setIsResolvingAudio] = useState(false);
  const [internalIsPlaying, setInternalIsPlaying] = useState(false);
  const isPlaying = externalIsPlaying !== undefined ? externalIsPlaying : internalIsPlaying;
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState(false);

  // Sync state if prop changes
  useEffect(() => {
    if (initialAudioUrl) {
      setAudioUrl(initialAudioUrl);
    }
  }, [initialAudioUrl]);

  // Sync external isPlaying prop if provided
  useEffect(() => {
    if (externalIsPlaying !== undefined && audioRef.current) {
      if (externalIsPlaying && audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      } else if (!externalIsPlaying && !audioRef.current.paused) {
        audioRef.current.pause();
      }
    }
  }, [externalIsPlaying]);

  // Si no hay audioUrl, intentar resolverlo o descargarlo automáticamente en segundo plano
  useEffect(() => {
    if (!audioUrl && title && !isResolvingAudio) {
      setIsResolvingAudio(true);
      fetch('/api/learn/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artist, title }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.audioUrl) {
            setAudioUrl(data.audioUrl);
            onAudioResolved?.(data.audioUrl);
          }
        })
        .catch((err) => {
          console.warn('No se pudo resolver audio automáticamente:', err);
        })
        .finally(() => {
          setIsResolvingAudio(false);
        });
    }
  }, [audioUrl, artist, title, isResolvingAudio, onAudioResolved]);

  // Handle external seek requests strictly without infinite re-render loops
  useEffect(() => {
    if (seekTime !== undefined && seekTime !== null && audioRef.current) {
      audioRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
      audioRef.current
        .play()
        .then(() => {
          setInternalIsPlaying(true);
          onPlayStateChange?.(true);
        })
        .catch(() => {});
      onSeekConsumed?.();
    }
  }, [seekTime, onSeekConsumed, onPlayStateChange]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handleTimeUpdate = () => {
      const cur = audio.currentTime || 0;
      setCurrentTime(cur);
      onTimeUpdate?.(cur);
    };

    const handleEnded = () => {
      setInternalIsPlaying(false);
      onPlayStateChange?.(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioUrl, onTimeUpdate, onPlayStateChange]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setInternalIsPlaying(false);
      onPlayStateChange?.(false);
    } else {
      audio
        .play()
        .then(() => {
          setInternalIsPlaying(true);
          onPlayStateChange?.(true);
        })
        .catch((err) => {
          console.warn('Audio play prevented:', err);
        });
    }
  };

  const handleSeek = (val: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = val;
      setCurrentTime(val);
      onTimeUpdate?.(val);
    }
  };

  const cyclePlaybackRate = () => {
    const rates = [1.0, 0.85, 0.75, 1.15];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    const nextRate = rates[nextIdx];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const handleMuteChange = (muted: boolean) => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
      setIsMuted(muted);
    }
  };

  const restart = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      onTimeUpdate?.(0);
      if (!isPlaying) {
        audioRef.current.play().then(() => {
          setInternalIsPlaying(true);
          onPlayStateChange?.(true);
        });
      }
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!audioUrl) {
    return (
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-ground-dimmer text-ink hairline-t z-40 px-6 sm:px-10 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-3">
          {isResolvingAudio ? (
            <Loader2 className="w-4 h-4 text-signal animate-spin" />
          ) : (
            <span className="w-2 h-2 bg-signal" />
          )}
          <span className="font-mono-meta text-ink text-[11px]">
            {isResolvingAudio
              ? 'DESCARGANDO & VINCULANDO AUDIO OFICIAL CON YT-DLP...'
              : 'MODO SINCRONIZACIÓN ACÚSTICA // ESPERANDO PISTA'}
          </span>
        </div>
        <span className="font-mono-meta text-ink-muted hidden sm:inline">
          [STARDUST.ACOUSTIC // HARDWARE_SYNC]
        </span>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-ground-dimmer text-ink hairline-t z-40 px-4 sm:px-10 flex items-center justify-between gap-4 font-mono text-xs select-none">
      <audio ref={audioRef} src={audioUrl} preload="auto" />

      {/* Left: Playback Controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={restart}
          className="p-2 text-ink-secondary hover:text-ink hover:bg-ground transition-colors border border-hairline cursor-pointer"
          title="Reiniciar audio al principio (00:00)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-signal text-ground flex items-center justify-center hover:bg-signal-hover active:scale-95 transition-all cursor-pointer flex-shrink-0"
          aria-label={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 text-ground fill-current" />
          ) : (
            <Play className="w-4 h-4 text-ground fill-current ml-0.5" />
          )}
        </button>

        <div className="text-[11px] font-mono-data text-ink-secondary ml-1 hidden sm:block">
          <span className="text-ink font-semibold">{formatTime(currentTime)}</span>
          <span className="text-ink-muted mx-1">/</span>
          <span className="text-ink-muted">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Center: Track Scrubber Rail */}
      <div className="flex-1 max-w-2xl flex items-center gap-3">
        <Slider
          min={0}
          max={duration || 100}
          step={0.05}
          value={currentTime}
          onValueChange={(next) => handleSeek(typeof next === 'number' ? next : next[0])}
          className="w-full"
        >
          <SliderControl className="relative flex items-center h-4 w-full cursor-pointer">
            <SliderTrack className="relative w-full h-1 bg-ground border border-hairline">
              <SliderIndicator className="h-full bg-signal" />
              <SliderThumb
                aria-label="Posición de audio"
                className="w-3 h-3 bg-signal border border-ground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal"
              />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </div>

      {/* Right: Rate & Mute Controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={cyclePlaybackRate}
          className="pill-button px-3 py-1 bg-ground hover:bg-signal hover:text-ground hover:border-signal text-ink border border-hairline font-mono text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Velocidad de reproducción (Entrenamiento auditivo)"
        >
          <Gauge className="w-3.5 h-3.5 text-signal" />
          <span className="font-mono-data font-semibold">{playbackRate}x</span>
        </button>

        <Toggle
          pressed={isMuted}
          onPressedChange={handleMuteChange}
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar audio'}
          className="p-2 text-ink-secondary hover:text-ink hover:bg-ground transition-colors border border-hairline hidden sm:block cursor-pointer data-[pressed]:text-signal data-[pressed]:border-signal"
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-ink-secondary" aria-hidden="true" />
          )}
        </Toggle>
      </div>
    </div>
  );
};
