'use client';

import React, { useState, useRef } from 'react';
import { Link2, Loader2, ChevronDown, ChevronUp, AlertCircle, Upload } from 'lucide-react';
import { LyricLine } from '@/types/lyrics';
import { generateEstimatedTimings } from '@/lib/lyricsScraper';

interface UrlImporterProps {
  onImportSuccess: (data: {
    audioUrl?: string;
    lyrics: LyricLine[];
    title: string;
    artist: string;
    coverUrl?: string;
  }) => void;
  onStatusChange: (status: string | null) => void;
}

export const UrlImporter: React.FC<UrlImporterProps> = ({
  onImportSuccess,
  onStatusChange,
}) => {
  const [activeTab, setActiveTab] = useState<'url' | 'file'>('url');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Estados para subida de archivo local
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [localSongTitle, setLocalSongTitle] = useState('');
  const [localArtist, setLocalArtist] = useState('');
  const [localRawLyrics, setLocalRawLyrics] = useState('');
  const [isTranslatingLocal, setIsTranslatingLocal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    onStatusChange('Procesando enlace: resolviendo canción y buscando letra...');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al procesar el enlace.');
      }

      const trackLabel = data.downloadedTrackName ? `"${data.downloadedTrackName}"` : `"${data.title} - ${data.artist}"`;
      onStatusChange(
        data.syncedWithLRC
          ? `Audio descargado: ${trackLabel}. Letras y tiempos sincronizados.`
          : `Audio descargado: ${trackLabel}. Listo para reproducir.`
      );

      onImportSuccess({
        audioUrl: data.audioUrl,
        lyrics: data.lyrics || [],
        title: data.title || '',
        artist: data.artist || '',
        coverUrl: data.coverUrl,
      });

      setUrl('');
      setTimeout(() => onStatusChange(null), 5000);
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      setErrorMsg(error.message || 'Error al importar.');
      onStatusChange(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalFile(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    if (!localSongTitle) {
      setLocalSongTitle(cleanName);
    }
  };

  const handleProcessLocalUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localFile && !localRawLyrics.trim()) {
      setErrorMsg('Debes seleccionar un archivo de audio o pegar la letra.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    onStatusChange('Procesando archivo local y estructurando guión...');

    try {
      let audioBlobUrl = '';
      if (localFile) {
        audioBlobUrl = URL.createObjectURL(localFile);
      }

      let parsedLyrics: LyricLine[] = [];

      if (localRawLyrics.trim()) {
        setIsTranslatingLocal(true);
        onStatusChange('Traduciendo letra con Gemini IA...');

        try {
          const transRes = await fetch('/api/ai/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: localRawLyrics.trim(),
              title: localSongTitle || 'Canción',
              artist: localArtist || 'Artista',
            }),
          });

          if (transRes.ok) {
            const transData = await transRes.json();
            if (transData.lyrics && Array.isArray(transData.lyrics)) {
              parsedLyrics = transData.lyrics;
            }
          }
        } catch (transErr) {
          console.warn('Error en traducción directa:', transErr);
        } finally {
          setIsTranslatingLocal(false);
        }

        if (parsedLyrics.length === 0) {
          const splitLines = localRawLyrics.split('\n').map((l) => l.trim()).filter(Boolean);
          parsedLyrics = generateEstimatedTimings(splitLines, 180);
        }
      }

      onImportSuccess({
        audioUrl: audioBlobUrl,
        lyrics: parsedLyrics,
        title: localSongTitle || (localFile ? localFile.name.replace(/\.[^/.]+$/, '') : 'Canción Local'),
        artist: localArtist || 'Artista Local',
      });

      onStatusChange('Archivo local importado con éxito.');
      setTimeout(() => onStatusChange(null), 4000);
      setIsOpen(false);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error.message || 'Error procesando archivo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ground text-ink border border-hairline p-5 space-y-4">
      {/* Botón Acordeón Desplegable */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-ground-dimmer border border-hairline text-ink flex items-center justify-center flex-shrink-0">
            <Link2 className="w-4 h-4 text-signal" />
          </div>
          <div>
            <h3 className="font-display text-xs text-ink flex items-center gap-2">
              IMPORTACIÓN MANUAL AVANZADA // URL / LOCAL_FILE
            </h3>
            <span className="font-mono text-[11px] text-ink-muted">
              Pega enlaces directos de YouTube/Spotify/Genius o carga archivos MP3/WAV locales.
            </span>
          </div>
        </div>

        <div className="text-ink-muted group-hover:text-ink transition-colors">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Contenido Desplegable */}
      {isOpen && (
        <div className="pt-4 hairline-t space-y-4 animate-in fade-in duration-200">
          {/* Pestañas de Selección */}
          <div className="flex items-center gap-2 font-mono-meta text-[11px]">
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`pill-button h-8 px-3 text-[10px] ${
                activeTab === 'url' ? 'pill-primary' : 'pill-secondary'
              }`}
            >
              <Link2 className="w-3 h-3 text-signal" />
              <span>Enlace Web</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('file')}
              className={`pill-button h-8 px-3 text-[10px] ${
                activeTab === 'file' ? 'pill-primary' : 'pill-secondary'
              }`}
            >
              <Upload className="w-3 h-3 text-signal" />
              <span>Subir MP3 / WAV Local</span>
            </button>
          </div>

          {/* Tab 1: Enlace Web */}
          {activeTab === 'url' && (
            <div>
              <p className="font-mono text-xs text-ink-muted leading-relaxed mb-3">
                Pega un enlace directo de Spotify, YouTube o Genius. El motor extraerá la pista master y las marcas de sincronización.
              </p>

              <form onSubmit={handleImportUrl} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Link2 className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="https://open.spotify.com/track/... o youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={loading}
                    className="w-full bg-ground-dimmer border border-hairline text-ink placeholder:text-ink-muted font-mono text-xs py-2.5 pl-10 pr-3 focus:outline-none focus:border-signal transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !url.trim()}
                  className="pill-button pill-primary h-10 px-5 text-[11px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Importando...</span>
                    </>
                  ) : (
                    <span>Importar Enlace</span>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Archivo Local */}
          {activeTab === 'file' && (
            <form onSubmit={handleProcessLocalUpload} className="space-y-3 font-mono">
              <p className="text-xs text-ink-muted leading-relaxed">
                Selecciona tu archivo de audio local y opcionalmente ingresa la letra original para traducción sincronizada.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono-meta text-ink-secondary mb-1">
                    Título de la Canción
                  </label>
                  <input
                    type="text"
                    value={localSongTitle}
                    onChange={(e) => setLocalSongTitle(e.target.value)}
                    placeholder="Nombre del tema..."
                    className="w-full bg-ground-dimmer border border-hairline text-ink placeholder:text-ink-muted text-xs py-2 px-3 focus:outline-none focus:border-signal"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono-meta text-ink-secondary mb-1">
                    Artista
                  </label>
                  <input
                    type="text"
                    value={localArtist}
                    onChange={(e) => setLocalArtist(e.target.value)}
                    placeholder="Nombre del artista..."
                    className="w-full bg-ground-dimmer border border-hairline text-ink placeholder:text-ink-muted text-xs py-2 px-3 focus:outline-none focus:border-signal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono-meta text-ink-secondary mb-1">
                  Archivo de Audio (MP3, WAV, M4A)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="pill-button pill-secondary h-8 px-3 text-[10px]"
                  >
                    <Upload className="w-3.5 h-3.5 text-signal" />
                    <span>{localFile ? 'Cambiar archivo' : 'Elegir archivo de audio'}</span>
                  </button>

                  <span className="text-xs text-ink-muted truncate flex-1">
                    {localFile ? localFile.name : 'Ningún archivo seleccionado'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono-meta text-ink-secondary mb-1">
                  Letra Original en Inglés (Opcional)
                </label>
                <textarea
                  rows={4}
                  value={localRawLyrics}
                  onChange={(e) => setLocalRawLyrics(e.target.value)}
                  placeholder="Pega la letra aquí verso por verso..."
                  className="w-full bg-ground-dimmer border border-hairline text-ink placeholder:text-ink-muted text-xs p-2.5 focus:outline-none focus:border-signal resize-none font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading || (!localFile && !localRawLyrics.trim())}
                className="pill-button pill-primary h-10 px-5 text-[11px]"
              >
                {loading || isTranslatingLocal ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Procesando archivo...</span>
                  </>
                ) : (
                  <span>Continuar a Revisión de Letra (Paso 2)</span>
                )}
              </button>
            </form>
          )}

          {errorMsg && (
            <div className="mt-3 text-xs text-ink bg-ground-dimmer border border-signal p-2.5 flex items-center gap-2 font-mono">
              <AlertCircle className="w-4 h-4 text-signal flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
