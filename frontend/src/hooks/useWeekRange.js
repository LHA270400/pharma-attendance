import { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
dayjs.extend(isoWeek);

export const useWeekRange = (initialDate = dayjs()) => {
  const [currentDate, setCurrentDate] = useState(initialDate);

  const weekRange = useMemo(() => {
    const start = currentDate.startOf('isoWeek');
    const end = currentDate.endOf('isoWeek');
    return { start, end };
  }, [currentDate]);

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => weekRange.start.add(i, 'day'));
  }, [weekRange]);

  const nextWeek = () => setCurrentDate(currentDate.add(1, 'week'));
  const prevWeek = () => setCurrentDate(currentDate.subtract(1, 'week'));
  const goToToday = () => setCurrentDate(dayjs());

  return {
    currentDate,
    weekRange,
    days,
    nextWeek,
    prevWeek,
    goToToday
  };
};
