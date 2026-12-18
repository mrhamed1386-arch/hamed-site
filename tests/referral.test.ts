// تست‌های سیستم معرفی دوستان با دیتابیس حافظه‌ای جدا از داده‌های واقعی.
// هیچ درخواست شبکه‌ای، سفارش واقعی یا پیام تلگرام واقعی در این تست‌ها انجام نمی‌شود.

import assert from 'node:assert/strict';

// ---------- مرورگر ساختگی برای توابع سمت کاربر ----------
class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.has(key) ? (this.map.get(key) as string) : null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
}
const storage = new MemoryStorage();
(globalThis as unknown as { localStorage: MemoryStorage }).localStorage = storage;

// ---------- دیتابیس ساختگی Convex ----------
const INDEXES: Record<string, Record<string, string[]>> = {
  orders: {
    by_phone: ['phone', 'createdAt'],
    by_created: ['createdAt'],
    by_status: ['status', 'createdAt'],
    by_referral: ['referralId', 'createdAt'],
  },
  referrals: { by_code: ['code'] },
  referralCaptures: { by_token: ['token'], by_expires: ['expiresAt'], by_referral: ['referralId'] },
  reviews: { by_created: ['createdAt'] },
  wallets: { by_referral: ['referralId'] },
  walletLedger: {
    by_referral: ['referralId', 'createdAt'],
    by_order_type: ['orderId', 'type'],
    by_created: ['createdAt'],
  },
  adminAudit: { by_created: ['createdAt'] },
  referralGuards: { by_key: ['key'] },
  adminSessions: { by_token: ['token'] },
  loginGuard: { by_key: ['key'] },
  adminAuth: {},
  telegramLogs: { by_created: ['createdAt'] },
};

type Constraint = [string, string, unknown];
type Row = Record<string, unknown>;

function makeQ(constraints: Constraint[]) {
  const add = (op: string) => (field: string, value: unknown) => {
    constraints.push([field, op, value]);
    return makeQ(constraints);
  };
  return {
    eq: add('eq'),
    gte: add('gte'),
    gt: add('gt'),
    lte: add('lte'),
    lt: add('lt'),
  };
}

function matches(row: Row, constraints: Constraint[]): boolean {
  for (const [field, op, value] of constraints) {
    const v = row[field];
    if (op === 'eq' && v !== value) return false;
    if (op !== 'eq') {
      if (v === undefined || v === null) return false;
      if (op === 'gte' && !((v as number) >= (value as number))) return false;
      if (op === 'gt' && !((v as number) > (value as number))) return false;
      if (op === 'lte' && !((v as number) <= (value as number))) return false;
      if (op === 'lt' && !((v as number) < (value as number))) return false;
    }
  }
  return true;
}

class QueryBuilder {
  constructor(
    private db: FakeDb,
    private table: string,
    private constraints: Constraint[] = [],
    private dir: 'asc' | 'desc' = 'asc',
  ) {}
  withIndex(name: string, fn?: (q: ReturnType<typeof makeQ>) => unknown): QueryBuilder {
    if (!INDEXES[this.table]?.[name]) throw new Error(`index not found: ${this.table}.${name}`);
    const constraints = [...this.constraints];
    if (fn) fn(makeQ(constraints));
    return new QueryBuilder(this.db, this.table, constraints, this.dir);
  }
  order(dir: 'asc' | 'desc'): QueryBuilder {
    return new QueryBuilder(this.db, this.table, this.constraints, dir);
  }
  private rows(): Row[] {
    const all = [...(this.db.tables.get(this.table) ?? [])].filter((r) =>
      matches(r, this.constraints),
    );
    all.sort((a, b) => Number(a.createdAt ?? 0) - Number(b.createdAt ?? 0));
    if (this.dir === 'desc') all.reverse();
    return all;
  }
  async take(n: number): Promise<Row[]> {
    return this.rows().slice(0, n);
  }
  async collect(): Promise<Row[]> {
    return this.rows();
  }
  async first(): Promise<Row | null> {
    return this.rows()[0] ?? null;
  }
}

class FakeDb {
  tables = new Map<string, Row[]>();
  private seq = 0;
  private rows(table: string): Row[] {
    if (!this.tables.has(table)) this.tables.set(table, []);
    return this.tables.get(table) as Row[];
  }
  query(table: string): QueryBuilder {
    return new QueryBuilder(this, table);
  }
  async get(id: string): Promise<Row | null> {
    const table = String(id).split(':')[0];
    return this.rows(table).find((r) => r._id === id) ?? null;
  }
  async insert(table: string, doc: Row): Promise<string> {
    this.seq += 1;
    const _id = `${table}:${this.seq}`;
    this.rows(table).push({ ...doc, _id });
    return _id;
  }
  async patch(id: string, fields: Row): Promise<void> {
    const row = await this.get(id);
    if (!row) throw new Error(`row not found: ${id}`);
    Object.assign(row, fields);
  }
  async delete(id: string): Promise<void> {
    const table = String(id).split(':')[0];
    this.tables.set(
      table,
      this.rows(table).filter((r) => r._id !== id),
    );
  }
  all(table: string): Row[] {
    return this.rows(table);
  }
}

type Scheduled = { fn: unknown; args: unknown };
function makeCtx() {
  const db = new FakeDb();
  const scheduled: Scheduled[] = [];
  const ctx = {
    db,
    scheduler: {
      runAfter: async (_ms: number, fn: unknown, args: unknown) => {
        scheduled.push({ fn, args });
      },
    },
  };
  return { ctx, db, scheduled };
}

const ADMIN_TOKEN = 'a'.repeat(48);
async function makeAdminCtx() {
  const made = makeCtx();
  // انقضای طولانی تا جابه‌جایی زمان در تست‌ها نشست مدیر را باطل نکند.
  await made.db.insert('adminSessions', {
    token: ADMIN_TOKEN,
    createdAt: Date.now(),
    expiresAt: Date.now() + 400 * 24 * 60 * 60 * 1000,
  });
  return made;
}

// ---------- بارگذاری توابع Convex ----------
import * as referrals from '../convex/referrals';
import * as orders from '../convex/orders';
import * as admin from '../convex/admin';
import * as clientRef from '../src/lib/referrals';

const call = (fn: { _handler: (ctx: unknown, args: unknown) => Promise<unknown> }, ctx: unknown, args: unknown) =>
  fn._handler(ctx, args);

// اتصال کلاینت واقعی به توابع سرور در حافظه، بدون هیچ شبکه‌ای.
function bindClient(ctx: unknown) {
  const fns: Record<string, { _handler: (ctx: unknown, args: unknown) => Promise<unknown> }> = {
    'referrals:create': referrals.create,
    'referrals:capture': referrals.capture,
    'referrals:myStats': referrals.myStats,
    'orders:create': orders.create,
  };
  clientRef.__setReferralTestClient({
    mutation: async (ref: unknown, args: unknown) => fns[String(ref)]._handler(ctx, args),
    query: async (ref: unknown, args: unknown) => fns[String(ref)]._handler(ctx, args),
  });
}

// ---------- کمکی‌ها ----------
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

let phoneSeq = 10000000;
function nextPhone(): string {
  phoneSeq += 1;
  return `0912${phoneSeq}`;
}

function orderArgs(over: Record<string, unknown> = {}) {
  return {
    type: 'سایت',
    idea: 'توضیح کافی برای یک سفارش آزمایشی در تست',
    budget: 'زیر ۱۰ میلیون',
    timeline: 'یک ماه',
    readiness: 'آماده شروع هستم',
    name: 'مشتری آزمایشی',
    phone: nextPhone(),
    telegramId: '@testuser',
    channel: 'تلگرام',
    contact: '@testuser',
    preferredTime: '',
    like: '',
    ...over,
  };
}

async function createReferralCode(ctx: unknown, clientId: string, name = 'معرف آزمایشی', phone = '') {
  return (await call(referrals.create, ctx, {
    inviterName: name,
    inviterPhone: phone,
    clientId,
  })) as { code: string; ownerToken: string };
}

// ثبت بازدید سروری برای یک کد (همان کاری که مرورگر پس از ورود با ?ref= انجام می‌دهد).
async function serverCapture(ctx: unknown, code: string, existingToken?: string) {
  return (await call(referrals.capture, ctx, existingToken ? { code, existingToken } : { code })) as
    | { token: string; code: string; expiresAt: number }
    | null;
}

async function withNowShift(shiftMs: number, fn: () => Promise<void>) {
  const real = Date.now;
  const target = real() + shiftMs;
  Date.now = () => target;
  try {
    await fn();
  } finally {
    Date.now = real;
  }
}

// ---------- اجرای تست‌ها ----------
type Test = { name: string; fn: () => Promise<void> };
const tests: Test[] = [];
function test(name: string, fn: () => Promise<void>) {
  tests.push({ name, fn });
}

test('۱. ورود با لینک معرفی به صفحهٔ اصلی: ثبت با زمان سرور', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const created = await createReferralCode(ctx, 'client-aaaa', 'معرف اصلی');
  const code = await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  assert.equal(code, created.code);
  const stored = clientRef.getStoredReferral();
  assert.ok(stored);
  assert.ok(stored.token.length >= 32);
  assert.equal(stored.code, created.code);
  // رکورد ثبت در سرور ساخته شده و زمانش از سرور است.
  const captures = db.all('referralCaptures');
  assert.equal(captures.length, 1);
  assert.equal(captures[0].code, created.code);
  assert.equal(stored.expiresAt, captures[0].expiresAt);
  assert.equal((captures[0].expiresAt as number) - (captures[0].createdAt as number), 30 * DAY);
});

test('۲. جابه‌جایی بین صفحات، کد را در حافظه نگه می‌دارد', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const created = await createReferralCode(ctx, 'client-bbbb');
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const tokenBefore = clientRef.getStoredReferral()?.token;
  // صفحهٔ دوم بدون ?ref
  const same = await clientRef.captureReferralFromUrl('');
  assert.equal(same, created.code);
  assert.equal(clientRef.getStoredReferralCode(), created.code);
  assert.equal(clientRef.getStoredReferral()?.token, tokenBefore);
  // سرور هنوز همان یک ثبت را دارد.
  assert.equal(db.all('referralCaptures').length, 1);
});

test('۳. انقضای واقعی کد پس از ۳۰ روز بر اساس زمان سرور', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const created = await createReferralCode(ctx, 'client-cccc');
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const capture = db.all('referralCaptures')[0];
  const now = Date.now();
  // ۳۱ روز از ثبت سروری گذشته است.
  await db.patch(capture._id, { createdAt: now - 31 * DAY, expiresAt: now - DAY });

  // توکن قدیمی در سرور رد می‌شود.
  const old = await serverCapture(ctx, created.code, capture.token as string);
  assert.equal(old, null);
  // همگام‌سازی مرورگر در صفحهٔ بدون ?ref تازه، کد منقضی را پاک می‌کند.
  const synced = await clientRef.captureReferralFromUrl('');
  assert.equal(synced, '');
  assert.equal(clientRef.getStoredReferral(), null);
  // سفارش با توکن منقضی هیچ انتسابی نمی‌گیرد.
  const r = (await call(orders.create, ctx, orderArgs({
    referralToken: capture.token,
    referralCode: created.code,
    referralCapturedAt: now,
  }))) as { id: string };
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.referralId, undefined);
  assert.equal(row.referralEligible, undefined);

  // بازدید تازه از لینک، ثبت تازهٔ ۳۰روزه می‌سازد.
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const fresh = clientRef.getStoredReferral();
  assert.ok(fresh && fresh.token !== capture.token);
  assert.ok(fresh.expiresAt > now);
});

test('۴. دست‌کاری localStorage، ساعت مرورگر یا زمان ارسالی، کد منقضی را برنمی‌گرداند', async () => {
  const { ctx, db } = makeCtx();
  const created = await createReferralCode(ctx, 'client-dddd');
  const capture = await serverCapture(ctx, created.code);
  assert.ok(capture);
  const expiredToken = capture.token;
  await db.patch(db.all('referralCaptures')[0]._id, {
    createdAt: Date.now() - 31 * DAY,
    expiresAt: Date.now() - DAY,
  });

  // مرورگر ادعا می‌کند اعتبار تا ۹۹۹ روز دیگر است و زمان ثبت را هم جعل می‌کند.
  storage.setItem(
    'referral-code-v1',
    JSON.stringify({
      code: created.code,
      token: expiredToken,
      capturedAt: Date.now(),
      expiresAt: Date.now() + 999 * DAY,
    }),
  );
  bindClient(ctx);
  assert.equal(await clientRef.syncReferralCapture(), null);
  assert.equal(clientRef.getStoredReferral(), null);

  // درخواست مستقیم API با زمان جعلی و کد قدیمی (بدون توکن معتبر) رد می‌شود.
  const direct = (await call(orders.create, ctx, orderArgs({
    referralCode: created.code,
    referralCapturedAt: Date.now() + 1000,
  }))) as { id: string };
  assert.equal(db.all('orders').find((o) => o._id === direct.id)?.referralId, undefined);

  // توکن منقضی همراه با زمان جعلی هم پذیرفته نیست.
  storage.clear();
  const withExpired = (await call(orders.create, ctx, orderArgs({
    referralToken: expiredToken,
    referralCode: created.code,
    referralCapturedAt: Date.now(),
  }))) as { id: string };
  assert.equal(db.all('orders').find((o) => o._id === withExpired.id)?.referralId, undefined);

  // توکن جعلی/دست‌کاری‌شده (با کاراکترهای غیرمجاز یا ناموجود) هم رد می‌شود.
  storage.setItem(
    'referral-code-v1',
    JSON.stringify({ code: created.code, token: 'f'.repeat(64), expiresAt: Date.now() + DAY }),
  );
  assert.equal(await clientRef.syncReferralCapture(), null);
});

test('۵. سیاست First-touch: کد دوم جای کد معتبر اول را نمی‌گیرد', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const first = await createReferralCode(ctx, 'client-eeee', 'معرف اول');
  const second = await createReferralCode(ctx, 'client-ffff', 'معرف دوم');
  assert.equal(await clientRef.captureReferralFromUrl(`?ref=${first.code}`), first.code);
  assert.equal(await clientRef.captureReferralFromUrl(`?ref=${second.code}`), first.code);
  const stored = clientRef.getStoredReferral();
  assert.equal(stored?.code, first.code);
  const byCode = db.all('referrals').find((r) => r.code === second.code)!;
  const byFirst = db.all('referrals').find((r) => r.code === first.code)!;
  assert.notEqual(byCode._id, byFirst._id);
  // سفارش با کد اول منتسب می‌شود.
  const r = (await call(orders.create, ctx, orderArgs({ referralToken: stored?.token }))) as { id: string };
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.referralCode, first.code);
  // سرور هم First-touch را برمی‌گرداند، حتی اگر کد دوم فرستاده شود.
  const again = await serverCapture(ctx, second.code, stored?.token);
  assert.equal(again?.code, first.code);
});

test('۶. ثبت سفارش معتبر با معرف و ثبت سفارش بدون معرف', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const created = await createReferralCode(ctx, 'client-gggg');
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const stored = clientRef.getStoredReferral()!;
  const captureRow = db.all('referralCaptures')[0];

  const withRef = (await call(orders.create, ctx, orderArgs({
    referralToken: stored.token,
  }))) as { id: string };
  const row = db.all('orders').find((o) => o._id === withRef.id)!;
  assert.equal(row.referralCode, created.code);
  assert.equal(row.referredBy, 'معرف آزمایشی');
  assert.equal(row.referralEligible, true);
  assert.equal(row.referralId, db.all('referrals')[0]._id);
  // زمان ثبت، زمان ثبت سرور است.
  assert.equal(row.referralCapturedAt, captureRow.createdAt);
  assert.equal(row.paymentStatus, undefined);
  assert.equal(row.baseAmount, undefined);

  const plain = (await call(orders.create, ctx, orderArgs())) as { id: string };
  const second = db.all('orders').find((o) => o._id === plain.id)!;
  assert.equal(second.referralId, undefined);
  assert.equal(second.referralEligible, undefined);
});

test('۷. توکن نامعتبر یا کد ناموجود انتساب نمی‌سازد', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const badCode = await clientRef.captureReferralFromUrl('?ref=NOSUCHCODE');
  assert.equal(badCode, '');
  assert.equal(clientRef.getStoredReferral(), null);
  assert.equal(db.all('referralCaptures').length, 0);

  const created = await createReferralCode(ctx, 'client-hhhh');
  assert.equal(await serverCapture(ctx, created.code, 'not-a-valid-token'), null);
  const r = (await call(orders.create, ctx, orderArgs({
    referralCode: created.code,
    referralToken: 'x'.repeat(64),
  }))) as { id: string };
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.referralId, undefined);
  assert.equal(row.referralEligible, undefined);
});

test('۸. جلوگیری از خودمعرفی: همان مرورگر سازنده و شمارهٔ یکسان', async () => {
  const { ctx, db } = makeCtx();
  bindClient(ctx);
  const created = await clientRef.createMyReferral('معرف خود', '09125555555');
  assert.ok(created);
  assert.equal(clientRef.getMyReferral()?.code, created.code);
  // خود معرف لینکش را در همان مرورگر باز می‌کند.
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const stored = clientRef.getStoredReferral()!;
  assert.equal(stored.ownOwnerToken, created.ownerToken);

  // سفارش با شمارهٔ دیگر ولی همان مرورگر → self_owner
  const sameBrowser = (await call(orders.create, ctx, orderArgs({
    phone: '09126666666',
    referralToken: stored.token,
    refOwnerToken: stored.ownOwnerToken,
  }))) as { id: string };
  const row1 = db.all('orders').find((o) => o._id === sameBrowser.id)!;
  assert.equal(row1.referralBlocked, 'self_owner');
  assert.equal(row1.referralId, undefined);
  assert.equal(row1.referralEligible, undefined);

  // سفارش با شمارهٔ ثبت‌شدهٔ معرف → self_phone
  const samePhone = (await call(orders.create, ctx, orderArgs({
    phone: '09125555555',
    referralToken: stored.token,
  }))) as { id: string };
  const row2 = db.all('orders').find((o) => o._id === samePhone.id)!;
  assert.equal(row2.referralBlocked, 'self_phone');
  assert.equal(row2.referralId, undefined);
  assert.equal(row2.blockedReferralCode, created.code);
});

test('۹. تخفیف دقیق ۱۰٪ فقط برای اولین سفارش واجد شرایط', async () => {
  const { ctx, db } = await makeAdminCtx();
  bindClient(ctx);
  const created = await createReferralCode(ctx, 'client-iiii');
  const customerPhone = nextPhone();
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const token = clientRef.getStoredReferral()!.token;

  const r1 = (await call(orders.create, ctx, orderArgs({
    phone: customerPhone,
    referralToken: token,
  }))) as { id: string };
  // سفارش دوم همان شماره بعد از پنجرهٔ ضدتکرار ۱۰ دقیقه‌ای
  let r2Id = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const r2 = (await call(orders.create, ctx, orderArgs({
      phone: customerPhone,
      referralToken: token,
      idea: 'سفارش دوم همان مشتری برای بررسی تکرار تخفیف',
    }))) as { id: string; duplicate?: boolean };
    assert.equal(r2.duplicate, false);
    r2Id = r2.id;
  });
  assert.equal(db.all('orders').find((o) => o._id === r1.id)?.referralEligible, true);
  assert.equal(db.all('orders').find((o) => o._id === r2Id)?.referralEligible, false);

  const price = await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r1.id, baseAmount: 1_000_000 });
  assert.equal((price as { ok: boolean }).ok, true);
  const first = db.all('orders').find((o) => o._id === r1.id)!;
  assert.equal(first.discountPercent, 10);
  assert.equal(first.discountAmount, 100_000);
  assert.equal(first.payableAmount, 900_000);
  // هنوز پرداختی تأیید نشده: هیچ کیف و دفترکلی نیست.
  assert.equal(db.all('wallets').length, 0);
  assert.equal(db.all('walletLedger').length, 0);
});

test('۱۰. سفارش دوم همان دوست تخفیف نمی‌گیرد', async () => {
  const { ctx, db } = await makeAdminCtx();
  bindClient(ctx);
  const created = await createReferralCode(ctx, 'client-jjjj');
  const phone = nextPhone();
  await clientRef.captureReferralFromUrl(`?ref=${created.code}`);
  const token = clientRef.getStoredReferral()!.token;
  const r1 = (await call(orders.create, ctx, orderArgs({ phone, referralToken: token }))) as { id: string };
  let r2Id = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const r2 = (await call(orders.create, ctx, orderArgs({ phone, referralToken: token }))) as { id: string };
    r2Id = r2.id;
  });
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r1.id, baseAmount: 1_000_000 });
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r2Id, baseAmount: 1_000_000 });
  const second = db.all('orders').find((o) => o._id === r2Id)!;
  assert.equal(second.discountPercent, 0);
  assert.equal(second.discountAmount, 0);
  assert.equal(second.payableAmount, 1_000_000);
  // با تأیید پرداخت سفارش دوم هم پاداش تازه ساخته نمی‌شود.
  const paid = await call(admin.confirmPayment, ctx, {
    token: ADMIN_TOKEN, id: r2Id, paidAmount: 1_000_000,
  });
  assert.equal((paid as { ok: boolean; reward: number }).ok, true);
  assert.equal((paid as { reward: number }).reward, 0);
  assert.equal(db.all('walletLedger').length, 0);
  assert.equal(db.all('wallets').length, 0);
});

test('۱۱. تغییر وضعیت به done هیچ پاداشی نمی‌سازد', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-kkkk');
  const cap = (await serverCapture(ctx, created.code))!;
  const r = (await call(orders.create, ctx, orderArgs({ referralToken: cap.token }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r.id, baseAmount: 500_000 });
  const status = await call(admin.setStatus, ctx, { token: ADMIN_TOKEN, id: r.id, status: 'done' });
  assert.equal((status as { ok: boolean }).ok, true);
  assert.equal(db.all('wallets').length, 0);
  assert.equal(db.all('walletLedger').length, 0);
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.rewardAmount, undefined);
  assert.equal(row.paymentStatus, undefined);
});

test('۱۲. پاداش دقیق ۱۰٪ از مبلغ واقعی پرداخت‌شده (با گرد کردن رو به پایین)', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-llll');
  const cap = (await serverCapture(ctx, created.code))!;
  const r = (await call(orders.create, ctx, orderArgs({ referralToken: cap.token }))) as { id: string };
  // مبلغ پایه ۱٬۰۰۰٬۰۰۱ → تخفیف ۱۰۰٬۰۰۰ → قابل پرداخت ۹۰۰٬۰۰۱
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r.id, baseAmount: 1_000_001 });
  const orderRow = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(orderRow.discountAmount, 100_000);
  assert.equal(orderRow.payableAmount, 900_001);

  // پرداخت بیش از قابل پرداخت رد می‌شود.
  const tooMuch = await call(admin.confirmPayment, ctx, {
    token: ADMIN_TOKEN, id: r.id, paidAmount: 1_000_000,
  });
  assert.equal((tooMuch as { ok: boolean }).ok, false);

  // مدیر مبلغ واقعی کمتری ثبت می‌کند؛ پاداش از همان مبلغ واقعی است.
  const paid = await call(admin.confirmPayment, ctx, {
    token: ADMIN_TOKEN, id: r.id, paidAmount: 899_999,
  });
  assert.equal((paid as { ok: boolean; reward: number }).ok, true);
  // floor(899999 * 10 / 100) = 89_999
  assert.equal((paid as { reward: number }).reward, 89_999);
  assert.equal(db.all('walletLedger').length, 1);
  assert.equal(db.all('walletLedger')[0].type, 'reward');
  assert.equal(db.all('walletLedger')[0].amount, 89_999);
  assert.equal(db.all('wallets')[0].balance, 89_999);
  assert.equal(db.all('wallets')[0].totalEarned, 89_999);
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.paidAmount, 899_999);
  assert.equal(row.paymentStatus, 'paid');
  assert.equal(row.rewardStatus, 'issued');
});

test('۱۳. جلوگیری از پاداش تکراری و تغییر قیمت پس از پرداخت', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-mmmm');
  const cap = (await serverCapture(ctx, created.code))!;
  const r = (await call(orders.create, ctx, orderArgs({ referralToken: cap.token }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r.id, baseAmount: 1_000_000 });
  const paid = await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: r.id, paidAmount: 900_000 });
  assert.equal((paid as { reward: number }).reward, 90_000);

  const again = await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: r.id, paidAmount: 900_000 });
  assert.equal((again as { ok: boolean }).ok, false);
  const againOther = await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: r.id, paidAmount: 100 });
  assert.equal((againOther as { ok: boolean }).ok, false);
  assert.equal(db.all('walletLedger').length, 1);
  assert.equal(db.all('wallets').length, 1);
  assert.equal(db.all('wallets')[0].balance, 90_000);
  const repricing = await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r.id, baseAmount: 2_000_000 });
  assert.equal((repricing as { ok: boolean }).ok, false);
});

test('۱۴. سفارش‌های بعدی همان دوست پاداش معرفی جدید نمی‌سازند', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-nnnn');
  const phone = nextPhone();
  const cap = (await serverCapture(ctx, created.code))!;
  const first = (await call(orders.create, ctx, orderArgs({ phone, referralToken: cap.token }))) as { id: string };
  let secondId = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const second = (await call(orders.create, ctx, orderArgs({ phone, referralToken: cap.token }))) as { id: string };
    secondId = second.id;
  });
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: first.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: first.id, paidAmount: 900_000 });
  assert.equal(db.all('wallets')[0].balance, 90_000);

  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: secondId, baseAmount: 1_000_000 });
  const paid2 = await call(admin.confirmPayment, ctx, {
    token: ADMIN_TOKEN, id: secondId, paidAmount: 1_000_000,
  });
  assert.equal((paid2 as { ok: boolean; reward: number }).reward, 0);
  assert.equal(db.all('wallets')[0].balance, 90_000);
  assert.equal(db.all('walletLedger').length, 1);
});

test('۱۵. مصرف اعتبار در سفارش بعدی با تأیید مدیر', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-oooo', 'معرف', '09127777777');
  const cap = (await serverCapture(ctx, created.code))!;
  const refId = db.all('referrals')[0]._id as string;
  const first = (await call(orders.create, ctx, orderArgs({
    phone: '09128888888', referralToken: cap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: first.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: first.id, paidAmount: 900_000 });
  assert.equal(db.all('wallets')[0].balance, 90_000);

  const next = (await call(orders.create, ctx, orderArgs({ phone: '09127777777' }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: next.id, baseAmount: 2_000_000 });
  const used = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: next.id, referralId: refId, amount: 40_000,
  });
  assert.equal((used as { ok: boolean; payableAmount: number }).ok, true);
  assert.equal((used as { payableAmount: number }).payableAmount, 1_960_000);
  assert.equal(db.all('wallets')[0].balance, 50_000);
  assert.equal(db.all('wallets')[0].totalUsed, 40_000);
  const ledger = db.all('walletLedger');
  assert.equal(ledger[ledger.length - 1].type, 'credit_use');
  assert.equal(ledger[ledger.length - 1].amount, -40_000);
  const nextRow = db.all('orders').find((o) => o._id === next.id)!;
  assert.equal(nextRow.creditUsed, 40_000);
  assert.equal(nextRow.payableAmount, 1_960_000);
  // مصرف از معرف دیگر روی همین سفارش رد می‌شود.
  const other = await createReferralCode(ctx, 'client-pppp', 'معرف دوم');
  const otherRef = db.all('referrals').find((r) => r.code === other.code)!;
  const mixed = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: next.id, referralId: otherRef._id, amount: 1000,
  });
  assert.equal((mixed as { ok: boolean }).ok, false);
});

test('۱۶. جلوگیری از مصرف بیش از موجودی، بیش از باقی‌مانده و دوباره‌مصرف', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-qqqq', 'معرف', '09126660000');
  const cap = (await serverCapture(ctx, created.code))!;
  const refId = db.all('referrals')[0]._id as string;
  const first = (await call(orders.create, ctx, orderArgs({ referralToken: cap.token }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: first.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: first.id, paidAmount: 900_000 });
  assert.equal(db.all('wallets')[0].balance, 90_000);

  const next = (await call(orders.create, ctx, orderArgs({ phone: '09126660000' }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: next.id, baseAmount: 2_000_000 });
  // بیش از موجودی
  const over = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: next.id, referralId: refId, amount: 100_000,
  });
  assert.equal((over as { ok: boolean }).ok, false);
  // بیش از باقی‌ماندهٔ سفارش
  let tinyId = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const tiny = (await call(orders.create, ctx, orderArgs({ phone: '09126660000' }))) as { id: string };
    tinyId = tiny.id;
  });
  const tiny = { id: tinyId };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: tiny.id, baseAmount: 50_000 });
  const tooBig = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: tiny.id, referralId: refId, amount: 60_000,
  });
  assert.equal((tooBig as { ok: boolean }).ok, false);
  // مبلغ منفی یا صفر
  const badAmount = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: tiny.id, referralId: refId, amount: 0,
  });
  assert.equal((badAmount as { ok: boolean }).ok, false);

  const used = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: next.id, referralId: refId, amount: 70_000,
  });
  assert.equal((used as { ok: boolean }).ok, true);
  assert.equal(db.all('wallets')[0].balance, 20_000);
  // دوباره‌مصرف بیش از موجودی باقی‌مانده
  const again = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: tiny.id, referralId: refId, amount: 30_000,
  });
  assert.equal((again as { ok: boolean }).ok, false);
  assert.equal(db.all('wallets')[0].balance, 20_000);
  assert.equal(db.all('wallets')[0].totalUsed, 70_000);

  // پس از تأیید پرداخت، مصرف اعتبار دیگر ممکن نیست.
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: next.id, paidAmount: 1_930_000 });
  const afterPaid = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: next.id, referralId: refId, amount: 10_000,
  });
  assert.equal((afterPaid as { ok: boolean }).ok, false);
});

test('۱۷. استرداد جزئی و کامل: اصلاح دفترکل، باطل شدن پاداش و برگشت اعتبار', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-rrrr', 'معرف', '09130000001');
  const cap = (await serverCapture(ctx, created.code))!;
  const refId = db.all('referrals')[0]._id as string;
  const customerOrder = (await call(orders.create, ctx, orderArgs({
    phone: '09130000002', referralToken: cap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: customerOrder.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: customerOrder.id, paidAmount: 900_000 });
  assert.equal(db.all('wallets')[0].balance, 90_000);

  // استرداد جزئی ۳۰۰٬۰۰۰ از ۹۰۰٬۰۰۰ → پاداش ۶۰٬۰۰۰ (کاهش ۳۰٬۰۰۰)
  const partial = await call(admin.recordRefund, ctx, {
    token: ADMIN_TOKEN, id: customerOrder.id, amount: 300_000, reason: 'توافق با مشتری',
  });
  assert.equal((partial as { ok: boolean; rewardDelta: number }).rewardDelta, -30_000);
  let order = db.all('orders').find((o) => o._id === customerOrder.id)!;
  assert.equal(order.paymentStatus, 'refunded_partial');
  assert.equal(order.refundedAmount, 300_000);
  assert.equal(order.rewardAmount, 60_000);
  assert.equal(order.rewardStatus, 'adjusted');
  assert.equal(db.all('wallets')[0].balance, 60_000);
  const lastLedger = db.all('walletLedger').at(-1)!;
  assert.equal(lastLedger.type, 'refund_adjust');
  assert.equal(lastLedger.amount, -30_000);

  // مصرف ۵۰٬۰۰۰ اعتبار، سپس استرداد کامل ۶۰۰٬۰۰۰ باقی‌مانده
  const inviterOrder = (await call(orders.create, ctx, orderArgs({ phone: '09130000001' }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: inviterOrder.id, baseAmount: 500_000 });
  await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: inviterOrder.id, referralId: refId, amount: 50_000,
  });
  assert.equal(db.all('wallets')[0].balance, 10_000);

  const full = await call(admin.recordRefund, ctx, {
    token: ADMIN_TOKEN, id: customerOrder.id, amount: 600_000, reason: 'لغو کامل سفارش',
  });
  assert.equal((full as { ok: boolean; rewardDelta: number }).rewardDelta, -60_000);
  order = db.all('orders').find((o) => o._id === customerOrder.id)!;
  assert.equal(order.paymentStatus, 'refunded_full');
  assert.equal(order.rewardAmount, 0);
  assert.equal(order.rewardStatus, 'reversed');
  // ۱۰٬۰۰۰ موجودی بوده؛ ۵۰٬۰۰۰ مازاد به‌عنوان بدهی ثبت می‌شود و موجودی منفی نمی‌شود.
  assert.equal(db.all('wallets')[0].balance, 0);
  assert.equal(db.all('wallets')[0].debt, 50_000);
  assert.equal(db.all('walletLedger').at(-1)!.debtAfter, 50_000);

  // استرداد بیشتر از پرداخت‌شده رد می‌شود.
  const tooMuch = await call(admin.recordRefund, ctx, {
    token: ADMIN_TOKEN, id: customerOrder.id, amount: 1, reason: 'تست',
  });
  assert.equal((tooMuch as { ok: boolean }).ok, false);

  // استرداد کامل سفارش معرف: اعتبار مصرف‌شدهٔ ۵۰٬۰۰۰ برمی‌گردد (یک بار) و اول بدهی را می‌پوشاند.
  await call(admin.confirmPayment, ctx, {
    token: ADMIN_TOKEN, id: inviterOrder.id, paidAmount: 450_000,
  });
  const inviterRefund = await call(admin.recordRefund, ctx, {
    token: ADMIN_TOKEN, id: inviterOrder.id, amount: 450_000, reason: 'لغو سفارش معرف',
  });
  assert.equal((inviterRefund as { ok: boolean }).ok, true);
  const wallet = db.all('wallets')[0];
  // ۵۰٬۰۰۰ برگشتی، بدهی ۵۰٬۰۰۰ را پوشش می‌دهد.
  assert.equal(wallet.balance, 0);
  assert.equal(wallet.debt, 0);
  const types = db.all('walletLedger').map((l) => l.type);
  assert.equal(types.filter((t) => t === 'refund_credit').length, 1);
});

test('۱۸. بدهی، پوشش بدهی با پاداش بعدی و اصلاح دستی بدون موجودی منفی', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-ssss');
  const refId = db.all('referrals')[0]._id as string;
  await db.insert('wallets', {
    referralId: refId, balance: 0, debt: 30_000, totalEarned: 0, totalUsed: 0, updatedAt: Date.now(),
  });
  // اصلاح مثبت اول بدهی را می‌پوشاند.
  const plus = await call(admin.adjustCredit, ctx, {
    token: ADMIN_TOKEN, referralId: refId, amount: 50_000, note: 'جبران خطای قبلی',
  });
  assert.equal((plus as { ok: boolean }).ok, true);
  let wallet = db.all('wallets')[0];
  assert.equal(wallet.debt, 0);
  assert.equal(wallet.balance, 20_000);
  // کاهش بیش از موجودی ممنوع
  const minus = await call(admin.adjustCredit, ctx, {
    token: ADMIN_TOKEN, referralId: refId, amount: -30_000, note: 'کاهش آزمایشی',
  });
  assert.equal((minus as { ok: boolean }).ok, false);
  const okMinus = await call(admin.adjustCredit, ctx, {
    token: ADMIN_TOKEN, referralId: refId, amount: -5_000, note: 'کاهش آزمایشی',
  });
  assert.equal((okMinus as { ok: boolean }).ok, true);
  assert.equal(db.all('wallets')[0].balance, 15_000);
  // بدون دلیل پذیرفته نیست.
  const noNote = await call(admin.adjustCredit, ctx, {
    token: ADMIN_TOKEN, referralId: refId, amount: 1000, note: '',
  });
  assert.equal((noNote as { ok: boolean }).ok, false);

  // بدهی تازه با پاداش سفارش بعدی پوشش داده می‌شود.
  await db.patch(db.all('wallets')[0]._id, { balance: 0, debt: 45_000 });
  const cap = (await serverCapture(ctx, created.code))!;
  const r = (await call(orders.create, ctx, orderArgs({ referralToken: cap.token }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: r.id, paidAmount: 900_000 });
  wallet = db.all('wallets')[0];
  assert.equal(wallet.debt, 0);
  assert.equal(wallet.balance, 45_000);
  assert.equal(wallet.totalEarned, 90_000);
  // دفترکل فقط افزوده شده؛ ردیف‌های قبلی دست‌نخورده‌اند.
  const types = db.all('walletLedger').map((l) => l.type);
  assert.deepEqual(types, ['manual_adjust', 'manual_adjust', 'reward']);
});

test('۱۹. درخواست‌های هم‌زمان: تأیید پرداخت و مصرف اعتبار دوباره اجرا نمی‌شوند', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-tttt', 'معرف', '09126661111');
  const cap = (await serverCapture(ctx, created.code))!;
  const refId = db.all('referrals')[0]._id as string;
  const first = (await call(orders.create, ctx, orderArgs({ referralToken: cap.token }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: first.id, baseAmount: 1_000_000 });

  // اجرای سریالی شبیه تراکنش‌های Convex: هر mutation در یک تراکنش جدا اجرا می‌شود.
  let chain: Promise<unknown> = Promise.resolve();
  const exclusive = <T>(work: () => Promise<T>): Promise<T> => {
    const run = chain.then(work, work) as Promise<T>;
    chain = run.then(() => undefined, () => undefined);
    return run;
  };

  const [p1, p2] = await Promise.all([
    exclusive(() => call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: first.id, paidAmount: 900_000 })),
    exclusive(() => call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: first.id, paidAmount: 900_000 })),
  ]);
  const oks = [p1, p2].map((x) => (x as { ok: boolean }).ok).filter(Boolean);
  assert.equal(oks.length, 1);
  assert.equal(db.all('walletLedger').length, 1);
  assert.equal(db.all('wallets')[0].balance, 90_000);

  const next = (await call(orders.create, ctx, orderArgs({ phone: '09126661111' }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: next.id, baseAmount: 1_000_000 });
  const [c1, c2] = await Promise.all([
    exclusive(() => call(admin.applyCredit, ctx, {
      token: ADMIN_TOKEN, id: next.id, referralId: refId, amount: 60_000,
    })),
    exclusive(() => call(admin.applyCredit, ctx, {
      token: ADMIN_TOKEN, id: next.id, referralId: refId, amount: 60_000,
    })),
  ]);
  const creditOks = [c1, c2].map((x) => (x as { ok: boolean }).ok).filter(Boolean);
  assert.equal(creditOks.length, 1);
  assert.equal(db.all('wallets')[0].balance, 30_000);
  assert.equal(db.all('wallets')[0].totalUsed, 60_000);
  const uses = db.all('walletLedger').filter((l) => l.type === 'credit_use');
  assert.equal(uses.length, 1);
  assert.equal(db.all('orders').find((o) => o._id === next.id)!.creditUsed, 60_000);
});

test('۲۰. کاربر عادی نمی‌تواند اطلاعات مالی را تغییر دهد یا توابع مدیر را صدا بزند', async () => {
  const { ctx, db } = makeCtx();
  const bad = 'z'.repeat(48);
  for (const [fn, args] of [
    [admin.setPricing, { token: bad, id: 'orders:1', baseAmount: 1000 }],
    [admin.confirmPayment, { token: bad, id: 'orders:1', paidAmount: 1000 }],
    [admin.recordRefund, { token: bad, id: 'orders:1', amount: 1000, reason: 'تست' }],
    [admin.applyCredit, { token: bad, id: 'orders:1', referralId: 'referrals:1', amount: 1000 }],
    [admin.adjustCredit, { token: bad, referralId: 'referrals:1', amount: 1000, note: 'تست' }],
    [admin.setReferralDisabled, { token: bad, referralId: 'referrals:1', disabled: true, note: 'تست' }],
    [admin.verifyLegacyOwnership, { token: bad, referralId: 'referrals:1', note: 'تست' }],
    [admin.referralDetails, { token: bad }],
    [admin.list, { token: bad }],
  ] as const) {
    await assert.rejects(() => call(fn as never, ctx, args));
  }
  // هیچ تابع عمومی مالی وجود ندارد.
  assert.deepEqual(Object.keys(orders).sort(), ['create', 'publicCount']);
  assert.deepEqual(Object.keys(referrals).sort(), ['capture', 'create', 'myStats']);
  assert.deepEqual(Object.keys(admin).filter((k) => !k.startsWith('_')).sort(), [
    'adjustCredit',
    'applyCredit',
    'changePassword',
    'confirmPayment',
    'deleteReview',
    'list',
    'listReviews',
    'login',
    'logout',
    'publicStatus',
    'recordRefund',
    'referralDetails',
    'setPricing',
    'setReferralDisabled',
    'setReviewStatus',
    'setStatus',
    'setup',
    'telegramErrors',
    'verifyLegacyOwnership',
  ]);
  // آرگومان‌های مالی ارسالی از مرورگر در سفارش نادیده گرفته می‌شوند.
  const r = (await call(orders.create, ctx, {
    ...orderArgs(),
    baseAmount: 1,
    paymentStatus: 'paid',
    discountAmount: 999999,
    rewardAmount: 999999,
    adminNote: 'hack',
  })) as { id: string };
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.baseAmount, undefined);
  assert.equal(row.paymentStatus, undefined);
  assert.equal(row.discountAmount, undefined);
  assert.equal(row.rewardAmount, undefined);
  assert.equal(row.adminNote, undefined);
});

test('۲۱. سازگاری کدها و سفارش‌های قدیمی', async () => {
  const { ctx, db } = await makeAdminCtx();
  bindClient(ctx);
  const now = Date.now();
  // کد قدیمی بدون شمارهٔ نرمال‌شده و بدون توکن خصوصی
  await db.insert('referrals', {
    code: 'OLDCODE1',
    inviterName: 'معرف قدیمی',
    inviterPhone: '0912 111 1111',
    createdAt: now - 60 * DAY,
  });
  // آمار صاحب کد برای کد قدیمی برنمی‌گردد.
  const stats = await call(referrals.myStats, ctx, { code: 'OLDCODE1', ownerToken: 'y'.repeat(40) });
  assert.equal(stats, null);

  // مقدار قدیمی localStorage (فقط رشتهٔ کد) با بازدید از لینک به ثبت سروری تبدیل می‌شود.
  storage.setItem('referral-code-v1', 'OLDCODE1');
  assert.equal(clientRef.getStoredReferralCode(), 'OLDCODE1');
  const synced = await clientRef.syncReferralCapture();
  assert.ok(synced?.token);
  assert.equal(synced?.code, 'OLDCODE1');
  // کد قدیمی همچنان منتسب می‌شود و واجد شرایط است.
  const r = (await call(orders.create, ctx, orderArgs({
    referralToken: synced!.token,
    referralCode: 'OLDCODE1',
  }))) as { id: string };
  const row = db.all('orders').find((o) => o._id === r.id)!;
  assert.equal(row.referralCode, 'OLDCODE1');
  assert.equal(row.referralEligible, true);
  // خودمعرفی با شمارهٔ قدیمی (با فاصله) تشخیص داده می‌شود.
  const cap2 = (await serverCapture(ctx, 'OLDCODE1'))!;
  const self = (await call(orders.create, ctx, orderArgs({
    phone: '09121111111',
    referralToken: cap2.token,
  }))) as { id: string };
  assert.equal(db.all('orders').find((o) => o._id === self.id)?.referralBlocked, 'self_phone');

  // سفارش قدیمی بدون هیچ فیلد مالی: نه پاداش می‌گیرد نه تخفیف.
  const legacyId = await db.insert('orders', {
    type: 'سایت', idea: 'سفارش قدیمی آزمایشی', budget: 'نامشخص', timeline: 'نامشخص',
    readiness: 'نامشخص', name: 'مشتری قدیمی', phone: '09120001111', telegramId: '@old',
    channel: 'تلگرام', contact: '@old', preferredTime: '', like: '',
    referralCode: 'OLDCODE1', referredBy: 'معرف قدیمی',
    status: 'done', createdAt: now - 50 * DAY,
  });
  const listed = (await call(admin.list, ctx, { token: ADMIN_TOKEN })) as Record<string, unknown>[];
  const legacy = listed.find((o) => o.id === legacyId)!;
  assert.equal(legacy.paymentStatus, 'unpaid');
  assert.equal(legacy.rewardAmount, 0);
  assert.equal(legacy.referralEligible, false);
  const price = await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: legacyId, baseAmount: 100_000 });
  assert.equal((price as { ok: boolean; discountAmount: number }).discountAmount, 0);
  const confirm = await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: legacyId, paidAmount: 100_000 });
  assert.equal((confirm as { ok: boolean; reward: number }).reward, 0);
  assert.equal(db.all('walletLedger').length, 0);
});

test('۲۲. اعلان تلگرام فقط زمان‌بندی می‌شود و اعتبارسنجی‌های فرم حفظ شده‌اند', async () => {
  const { ctx, db, scheduled } = makeCtx();
  const hp = (await call(orders.create, ctx, orderArgs({ website: 'spam-bot' }))) as { duplicate: boolean };
  assert.equal(hp.duplicate, true);
  assert.equal(db.all('orders').length, 0);

  const phone = nextPhone();
  const first = (await call(orders.create, ctx, orderArgs({ phone }))) as { id: string; duplicate: boolean };
  assert.equal(first.duplicate, false);
  // فقط زمان‌بندی داخلی ثبت شده؛ هیچ فراخوانی شبکه‌ای/تلگرامی در این مسیر نیست.
  assert.equal(scheduled.length, 1);
  assert.ok(scheduled[0].fn);
  assert.deepEqual(scheduled[0].args, { orderId: first.id });

  const dup = (await call(orders.create, ctx, orderArgs({ phone }))) as { duplicate: boolean; id: string };
  assert.equal(dup.duplicate, true);
  assert.equal(dup.id, first.id);
  await assert.rejects(() => call(orders.create, ctx, orderArgs({ phone: '123' })));
  await assert.rejects(() => call(orders.create, ctx, orderArgs({ idea: 'کوتاه' })));
  const count = await call(orders.publicCount, ctx, {});
  assert.equal(count, 1);
});

test('۲۳. محدودیت ساخت کد برای هر مرورگر و سقف کلی', async () => {
  const { ctx } = makeCtx();
  await createReferralCode(ctx, 'client-limit');
  await createReferralCode(ctx, 'client-limit');
  await createReferralCode(ctx, 'client-limit');
  await assert.rejects(() => createReferralCode(ctx, 'client-limit'));
  await createReferralCode(ctx, 'client-other');
  // سقف کلی ۲۰ کد در ساعت
  for (let i = 0; i < 16; i += 1) {
    await createReferralCode(ctx, `client-bulk-${i}`);
  }
  await assert.rejects(() => createReferralCode(ctx, 'client-bulk-final'));
});

test('۲۴. آمار معرف فقط با توکن صحیح و بدون اطلاعات شخصی مشتری', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-stats');
  const cap = (await serverCapture(ctx, created.code))!;
  const r = (await call(orders.create, ctx, orderArgs({
    phone: '09122223333',
    name: 'مشتری محرمانه',
    referralToken: cap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: r.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: r.id, paidAmount: 800_000 });

  const wrong = await call(referrals.myStats, ctx, { code: created.code, ownerToken: 'w'.repeat(40) });
  assert.equal(wrong, null);
  const stats = (await call(referrals.myStats, ctx, {
    code: created.code, ownerToken: created.ownerToken,
  })) as Record<string, unknown>;
  assert.ok(stats);
  assert.equal(stats.balance, 80_000);
  assert.equal(stats.totalEarned, 80_000);
  assert.equal(stats.referredCount, 1);
  assert.equal(stats.successfulOrders, 1);
  const text = JSON.stringify(stats);
  assert.equal(text.includes('09122223333'), false);
  assert.equal(text.includes('مشتری محرمانه'), false);
  const firstOrder = (stats.orders as Record<string, unknown>[])[0];
  assert.equal(firstOrder.discountAmount, 100_000);
  assert.equal(firstOrder.rewardAmount, 80_000);
  assert.equal((db.all('orders')[0] as Row).referredBy, 'معرف آزمایشی');
});

test('۲۵. گزارش پنل معرفی: فهرست، سفارش‌های هر معرف، دفترکل، تاریخچه و مشکوک‌ها', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-report', 'معرف گزارش', '09133334444');
  const cap = (await serverCapture(ctx, created.code))!;
  // خودمعرفی ردشده
  await call(orders.create, ctx, orderArgs({ phone: '09133334444', referralToken: cap.token }));
  // سفارش معتبر
  const valid = (await call(orders.create, ctx, orderArgs({
    phone: '09133335555', referralToken: cap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: valid.id, baseAmount: 200_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: valid.id, paidAmount: 180_000 });

  const details = (await call(admin.referralDetails, ctx, { token: ADMIN_TOKEN })) as {
    referrals: Record<string, unknown>[];
    ledger: Record<string, unknown>[];
    audit: Record<string, unknown>[];
    suspicious: Record<string, unknown>[];
  };
  assert.equal(details.referrals.length, 1);
  assert.equal(details.referrals[0].balance, 18_000);
  assert.equal(details.referrals[0].ordersCount, 1);
  assert.equal(details.referrals[0].paidOrdersCount, 1);
  assert.equal(details.referrals[0].totalPaidAmount, 180_000);
  assert.equal(details.referrals[0].capturesCount, 1);
  assert.equal(details.referrals[0].disabledAt, 0);
  assert.equal(details.referrals[0].suspiciousCount, 1);
  const refOrders = details.referrals[0].orders as Record<string, unknown>[];
  assert.equal(refOrders.length, 1);
  assert.equal(refOrders[0].paymentStatus, 'paid');
  assert.equal(refOrders[0].discountAmount, 20_000);
  assert.equal(refOrders[0].paidAmount, 180_000);
  assert.equal(refOrders[0].rewardAmount, 18_000);
  assert.equal(details.ledger.length, 1);
  assert.equal(details.ledger[0].type, 'reward');
  assert.equal(details.audit.length, 2);
  assert.equal(details.suspicious.length, 1);
  assert.equal(details.suspicious[0].code, created.code);
  assert.equal(db.all('adminAudit').length, 2);
});

test('۲۶. سفارش بدون کد قبلی مانع تخفیف اولین سفارش دارای کد معتبر نمی‌شود', async () => {
  const { ctx, db } = await makeAdminCtx();
  const created = await createReferralCode(ctx, 'client-first', 'معرف', '09129990000');
  const cap = (await serverCapture(ctx, created.code))!;
  const phone = nextPhone();
  // سفارش اول این شماره بدون کد معرفی است.
  const plain = (await call(orders.create, ctx, orderArgs({ phone }))) as { id: string };
  const plainRow = db.all('orders').find((o) => o._id === plain.id)!;
  assert.equal(plainRow.referralId, undefined);
  assert.equal(plainRow.referralEligible, undefined);

  // اولین سفارش دارای کد معتبر از همین شماره واجد شرایط است.
  let codedId = '';
  let secondCodedId = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const coded = (await call(orders.create, ctx, orderArgs({
      phone,
      referralToken: cap.token,
      idea: 'اولین سفارش دارای کد معتبر برای همین شماره',
    }))) as { id: string };
    codedId = coded.id;
  });
  await withNowShift(22 * 60 * 1000, async () => {
    const second = (await call(orders.create, ctx, orderArgs({
      phone,
      referralToken: cap.token,
      idea: 'سفارش دارای کد دوم برای بررسی عدم تکرار تخفیف',
    }))) as { id: string };
    secondCodedId = second.id;
  });
  assert.equal(db.all('orders').find((o) => o._id === codedId)?.referralEligible, true);
  assert.equal(db.all('orders').find((o) => o._id === secondCodedId)?.referralEligible, false);

  // تخفیف و پاداش فقط برای همان اولین سفارش دارای کد اعمال می‌شود.
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: codedId, baseAmount: 1_000_000 });
  const codedRow = db.all('orders').find((o) => o._id === codedId)!;
  assert.equal(codedRow.discountPercent, 10);
  assert.equal(codedRow.discountAmount, 100_000);
  assert.equal(codedRow.payableAmount, 900_000);
  const paid = await call(admin.confirmPayment, ctx, {
    token: ADMIN_TOKEN, id: codedId, paidAmount: 900_000,
  });
  assert.equal((paid as { ok: boolean; reward: number }).reward, 90_000);
  assert.equal(db.all('wallets')[0].balance, 90_000);
});

test('۲۷. مصرف اعتبار فقط برای سفارش با شمارهٔ یکسان با شمارهٔ ثبت‌شدهٔ معرف', async () => {
  const { ctx, db } = await makeAdminCtx();
  const inviterPhone = '09121110000';
  const created = await createReferralCode(ctx, 'client-samephone', 'معرف', inviterPhone);
  const cap = (await serverCapture(ctx, created.code))!;
  const refId = db.all('referrals')[0]._id as string;
  // دوست معرفی‌شده سفارش می‌دهد و پرداخت تأیید می‌شود → اعتبار ۹۰٬۰۰۰
  const friend = (await call(orders.create, ctx, orderArgs({
    phone: '09121110001', referralToken: cap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: friend.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: friend.id, paidAmount: 900_000 });
  assert.equal(db.all('wallets')[0].balance, 90_000);

  // درخواست مستقیم API برای سفارش با شمارهٔ متفاوت مسدود می‌شود.
  const other = (await call(orders.create, ctx, orderArgs({ phone: '09121110002' }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: other.id, baseAmount: 500_000 });
  const blocked = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: other.id, referralId: refId, amount: 10_000,
  });
  assert.equal((blocked as { ok: boolean }).ok, false);
  assert.equal(db.all('wallets')[0].balance, 90_000);
  assert.equal(db.all('wallets')[0].totalUsed, 0);
  assert.equal(db.all('orders').find((o) => o._id === other.id)!.creditUsed, undefined);
  assert.equal(db.all('walletLedger').filter((l) => l.type === 'credit_use').length, 0);

  // سفارش با شمارهٔ یکسان مجاز است (با فاصلهٔ زمانی برای عبور از پنجرهٔ ضدتکرار).
  let sameId = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const same = (await call(orders.create, ctx, orderArgs({ phone: inviterPhone }))) as { id: string };
    sameId = same.id;
  });
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: sameId, baseAmount: 500_000 });
  const allowed = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: sameId, referralId: refId, amount: 10_000,
  });
  assert.equal((allowed as { ok: boolean; payableAmount: number }).ok, true);
  assert.equal((allowed as { payableAmount: number }).payableAmount, 490_000);
  assert.equal(db.all('wallets')[0].balance, 80_000);

  // کد بدون شمارهٔ ثبت‌شده هم برای مصرف اعتبار مجاز نیست.
  const noPhone = await createReferralCode(ctx, 'client-nophone', 'معرف بی‌شماره');
  const noPhoneCap = (await serverCapture(ctx, noPhone.code))!;
  const noPhoneRef = db.all('referrals').find((r) => r.code === noPhone.code)!;
  const friend2 = (await call(orders.create, ctx, orderArgs({
    phone: '09121110003', referralToken: noPhoneCap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: friend2.id, baseAmount: 200_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: friend2.id, paidAmount: 180_000 });
  const noPhoneOrder = (await call(orders.create, ctx, orderArgs({ phone: '09121110004' }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: noPhoneOrder.id, baseAmount: 100_000 });
  const blockedNoPhone = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: noPhoneOrder.id, referralId: noPhoneRef._id, amount: 5_000,
  });
  assert.equal((blockedNoPhone as { ok: boolean }).ok, false);
  const noPhoneWallet = db.all('wallets').find((w) => w.referralId === noPhoneRef._id)!;
  assert.equal(noPhoneWallet.balance, 18_000);
});

test('۲۸. کد قدیمی: تأیید دستی مالکیت توسط مدیر، ثبت تاریخچه و بازیابی آمار بدون داده شخصی', async () => {
  const { ctx, db } = await makeAdminCtx();
  bindClient(ctx);
  const now = Date.now();
  const legacyId = await db.insert('referrals', {
    code: 'LEGACY7',
    inviterName: 'معرف قدیمی',
    inviterPhone: '0912 222 3333',
    createdAt: now - 90 * DAY,
  });
  // سفارش و کیف قدیمی حفظ می‌شوند.
  const orderId = await db.insert('orders', {
    type: 'سایت', idea: 'سفارش قدیمی برای بررسی حفظ داده', budget: 'نامشخص', timeline: 'نامشخص',
    readiness: 'نامشخص', name: 'مشتری محرمانه قدیمی', phone: '09122224444', telegramId: '@old',
    channel: 'تلگرام', contact: '@old', preferredTime: '', like: '',
    referralCode: 'LEGACY7', referredBy: 'معرف قدیمی', referralId: legacyId,
    baseAmount: 1_000_000, discountPercent: 10, discountAmount: 100_000, payableAmount: 900_000,
    paidAmount: 900_000, paymentStatus: 'paid', rewardAmount: 90_000, rewardStatus: 'issued',
    status: 'done', createdAt: now - 80 * DAY,
  });
  await db.insert('wallets', {
    referralId: legacyId, balance: 90_000, debt: 0, totalEarned: 90_000, totalUsed: 0, updatedAt: now,
  });

  // قبل از تأیید مدیر، آمار با هر کلیدی برنمی‌گردد.
  assert.equal(await call(referrals.myStats, ctx, { code: 'LEGACY7', ownerToken: 'q'.repeat(48) }), null);
  const claimBefore = await clientRef.claimLegacyReferral('LEGACY7', 'q'.repeat(48));
  assert.equal(claimBefore.ok, false);
  assert.equal(clientRef.getMyReferral(), null);

  // فقط مدیر با نشست معتبر می‌تواند تأیید کند.
  await assert.rejects(() =>
    call(admin.verifyLegacyOwnership, ctx, {
      token: 'z'.repeat(48), referralId: legacyId, note: 'تماس تلفنی',
    }),
  );
  // دلیل تأیید لازم است.
  const noNote = await call(admin.verifyLegacyOwnership, ctx, {
    token: ADMIN_TOKEN, referralId: legacyId, note: '',
  });
  assert.equal((noNote as { ok: boolean }).ok, false);

  const verified = await call(admin.verifyLegacyOwnership, ctx, {
    token: ADMIN_TOKEN, referralId: legacyId, note: 'تماس تلفنی و تطبیق نام',
  });
  assert.equal((verified as { ok: boolean }).ok, true);
  const ownerToken = (verified as { ownerToken: string }).ownerToken;
  assert.ok(ownerToken.length >= 32);

  const refRow = db.all('referrals').find((r) => r._id === legacyId)!;
  assert.ok(refRow.ownerTokenHash);
  assert.notEqual(refRow.ownerTokenHash, ownerToken);
  assert.ok((refRow.ownershipVerifiedAt as number) > 0);
  assert.equal(refRow.ownershipNote, 'تماس تلفنی و تطبیق نام');
  // کلید خام در هیچ رکوردی ذخیره نمی‌شود.
  assert.equal(JSON.stringify(db.all('referrals')).includes(ownerToken), false);
  assert.equal(JSON.stringify(db.all('adminAudit')).includes(ownerToken), false);
  // تاریخچهٔ اقدام ثبت شد و داده شخصی مشتری در آن نیست.
  const audit = db.all('adminAudit').find((a) => a.action === 'verifyLegacyOwnership')!;
  assert.ok(audit);
  assert.ok(String(audit.details).includes('LEGACY7'));
  assert.ok(String(audit.details).includes('تماس تلفنی'));
  assert.equal(String(audit.details).includes('09122224444'), false);
  assert.equal(String(audit.details).includes('مشتری محرمانه'), false);
  // تأیید دوباره ممکن نیست.
  const again = await call(admin.verifyLegacyOwnership, ctx, {
    token: ADMIN_TOKEN, referralId: legacyId, note: 'تأیید دوباره',
  });
  assert.equal((again as { ok: boolean }).ok, false);

  // بازیابی آمار با کلید درست، بدون افشای اطلاعات شخصی مشتری.
  const claim = await clientRef.claimLegacyReferral('legacy7', ownerToken);
  assert.equal(claim.ok, true);
  assert.equal(claim.stats?.code, 'LEGACY7');
  assert.equal(claim.stats?.balance, 90_000);
  assert.equal(clientRef.getMyReferral()?.code, 'LEGACY7');
  const statsText = JSON.stringify(claim.stats);
  assert.equal(statsText.includes('09122224444'), false);
  assert.equal(statsText.includes('مشتری محرمانه'), false);
  const wrongClaim = await clientRef.claimLegacyReferral('LEGACY7', 'w'.repeat(48));
  assert.equal(wrongClaim.ok, false);

  // سفارش و کیف قدیمی دست‌نخورده مانده‌اند.
  const oldOrder = db.all('orders').find((o) => o._id === orderId)!;
  assert.equal(oldOrder.paidAmount, 900_000);
  assert.equal(oldOrder.referralId, legacyId);
  assert.equal(oldOrder.name, 'مشتری محرمانه قدیمی');
  assert.equal(db.all('wallets')[0].balance, 90_000);
  assert.equal(db.all('wallets')[0].totalEarned, 90_000);
  // پنل تأیید مالکیت و سفارش‌های قدیمی را نشان می‌دهد.
  const details = (await call(admin.referralDetails, ctx, { token: ADMIN_TOKEN })) as {
    referrals: Record<string, unknown>[];
    audit: Record<string, unknown>[];
  };
  const listed = details.referrals[0];
  assert.equal(listed.hasOwnerKey, true);
  assert.ok((listed.ownershipVerifiedAt as number) > 0);
  assert.equal((listed.orders as Record<string, unknown>[])[0].paidAmount, 900_000);
  assert.ok(details.audit.some((a) => a.action === 'verifyLegacyOwnership'));
});

test('۲۹. غیرفعال‌سازی نرم کد: حفظ داده‌ها، توقف بازدید/انتساب/مصرف اعتبار و فعال‌سازی دوباره', async () => {
  const { ctx, db } = await makeAdminCtx();
  bindClient(ctx);
  const inviterPhone = '09125550000';
  const created = await createReferralCode(ctx, 'client-disable', 'معرف قابل غیرفعال‌سازی', inviterPhone);
  const refId = db.all('referrals')[0]._id as string;
  const cap = (await serverCapture(ctx, created.code))!;
  // یک سفارش دوست و پاداش واقعی تا کیف اعتبار ساخته شود.
  const friend = (await call(orders.create, ctx, orderArgs({
    phone: '09125550001', referralToken: cap.token,
  }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: friend.id, baseAmount: 1_000_000 });
  await call(admin.confirmPayment, ctx, { token: ADMIN_TOKEN, id: friend.id, paidAmount: 900_000 });
  assert.equal(db.all('wallets')[0].balance, 90_000);

  // بدون دلیل یا بدون نشست مجاز، غیرفعال‌سازی انجام نمی‌شود.
  const noNote = await call(admin.setReferralDisabled, ctx, {
    token: ADMIN_TOKEN, referralId: refId, disabled: true, note: '',
  });
  assert.equal((noNote as { ok: boolean }).ok, false);
  await assert.rejects(() =>
    call(admin.setReferralDisabled, ctx, {
      token: 'z'.repeat(48), referralId: refId, disabled: true, note: 'تست دسترسی',
    }),
  );

  const off = await call(admin.setReferralDisabled, ctx, {
    token: ADMIN_TOKEN, referralId: refId, disabled: true, note: 'کد آزمایشی مدیر',
  });
  assert.equal((off as { ok: boolean }).ok, true);
  const refRow = db.all('referrals').find((r) => r._id === refId)!;
  assert.ok((refRow.disabledAt as number) > 0);
  assert.equal(refRow.disabledReason, 'کد آزمایشی مدیر');
  // رکورد کد، بازدید قبلی، سفارش و کیف اعتبار دست‌نخورده می‌مانند.
  assert.equal(db.all('referralCaptures').length, 1);
  assert.equal(db.all('orders').find((o) => o._id === friend.id)!.paymentStatus, 'paid');
  assert.equal(db.all('wallets')[0].balance, 90_000);
  // غیرفعال‌سازی دوباره رد می‌شود.
  const again = await call(admin.setReferralDisabled, ctx, {
    token: ADMIN_TOKEN, referralId: refId, disabled: true, note: 'تکرار',
  });
  assert.equal((again as { ok: boolean }).ok, false);

  // بازدید تازه با کد غیرفعال ساخته نمی‌شود.
  assert.equal(await serverCapture(ctx, created.code), null);
  // سفارش با توکن معتبر قبلی عادی ثبت می‌شود ولی انتساب و تخفیف نمی‌گیرد.
  let disabledOrderId = '';
  await withNowShift(11 * 60 * 1000, async () => {
    const o = (await call(orders.create, ctx, orderArgs({
      phone: '09125550002', referralToken: cap.token,
      idea: 'سفارش تازه با کد غیرفعال نباید انتساب بگیرد',
    }))) as { id: string };
    disabledOrderId = o.id;
  });
  const disabledOrder = db.all('orders').find((o) => o._id === disabledOrderId)!;
  assert.equal(disabledOrder.referralId, undefined);
  assert.equal(disabledOrder.referralEligible, undefined);
  assert.equal(disabledOrder.referralBlocked, 'referral_disabled');
  assert.equal(disabledOrder.blockedReferralCode, created.code);
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: disabledOrderId, baseAmount: 500_000 });
  assert.equal(db.all('orders').find((o) => o._id === disabledOrderId)!.discountAmount, 0);

  // مصرف اعتبار جدید برای کد غیرفعال مسدود است ولی موجودی حفظ می‌شود.
  const samePhoneOrder = (await call(orders.create, ctx, orderArgs({ phone: inviterPhone }))) as { id: string };
  await call(admin.setPricing, ctx, { token: ADMIN_TOKEN, id: samePhoneOrder.id, baseAmount: 500_000 });
  const blockedCredit = await call(admin.applyCredit, ctx, {
    token: ADMIN_TOKEN, id: samePhoneOrder.id, referralId: refId, amount: 10_000,
  });
  assert.equal((blockedCredit as { ok: boolean }).ok, false);
  assert.equal(db.all('wallets')[0].balance, 90_000);
  assert.equal(db.all('walletLedger').filter((l) => l.type === 'credit_use').length, 0);

  // آمار صاحب کد همچنان در دسترس است و سفارش مستردشده هم «پرداخت‌شده» شمرده می‌شود.
  await call(admin.recordRefund, ctx, {
    token: ADMIN_TOKEN, id: friend.id, amount: 100_000, reason: 'استرداد جزئی آزمایشی',
  });
  const stats = await call(referrals.myStats, ctx, {
    code: created.code, ownerToken: created.ownerToken,
  });
  assert.equal((stats as { code: string }).code, created.code);
  assert.equal((stats as { successfulOrders: number }).successfulOrders, 1);
  assert.equal((stats as { referredCount: number }).referredCount, 1);

  // گزارش مدیر: کد غیرفعال، دلیل، تعداد بازدید، مجموع پرداختی و تاریخچه را نشان می‌دهد.
  const details = (await call(admin.referralDetails, ctx, { token: ADMIN_TOKEN })) as {
    referrals: Record<string, unknown>[];
    audit: Record<string, unknown>[];
    suspicious: Record<string, unknown>[];
  };
  const listed = details.referrals.find((r) => r.id === refId)!;
  assert.ok((listed.disabledAt as number) > 0);
  assert.equal(listed.disabledReason, 'کد آزمایشی مدیر');
  assert.equal(listed.capturesCount, 1);
  assert.equal(listed.totalPaidAmount, 900_000);
  assert.ok(details.audit.some((a) => a.action === 'disableReferral'));
  assert.ok(details.suspicious.some((s) => s.reason.includes('غیرفعال')));

  // فعال‌سازی دوباره: بازدید تازه کار می‌کند و اقدام در تاریخچه ثبت می‌شود.
  const on = await call(admin.setReferralDisabled, ctx, {
    token: ADMIN_TOKEN, referralId: refId, disabled: false, note: 'پایان بررسی',
  });
  assert.equal((on as { ok: boolean }).ok, true);
  assert.equal(db.all('referrals').find((r) => r._id === refId)!.disabledAt, undefined);
  const freshCap = await serverCapture(ctx, created.code);
  assert.ok(freshCap && freshCap.token);
  assert.ok(db.all('adminAudit').some((a) => a.action === 'enableReferral'));
});

// ---------- اجرا ----------
let passed = 0;
const failed: { name: string; error: unknown }[] = [];
for (const t of tests) {
  try {
    storage.clear();
    clientRef.__setReferralTestClient(null);
    await t.fn();
    passed += 1;
    console.log(`PASS  ${t.name}`);
  } catch (error) {
    failed.push({ name: t.name, error });
    console.log(`FAIL  ${t.name}`);
    console.error(error);
  }
}
console.log(`\n${passed}/${tests.length} tests passed`);
// پاک‌سازی: تست‌ها فقط از حافظه استفاده کردند؛ داده‌ای در سرور واقعی ساخته نشد.
storage.clear();
clientRef.__setReferralTestClient(null);
if (failed.length > 0) process.exit(1);
