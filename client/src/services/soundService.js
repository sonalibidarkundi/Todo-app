class SoundService {
  constructor() {
    this.audioContext = null;
    this.currentSound = null;
    this.volume = 0.7;
    this.soundEnabled = true;
    this.selectedSound = 'bell';
    this.sounds = null;
    this.loadSoundsConfig();
  }

  async loadSoundsConfig() {
    try {
      const response = await fetch('/sounds/sounds.json');
      this.sounds = await response.json();
    } catch (error) {
      console.error('Error loading sounds configuration:', error);
      // Fallback sounds configuration
      this.sounds = {
        sounds: [
          { id: 'bell', name: 'Classic Bell', file: 'bell.mp3', description: 'Traditional notification bell sound' },
          { id: 'chime', name: 'Gentle Chime', file: 'chime.mp3', description: 'Soft and pleasant chime sound' },
          { id: 'digital', name: 'Digital Beep', file: 'digital.mp3', description: 'Modern digital notification sound' },
          { id: 'gentle', name: 'Soft Tone', file: 'gentle.mp3', description: 'Calm and gentle notification tone' }
        ],
        defaultSound: 'bell',
        defaultVolume: 0.7
      };
    }
  }

  async initializeAudioContext() {
    if (!this.audioContext) {
      try {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // Resume audio context if it's suspended (required by some browsers)
        if (this.audioContext.state === 'suspended') {
          await this.audioContext.resume();
        }
      } catch (error) {
        console.error('Error initializing audio context:', error);
      }
    }
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  setSound(soundId) {
    if (this.sounds && this.sounds.sounds.find(s => s.id === soundId)) {
      this.selectedSound = soundId;
    }
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
  }

  async playSound(soundId = null, volume = null) {
    if (!this.soundEnabled) {
      return;
    }

    const soundToPlay = soundId || this.selectedSound;
    const soundVolume = volume !== null ? volume : this.volume;

    if (!this.sounds) {
      await this.loadSoundsConfig();
    }

    const soundConfig = this.sounds.sounds.find(s => s.id === soundToPlay);
    if (!soundConfig) {
      console.warn(`Sound ${soundToPlay} not found`);
      return;
    }

    try {
      await this.initializeAudioContext();

      // For now, we'll use the Web Audio API to generate sounds programmatically
      // since we don't have actual audio files
      await this.playGeneratedSound(soundConfig.id, soundVolume);
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }

  async playGeneratedSound(soundType, volume) {
    if (!this.audioContext) {
      return;
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    // Configure sound based on type
    switch (soundType) {
      case 'bell':
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
        oscillator.type = 'sine';
        break;

      case 'chime':
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.2, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
        oscillator.type = 'triangle';
        break;

      case 'digital':
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.15, this.audioContext.currentTime + 0.001);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
        oscillator.type = 'square';
        break;

      case 'gentle':
        oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.1, this.audioContext.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1.0);
        oscillator.type = 'sine';
        break;

      default:
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.2, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
        oscillator.type = 'sine';
    }

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 1.0);
  }

  async previewSound(soundId) {
    await this.playSound(soundId, 0.5); // Preview at 50% volume
  }

  getAvailableSounds() {
    return this.sounds ? this.sounds.sounds : [];
  }

  getCurrentSettings() {
    return {
      soundEnabled: this.soundEnabled,
      selectedSound: this.selectedSound,
      volume: this.volume
    };
  }

  async loadSettings(settings) {
    if (settings) {
      this.setSoundEnabled(settings.soundEnabled !== false);
      this.setSound(settings.selectedSound || this.sounds?.defaultSound || 'bell');
      this.setVolume(settings.volume !== undefined ? settings.volume : this.sounds?.defaultVolume || 0.7);
    }
  }
}

export default new SoundService();
