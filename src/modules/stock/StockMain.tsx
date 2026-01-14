import { useState, useEffect } from "react";
// Remove ThemeContext, use Tailwind
import CreationProduit from "./CreationProduit";
import RayonsView from "./Rayons";
import FournisseursView from "./Fournisseurs";
import CompteFournisseursView from "./CompteFournisseurs";
import BonLivraisonView from "./BonLivraison";
import BonRetourView from "./BonRetour";
import AvoirFournisseurView from "./Avoirfournisseurs";
import DeconditionnementView from "./Deconditionnement";
import Regularisation from "./Regularisation";
import InventaireView from "./Inventaire";
import DistributionView from "./DistributionView";
import ReceptionTransfertView from "./ReceptionTransfertView";
import WholesaleView from "./WholesaleView";

interface StockRouterProps {
  currentPath: string;
  currentUser?: any;
}

export default function StockMainView({ currentPath, currentUser }: StockRouterProps) {
  // Determine component based on path
  const renderContent = () => {
    switch (currentPath) {
      case '/catalog': return <CreationProduit refresh={() => console.log('refresh')} />;
      case '/purchases': return <BonLivraisonView currentUser={currentUser} />;

      // LOGISTICS FLOWS
      case '/distribution': return <DistributionView />;
      case '/reception': return <ReceptionTransfertView />;

      case '/unpacking': return <DeconditionnementView />;
      case '/wholesale': return <WholesaleView currentUser={currentUser} />;

      // Settings
      case '/settings/refs': return <RayonsView />;
      case '/settings/suppliers': return <FournisseursView />;

      // Fallbacks or specific stock routes
      case '/stock/returns': return <BonRetourView currentUser={currentUser} />;
      case '/stock/credits': return <AvoirFournisseurView />;
      case '/stock/accounts': return <CompteFournisseursView currentUser={currentUser} />;
      case '/stock/inventory': return <InventaireView currentUser={currentUser} />;
      case '/stock/regularization': return <Regularisation />;

      default:
        return (
          <div className="p-10 text-center text-slate-500">
            <h3 className="text-xl font-bold">Module en construction</h3>
            <p>La route {currentPath} n'est pas encore reliée.</p>
          </div>
        );
    }
  };

  return (
    <div className="h-full w-full bg-white/50 backdrop-blur-sm rounded-3xl p-6 shadow-sm overflow-hidden flex flex-col">
      <div className="flex-1 overflow-auto">
        {renderContent()}
      </div>
    </div>
  );
}


