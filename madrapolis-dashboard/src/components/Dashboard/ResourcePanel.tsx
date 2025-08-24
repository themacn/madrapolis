// src/components/Dashboard/ResourcePanel.tsx
import { useGameStore } from '@/store/gameStore';
import { RegionInfo } from './RegionInfo';

export const ResourcePanel: React.FC = () => {
  const finances = useGameStore(state => state.finances);
  const inventory = useGameStore(state => state.inventory);

  return (
    <div className="bg-gray-800 p-4 overflow-y-auto">
      <RegionInfo />
      
      <section className="mt-6">
        <h2 className="text-xl font-bold mb-4">Finances</h2>
        {finances.map(finance => (
          <div key={finance.id} className="bg-dark-elevated shadow-dark-panel rounded-lg p-4 
            text-dark-text-secondary">
            <div className="flex justify-between">
              <span>Balance</span>
              <strong>₹{finance.balance.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between mt-1">
              <span>Monthly Income</span>
              <span className="text-green-400">₹{finance.monthly_income.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-xl font-bold mb-4">Inventory</h2>
        {inventory.map(item => (
          <div key={item.id} className="bg-dark-elevated shadow-dark-panel rounded-lg p-4 
            text-dark-text-secondary">
            <span>{item.item_name}</span>
            <span>{item.quantity}</span>
          </div>
        ))}
      </section>
    </div>
  );
};