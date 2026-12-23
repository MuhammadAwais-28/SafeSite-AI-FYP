
"use client";

import { useState } from "react";

type Site = {
  name: string;
  location: string;
  workers: number;
  compliance: number;
  violations: number;
  cameras: number;
  totalCameras: number;
};

const sites: Site[] = [
  {
    name: "Construction Site A",
    location: "Lahore, Pakistan",
    workers: 124,
    compliance: 94,
    violations: 8,
    cameras: 12,
    totalCameras: 14,
  },
  {
    name: "Construction Site B",
    location: "Islamabad, Pakistan",
    workers: 86,
    compliance: 89,
    violations: 12,
    cameras: 8,
    totalCameras: 10,
  },
  {
    name: "Construction Site C",
    location: "Karachi, Pakistan",
    workers: 102,
    compliance: 97,
    violations: 3,
    cameras: 15,
    totalCameras: 15,
  },
];

const alerts = [
  { type: "PPE Violation", site: "Construction Site A", time: "10:42 AM", level: "High" },
  { type: "No Safety Helmet", site: "Construction Site A", time: "10:18 AM", level: "Medium" },
  { type: "Restricted Zone Entry", site: "Construction Site A", time: "09:55 AM", level: "High" },
  { type: "Safety Vest Missing", site: "Construction Site A", time: "09:30 AM", level: "Low" },
];

export default function Home() {
  const [selectedSite, setSelectedSite] = useState(0);
  const site = sites[selectedSite];

  const stats = [
    { title: "Total Workers", value: site.workers, icon: "👷", detail: "Workers on site" },
    { title: "PPE Compliance", value: `${site.compliance}%`, icon: "🛡️", detail: "Safety compliance rate" },
    { title: "Active Violations", value: site.violations, icon: "⚠️", detail: "Require attention" },
    { title: "Cameras Online", value: `${site.cameras}/${site.totalCameras}`, icon: "📹", detail: "Active monitoring cameras" },
  ];

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-800">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-[#10243a] p-6 text-white md:flex">
        <div className="mb-12 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-xl">S</div>
          <div>
            <h1 className="text-xl font-bold">Safe-Site AI</h1>
            <p className="text-xs text-slate-400">Workplace Safety</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Main Menu</p>
        <nav className="space-y-2">
          <div className="rounded-lg bg-emerald-500/20 px-4 py-3 font-medium text-emerald-300">
            ▦ &nbsp; Site Overview
          </div>
          <div className="rounded-lg px-4 py-3 text-slate-300">▣ &nbsp; Dashboard</div>
          <div className="rounded-lg px-4 py-3 text-slate-300">⌂ &nbsp; Site Management</div>
          <div className="rounded-lg px-4 py-3 text-slate-300">⚠ &nbsp; Violations</div>
          <div className="rounded-lg px-4 py-3 text-slate-300">▤ &nbsp; Safety Reports</div>
        </nav>

        <div className="mt-auto rounded-xl bg-white/10 p-4">
          <p className="text-sm font-semibold">Safe-Site AI</p>
          <p className="mt-1 text-xs text-slate-400">AI-powered safety monitoring</p>
        </div>
      </aside>

      <section className="md:ml-64">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 md:px-10">
          <div>
            <h2 className="text-xl font-bold">Site Overview</h2>
            <p className="text-sm text-slate-500">Monitor and manage your construction sites.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xl">🔔</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">A</div>
            <div>
              <p className="text-sm font-semibold">Aimen Zahid</p>
              <p className="text-xs text-slate-500">Project Manager</p>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold">Welcome back!</h3>
              <p className="mt-1 text-sm text-slate-500">Here is your workplace safety summary.</p>
            </div>
            <div>
              <label htmlFor="site" className="mb-2 block text-sm font-semibold">Select Site</label>
              <select
                id="site"
                value={selectedSite}
                onChange={(e) => setSelectedSite(Number(e.target.value))}
                className="min-w-64 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
              >
                {sites.map((item, index) => (
                  <option key={item.name} value={index}>{item.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Currently viewing</p>
                <h3 className="mt-1 text-lg font-bold">{site.name}</h3>
                <p className="mt-1 text-sm text-slate-500">📍 {site.location}</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
                ● Monitoring Active
              </span>
            </div>
          </div>

          <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <h3 className="mt-4 text-3xl font-bold">{stat.value}</h3>
                <p className="mt-2 text-xs text-slate-500">{stat.detail}</p>
              </div>
            ))}
          </div>

          <div className="mb-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">PPE Compliance</h3>
              <p className="mt-1 text-sm text-slate-500">Overall safety compliance at this site</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-4xl font-bold">{site.compliance}%</span>
                <span className="text-sm font-medium text-emerald-600">Compliance rate</span>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${site.compliance}%` }} />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold">Camera Status</h3>
              <p className="mt-1 text-sm text-slate-500">Live monitoring availability</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-4xl font-bold">{site.cameras}<span className="text-xl text-slate-400">/{site.totalCameras}</span></span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700">● Online</span>
              </div>
              <p className="mt-4 text-sm text-slate-500">{site.totalCameras - site.cameras} cameras offline</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-6">
              <div>
                <h3 className="font-bold">Recent Safety Alerts</h3>
                <p className="mt-1 text-sm text-slate-500">Latest detected safety issues</p>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium">{site.violations} active violations</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Alert</th>
                    <th className="px-6 py-4">Site</th>
                    <th className="px-6 py-4">Time</th>
                    <th className="px-6 py-4">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alert, index) => (
                    <tr key={index} className="border-t border-slate-100">
                      <td className="px-6 py-4 font-medium">{alert.type}</td>
                      <td className="px-6 py-4 text-slate-500">{site.name}</td>
                      <td className="px-6 py-4 text-slate-500">{alert.time}</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          alert.level === "High" ? "bg-red-100 text-red-700" :
                          alert.level === "Medium" ? "bg-amber-100 text-amber-700" :
                          "bg-blue-100 text-blue-700"
                        }`}>{alert.level}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            Safe-Site AI · Site Overview · Demo data for initial UI
          </p>
        </div>
      </section>
    </main>
  );
}
