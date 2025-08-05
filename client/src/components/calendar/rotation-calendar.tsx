import { motion } from 'framer-motion';
import moment, { Moment } from 'moment';
import { AlertCircle, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotationService } from '../../lib/rotation';
import { COMPANY_HOLIDAYS } from '../../lib/constants';

interface RotationCalendarProps {
  currentDate: Moment;
}

export default function RotationCalendar({ currentDate }: RotationCalendarProps) {
  // Generate calendar days
  const startOfMonth = currentDate.clone().startOf('month');
  const endOfMonth = currentDate.clone().endOf('month');
  const startOfCalendar = startOfMonth.clone().startOf('week');
  const endOfCalendar = endOfMonth.clone().endOf('week');

  const calendarDays: Moment[] = [];
  const current = startOfCalendar.clone();

  while (current.isSameOrBefore(endOfCalendar, 'day')) {
    calendarDays.push(current.clone());
    current.add(1, 'day');
  }

  // Group days by weeks
  const weeks: Moment[][] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  const today = moment();
  const isCurrentMonth = currentDate.isSame(today, 'month');

  return (
    <Card className="glass-card premium-shadow">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-white flex items-center">
          <Users className="w-6 h-6 mr-2 text-[hsl(267,84%,81%)]" />
          {currentDate.format('MMMM YYYY')} - Rotation Schedule
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        {/* Calendar Header */}
        <div className="grid grid-cols-7 border-b border-[hsla(0,0%,100%,0.1)]">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <div
              key={day}
              className="p-4 text-center font-semibold text-[hsl(267,84%,81%)] border-r border-[hsla(0,0%,100%,0.1)] last:border-r-0"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Body */}
        <div className="min-h-[600px]">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 border-b border-[hsla(0,0%,100%,0.1)] last:border-b-0">
              {week.map((day, dayIndex) => (
                <CalendarDay
                  key={day.format('YYYY-MM-DD')}
                  day={day}
                  isCurrentMonth={day.isSame(currentDate, 'month')}
                  isToday={day.isSame(today, 'day')}
                  animationDelay={weekIndex * 100 + dayIndex * 50}
                />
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
  const dayStart = day.clone().startOf('isoWeek');
  const isStartOfWeek = day.isSame(dayStart, 'day');
  
  // Check if it's a holiday
  const dateKey = day.format('MM-DD');
  const holiday = COMPANY_HOLIDAYS[dateKey as keyof typeof COMPANY_HOLIDAYS];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: animationDelay / 1000 }}
      className={`min-h-32 p-2 border-r border-[hsla(0,0%,100%,0.1)] last:border-r-0 relative ${
        !isCurrentMonth 
          ? 'bg-[hsla(0,0%,0%,0.2)] text-slate-600' 
          : 'hover:bg-[hsla(0,0%,100%,0.05)] transition-all duration-200'
      } ${
        isToday 
          ? 'bg-gradient-to-br from-[hsla(267,84%,81%,0.2)] to-[hsla(258,90%,66%,0.2)] border-[hsl(267,84%,81%)]' 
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
            <Badge variant="secondary" className="text-xs px-1 py-0 bg-[hsl(267,84%,81%)] text-white">
              Today
            </Badge>
          )}
        </div>
      </div>

      {/* Rotation Info - Only show on start of week */}
      {isStartOfWeek && isCurrentMonth && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: (animationDelay / 1000) + 0.2 }}
          className="space-y-1"
        >
          {rotation.assignments.slice(0, 2).map((assignment, index) => (
            <div
              key={assignment.role}
              className="text-xs p-1 bg-[hsla(0,0%,100%,0.1)] rounded border border-[hsla(0,0%,100%,0.2)]"
            >
              <div className="text-[hsl(267,84%,81%)] font-medium truncate">
                {assignment.role.replace('Threat Hunter PT2', 'TH PT2').replace('Threat Intel (WFH Week)', 'TI WFH')}
              </div>
              <div className="text-slate-300 truncate">
                {assignment.employee}
              </div>
            </div>
          ))}
          
          {rotation.assignments.length > 2 && (
            <div className="text-xs text-slate-400 text-center">
              +{rotation.assignments.length - 2} more
            </div>
          )}

          {/* Remote Period Indicator */}
          {rotation.isRemotePeriod && (
            <div className="flex items-center text-xs text-orange-400 mt-1">
              <AlertCircle className="w-3 h-3 mr-1" />
              <span>Remote Period</span>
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
