import React, { useState } from 'react';
import {
  Download,
  FileText,
  LayoutTemplate,
  Menu,
  PenLine,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppRoute } from '../../types/cv';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  hasDraft: boolean;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: React.ReactNode }> = [
  { id: 'landing', label: 'Beranda', icon: <FileText className="h-4 w-4" /> },
  { id: 'templates', label: 'Template', icon: <LayoutTemplate className="h-4 w-4" /> },
  { id: 'ai-generator', label: 'AI Generator', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'builder', label: 'CV Builder', icon: <PenLine className="h-4 w-4" /> },
  { id: 'export', label: 'Ekspor', icon: <Download className="h-4 w-4" /> },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  hasDraft,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-950 text-white shadow-sm transition-transform group-hover:scale-105">
            <FileText className="h-5 w-5 text-indigo-200" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              CV<span className="text-indigo-700">Forge</span>
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-1">
              Professional & AI CV Builder
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {hasDraft && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Draf Tersimpan
            </span>
          )}
          <button
            type="button"
            onClick={() => handleNav('ai-generator')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            <span>Buat dengan AI</span>
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="inline-flex md:hidden items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-indigo-50 text-indigo-900'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
