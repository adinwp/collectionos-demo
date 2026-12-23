import Link from "next/link";
import {
  ArrowRight,
  Database,
  Headphones,
  MapPin,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white">
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-lg font-extrabold tracking-tight ring-1 ring-white/25">
              CO
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
                CollectionOS v0.2
              </p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Unified Deskcall &amp; Field Collector
              </h1>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 ${
              isSupabaseConfigured
                ? "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30"
                : "bg-amber-500/15 text-amber-200 ring-amber-400/30"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {isSupabaseConfigured
              ? "Supabase Connected"
              : "Mode Demo Lokal (Mock Data)"}
          </span>
        </div>

        <p className="mb-10 max-w-2xl text-sm leading-relaxed text-indigo-100/80 sm:text-base">
          Prototipe operasional terpadu berbasis Next.js App Router, TypeScript,
          Tailwind CSS, dan skema Supabase PostgreSQL (`profiles`, `loans`,
          `assignments`, `collection_activities`, dan view `v_spv_daily_funnel`).
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          <Link
            href="/deskcall"
            className="group relative overflow-hidden rounded-2xl bg-white/10 p-6 ring-1 ring-white/15 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15 hover:ring-indigo-300/60"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/30 text-indigo-100 ring-1 ring-indigo-300/30">
              <Headphones className="h-6 w-6" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold">Deskcall Workspace</h2>
              <span className="rounded-full bg-indigo-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
                /deskcall
              </span>
            </div>
            <p className="mt-2 text-sm text-indigo-100/75">
              Workspace desktop-first dengan View Switcher Agent vs SPV
              Monitoring, antrian prioritas DPD, Click-to-Dial (`tel:`),
              WhatsApp, modal Disposition &amp; PTP, serta audit recording Fase 2.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-200 transition group-hover:gap-2.5 group-hover:text-white">
              Buka Deskcall <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/field"
            className="group relative overflow-hidden rounded-2xl bg-white/10 p-6 ring-1 ring-white/15 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15 hover:ring-emerald-300/60"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-300/30">
              <Smartphone className="h-6 w-6" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold">Field Collector App</h2>
              <span className="rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
                /field
              </span>
            </div>
            <p className="mt-2 text-sm text-indigo-100/75">
              Aplikasi mobile-first (PWA ready) dengan Bottom Navigation, filter
              area cluster Ciledug &amp; Cipondoh, Rute Maps, Check-in GPS,
              upload foto bukti, dan form Hasil HV 3 tahap.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-200 transition group-hover:gap-2.5 group-hover:text-white">
              Buka Field App <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="mt-10 grid gap-3 rounded-2xl bg-white/5 p-4 text-xs text-indigo-100/75 ring-1 ring-white/10 sm:grid-cols-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
            <span>Skema &amp; RLS tersedia di folder `supabase/`</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-sky-300" />
            <span>Data mock sinkron 1:1 dengan `03_seed.sql`</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 shrink-0 text-amber-300" />
            <span>Siap jalan tanpa `.env.local`</span>
          </div>
        </div>
      </main>
    </div>
  );
}
