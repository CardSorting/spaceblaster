export class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private masterGain: GainNode | null = null;
  private isInitialized = false;
  private currentTheme: AudioBufferSourceNode | null = null;
  private themeGain: GainNode | null = null;

  constructor() {
    // Don't initialize on server-side
    if (typeof window !== 'undefined') {
      this.init();
    }
  }

  private async init() {
    try {
      // Check if we're in a browser environment
      if (typeof window === 'undefined') {
        return;
      }
      
      // Create audio context
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create master gain node for volume control
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = 0.5; // 50% volume

      // Create theme gain node for background music
      this.themeGain = this.audioContext.createGain();
      this.themeGain.connect(this.masterGain);
      this.themeGain.gain.value = 0.3; // Lower volume for background music

      // Generate procedural sounds
      await this.generateSounds();
      
      this.isInitialized = true;
    } catch (error) {
      console.warn('Failed to initialize Web Audio API:', error);
    }
  }

  private async generateSounds() {
    if (!this.audioContext) return;

    // Generate laser/fire sound
    const fireSound = this.generateLaserSound();
    this.sounds.set('fire', fireSound);

    // Generate collision/explosion sound
    const explosionSound = this.generateExplosionSound();
    this.sounds.set('collision', explosionSound);

    // Generate power-up sound
    const powerUpSound = this.generatePowerUpSound();
    this.sounds.set('powerup', powerUpSound);

    // Generate theme music
    const themeMusic = this.generateThemeMusic();
    this.sounds.set('theme', themeMusic);
  }

  private generateLaserSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const duration = 0.15;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Create a laser-like sound with frequency modulation
      const frequency = 800 - (t * 400); // Descending frequency
      const amplitude = Math.exp(-t * 5); // Exponential decay
      data[i] = Math.sin(frequency * 2 * Math.PI * t) * amplitude * 0.3;
    }

    return buffer;
  }

  private generateExplosionSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const duration = 0.5;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Create explosion-like noise with envelope
      const noise = (Math.random() - 0.5) * 2;
      const envelope = Math.exp(-t * 3);
      const lowFreq = Math.sin(60 * 2 * Math.PI * t) * envelope;
      data[i] = (noise * 0.5 + lowFreq * 0.5) * envelope * 0.4;
    }

    return buffer;
  }

  private generatePowerUpSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const duration = 0.3;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Create ascending tone for power-up
      const frequency = 400 + (t * 800); // Ascending frequency
      const amplitude = Math.sin(Math.PI * t / duration); // Bell curve envelope
      data[i] = Math.sin(frequency * 2 * Math.PI * t) * amplitude * 0.3;
    }

    return buffer;
  }

  private generateThemeMusic(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const duration = 8; // 8 seconds loop
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    // Simple melody pattern
    const notes = [440, 523, 659, 523, 440, 392, 440, 523]; // A4, C5, E5, C5, A4, G4, A4, C5
    const noteDuration = duration / notes.length;

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const noteIndex = Math.floor(t / noteDuration);
      const noteTime = t % noteDuration;
      const frequency = notes[noteIndex] || 440;
      
      // Create a simple sine wave with envelope
      const envelope = Math.sin(Math.PI * noteTime / noteDuration);
      const harmonic1 = Math.sin(frequency * 2 * Math.PI * t) * 0.6;
      const harmonic2 = Math.sin(frequency * 1.5 * 2 * Math.PI * t) * 0.3;
      
      data[i] = (harmonic1 + harmonic2) * envelope * 0.2;
    }

    return buffer;
  }

  async ensureInitialized() {
    if (!this.isInitialized && this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  async playSound(soundName: string, volume: number = 1) {
    if (!this.audioContext || !this.masterGain || !this.isInitialized) {
      await this.ensureInitialized();
      if (!this.audioContext || !this.masterGain) return;
    }

    const buffer = this.sounds.get(soundName);
    if (!buffer) return;

    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    source.buffer = buffer;
    source.connect(gainNode);
    gainNode.connect(this.masterGain);
    gainNode.gain.value = volume;
    
    source.start();
  }

  async playTheme() {
    if (!this.audioContext || !this.themeGain || !this.isInitialized) {
      await this.ensureInitialized();
      if (!this.audioContext || !this.themeGain) return;
    }

    // Stop current theme if playing
    if (this.currentTheme) {
      this.currentTheme.stop();
    }

    const buffer = this.sounds.get('theme');
    if (!buffer) return;

    this.currentTheme = this.audioContext.createBufferSource();
    this.currentTheme.buffer = buffer;
    this.currentTheme.loop = true;
    this.currentTheme.connect(this.themeGain);
    this.currentTheme.start();
  }

  stopTheme() {
    if (this.currentTheme) {
      this.currentTheme.stop();
      this.currentTheme = null;
    }
  }

  setMasterVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  setThemeVolume(volume: number) {
    if (this.themeGain) {
      this.themeGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  mute() {
    this.setMasterVolume(0);
  }

  unmute() {
    this.setMasterVolume(0.5);
  }
}

// Create singleton instance (client-side only)
export const soundManager = typeof window !== 'undefined' ? new SoundManager() : null;
