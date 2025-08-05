import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import moment from 'moment';
import { Clock, Calendar, Activity } from 'lucide-react';
import { RotationService } from '../../lib/rotation';

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(moment());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(moment());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const nextUpdate = RotationService.getNextRotationUpdate();

  return (
    <motion.footer 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="glass-nav mt-12 px-6 py-4"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
        {/* Time Information */}
        <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-6">
          <div className="flex items-center space-x-2 text-sm text-slate-300">
            <Clock className="w-4 h-4 text-[hsl(267,84%,81%)]" />
            <span>Current Time:</span>
            <span className="text-[hsl(267,84%,81%)] font-medium">
              {currentTime.format('MMMM D, YYYY h:mm A')}
            </span>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-slate-300">
            <Calendar className="w-4 h-4 text-[hsl(267,84%,81%)]" />
            <span>Next Rotation Update:</span>
            <span className="text-[hsl(267,84%,81%)] font-medium">
              {nextUpdate.format('MMMM D, YYYY')}
            </span>
          </div>
        </div>

        {/* System Status */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 bg-green-400 rounded-full"
            />
            <span className="text-xs text-slate-400">System Online</span>
          </div>
          
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Activity className="w-3 h-3" />
            <span>All Services Active</span>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
