import { randomUUID } from "node:crypto";

const expectedProjectRef = process.env.PD_DEV_PROJECT_REF;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const databaseUrl = process.env.PD_TEST_DATABASE_URL;

if (process.env.PD_DATABASE_ENV !== "dev") {
  throw new Error("Refusing to run: set PD_DATABASE_ENV=dev only after confirming this is the development project.");
}
if (!expectedProjectRef || !supabaseUrl || !databaseUrl) {
  throw new Error("Set PD_DEV_PROJECT_REF, NEXT_PUBLIC_SUPABASE_URL and PD_TEST_DATABASE_URL for the dev project.");
}
if (new URL(supabaseUrl).hostname.split(".")[0] !== expectedProjectRef) {
  throw new Error("Supabase URL does not match PD_DEV_PROJECT_REF.");
}
const database = new URL(databaseUrl);
if (!database.hostname.includes("pooler.supabase.com") || !database.username.endsWith(`.${expectedProjectRef}`)) {
  throw new Error("The test database must use the matching Supabase session pooler for the dev project.");
}

process.env.DATABASE_URL = databaseUrl;

const { prisma } = await import("../src/lib/prisma");
const { markOrderPaid } = await import("../src/lib/orders");
const { nextReceiptNumber } = await import("../src/lib/receipts");

const runId = randomUUID();
const references: string[] = [];
const walkInOrderIds: string[] = [];
let promoId: string | undefined;

async function inBatches<T, R>(items: T[], concurrency: number, action: (item: T) => Promise<R>) {
  const results: R[] = [];
  for (let index = 0; index < items.length; index += concurrency) {
    results.push(...await Promise.all(items.slice(index, index + concurrency).map(action)));
  }
  return results;
}

async function main() {
  const promo = await prisma.promo.create({
    data: { code: `CONCURRENCY-${runId.slice(0, 12)}`.toUpperCase(), type: "FIXED", value: 1 },
  });
  promoId = promo.id;

  const firstRef = `PSK_TEST_${runId}_1`;
  references.push(firstRef);
  const firstOrder = await prisma.order.create({
    data: {
      source: "WEBSITE",
      status: "PENDING",
      subtotal: 100,
      discount: 0,
      total: 100,
      paystackRef: firstRef,
      promoId: promo.id,
    },
  });
  const verify = async () => ({ status: "success", currency: "NGN", amount: 100 });
  const now = () => new Date();
  const scheduleAfter = () => undefined;
  await inBatches(Array.from({ length: 8 }, () => firstRef), 2, (reference) =>
    markOrderPaid(reference, { verify, now, scheduleAfter }),
  );

  const claimed = await prisma.order.findUnique({ where: { id: firstOrder.id }, select: { status: true, receiptNo: true } });
  const promoAfter = await prisma.promo.findUnique({ where: { id: promo.id }, select: { usedCount: true } });
  if (claimed?.status !== "PAID" || !claimed.receiptNo) throw new Error("Concurrent payment did not produce one paid receipt.");
  if (promoAfter?.usedCount !== promo.usedCount + 1) throw new Error("Promo usage was not incremented exactly once.");

  const websiteRefs = Array.from({ length: 6 }, (_, index) => `PSK_TEST_${runId}_${index + 2}`);
  references.push(...websiteRefs);
  const websiteOrders = await prisma.order.createMany({
    data: websiteRefs.map((paystackRef) => ({
      source: "WEBSITE" as const,
      status: "PENDING" as const,
      subtotal: 100,
      discount: 0,
      total: 100,
      paystackRef,
    })),
  });
  if (websiteOrders.count !== websiteRefs.length) throw new Error("Could not create concurrent website test orders.");
  const createdWebsiteOrders = await prisma.order.findMany({
    where: { paystackRef: { in: websiteRefs } },
    select: { id: true },
  });
  const websiteIds = createdWebsiteOrders.map((order) => order.id);

  const walkIns = await inBatches(Array.from({ length: 4 }, (_, index) => index), 2, () =>
    prisma.$transaction(async (tx) => {
      const nowDate = new Date();
      const receiptNo = await nextReceiptNumber(tx, nowDate);
      return tx.order.create({
        data: {
          source: "WALK_IN",
          status: "PAID",
          receiptNo,
          subtotal: 100,
          discount: 0,
          total: 100,
          amountPaid: 100,
          paymentMethod: "CASH",
          paidAt: nowDate,
        },
        select: { id: true, receiptNo: true },
      });
    }),
  );
  walkInOrderIds.push(...walkIns.map((order) => order.id));

  await inBatches(websiteRefs, 2, (reference) =>
    markOrderPaid(reference, { verify, now, scheduleAfter }),
  );
  const paidWebsite = await prisma.order.findMany({
    where: { id: { in: websiteIds } },
    select: { id: true, receiptNo: true, status: true },
  });
  const allReceiptNumbers = [
    claimed.receiptNo,
    ...paidWebsite.map((order) => order.receiptNo),
    ...walkIns.map((order) => order.receiptNo),
  ];
  if (paidWebsite.some((order) => order.status !== "PAID")) throw new Error("A concurrent website order was not paid.");
  if (allReceiptNumbers.some((receiptNo) => !receiptNo)) throw new Error("A concurrent order did not get a receipt number.");
  const numericValues = allReceiptNumbers
    .map((receiptNo) => Number(receiptNo!.split("-").at(-1)))
    .sort((a, b) => a - b);
  if (new Set(numericValues).size !== allReceiptNumbers.length) throw new Error("Concurrent receipts contain duplicates.");
  if (numericValues.some((value, index) => index > 0 && value !== numericValues[index - 1] + 1)) {
    throw new Error("Concurrent receipt values are not contiguous; ensure no other sales are writing to dev.");
  }

  process.stdout.write(`Concurrency checks passed: one payment claim/promo increment; ${allReceiptNumbers.length} unique contiguous receipts.\n`);
}

try {
  await main();
} finally {
  try {
    if (references.length) await prisma.order.deleteMany({ where: { paystackRef: { in: references } } });
    if (walkInOrderIds.length) await prisma.order.deleteMany({ where: { id: { in: walkInOrderIds } } });
    if (promoId) await prisma.promo.delete({ where: { id: promoId } });
  } finally {
    await prisma.$disconnect();
  }
}
