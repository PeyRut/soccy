import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import moment from 'moment';
import Navbar from '../components/layout/navbar';
import Footer from '../components/layout/footer';
import RotationCalendar from '../components/calendar/rotation-calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '../hooks/use-auth';

export default function Calendar() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(moment());

  if (!user) {
    return null; // Will redirect to login via useAuth hook
  }

  const goToPreviousMonth = () => {
    setCurrentDate(prev => prev.clone().subtract(1, 'month'));
  };

  const goToNextMonth = () => {
    setCurrentDate(prev => prev.clone().add(1, 'month'));
  };

  const goToCurrentMonth = () => {
    setCurrentDate(moment());
  };

  const isCurrentMonth = currentDate.isSame(moment(), 'month');

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-8"
          >
            <h1 className="text-responsive-xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Rotation Calendar
            </h1>
            <p className="text-slate-300 text-responsive-base">
              View team assignments and rotation schedules
            </p>
          </motion.div>

          {/* Calendar Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="glass-card mb-8 max-w-2xl mx-auto">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <Button
                    onClick={goToPreviousMonth}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-2 px-4 rounded-md shadow-lg hover:shadow-cyan-500/50 transition-all duration-300"
                    size="sm"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>

                  <div className="text-center">
                    <div className="flex items-center justify-center text-slate-300 text-sm mb-1">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {isCurrentMonth ? 'Current Month' : 'Selected Month'}
                    </div>
                    <h2 className="text-cyan-400 text-xl font-semibold">
                      {currentDate.format('MMMM YYYY')}
                    </h2>
                  </div>

                  <div className="flex items-center space-x-2">
                    {!isCurrentMonth && (
                      <Button
                        onClick={goToCurrentMonth}
                        variant="outline"
                        size="sm"
                        className="btn-secondary"
                      >
                        Today
                      </Button>
                    )}
                    <Button
                      onClick={goToNextMonth}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-2 px-4 rounded-md shadow-lg hover:shadow-cyan-500/50 transition-all duration-300"
                      size="sm"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Calendar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <RotationCalendar currentDate={currentDate} />
          </motion.div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
