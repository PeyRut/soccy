import { motion } from 'framer-motion';
import moment, { Moment } from 'moment';
import { AlertCircle, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotationService } from '../../lib/rotation';
import { COMPANY_HOLIDAYS } from '../../lib/constants';

// Configure moment to start week on Monday
moment.updateLocale('en', {
  week: {
    dow: 1, // Monday is the first day of the week
  },
});

interface RotationCalendarProps {
  currentDate: Moment;
}

export default function RotationCalendar({ currentDate }: RotationCalendarProps) {
  // Generate calendar days for work week (Monday-Friday only)
  const startOfMonth = currentDate.clone().startOf('month');
  const endOfMonth = currentDate.clone().endOf('month');
  
  // Get the first Monday of the month or before
  const startOfCalendar = startOfMonth.clone().startOf('isoWeek');
  // Get the last Friday of the month or after
  const endOfCalendar = endOfMonth.clone().endOf('isoWeek').subtract(2, 'days'); // Remove Sat/Sun

  const calendarDays: Moment[] = [];
  const current = startOfCalendar.clone();

  while (current.isSameOrBefore(endOfCalendar, 'day')) {
    // Only add weekdays (Monday = 1, Friday = 5)
    if (current.isoWeekday() <= 5) {
      calendarDays.push(current.clone());
    }
    current.add(1, 'day');
  }

  // Group days by weeks (5 days per week)
  const weeks: Moment[][] = [];
  for (let i = 0; i < calendarDays.length; i += 5) {
    weeks.push(calendarDays.slice(i, i + 5));
  }

  const today = moment();

  return (
    <Card className="glass-card premium-shadow">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-white flex items-center">
          <Users className="w-6 h-6 mr-2 text-[hsl(200,98%,39%)]" />
          {currentDate.format('MMMM YYYY')} - Rotation Schedule
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        {/* Calendar Header - Monday to Friday */}
        <div className="grid grid-cols-5 border-b border-[hsla(0,0%,100%,0.1)]">
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
            <div
              key={day}
              className="p-4 text-center font-semibold text-[hsl(200,98%,39%)] border-r border-[hsla(0,0%,100%,0.1)] last:border-r-0"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Body */}
        <div className="min-h-[600px]">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-5 border-b border-[hsla(0,0%,100%,0.1)] last:border-b-0">
              {week.map((day, dayIndex) => (
                <CalendarDay
                  key={day.format('YYYY-MM-DD')}
                  day={day}
                  isCurrentMonth={day.isSame(currentDate, 'month')}
                  isToday={day.isSame(today, 'day')}
                  animationDelay={weekIndex * 100 + dayIndex * 50}
                />
              ))}
              {/* Fill empty cells if week is incomplete */}
              {week.length < 5 && Array.from({ length: 5 - week.length }).map((_, emptyIndex) => (
                <div key={`empty-${emptyIndex}`} className="min-h-40 border-r border-[hsla(0,0%,100%,0.1)] last:border-r-0" />
              ))}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface CalendarDayProps {
  day: Moment;
  isCurrentMonth: boolean;
  isToday: boolean;
  animationDelay: number;
}

function CalendarDay({ day, isCurrentMonth, isToday, animationDelay }: CalendarDayProps) {
  const rotation = RotationService.getRotationForDate(day);
  
  // Check if it's a holiday
  const dateKey = day.format('MM-DD');
  const holiday = COMPANY_HOLIDAYS[dateKey as keyof typeof COMPANY_HOLIDAYS];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: animationDelay / 1000 }}
      className={`min-h-40 p-2 border-r border-[hsla(0,0%,100%,0.1)] last:border-r-0 relative ${
        !isCurrentMonth 
          ? 'bg-[hsla(0,0%,0%,0.2)] text-slate-600' 
          : 'hover:bg-[hsla(0,0%,100%,0.05)] transition-all duration-200'
      } ${
        isToday 
          ? 'bg-gradient-to-br from-[hsla(200,98%,39%,0.2)] to-[hsla(200,85%,45%,0.2)] border-[hsl(200,98%,39%)]' 
          : ''
      }`}
    >
      {/* Day Number */}
      <div className="flex items-center justify-between mb-1">
        <span className={`text-sm font-bold ${
          isCurrentMonth 
            ? isToday 
              ? 'text-white' 
              : 'text-white'
            : 'text-slate-600'
        }`}>
          {day.format('D')}
        </span>
        
        {/* Indicators */}
        <div className="flex items-center space-x-1">
          {holiday && (
            <div className="w-2 h-2 bg-red-500 rounded-full" title={holiday} />
          )}
          {isToday && (
            <Badge variant="secondary" className="text-xs px-1 py-0 bg-[hsl(200,98%,39%)] text-white">
              Today
            </Badge>
          )}
        </div>
      </div>

      {/* Rotation Info - Show for weekdays in current month */}
      {isCurrentMonth && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: (animationDelay / 1000) + 0.2 }}
          className="space-y-1 mt-1"
        >
          {/* Show all assignments for weekdays */}
          {rotation.assignments.map((assignment, index) => (
            <div
              key={assignment.role}
              className="text-xs p-1 bg-[hsla(0,0%,100%,0.08)] rounded border border-[hsla(0,0%,100%,0.15)]"
            >
              <div className="text-[hsl(200,98%,39%)] font-medium text-[10px] leading-tight">
                {assignment.role.replace('Threat Hunter PT2', 'TH PT2').replace('Threat Intel', 'TI')}
              </div>
              <div className="text-slate-300 text-[10px] leading-tight truncate">
                {assignment.employee}
              </div>
            </div>
          ))}

          {/* Remote Period Indicator */}
          {rotation.isRemotePeriod && day.isoWeekday() === 1 && (
            <div className="flex items-center text-xs text-orange-400 mt-1">
              <AlertCircle className="w-3 h-3 mr-1" />
              <span className="text-[10px]">Remote Period</span>
            </div>
          )}
        </motion.div>
      )}

      {/* Holiday Indicator */}
      {holiday && isCurrentMonth && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: (animationDelay / 1000) + 0.3 }}
          className="absolute bottom-1 left-1 right-1"
        >
          <div className="text-xs bg-red-500/20 text-red-300 rounded px-1 py-0.5 text-center truncate">
            {holiday}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}