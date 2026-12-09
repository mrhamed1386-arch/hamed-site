import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

// هر روز یک بار چک می‌کند کدام سفارش‌ها مدتی «جدید» مانده‌اند.
const crons = cronJobs();

crons.daily(
  'follow-up-reminder',
  { hourUTC: 6, minuteUTC: 0 },
  internal.notify.reminder,
  {},
);

export default crons;
