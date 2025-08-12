// Configuration for the app
export const config = {
  // Backend API URL - change this to your actual backend URL
  // For development, you can use localhost if running backend locally
  // For production, use your actual backend URL
  backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL || 'https://polite-cooks-ask.loca.lt',
  
  // Supabase Configuration
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
  },
  
  // API endpoints
  endpoints: {
    dailyBoost: '/api/v1/daily-boost',
    photos: '/api/v1/photos',
    photosPresign: '/api/v1/photos/presign',
    photosCommit: '/api/v1/photos/commit',
    pushToken: '/api/v1/push-token',
    plateToday: '/api/v1/plate/today',
    plateSave: '/api/v1/plate',
    plateIdea: '/api/v1/plate/idea',
    weightSave: '/api/v1/weight',
    weightLatest: '/api/v1/weight/latest',
    weightHistory: '/api/v1/weight/history',
    weightChange: '/api/v1/weight/change',
  },
  
  // Feature flags
  features: {
    enableBackend: true, // Temporarily disable to test network
    enablePhotos: true, // Temporarily disable to test network
    enableDailyBoost: true, // Temporarily disable to test network
    enableAuth: true, // Temporarily disable to test network
  }
};

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${config.backendUrl}${endpoint}`;
}; 