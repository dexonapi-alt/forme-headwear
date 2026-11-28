import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

import { EDITORIAL_STORIES } from "@/lib/stories";

function formatDuration(seconds: number, fallback: string) {
  if (!Number.isFinite(seconds) || seconds <= 0) return fallback;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function CustomerStories() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const hasAutoPlayedRef = useRef(false);
  const startedOnceRef = useRef<Record<number, boolean>>({});

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [unmutedIndex, setUnmutedIndex] = useState<number | null>(null);
  const [progressMap, setProgressMap] = useState<Record<number, number>>({});
  const [durations, setDurations] = useState<Record<number, string>>({});
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});

  const pauseAllExcept = (keepIndex: number | null) => {
    videoRefs.current.forEach((video, idx) => {
      if (video && idx !== keepIndex && !video.paused) {
        video.pause();
      }
    });
  };

  const playStory = async (index: number) => {
    if (failedMap[index]) return;
    const video = videoRefs.current[index];
    if (!video) return;

    pauseAllExcept(index);

    if (!startedOnceRef.current[index]) {
      startedOnceRef.current[index] = true;
      if (video.currentTime > 0 && video.currentTime < 0.35) {
        video.currentTime = 0;
      }
    }

    try {
      await video.play();
      setActiveIndex(index);
    } catch {
      setActiveIndex(null);
    }
  };

  const togglePlayback = (index: number) => {
    if (failedMap[index]) return;
    const video = videoRefs.current[index];
    if (!video) return;

    if (activeIndex === index && !video.paused) {
      video.pause();
      setActiveIndex(null);
    } else {
      void playStory(index);
    }
  };

  const toggleMute = (index: number) => {
    const nextUnmuted = unmutedIndex === index ? null : index;
    setUnmutedIndex(nextUnmuted);

    videoRefs.current.forEach((video, idx) => {
      if (video) {
        video.muted = idx !== nextUnmuted;
      }
    });

    if (nextUnmuted !== null && activeIndex !== index) {
      void playStory(index);
    }
  };

  const retryStory = (index: number) => {
    setFailedMap((prev) => ({ ...prev, [index]: false }));
    setProgressMap((prev) => ({ ...prev, [index]: 0 }));
    const video = videoRefs.current[index];
    if (video) {
      video.load();
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          if (!hasAutoPlayedRef.current && !prefersReducedMotion) {
            hasAutoPlayedRef.current = true;
            void playStory(0);
          }
        } else {
          pauseAllExcept(null);
          setActiveIndex(null);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(section);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={sectionRef} className="page-width py-20" aria-labelledby="seen-in-form-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">PERSPECTIVES · 01–04</span>
          <h2 id="seen-in-form-heading">SEEN IN FORM</h2>
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Headwear in motion. Everyday moments, different perspectives.
        </p>
      </div>

      <div className="stories-grid">
        {EDITORIAL_STORIES.map((story, index) => {
          const isPlaying = activeIndex === index;
          const isMuted = unmutedIndex !== index;
          const hasFailed = Boolean(failedMap[index]);
          const progress = progressMap[index] ?? 0;

          return (
            <article key={story.id} className="story-card">
              <div className="story-frame group" data-active={isPlaying ? "true" : "false"}>
                {/* Story progress bar (Instagram Stories editorial bar) */}
                <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2.5">
                  <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full bg-white transition-[width] duration-150 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] tracking-[0.06em] text-white/90">
                    <span className="tabular-nums">FORME / {story.indexLabel}</span>
                    <span className="tabular-nums">
                      {durations[index] ?? story.fallbackDuration}
                    </span>
                  </div>
                </div>

                {hasFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-secondary p-6 text-center text-foreground">
                    <span className="eyebrow text-muted-foreground">STORY {story.indexLabel}</span>
                    <p className="text-xs text-muted-foreground">
                      Unable to load story video preview.
                    </p>
                    <button
                      type="button"
                      onClick={() => retryStory(index)}
                      className="inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1.5 text-[11px] font-medium transition-colors hover:border-foreground"
                    >
                      <RotateCcw size={12} />
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={(el) => {
                        videoRefs.current[index] = el;
                      }}
                      src={`${story.src}#t=0.1`}
                      muted={isMuted}
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={story.ariaLabel}
                      onClick={() => togglePlayback(index)}
                      onLoadedMetadata={(e) => {
                        const dur = formatDuration(
                          e.currentTarget.duration,
                          story.fallbackDuration,
                        );
                        setDurations((prev) => ({ ...prev, [index]: dur }));
                      }}
                      onTimeUpdate={(e) => {
                        const el = e.currentTarget;
                        if (el.duration > 0) {
                          const pct = Math.min(100, (el.currentTime / el.duration) * 100);
                          setProgressMap((prev) => ({ ...prev, [index]: pct }));
                        }
                      }}
                      onPause={() => {
                        setActiveIndex((curr) => (curr === index ? null : curr));
                      }}
                      onPlay={() => {
                        pauseAllExcept(index);
                        setActiveIndex(index);
                      }}
                      onError={() => {
                        setFailedMap((prev) => ({ ...prev, [index]: true }));
                        setActiveIndex((curr) => (curr === index ? null : curr));
                      }}
                      className="h-full w-full cursor-pointer object-cover"
                    />

                    {/* Subtle center play indicator when paused */}
                    {!isPlaying && (
                      <button
                        type="button"
                        onClick={() => togglePlayback(index)}
                        aria-label={`Play story ${story.indexLabel}`}
                        className="absolute inset-0 z-[2] flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-black/30 text-white backdrop-blur-[2px] transition-transform duration-200 group-hover:scale-105">
                          <Play size={16} className="translate-x-[1px] fill-current" />
                        </span>
                      </button>
                    )}

                    {/* Persistent bottom editorial controls */}
                    <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium tracking-[0.06em] text-white/90">
                        {story.tag}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMute(index);
                          }}
                          aria-label={
                            isMuted
                              ? `Unmute audio for story ${story.indexLabel}`
                              : `Mute audio for story ${story.indexLabel}`
                          }
                          aria-pressed={!isMuted}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-black/40 text-white transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-white"
                        >
                          {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePlayback(index);
                          }}
                          aria-label={
                            isPlaying
                              ? `Pause story ${story.indexLabel}`
                              : `Play story ${story.indexLabel}`
                          }
                          aria-pressed={isPlaying}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-black/40 text-white transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-white"
                        >
                          {isPlaying ? (
                            <Pause size={13} />
                          ) : (
                            <Play size={13} className="translate-x-[0.5px] fill-current" />
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-3">
                <p className="text-xs leading-relaxed text-foreground">{story.caption}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
