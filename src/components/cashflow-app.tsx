"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Float, MeshDistortMaterial } from "@react-three/drei";
import {
  ArrowUpRight,
  BarChart3,
  CreditCard,
  LogOut,
  Moon,
  Pencil,
  PieChart,
  Plus,
  Sun,
  TrendingUp,
  Trash2,
  Wallet,
  Zap,
  Shield,
  Smartphone,
  Globe,
} from "lucide-react";
import { format } from "date-fns";
import { useTheme } from "next-themes";
import { useLiveQuery } from "dexie-react-hooks";
import { useAuth } from "@/providers/auth-provider";
import { hasFirebaseConfig } from "@/lib/firebase";
import { localDb } from "@/lib/local-db";
import { EXPENSE_CATEGORIES, type Expense } from "@/lib/types";
import { expenseSchema, type ExpenseFormValues } from "@/lib/validation";
import {
  createExpense,
  fetchExpenses,
  removeExpense,
  syncPendingActions,
  updateExpense,
} from "@/lib/expense-service";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
);

const chartColors = [
  "#6366f1",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#f97316",
  "#14b8a6",
  "#f43f5e",
  "#64748b",
];

const categoryIcons: Record<string, string> = {
  Food: "🍔",
  Transport: "🚗",
  Rent: "🏠",
  Utilities: "⚡",
  Mobile: "📱",
  "Bkash/Nagad": "💸",
  Healthcare: "🏥",
  Education: "📚",
  Shopping: "🛍️",
  Other: "📦",
};

/* ========== ANIMATED BACKGROUND ========== */
function AnimatedBackground() {
  return <div className="animated-bg" />;
}

/* ========== THEME TOGGLE ========== */
function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="glass-btn"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

/* ========== 3D HERO SCENE (Auth Page) ========== */
function Hero3DScene() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color="#6366f1" />
      <pointLight position={[-5, -5, 3]} intensity={0.8} color="#06b6d4" />
      <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
        <mesh>
          <icosahedronGeometry args={[1.5, 1]} />
          <MeshDistortMaterial
            color="#6366f1"
            metalness={0.7}
            roughness={0.2}
            distort={0.3}
            speed={3}
          />
        </mesh>
      </Float>
      <Float speed={1.5} rotationIntensity={2} floatIntensity={1.5}>
        <mesh position={[2.5, -1, -1]}>
          <torusGeometry args={[0.5, 0.2, 16, 32]} />
          <MeshDistortMaterial
            color="#06b6d4"
            metalness={0.6}
            roughness={0.3}
            distort={0.2}
            speed={2}
          />
        </mesh>
      </Float>
      <Float speed={1.8} rotationIntensity={1} floatIntensity={2.5}>
        <mesh position={[-2.2, 1.5, -0.5]}>
          <octahedronGeometry args={[0.6, 0]} />
          <MeshDistortMaterial
            color="#ec4899"
            metalness={0.5}
            roughness={0.4}
            distort={0.15}
            speed={4}
          />
        </mesh>
      </Float>
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1} />
    </Canvas>
  );
}

/* ========== 3D DASHBOARD VISUAL ========== */
function Dashboard3D({ expenses }: { expenses: Expense[] }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const scale = Math.min(0.5 + total / 20000, 2);

  return (
    <div className="glass-card canvas-3d overflow-hidden">
      <Canvas camera={{ position: [0, 3, 8], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 10, 5]} intensity={1.5} color="#6366f1" />
        <pointLight position={[-5, -2, 3]} intensity={0.8} color="#06b6d4" />
        <spotLight position={[0, 10, 0]} intensity={0.6} angle={0.3} color="#818cf8" />

        <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
          <mesh scale={scale}>
            <torusKnotGeometry args={[1.2, 0.4, 128, 32]} />
            <MeshDistortMaterial
              color="#6366f1"
              metalness={0.8}
              roughness={0.15}
              distort={0.15}
              speed={2}
            />
          </mesh>
        </Float>

        {expenses.slice(0, 5).map((e, i) => {
          const angle = (i / 5) * Math.PI * 2;
          const radius = 3;
          return (
            <Float key={e.id} speed={1 + i * 0.3} floatIntensity={1}>
              <mesh position={[Math.cos(angle) * radius, Math.sin(i) * 0.5, Math.sin(angle) * radius]}>
                <sphereGeometry args={[0.2 + (e.amount / 10000) * 0.3, 16, 16]} />
                <meshStandardMaterial
                  color={chartColors[i % chartColors.length]}
                  metalness={0.6}
                  roughness={0.3}
                  emissive={chartColors[i % chartColors.length]}
                  emissiveIntensity={0.15}
                />
              </mesh>
            </Float>
          );
        })}

        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.5} />
      </Canvas>
    </div>
  );
}

/* ========== AUTH PANEL ========== */
function AuthPanel() {
  const { login, register, loginWithGoogle } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register: bind,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<{ email: string; password: string }>();

  return (
    <div className="auth-container">
      {/* Hero Side */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div style={{ width: "300px", height: "300px", margin: "0 auto" }}>
            <Hero3DScene />
          </div>
          <h2>Track Every Taka, Effortlessly</h2>
          <p>
            Smart expense tracking built for Bangladesh. Sync across devices,
            analyze trends, and take control of your finances.
          </p>
          <div className="feature-grid">
            <div className="feature-item">
              <Shield size={24} />
              <span className="feature-label">Secure</span>
            </div>
            <div className="feature-item">
              <Smartphone size={24} />
              <span className="feature-label">PWA Ready</span>
            </div>
            <div className="feature-item">
              <Globe size={24} />
              <span className="feature-label">Cloud Sync</span>
            </div>
            <div className="feature-item">
              <Zap size={24} />
              <span className="feature-label">Offline First</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="auth-form-side">
        <div className="auth-card animate-in">
          <div className="glass-card-static p-7">
            <h1>Cashflow360</h1>
            <p className="subtitle">
              {isRegister ? "Create your free account" : "Welcome back! Sign in to continue"}
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={handleSubmit(async (v) => {
                setError(null);
                try {
                  if (isRegister) await register(v.email, v.password);
                  else await login(v.email, v.password);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Authentication failed");
                }
              })}
            >
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  {...bind("email")}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="input"
                  type="password"
                  placeholder="Enter your password"
                  {...bind("password")}
                  minLength={8}
                  required
                />
              </div>
              <button className="btn-primary w-full" disabled={isSubmitting}>
                {isSubmitting ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
              </button>
            </form>

            <div className="auth-divider">or</div>

            <button
              className="btn-google"
              onClick={() => {
                setError(null);
                loginWithGoogle().catch((e) =>
                  setError(e instanceof Error ? e.message : "Google sign in failed")
                );
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="mt-5 text-center">
              <button
                className="text-sm font-medium hover:underline"
                style={{ color: "var(--primary)" }}
                onClick={() => setIsRegister((v) => !v)}
              >
                {isRegister ? "Already have an account? Sign in" : "Don't have an account? Create one"}
              </button>
            </div>

            {error && (
              <div
                className="mt-3 rounded-xl p-3 text-sm"
                style={{ background: "rgba(244, 63, 94, 0.1)", color: "var(--danger)" }}
              >
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========== STAT CARD ========== */
function StatCard({
  label,
  value,
  icon,
  variant,
  delay,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  variant: string;
  delay: string;
}) {
  return (
    <div className={`glass-card stat-card ${variant} p-4 animate-in ${delay}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="stat-icon">{icon}</div>
        <ArrowUpRight size={14} style={{ color: "var(--text-secondary)" }} />
      </div>
      <p className="stat-label">{label}</p>
      <h2 className="stat-value">{value}</h2>
    </div>
  );
}

/* ========== MAIN APP ========== */
export function CashflowApp() {
  const { user, loading, logout } = useAuth();
  const [syncState, setSyncState] = useState("Idle");
  const [editingId, setEditingId] = useState<string | null>(null);
  const expenses = useLiveQuery(
    () => localDb.expenses.orderBy("date").reverse().toArray(),
    [],
  );

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: 0,
      category: "Food",
      description: "",
      date: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (!user) return;
    fetchExpenses(user.uid).catch(() => setSyncState("Sync failed"));
    const goSync = async () => {
      try {
        setSyncState("Syncing...");
        await syncPendingActions(user.uid);
        await fetchExpenses(user.uid);
        setSyncState("Synced");
      } catch {
        setSyncState("Sync failed");
      }
    };
    window.addEventListener("online", goSync);
    return () => window.removeEventListener("online", goSync);
  }, [user]);

  const stats = useMemo(() => {
    const list = expenses ?? [];
    const total = list.reduce((sum, e) => sum + e.amount, 0);
    const categoryMap = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, 0]));
    for (const e of list) categoryMap[e.category] += e.amount;
    const monthMap = new Map<string, number>();
    for (const e of list) {
      const month = e.date.slice(0, 7);
      monthMap.set(month, (monthMap.get(month) ?? 0) + e.amount);
    }
    const topCategory = EXPENSE_CATEGORIES.reduce((a, b) =>
      categoryMap[a] >= categoryMap[b] ? a : b,
    );
    const avg = list.length > 0 ? total / list.length : 0;
    return { total, categoryMap, monthMap, list, topCategory, avg };
  }, [expenses]);

  /* Firebase Not Configured */
  if (!hasFirebaseConfig) {
    return (
      <>
        <AnimatedBackground />
        <main className="center-screen p-4">
          <section className="glass-card max-w-lg p-8 text-center animate-in">
            <div className="mx-auto mb-4 h-16 w-16 rounded-2xl flex items-center justify-center" style={{ background: "var(--gradient-1)" }}>
              <Wallet size={28} color="white" />
            </div>
            <h1 className="text-xl font-bold">Firebase Configuration Required</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              Add values in <code className="rounded bg-black/5 px-2 py-0.5 dark:bg-white/10">.env.local</code> from{" "}
              <code className="rounded bg-black/5 px-2 py-0.5 dark:bg-white/10">.env.example</code>, then restart the dev server.
            </p>
          </section>
        </main>
      </>
    );
  }

  /* Loading State */
  if (loading) {
    return (
      <>
        <AnimatedBackground />
        <main className="center-screen">
          <div className="flex flex-col items-center gap-4 animate-in">
            <div
              className="h-12 w-12 rounded-full border-3 border-t-transparent animate-spin"
              style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }}
            />
            <p style={{ color: "var(--text-secondary)" }}>Loading Cashflow360...</p>
          </div>
        </main>
      </>
    );
  }

  /* Auth Screen */
  if (!user) {
    return (
      <>
        <AnimatedBackground />
        <AuthPanel />
      </>
    );
  }

  /* ========== CHART CONFIGURATIONS ========== */
  const chartBaseOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        titleFont: { family: "Inter", size: 12, weight: 600 as const },
        bodyFont: { family: "Inter", size: 11 },
        padding: 10,
        cornerRadius: 10,
        displayColors: true,
        boxPadding: 4,
      },
    },
  };

  const doughnutData = {
    labels: EXPENSE_CATEGORIES,
    datasets: [
      {
        data: EXPENSE_CATEGORIES.map((c) => stats.categoryMap[c]),
        backgroundColor: chartColors,
        borderWidth: 0,
        hoverOffset: 8,
        spacing: 2,
        borderRadius: 4,
      },
    ],
  };

  const monthLabels = [...stats.monthMap.keys()].sort();
  const monthlyData = monthLabels.map((m) => stats.monthMap.get(m) ?? 0);

  const lineData = {
    labels: monthLabels,
    datasets: [
      {
        label: "Monthly Expenses",
        data: monthlyData,
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#6366f1",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const barData = {
    labels: EXPENSE_CATEGORIES,
    datasets: [
      {
        label: "BDT",
        data: EXPENSE_CATEGORIES.map((c) => stats.categoryMap[c]),
        backgroundColor: chartColors.map((c) => c + "cc"),
        borderColor: chartColors,
        borderWidth: 1,
        borderRadius: 8,
        borderSkipped: false as const,
      },
    ],
  };

  const syncClass =
    syncState === "Synced"
      ? "synced"
      : syncState.includes("Sync")
        ? "syncing"
        : syncState.includes("fail")
          ? "failed"
          : "idle";

  const userInitial = user.email?.charAt(0).toUpperCase() ?? "U";

  return (
    <>
      <AnimatedBackground />
      <main className="relative z-1 mx-auto flex w-full max-w-7xl flex-col gap-5 p-4 md:p-6">
        {/* ===== HEADER ===== */}
        <header className="glass-card-static app-header flex flex-wrap items-center justify-between gap-3 p-4 animate-in">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ background: "var(--gradient-1)" }}
            >
              <Wallet size={20} color="white" />
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ letterSpacing: "-0.02em" }}>
                Cashflow360
              </h1>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Expense Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className={`sync-badge ${syncClass}`}>
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{
                  background:
                    syncClass === "synced"
                      ? "var(--success)"
                      : syncClass === "failed"
                        ? "var(--danger)"
                        : "var(--primary)",
                }}
              />
              {syncState}
            </span>
            <ThemeToggle />
            <div className="flex items-center gap-2">
              <div className="user-avatar">{userInitial}</div>
              <button
                className="glass-btn"
                onClick={() => logout()}
                aria-label="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </header>

        {/* ===== STATS ROW ===== */}
        <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Expenses"
            value={`৳${Math.round(stats.total).toLocaleString()}`}
            icon={<Wallet size={20} />}
            variant="stat-total"
            delay="delay-1"
          />
          <StatCard
            label="Transactions"
            value={stats.list.length.toString()}
            icon={<CreditCard size={20} />}
            variant="stat-count"
            delay="delay-2"
          />
          <StatCard
            label="Average"
            value={`৳${Math.round(stats.avg).toLocaleString()}`}
            icon={<TrendingUp size={20} />}
            variant="stat-avg"
            delay="delay-3"
          />
          <StatCard
            label="Top Category"
            value={stats.topCategory}
            icon={<BarChart3 size={20} />}
            variant="stat-top"
            delay="delay-4"
          />
        </section>

        {/* ===== TREND LINE + 3D ===== */}
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="glass-card chart-container lg:col-span-2 animate-in delay-2">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} style={{ color: "var(--primary)" }} />
              <h3 className="m-0">Monthly Trend</h3>
            </div>
            <Line
              data={lineData}
              options={{
                ...chartBaseOptions,
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { font: { family: "Inter", size: 11 } },
                  },
                  y: {
                    grid: { color: "rgba(100,116,139,0.08)" },
                    ticks: { font: { family: "Inter", size: 11 } },
                  },
                },
              }}
            />
          </div>
          <div className="animate-in delay-3">
            <Dashboard3D expenses={stats.list} />
          </div>
        </section>

        {/* ===== ADD EXPENSE + CHARTS ===== */}
        <section className="grid gap-4 lg:grid-cols-3">
          {/* Add/Edit Form */}
          <form
            className="glass-card p-5 animate-in delay-1"
            onSubmit={form.handleSubmit(async (v) => {
              if (editingId) {
                await updateExpense(user.uid, editingId, v);
                setEditingId(null);
              } else {
                await createExpense(user.uid, v);
              }
              form.reset({ ...v, amount: 0, description: "" });
            })}
          >
            <div className="flex items-center gap-2 mb-4">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{
                  background: editingId
                    ? "rgba(245, 158, 11, 0.12)"
                    : "rgba(99, 102, 241, 0.12)",
                }}
              >
                {editingId ? (
                  <Pencil size={15} style={{ color: "var(--warning)" }} />
                ) : (
                  <Plus size={15} style={{ color: "var(--primary)" }} />
                )}
              </div>
              <h3 className="font-bold text-sm m-0">
                {editingId ? "Edit Expense" : "Add Expense"}
              </h3>
            </div>
            <div className="space-y-3">
              <div className="form-group">
                <label className="form-label">Amount (BDT)</label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  className="input"
                  placeholder="0.00"
                  {...form.register("amount", { valueAsNumber: true })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="input" {...form.register("category")}>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {categoryIcons[c]} {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="input" type="date" {...form.register("date")} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  className="input"
                  placeholder="What did you spend on?"
                  {...form.register("description")}
                />
              </div>
              <button className="btn-primary w-full">
                {editingId ? "✓ Update Expense" : "＋ Add Expense"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="glass-btn w-full justify-center"
                  onClick={() => {
                    setEditingId(null);
                    form.reset({
                      amount: 0,
                      category: "Food",
                      description: "",
                      date: new Date().toISOString().slice(0, 10),
                    });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Doughnut Chart */}
          <div className="glass-card chart-container animate-in delay-2">
            <div className="flex items-center gap-2 mb-3">
              <PieChart size={16} style={{ color: "var(--accent)" }} />
              <h3 className="m-0">By Category</h3>
            </div>
            <Doughnut
              data={doughnutData}
              options={{
                ...chartBaseOptions,
                cutout: "65%",
                plugins: {
                  ...chartBaseOptions.plugins,
                  legend: {
                    display: true,
                    position: "bottom" as const,
                    labels: {
                      padding: 12,
                      usePointStyle: true,
                      pointStyle: "circle",
                      font: { family: "Inter", size: 10 },
                    },
                  },
                },
              }}
            />
          </div>

          {/* Bar Chart */}
          <div className="glass-card chart-container animate-in delay-3">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={16} style={{ color: "var(--success)" }} />
              <h3 className="m-0">Top Spending</h3>
            </div>
            <Bar
              data={barData}
              options={{
                ...chartBaseOptions,
                indexAxis: "y" as const,
                scales: {
                  x: {
                    grid: { color: "rgba(100,116,139,0.06)" },
                    ticks: { font: { family: "Inter", size: 10 } },
                  },
                  y: {
                    grid: { display: false },
                    ticks: { font: { family: "Inter", size: 10 } },
                  },
                },
              }}
            />
          </div>
        </section>

        {/* ===== RECENT EXPENSES ===== */}
        <section className="glass-card p-5 animate-in delay-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CreditCard size={16} style={{ color: "var(--primary)" }} />
              <h3 className="font-bold text-sm m-0">Recent Transactions</h3>
            </div>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {stats.list.length} total
            </span>
          </div>
          {stats.list.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💰</div>
              <p className="font-medium">No expenses yet</p>
              <p className="text-sm mt-1">Add your first expense to start tracking</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {stats.list.slice(0, 15).map((e) => (
                <div key={e.id} className="expense-item">
                  <div
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-lg"
                    style={{ background: "rgba(99, 102, 241, 0.08)" }}
                  >
                    {categoryIcons[e.category] ?? "📦"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{e.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="expense-category-badge">{e.category}</span>
                      <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        {format(new Date(e.date), "dd MMM yyyy")}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-bold text-sm">
                      ৳{e.amount.toLocaleString()}
                    </span>
                    <button
                      className="glass-btn"
                      onClick={() => {
                        setEditingId(e.id);
                        form.reset({
                          amount: e.amount,
                          category: e.category,
                          description: e.description,
                          date: e.date,
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      aria-label="Edit expense"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => removeExpense(user.uid, e.id)}
                      aria-label="Delete expense"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ===== FOOTER ===== */}
        <footer className="text-center py-4 text-xs" style={{ color: "var(--text-secondary)" }}>
          Cashflow360 — Secure expense tracking for Bangladesh 🇧🇩
        </footer>
      </main>
    </>
  );
}
