export type Dashboard = {
  summary: { total_active_users: number; total_sales_today: number; total_egg_trays: number };
  sales_trend: { date: string; value: number }[];
  customer_growth: { month: string; value: number }[];
  distribution: { label: string; value: number }[];
  price_forecast: { date: string; price_per_egg: number }[];
  insights: { id: number; title: string }[];
};

export async function fetchDashboard(): Promise<Dashboard> {
  const res = await fetch('/api/analytics/dashboard');
  console.log('GET /api/analytics/dashboard →', res.status);

  if (!res.ok) throw new Error(`Failed to load analytics (${res.status})`);
  return await res.json() as Dashboard;
}
