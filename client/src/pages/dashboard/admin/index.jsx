import { useEffect, useState } from "react";
import { MdKeyboardArrowRight } from "react-icons/md";
import { LuUserRound, LuPackageOpen } from "react-icons/lu";
import { IoBarChartOutline } from "react-icons/io5";

import DashboardCard from "../../../components/DashboardCard";
import LineChart from "../../../components/Charts/Admin/LineChart";
import BarChart from "../../../components/Charts/Admin/BarChart";
import DonutChart from "../../../components/Charts/Admin/DonutChart";
import PriceForecastChart from "../../../components/Charts/Admin/PriceForecastChart";

import { fetchDashboard } from "../../../api/dashboard"; // returns JSON from Django

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const payload = await fetchDashboard();
        if (alive) setData(payload);
      } catch (e) {
        if (alive) setErr(e?.message || "Failed to load analytics");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  if (loading) return <div className="p-6">Loading analytics…</div>;
  if (err || !data) return <div className="p-6 text-red-600">{err || "No data"}</div>;

  // Safe destructuring with fallbacks so charts don't crash
  const {
    summary = {},
    sales_trend = [],
    customer_growth = [],
    distribution = [],
    price_forecast = [],
    insights: insightsData = [],
  } = data;

  return (
    <div className="flex flex-col gap-6">
      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DashboardCard
          title="Total Active Users"
          icon={<LuUserRound className="text-6xl text-primaryYellow" />}
          data={summary.total_active_users ?? 0}
        />
        <DashboardCard
          title="Total Sales Today"
          icon={<IoBarChartOutline className="text-6xl text-primaryYellow" />}
          data={summary.total_sales_today ?? 0}
        />
        <DashboardCard
          title="Total Egg Trays"
          icon={<LuPackageOpen className="text-6xl text-primaryYellow" />}
          data={summary.total_egg_trays ?? 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sales Trend */}
        <div className="col-span-3 p-6 rounded-lg border border-gray-200 shadow-lg w-full">
          <LineChart data={sales_trend} />
        </div>

        {/* Insights */}
        <div className="col-span-1 flex flex-col gap-4 p-6 rounded-lg border border-gray-200 shadow-lg h-full">
          <div className="text-primaryYellow flex flex-col gap-2 leading-tight">
            <h1 className="text-2xl font-bold">View Insights</h1>
            <p className="text-gray-400">There are more to view</p>
          </div>

          {insightsData.slice(0, 3).map((it) => (
            <div
              key={it.id ?? it.title}
              className="relative bg-softPrimaryYelllow p-4 rounded-xl cursor-pointer text-xs flex items-center"
            >
              {it.title}
              <MdKeyboardArrowRight className="absolute top-3 right-3 w-8 h-8" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Customer Growth */}
        <div className="col-span-3 p-6 rounded-lg border border-gray-200 shadow-lg w-full">
          {/* Convert {month, value} to {label, value} if your BarChart expects that */}
          <BarChart data={customer_growth.map((m) => ({ label: m.month, value: m.value }))} />
        </div>

        {/* Donut Breakdown */}
        <div className="col-span-1 flex flex-col gap-4 p-6 rounded-lg border border-gray-200 shadow-lg h-full">
          <DonutChart data={distribution} />
        </div>

        {/* Price Forecast */}
        <div className="col-span-4 p-6 rounded-lg border border-gray-200 shadow-lg w-full">
          <PriceForecastChart data={price_forecast} />
        </div>
      </div>
    </div>
  );
}
