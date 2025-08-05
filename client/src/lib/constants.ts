export const COMPANY_HOLIDAYS = {
  "01-01": "New Year's Day",
  "01-15": "Martin Luther King Jr. Day",
  "02-19": "Presidents' Day",
  "05-27": "Memorial Day",
  "06-19": "Juneteenth",
  "07-04": "Independence Day",
  "09-02": "Labor Day",
  "11-28": "Thanksgiving Day",
  "11-29": "Day after Thanksgiving",
  "12-24": "Christmas Eve",
  "12-25": "Christmas Day",
  "12-31": "New Year's Eve"
};

export const WEATHER_CODE_MAP = {
  0: { description: 'Clear sky', emoji: '☀️' },
  1: { description: 'Mainly clear', emoji: '🌤️' },
  2: { description: 'Partly cloudy', emoji: '⛅' },
  3: { description: 'Overcast', emoji: '☁️' },
  45: { description: 'Fog', emoji: '🌫️' },
  48: { description: 'Depositing rime fog', emoji: '🌫️' },
  51: { description: 'Light drizzle', emoji: '🌦️' },
  53: { description: 'Moderate drizzle', emoji: '🌦️' },
  55: { description: 'Dense drizzle', emoji: '🌦️' },
  56: { description: 'Light freezing drizzle', emoji: '🌨️' },
  57: { description: 'Dense freezing drizzle', emoji: '🌨️' },
  61: { description: 'Slight rain', emoji: '🌧️' },
  63: { description: 'Moderate rain', emoji: '🌧️' },
  65: { description: 'Heavy rain', emoji: '🌧️' },
  66: { description: 'Light freezing rain', emoji: '🌨️' },
  67: { description: 'Heavy freezing rain', emoji: '🌨️' },
  71: { description: 'Slight snowfall', emoji: '🌨️' },
  73: { description: 'Moderate snowfall', emoji: '❄️' },
  75: { description: 'Heavy snowfall', emoji: '❄️' },
  77: { description: 'Snow grains', emoji: '🌨️' },
  80: { description: 'Slight rain showers', emoji: '🌦️' },
  81: { description: 'Moderate rain showers', emoji: '🌧️' },
  82: { description: 'Violent rain showers', emoji: '⛈️' },
  85: { description: 'Slight snow showers', emoji: '🌨️' },
  86: { description: 'Heavy snow showers', emoji: '❄️' },
  95: { description: 'Thunderstorm', emoji: '⛈️' },
  96: { description: 'Thunderstorm with slight hail', emoji: '⛈️' },
  99: { description: 'Thunderstorm with heavy hail', emoji: '⛈️' },
};

export const APP_CONFIG = {
  COMPANY_NAME: "BeyondID SOC",
  APP_TITLE: "BeyondID SOC Rotation Dashboard",
  LOCATION: "Allen, TX",
  COORDINATES: {
    latitude: 33.1032,
    longitude: -96.6706
  },
  TIMEZONE: "America/Chicago",
  WEATHER_UPDATE_INTERVAL: 30 * 60 * 1000, // 30 minutes
  NEWS_UPDATE_INTERVAL: 15 * 60 * 1000, // 15 minutes
};

export const ANIMATION_DELAYS = {
  CARD_1: "0ms",
  CARD_2: "100ms", 
  CARD_3: "200ms",
  CARD_4: "300ms",
  WEATHER: "400ms",
  NEWS: "500ms",
  CALENDAR: "600ms",
};
