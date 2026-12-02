export type RevenueOrder = {
  status: string;
  total: number;
  deliveryFee: number;
  deliveryFeePaid: boolean;
};

const revenueStatuses = new Set(["PAID", "PACKED", "SHIPPED", "DELIVERED"]);

export function calculateRevenue(orders: RevenueOrder[]) {
  const qualifying = orders.filter((order) => revenueStatuses.has(order.status));
  const revenue = qualifying.reduce((sum, order) => sum + order.total + (order.deliveryFeePaid ? order.deliveryFee : 0), 0);
  return {
    revenue,
    orders: qualifying.length,
    averageOrderValue: qualifying.length === 0 ? 0 : Math.round(revenue / qualifying.length),
  };
}

export function getLagosDateRange(
  preset: "today" | "7d" | "30d" | "month" | "custom",
  now = new Date(),
  from?: string,
  to?: string,
) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  let startKey = today;
  let endKey = today;
  if (preset === "7d" || preset === "30d") {
    const days = preset === "7d" ? 6 : 29;
    const [year, month, day] = today.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day - days));
    startKey = date.toISOString().slice(0, 10);
  } else if (preset === "month") {
    startKey = `${today.slice(0, 7)}-01`;
  } else if (preset === "custom" && from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to) {
    startKey = from;
    endKey = to;
  }
  const start = new Date(`${startKey}T00:00:00+01:00`);
  const endDay = new Date(`${endKey}T00:00:00+01:00`);
  endDay.setUTCDate(endDay.getUTCDate() + 1);
  return { start, end: endDay, startKey, endKey };
}
