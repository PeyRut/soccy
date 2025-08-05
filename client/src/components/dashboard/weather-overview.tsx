import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Cloud, Droplets, Wind, MapPin, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { APP_CONFIG, WEATHER_CODE_MAP } from '../../lib/constants';
import moment from 'moment';

interface WeatherData {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weathercode: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
  };
}

interface DayForecast {
  date: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  precipitationProbability: number;
  windSpeed: number;
}

export default function WeatherOverview() {
  const { data: weatherData, isLoading, error, dataUpdatedAt } = useQuery<WeatherData>({
    queryKey: ['/api/weather'],
    refetchInterval: APP_CONFIG.WEATHER_UPDATE_INTERVAL,
    staleTime: APP_CONFIG.WEATHER_UPDATE_INTERVAL,
  });

  if (isLoading) {
    return <WeatherSkeleton />;
  }

  if (error || !weatherData?.daily) {
    return <WeatherError />;
  }

  const forecast: DayForecast[] = weatherData.daily.time.map((date, index) => ({
    date,
    maxTemp: weatherData.daily.temperature_2m_max[index],
    minTemp: weatherData.daily.temperature_2m_min[index],
    weatherCode: weatherData.daily.weathercode[index],
    precipitationProbability: weatherData.daily.precipitation_probability_max[index],
    windSpeed: weatherData.daily.wind_speed_10m_max[index],
  }));

  const lastUpdated = moment(dataUpdatedAt).fromNow();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
    >
      <Card className="glass-card premium-shadow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-white flex items-center">
              <Cloud className="w-6 h-6 mr-2 text-[hsl(200,98%,39%)]" />
              7-Day Weather Forecast
            </CardTitle>
            <div className="text-right">
              <div className="flex items-center text-slate-300 text-sm">
                <MapPin className="w-4 h-4 mr-1" />
                {APP_CONFIG.LOCATION}
              </div>
              <div className="flex items-center text-[hsl(200,98%,39%)] text-xs mt-1">
                <RefreshCw className="w-3 h-3 mr-1" />
                Updated {lastUpdated}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
            {forecast.map((day, index) => (
              <WeatherCard key={day.date} day={day} index={index} />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function WeatherCard({ day, index }: { day: DayForecast; index: number }) {
  const date = moment(day.date);
  const weatherInfo = WEATHER_CODE_MAP[day.weatherCode as keyof typeof WEATHER_CODE_MAP] || {
    description: `Weather code: ${day.weatherCode}`,
    emoji: '❓'
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ scale: 1.05, y: -4 }}
    >
      <Card className="glass-card hover-lift text-center h-full">
        <CardContent className="p-4 space-y-3">
          {/* Day and Date */}
          <div>
            <p className="text-sm font-semibold text-white">
              {date.format('ddd')}
            </p>
            <p className="text-xs text-slate-400">
              {date.format('MMM D')}
            </p>
          </div>

          {/* Weather Icon */}
          <motion.div 
            className="text-3xl weather-icon-glow"
            whileHover={{ scale: 1.2, rotate: 10 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {weatherInfo.emoji}
          </motion.div>

          {/* Temperature */}
          <div className="space-y-1">
            <p className="text-sm font-bold text-white">
              {Math.round(day.maxTemp)}°F
            </p>
            <p className="text-xs text-slate-400">
              {Math.round(day.minTemp)}°F
            </p>
          </div>

          {/* Weather Details */}
          <div className="space-y-2">
            <div className="flex items-center justify-center text-xs text-[hsl(267,84%,81%)]">
              <Droplets className="w-3 h-3 mr-1" />
              <span>{day.precipitationProbability}%</span>
            </div>
            
            <div className="flex items-center justify-center text-xs text-slate-400">
              <Wind className="w-3 h-3 mr-1" />
              <span>{Math.round(day.windSpeed)} mph</span>
            </div>
          </div>

          {/* Weather Description */}
          <p className="text-xs text-slate-300 font-medium leading-tight">
            {weatherInfo.description}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function WeatherSkeleton() {
  return (
    <Card className="glass-card premium-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64 bg-[hsla(240,3.7%,15.9%,1)]" />
          <div className="text-right space-y-2">
            <Skeleton className="h-4 w-24 bg-[hsla(240,3.7%,15.9%,1)]" />
            <Skeleton className="h-3 w-20 bg-[hsla(240,3.7%,15.9%,1)]" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <Card key={i} className="glass-card">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-12 mx-auto bg-[hsla(240,3.7%,15.9%,1)]" />
                <Skeleton className="h-8 w-8 mx-auto rounded-full bg-[hsla(240,3.7%,15.9%,1)]" />
                <Skeleton className="h-4 w-16 mx-auto bg-[hsla(240,3.7%,15.9%,1)]" />
                <Skeleton className="h-3 w-12 mx-auto bg-[hsla(240,3.7%,15.9%,1)]" />
                <Skeleton className="h-3 w-20 mx-auto bg-[hsla(240,3.7%,15.9%,1)]" />
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function WeatherError() {
  return (
    <Card className="glass-card premium-shadow">
      <CardContent className="p-8 text-center">
        <Cloud className="w-12 h-12 mx-auto mb-4 text-slate-500" />
        <h3 className="text-lg font-semibold text-white mb-2">Weather Unavailable</h3>
        <p className="text-slate-400">Failed to load weather data. Please try again later.</p>
      </CardContent>
    </Card>
  );
}
