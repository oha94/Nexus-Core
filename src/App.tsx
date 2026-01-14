import { useState, useEffect } from "react";
import "./App.css";
import { AddItem } from "./pages/AddItem";
import { Sidebar } from "./components/Sidebar";
import { ConfigPage } from "./pages/settings/ConfigPage";
import { InvoicesPage } from "./pages/InvoicesPage";
import { POSPage } from "./pages/POSPage";
import StockMainView from "./modules/stock/StockMain";
import { runMigrations } from "./lib/stockMigrations";

function App() {
  const [currentPath, setCurrentPath] = useState("/");

  useEffect(() => {
    // Run DB Migrations on startup
    runMigrations();
  }, []);

  const renderContent = () => {
    switch (currentPath) {

      // ...
      case "/items": return <AddItem />;
      case "/settings/config": return <ConfigPage />;
      case "/invoices": return <InvoicesPage />;
      case "/pos": return <POSPage />;

      // Stock Module Routes
      case "/catalog":
      case "/purchases":
      case "/reception":
      case "/unpacking":
      case "/wholesale":
      case "/stock/returns":
      case "/stock/credits":
      case "/stock/accounts":
      case "/stock/inventory":
      case "/stock/regularization":
      case "/settings/refs":
      case "/settings/suppliers":
        return <StockMainView currentPath={currentPath} />;

      default:
        return (
          <div className="flex flex-col h-full">
            {/* Header inside the glass card */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Tableau de Bord</h2>
                <p className="text-slate-500">Bienvenue, Hamed 👋</p>
              </div>
              <button className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 text-slate-400 hover:text-teal-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
              </button>
            </div>

            {/* Dashboard Widgets matching the image style */}
            <div className="grid grid-cols-3 gap-6 flex-1 overflow-auto p-1">
              {/* Card 1: Main Stats */}
              <div className="col-span-2 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-[2rem] p-8 shadow-sm border border-white/50 relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">Activité du mois</h3>
                  <p className="text-4xl font-bold text-teal-800">+ 1,240 <span className="text-sm font-normal text-teal-600/70">ventes</span></p>
                </div>
                <div className="absolute right-0 bottom-0 w-32 h-32 bg-teal-200/20 rounded-full blur-3xl transform translate-x-10 translate-y-10"></div>
              </div>

              {/* Card 2: Quick Action */}
              <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
                <div className="p-3 bg-purple-50 w-fit rounded-2xl text-purple-600 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M16 16s-1.5-2-4-2-4 2-4 2" /><line x1="9" x2="9.01" y1="9" y2="9" /><line x1="15" x2="15.01" y1="9" y2="9" /></svg>
                </div>
                <div>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Satisfaction</div>
                  <div className="text-2xl font-bold text-slate-800">98%</div>
                </div>
              </div>

              {/* Card 3: Long list */}
              <div className="col-span-1 row-span-2 bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-700">Derniers Mouvements</h3>
                  <a href="#" className="text-xs font-semibold text-teal-600 hover:underline">Voir tout</a>
                </div>
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl">🍷</div>
                      <div>
                        <div className="font-semibold text-sm text-slate-800">Château Margaux</div>
                        <div className="text-xs text-slate-400">Sortie de stock</div>
                      </div>
                      <div className="ml-auto text-sm font-bold text-teal-600">-2</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 4: Another stat */}
              <div className="col-span-2 bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex items-center gap-6">
                <div className="flex-1">
                  <h3 className="text-slate-500 font-medium mb-1">Chiffre d'affaires</h3>
                  <div className="text-3xl font-bold text-slate-800">45,230 €</div>
                </div>
                <div className="h-16 w-px bg-slate-100"></div>
                <div className="flex-1">
                  <h3 className="text-slate-500 font-medium mb-1">Stock Valorisé</h3>
                  <div className="text-3xl font-bold text-slate-800">128,400 €</div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden text-slate-800 font-sans selection:bg-teal-100 selection:text-teal-700">

      {/* Sidebar is distinct and floating on the left */}
      <Sidebar currentPath={currentPath} onNavigate={setCurrentPath} />

      {/* Main Glass Container */}
      <main className="flex-1 p-4 h-full overflow-hidden">
        {/* The "Glass Card" effect for the main content area */}
        <div className="h-full w-full bg-white/40 backdrop-blur-xl rounded-[2.5rem] border border-white/60 shadow-xl overflow-auto p-10 relative">
          {/* Decorative blob inside glass */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-b from-white/40 to-transparent rounded-full blur-3xl -z-10 pointer-events-none"></div>

          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
