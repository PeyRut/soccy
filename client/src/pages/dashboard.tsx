import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import moment from 'moment';
import Navbar from '../components/layout/navbar';
import Footer from '../components/layout/footer';
import RoleCard from '../components/dashboard/role-card';
import WeatherOverview from '../components/dashboard/weather-overview';
import NewsFeed from '../components/dashboard/news-feed';
import WeekSelector from '../components/dashboard/week-selector';
import { useAuth } from '../hooks/use-auth';
import { useRotation, useWeekNavigation } from '../hooks/use-rotation';
import { APP_CONFIG, COMPANY_HOLIDAYS, ANIMATION_DELAYS } from '../lib/constants';

export default function Dashboard() {
  const { user } = useAuth();
  const { weekOffset } = useWeekNavigation();
  const { rotation, loading } = useRotation(weekOffset);

  // Get holidays for current year
  const { data: holidays } = useQuery({
    queryKey: ['/api/holidays', new Date().getFullYear()],
  });

  if (!user) {
    return null; // Will redirect to login via useAuth hook
  }

  // Calculate next holiday
  const currentDate = moment();
  const upcomingHolidays = Object.entries(COMPANY_HOLIDAYS)
    .map(([date, name]) => {
      const [month, day] = date.split('-').map(num => parseInt(num, 10));
      return {
        date: moment({ year: currentDate.year(), month: month - 1, day }),
        name
      };
    })
    .filter(holiday => holiday.date.isSameOrAfter(currentDate, 'day'))
    .sort((a, b) => a.date.diff(b.date));

  const nextHoliday = upcomingHolidays[0];

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900">
      <Navbar />

      {/* Main Content - Fixed height to fit screen */}
      <main className="flex-1 pt-20 pb-4 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
          
          {/* Compact Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-6"
          >
            <motion.h1 
              className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-teal-400 mb-2"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              {APP_CONFIG.APP_TITLE}
            </motion.h1>
            
            <div className="space-y-1">
              {rotation && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg text-slate-300"
                >
                  Week {rotation.weekNumber}: {rotation.startDate.format('MMMM D')} - {rotation.endDate.format('MMMM D, YYYY')}
                </motion.p>
              )}
              
              {nextHoliday && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-center text-cyan-400 font-medium text-sm"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Next Holiday: {nextHoliday.name} on {nextHoliday.date.format('MMMM D, YYYY')}
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Week Selector - Compact */}
          <div className="mb-6">
            <WeekSelector className="" />
          </div>

          {/* Main Content Grid - Optimized for screen fit */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
            
            {/* Left Section - Role Cards and Weather */}
            <div className="lg:col-span-3 flex flex-col space-y-6 overflow-hidden">
              
              {/* Role Cards - Compact */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex-shrink-0"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {loading ? (
                    // Loading skeletons
                    Array.from({ length: 4 }).map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card rounded-2xl p-4 h-[160px] bg-gradient-to-br from-slate-800/30 to-slate-700/20 animate-pulse"
                      />
                    ))
                  ) : rotation ? (
                    rotation.assignments.map((assignment, index) => (
                      <RoleCard
                        key={`${assignment.role}-${assignment.employee}`}
                        assignment={assignment}
                        delay={parseInt(Object.values(ANIMATION_DELAYS)[index] || "0ms")}
                        onClick={() => {
                          console.log(`More details about ${assignment.employee} in ${assignment.role}`);
                        }}
                      />
                    ))
                  ) : (
                    <div className="col-span-full text-center text-slate-400 py-8">
                      <p>Failed to load rotation data</p>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Weather Overview - Compact */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex-1 min-h-0"
              >
                <WeatherOverview />
              </motion.div>
            </div>

            {/* Right Section - News Feed */}
            <div className="lg:col-span-1 overflow-hidden">
              <NewsFeed />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}