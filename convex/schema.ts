import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

// یک جدول ساده برای درخواست‌هایی که از فرم سایت می‌آید.
// هر ردیف یک سفارش/درخواست است و در داشبورد Convex دیده می‌شود.
export default defineSchema({
  orders: defineTable({
    type: v.string(),
    idea: v.string(),
    budget: v.string(),
    timeline: v.string(),
    readiness: v.string(),
    name: v.string(),
    phone: v.string(),
    telegramId: v.string(),
    channel: v.string(),
    contact: v.string(),
    preferredTime: v.string(),
    status: v.string(),
    createdAt: v.number(),
  })
    .index('by_phone', ['phone'])
    .index('by_created', ['createdAt']),
});
