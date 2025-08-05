import { useState, useEffect } from 'react';
import moment from 'moment';
import { RotationService, RotationPeriod } from '../lib/rotation';

export function useRotation(weekOffset: number = 0) {
  const [rotation, setRotation] = useState<RotationPeriod | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const updateRotation = () => {
      setLoading(true);
      try {
        const targetDate = moment().add(weekOffset, 'weeks');
        const rotationData = RotationService.getRotationForDate(targetDate);
        setRotation(rotationData);
      } catch (error) {
        console.error('Error calculating rotation:', error);
      } finally {
        setLoading(false);
      }
    };

    updateRotation();
  }, [weekOffset]);

  return {
    rotation,
    loading,
    isCurrentWeek: weekOffset === 0,
    nextUpdate: RotationService.getNextRotationUpdate(),
  };
}

export function useWeekNavigation() {
  const [weekOffset, setWeekOffset] = useState(0);

  const goToPreviousWeek = () => setWeekOffset(prev => prev - 1);
  const goToNextWeek = () => setWeekOffset(prev => prev + 1);
  const goToCurrentWeek = () => setWeekOffset(0);

  const currentWeek = moment().add(weekOffset, 'weeks');
  const weekRange = `${currentWeek.clone().startOf('isoWeek').format('MMM D')} - ${currentWeek.clone().endOf('isoWeek').format('MMM D, YYYY')}`;

  return {
    weekOffset,
    weekRange,
    currentWeek,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
    isCurrentWeek: weekOffset === 0,
  };
}
