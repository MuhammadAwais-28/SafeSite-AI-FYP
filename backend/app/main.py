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
  const [loggedInUser, setLoggedInUser] = useState<string>("Aimen Zahid");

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
          body: JSON.stringify({ email, password, role: "admin" }),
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
                    <p className="mt-1 text-sm text-slate-500">📍 {site.location}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
                    ● Monitoring Active
                  </span>
                </div>
              </div>

