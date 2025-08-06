import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cloud, CloudRain, CloudSnow, Wind, Droplets, Thermometer, MapPin, Sun, Zap } from 'lucide-react';
import moment from 'moment';
import { motion } from 'framer-motion';

// Modern weather code mapping with consistent cyan theme
const weatherCodeMap: { [key: number]: { description: string; icon: React.ElementType; color: string } } = {
  0: { description: 'Clear sky', icon: Sun, color: 'text-cyan-400' },
  1: { description: 'Mainly clear', icon: Sun, color: 'text-cyan-400' },
  2: { description: 'Partly cloudy', icon: Cloud, color: 'text-slate-400' },
  3: { description: 'Overcast', icon: Cloud, color: 'text-slate-500' },
  45: { description: 'Fog', icon: Cloud, color: 'text-slate-400' },
  48: { description: 'Depositing rime fog', icon: Cloud, color: 'text-slate-400' },
  51: { description: 'Light drizzle', icon: CloudRain, color: 'text-blue-400' },
  53: { description: 'Moderate drizzle', icon: CloudRain, color: 'text-blue-500' },
  55: { description: 'Dense drizzle', icon: CloudRain, color: 'text-blue-600' },
  56: { description: 'Light freezing drizzle', icon: CloudRain, color: 'text-cyan-400' },
  57: { description: 'Dense freezing drizzle', icon: CloudRain, color: 'text-cyan-500' },
  61: { description: 'Slight rain', icon: CloudRain, color: 'text-blue-400' },
  63: { description: 'Moderate rain', icon: CloudRain, color: 'text-blue-500' },
  65: { description: 'Heavy rain', icon: CloudRain, color: 'text-blue-600' },
  66: { description: 'Light freezing rain', icon: CloudSnow, color: 'text-cyan-400' },
  67: { description: 'Heavy freezing rain', icon: CloudSnow, color: 'text-cyan-500' },
  71: { description: 'Slight snowfall', icon: CloudSnow, color: 'text-white' },
  73: { description: 'Moderate snowfall', icon: CloudSnow, color: 'text-white' },
  75: { description: 'Heavy snowfall', icon: CloudSnow, color: 'text-white' },
  77: { description: 'Snow grains', icon: CloudSnow, color: 'text-white' },
  80: { description: 'Slight rain showers', icon: CloudRain, color: 'text-blue-400' },
  81: { description: 'Moderate rain showers', icon: CloudRain, color: 'text-blue-500' },
  82: { description: 'Violent rain showers', icon: CloudRain, color: 'text-blue-600' },
  85: { description: 'Slight snow showers', icon: CloudSnow, color: 'text-white' },
  86: { description: 'Heavy snow showers', icon: CloudSnow, color: 'text-white' },
  95: { description: 'Thunderstorm', icon: Zap, color: 'text-indigo-400' },
  96: { description: 'Thunderstorm with slight hail', icon: Zap, color: 'text-indigo-500' },
  99: { description: 'Thunderstorm with heavy hail', icon: Zap, color: 'text-indigo-600' },
};

const fetchWeather = async () => {
  const lat = 33.1031;
  const lon = -96.6706;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max,wind_speed_10m_max&timezone=America/Chicago&forecast_days=7&temperature_unit=fahrenheit&wind_speed_unit=mph`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }
  return response.json();
};

export default function WeatherOverview() {
  const { data: weatherData, isLoading, error } = useQuery({
    queryKey: ['weather'],
    queryFn: fetchWeather,
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });

  if (isLoading) {
    return (
      <Card className="glass-card border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl h-full shadow-2xl shadow-cyan-500/20">
        <CardHeader className="pb-4">
          <CardTitle className="text-white flex items-center space-x-3 text-2xl">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
              <Thermometer className="w-5 h-5 text-white" />
            </div>
            <span>Weather Forecast</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-48">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-4 border-dashed rounded-full border-cyan-400"
            />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="glass-card border-2 border-red-500/30 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl h-full shadow-2xl shadow-red-500/20">
        <CardHeader className="pb-4">
          <CardTitle className="text-white flex items-center space-x-3 text-2xl">
            <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-red-600 rounded-xl flex items-center justify-center">
              <Thermometer className="w-5 h-5 text-white" />
            </div>
            <span>Weather Forecast</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Cloud className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <p className="text-red-400 text-lg">Unable to load weather data</p>
            <p className="text-slate-400 text-sm mt-2">Please check your connection</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="h-full"
    >
      <Card className="glass-card border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl shadow-2xl shadow-cyan-500/20 h-full flex flex-col overflow-hidden">
        
        {/* Modern Header */}
        <CardHeader className="pb-4 flex-shrink-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-b border-cyan-500/20">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center space-x-3 text-2xl">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <Thermometer className="w-6 h-6 text-white" />
              </div>
              <span>7-Day Weather Forecast</span>
            </CardTitle>
            <div className="flex items-center space-x-2 bg-cyan-500/20 px-4 py-2 rounded-xl border border-cyan-500/30">
              <MapPin className="w-5 h-5 text-cyan-400" />
              <span className="text-white font-medium">Allen, TX</span>
            </div>
          </div>
        </CardHeader>

        {/* Weather Cards Grid */}
        <CardContent className="flex-1 flex flex-col p-6">
          <div className="grid grid-cols-7 gap-4 h-full">
            {weatherData.daily.time.map((day: string, index: number) => {
              const weatherInfo = weatherCodeMap[weatherData.daily.weathercode[index]] || { 
                description: 'N/A', 
                icon: Sun, 
                color: 'text-cyan-400' 
              };
              const Icon = weatherInfo.icon;
              const isToday = index === 0;
              
              return (
                <motion.div
                  key={day}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  whileHover={{ 
                    scale: 1.05,
                    y: -5,
                    transition: { duration: 0.2 }
                  }}
                  className={`
                    relative flex flex-col items-center justify-between p-4 rounded-2xl transition-all duration-300 h-full min-h-[220px] group
                    ${isToday 
                      ? 'bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border-2 border-cyan-400/60 shadow-xl shadow-cyan-500/30' 
                      : 'bg-gradient-to-br from-slate-700/40 to-slate-800/40 border-2 border-slate-600/40 hover:border-cyan-400/40 hover:shadow-lg hover:shadow-cyan-500/20'
                    }
                  `}
                >
                  {/* Today Badge */}
                  {isToday && (
                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                      TODAY
                    </div>
                  )}
                  
                  {/* Day Label */}
                  <div className="text-center mb-3">
                    <p className={`font-bold text-lg ${isToday ? 'text-cyan-100' : 'text-white'}`}>
                      {isToday ? 'Today' : moment(day).format('ddd')}
                    </p>
                    <p className={`text-sm ${isToday ? 'text-cyan-200' : 'text-slate-300'}`}>
                      {moment(day).format('MMM D')}
                    </p>
                  </div>
                  
                  {/* Weather Icon */}
                  <div className="mb-4 p-3 bg-black/20 rounded-2xl">
                    <Icon className={`w-12 h-12 ${weatherInfo.color} filter drop-shadow-lg`} />
                  </div>
                  
                  {/* Temperature */}
                  <div className="text-center mb-4">
                    <p className="font-bold text-white text-3xl mb-1">
                      {Math.round(weatherData.daily.temperature_2m_max[index])}°
                    </p>
                    <p className="text-slate-300 text-lg">
                      {Math.round(weatherData.daily.temperature_2m_min[index])}°
                    </p>
                  </div>
                  
                  {/* Weather Details */}
                  <div className="space-y-2 w-full mt-auto">
                    <div className="flex items-center justify-center text-sm text-white bg-blue-500/30 rounded-lg py-2 px-3 border border-blue-400/30">
                      <Droplets className="w-4 h-4 mr-2 text-blue-300" />
                      <span className="font-medium">{weatherData.daily.precipitation_probability_max[index]}%</span>
                    </div>
                    <div className="flex items-center justify-center text-sm text-white bg-teal-500/30 rounded-lg py-2 px-3 border border-teal-400/30">
                      <Wind className="w-4 h-4 mr-2 text-teal-300" />
                      <span className="font-medium">{Math.round(weatherData.daily.wind_speed_10m_max[index])} mph</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}