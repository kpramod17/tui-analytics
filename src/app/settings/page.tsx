"use client";
import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/useSettings";
import { Card } from "@/components/shared/Card";
import { UserSettings } from "@/lib/types";

export default function SettingsPage() {
  const { settings, isLoading, updateSettings } = useSettings();
  const [form, setForm] = useState<UserSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings && !form) {
      setForm(settings);
    }
  }, [settings, form]);

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">Loading settings...</div>
      </div>
    );
  }

  async function handleSave() {
    if (!form) return;
    await updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500 mt-1">
          Configure your plan limits and preferences
        </p>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Plan Configuration
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Plan Type
            </label>
            <select
              value={form.planType}
              onChange={(e) =>
                setForm({
                  ...form,
                  planType: e.target.value as UserSettings["planType"],
                })
              }
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="pro">Pro ($20/mo)</option>
              <option value="max5x">Max 5x ($100/mo)</option>
              <option value="max20x">Max 20x ($200/mo)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Weekly Token Limit
            </label>
            <input
              type="number"
              value={form.weeklyTokenLimit || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  weeklyTokenLimit: parseInt(e.target.value) || 0,
                })
              }
              placeholder="e.g., 50000000 (50M)"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-700"
            />
            <p className="text-xs text-slate-400 mt-1">
              Set to 0 if unknown. Anthropic does not publish exact limits — estimate from your usage patterns.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Monthly Budget ($)
            </label>
            <input
              type="number"
              value={form.monthlyBudget}
              onChange={(e) =>
                setForm({
                  ...form,
                  monthlyBudget: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Overage Rate ($/MTok)
            </label>
            <input
              type="number"
              step="0.01"
              value={form.overageRate || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  overageRate: parseFloat(e.target.value) || 0,
                })
              }
              placeholder="Cost per million tokens over limit"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-700"
            />
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Display</h3>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Timezone
          </label>
          <select
            value={form.timezone}
            onChange={(e) =>
              setForm({ ...form, timezone: e.target.value })
            }
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700"
          >
            {[
              "America/Los_Angeles",
              "America/Denver",
              "America/Chicago",
              "America/New_York",
              "America/Sao_Paulo",
              "Europe/London",
              "Europe/Paris",
              "Europe/Berlin",
              "Asia/Dubai",
              "Asia/Kolkata",
              "Asia/Shanghai",
              "Asia/Tokyo",
              "Australia/Sydney",
              "Pacific/Auckland",
            ].map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          Save Settings
        </button>
        {saved && (
          <span className="text-sm text-emerald-600 font-medium">
            Settings saved! Dashboard will refresh.
          </span>
        )}
      </div>
    </div>
  );
}
