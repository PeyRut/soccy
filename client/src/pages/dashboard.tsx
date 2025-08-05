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
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-12"
          >
            <motion.h1 
              className="text-responsive-xl font-bold text-white mb-4 bg-gradient-to-r from-[hsl(267,84%,81%)] to-[hsl(258,90%,66%)] bg-clip-text text-transparent"
              whileHover={{ scale: 1.02 }}
            >
              {APP_CONFIG.APP_TITLE}
            </motion.h1>
            
            <div className="space-y-2">
              {rotation && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-responsive-lg text-slate-300"
                >
                  Week {rotation.weekNumber}: {rotation.startDate.format('MMMM D')} - {rotation.endDate.format('MMMM D, YYYY')}
                </motion.p>
              )}
              
              {nextHoliday && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-center text-[hsl(267,84%,81%)] font-medium text-responsive-base"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Next Holiday: {nextHoliday.name} on {nextHoliday.date.format('MMMM D, YYYY')}
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Week Selector */}
          <WeekSelector className="mb-12" />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Left Section - Role Cards and Weather */}
            <div className="lg:col-span-3 space-y-8">
              
              {/* Role Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {loading ? (
                  // Loading skeletons
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="glass-card rounded-2xl p-6 h-[200px] skeleton" />
                  ))
                ) : rotation ? (
                  rotation.assignments.map((assignment, index) => (
                    <RoleCard
                      key={`${assignment.role}-${assignment.employee}`}
                      assignment={assignment}
                      delay={parseInt(Object.values(ANIMATION_DELAYS)[index] || "0ms")}
                      onClick={() => {
                        // TODO: Show employee details modal
                        console.log(`More details about ${assignment.employee} in ${assignment.role}`);
                      }}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center text-slate-400">
                    Failed to load rotation data
                  </div>
                )}
              </div>

              {/* Weather Overview */}
              <WeatherOverview />
            </div>

            {/* Right Section - News Feed */}
            <div className="lg:col-span-1">
              <NewsFeed />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
