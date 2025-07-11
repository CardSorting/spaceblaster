import { useEffect, useRef, useCallback } from 'react';
import { soundManager } from '@/lib/sound-manager';

export function useSoundEffects() {
  const isInitialized = useRef(false);

  useEffect(() => {
    // Initialize sound system on first user interaction
    const handleFirstInteraction = async () => {
      if (!isInitialized.current) {
        await soundManager.ensureInitialized();
        isInitialized.current = true;
        // Remove listeners after first interaction
        document.removeEventListener('click', handleFirstInteraction);
        document.removeEventListener('keydown', handleFirstInteraction);
        document.removeEventListener('touchstart', handleFirstInteraction);
      }
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  const playFireSound = useCallback(async () => {
    await soundManager.playSound('fire', 0.7);
  }, []);

  const playCollisionSound = useCallback(async () => {
    await soundManager.playSound('collision', 0.8);
  }, []);

  const playPowerUpSound = useCallback(async () => {
    await soundManager.playSound('powerup', 0.6);
  }, []);

  const playThemeMusic = useCallback(async () => {
    await soundManager.playTheme();
  }, []);

  const stopThemeMusic = useCallback(() => {
    soundManager.stopTheme();
  }, []);

  const setMasterVolume = useCallback((volume: number) => {
    soundManager.setMasterVolume(volume);
  }, []);

  const setThemeVolume = useCallback((volume: number) => {
    soundManager.setThemeVolume(volume);
  }, []);

  const mute = useCallback(() => {
    soundManager.mute();
  }, []);

  const unmute = useCallback(() => {
    soundManager.unmute();
  }, []);

  return {
    playFireSound,
    playCollisionSound,
    playPowerUpSound,
    playThemeMusic,
    stopThemeMusic,
    setMasterVolume,
    setThemeVolume,
    mute,
    unmute,
  };
}
