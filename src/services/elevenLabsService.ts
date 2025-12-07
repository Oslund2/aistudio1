export interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  category: string;
  labels: {
    accent?: string;
    description?: string;
    age?: string;
    gender?: string;
    use_case?: string;
  };
  preview_url?: string;
  description?: string;
}

export interface VoicesResponse {
  voices: ElevenLabsVoice[];
}

const ELEVENLABS_API_BASE = 'https://api.elevenlabs.io/v1';

export class ElevenLabsService {
  private apiKey: string;
  private cachedVoices: ElevenLabsVoice[] | null = null;
  private cacheTimestamp: number | null = null;
  private readonly CACHE_DURATION = 5 * 60 * 1000;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getVoices(forceRefresh = false): Promise<ElevenLabsVoice[]> {
    if (!this.apiKey) {
      throw new Error('Eleven Labs API key is not configured');
    }

    const now = Date.now();
    if (
      !forceRefresh &&
      this.cachedVoices &&
      this.cacheTimestamp &&
      now - this.cacheTimestamp < this.CACHE_DURATION
    ) {
      return this.cachedVoices;
    }

    try {
      const response = await fetch(`${ELEVENLABS_API_BASE}/voices`, {
        method: 'GET',
        headers: {
          'xi-api-key': this.apiKey,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your Eleven Labs configuration.');
        }
        throw new Error(`Failed to fetch voices: ${response.statusText}`);
      }

      const data: VoicesResponse = await response.json();
      this.cachedVoices = data.voices || [];
      this.cacheTimestamp = now;

      return this.cachedVoices;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to connect to Eleven Labs API');
    }
  }

  async getVoiceById(voiceId: string): Promise<ElevenLabsVoice | null> {
    const voices = await this.getVoices();
    return voices.find((v) => v.voice_id === voiceId) || null;
  }

  async generatePreview(voiceId: string, text: string): Promise<Blob> {
    if (!this.apiKey) {
      throw new Error('Eleven Labs API key is not configured');
    }

    try {
      const response = await fetch(
        `${ELEVENLABS_API_BASE}/text-to-speech/${voiceId}`,
        {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey,
          },
          body: JSON.stringify({
            text: text,
            model_id: 'eleven_monolingual_v1',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.5,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to generate preview: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to generate voice preview');
    }
  }

  clearCache(): void {
    this.cachedVoices = null;
    this.cacheTimestamp = null;
  }
}

let serviceInstance: ElevenLabsService | null = null;

export function getElevenLabsService(apiKey?: string): ElevenLabsService {
  const key = apiKey || import.meta.env.VITE_ELEVENLABS_API_KEY || '';

  if (!serviceInstance || serviceInstance['apiKey'] !== key) {
    serviceInstance = new ElevenLabsService(key);
  }

  return serviceInstance;
}
