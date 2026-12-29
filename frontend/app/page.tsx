"use client";

import { useEffect, useState } from "react";

type Site = {
  name: string;
  location: string;
  workers: number;
  compliance: number;
  violations: number;
  cameras: number;
  totalCameras: number;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const alerts = [
  { type: "PPE Violation", time: "10:42 AM", level: "High" },
  { type: "No Safety Helmet", time: "10:18 AM", level: "Medium" },
  { type: "Restricted Zone Entry", time: "09:55 AM", level: "High" },
  { type: "Safety Vest Missing", time: "09:30 AM", level: "Low" },
];

export default function Home() {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<string>("Guest");

  const fetchSites = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/sites/overview`);
      if (!res.ok) {
        throw new Error(`Failed to load site data (HTTP ${res.status})`);
      }
      const data: Site[] = await res.json();
      setSites(data);
      setSelectedSite(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to connect to Safe-Site AI server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!email.includes("@")) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters long.");
      return;
    }

    try {
      if (authMode === "register") {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.detail || "Registration failed.");
          return;
        }
        setAuthSuccess(`Account registered for ${data.email}. You can now log in.`);
      } else {
        const formBody = new URLSearchParams({ username: email, password });
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formBody,
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.detail || "Invalid email or password.");
          return;
        }
        setLoggedInUser(email);
        setAuthSuccess(`Welcome back! Logged in as ${email}`);
      }
    } catch {
      setAuthError("Network error: Could not reach authentication server.");
    }
  };

  const site = sites[selectedSite];

  const stats = site
    ? [
        { title: "Total Workers", value: site.workers, icon: "👷", detail: "Workers on site" },
        { title: "PPE Compliance", value: `${site.compliance}%`, icon: "🛡️", detail: "Safety compliance rate" },
        { title: "Active Violations", value: site.violations, icon: "⚠️", detail: "Require attention" },
        { title: "Cameras Online", value: `${site.cameras}/${site.totalCameras}`, icon: "📹", detail: "Active monitoring cameras" },
      ]
    : [];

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
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setAuthSuccess(null);
                setAuthOpen(true);
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Account / Login
            </button>
            <span className="text-xl">🔔</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              {loggedInUser.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold">{loggedInUser}</p>
              <p className="text-xs text-slate-500">Project Manager</p>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-10">
          {loading && (
            <div role="status" className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
              <p className="text-base font-semibold text-slate-700">Loading site overview data...</p>
              <p className="mt-1 text-sm text-slate-500">Fetching live metrics from Safe-Site AI backend</p>
            </div>
          )}

          {!loading && error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="text-lg font-bold text-red-700">Unable to load site data</p>
              <p className="mt-1 text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={fetchSites}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Retry Connection
              </button>
            </div>
          )}

          {!loading && !error && sites.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <p className="text-lg font-bold text-slate-700">No construction sites found</p>
              <p className="mt-1 text-sm text-slate-500">Add a construction site in Site Management to begin monitoring.</p>
            </div>
          )}

          {!loading && !error && site && (
            <>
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
                    <p className="mt-1 text-sm text-slate-500">📍 <span>{site.location}</span></p>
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

            </>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">Safe-Site AI · Site Overview</p>
        </div>
      </section>

      {authOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4">
          <form noValidate onSubmit={handleAuthSubmit} className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold">{authMode === "login" ? "Sign in" : "Create account"}</h3>

            <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />

            <label htmlFor="password" className="mb-1 block text-sm font-semibold">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />

            {authError && <p role="alert" className="mb-3 text-sm text-red-600">{authError}</p>}
            {authSuccess && <p role="status" className="mb-3 text-sm text-emerald-700">{authSuccess}</p>}

            <button type="submit" className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white">
              {authMode === "login" ? "Login" : "Register"}
            </button>
            <div className="mt-3 flex justify-between text-xs text-slate-600">
              <button type="button" onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError(null);
                setAuthSuccess(null);
              }}>
                {authMode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
              </button>
              <button type="button" onClick={() => setAuthOpen(false)}>Close</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}