import { useCallback, useRef } from "react";

type SoundType = "click" | "flag" | "explosion" | "win";

const soundSettings: Record<SoundType, { frequency: number; duration: number }> = {
  click: { frequency: 880, duration: 0.06 },
  flag: { frequency: 440, duration: 0.08 },
  explosion: { frequency: 120, duration: 0.4 },
  win: { frequency: 660, duration: 0.3 },
};

export const useSound = (enabled: boolean) => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const ensureContext = () => {
    if (typeof window === "undefined") {
      return null;
    }
    if (!audioContextRef.current) {
      const AnyWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
      const Ctx = window.AudioContext ?? AnyWindow.webkitAudioContext;
      audioContextRef.current = Ctx ? new Ctx() : null;
    }
    return audioContextRef.current;
  };

  const playSound = useCallback(
    (type: SoundType) => {
      if (!enabled) {
        return;
      }
      const context = ensureContext();
      if (!context) {
        return;
      }
      const now = context.currentTime;
      const settings = soundSettings[type];
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "square";
      oscillator.frequency.setValueAtTime(settings.frequency, now);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + settings.duration);

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start(now);
      oscillator.stop(now + settings.duration);
    },
    [enabled],
  );

  return { playSound };
};
