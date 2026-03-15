import dayjs from 'dayjs';
import 'dayjs/locale/vi';

dayjs.locale('vi');

export const formatDate = (date, format = 'DD/MM/YYYY') => {
  return dayjs(date).format(format);
};

export const getWeekRange = (date = new Date()) => {
  const start = dayjs(date).startOf('week').add(1, 'day'); // Thứ 2
  const end = dayjs(date).endOf('week').add(1, 'day');   // Chủ nhật
  return [start, end];
};

export const getDaysInWeek = (date = new Date()) => {
  const [start] = getWeekRange(date);
  return Array.from({ length: 7 }, (_, i) => start.add(i, 'day'));
};
