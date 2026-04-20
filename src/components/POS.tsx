import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Clock, 
  Plus, 
  Search,
  ChevronRight,
  Utensils
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import type { OrderStatus } from '../types';

export function POS() {
  const [selectedTable, setSelectedTable] = useState<number | null>(null);

  const tables = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    status: i % 4 === 0 ? 'occupied' : i % 5 === 0 ? 'reserved' : 'available',
    orderTotal: i % 4 === 0 ? 1250 : 0,
    startTime: i % 4 === 0 ? '12:30 PM' : null,
  }));

  return (
    <div className="flex h-full">
      {/* Tables Grid */}
      <div className="flex-1 p-4 lg:p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-[24px] font-[800] text-zinc-100 font-display">Seating Map</h1>
            <p className="text-[14px] text-zinc-400 mt-1">Tap a table to manage orders</p>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex bg-zinc-900 border border-white/5 p-1 rounded-xl shadow-sm">
              {['All', 'Available', 'Occupied'].map((f, i) => (
                <button key={f} className={cn("px-4 py-1.5 text-[12px] font-[600] rounded-lg transition-colors", i===0 ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:bg-zinc-800/50")}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {tables.map(table => (
            <motion.button
              key={table.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedTable(table.id)}
              className={cn(
                "p-6 rounded-[16px] border transition-all text-left relative overflow-hidden group bg-zinc-900/50",
                selectedTable === table.id 
                  ? "border-amber-500 shadow-[0_4px_20px_rgba(245,158,11,0.15)] ring-1 ring-amber-500" 
                  : "border-white/5 hover:border-white/10 hover:bg-zinc-900 shadow-sm"
              )}
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[24px] font-[800] text-zinc-100 font-display">T{table.id}</span>
                <div className={cn(
                  "w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]",
                  table.status === 'occupied' ? "bg-red-500 text-red-500" : table.status === 'reserved' ? "bg-amber-400 text-amber-400" : "bg-emerald-500 text-emerald-500"
                )} />
              </div>
              
              {table.status === 'occupied' ? (
                <div className="space-y-1 mt-2">
                  <p className="text-[12px] font-[600] text-zinc-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {table.startTime}
                  </p>
                  <p className="text-[15px] font-[700] text-zinc-100 mt-1">{formatCurrency(table.orderTotal)}</p>
                </div>
              ) : (
                <p className="text-[11px] font-[700] text-zinc-500 uppercase tracking-widest mt-6">{table.status}</p>
              )}

              {selectedTable === table.id && (
                <div className="absolute bottom-0 left-0 right-0 h-[4px] bg-amber-500" />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Side Detail Panel */}
      <div className="w-full max-w-sm bg-zinc-900 border-l border-white/5 flex flex-col hidden xl:flex shadow-2xl shadow-black z-10">
        {selectedTable ? (
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-white/5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[20px] font-[800] text-zinc-100 font-display">Table {selectedTable}</h3>
                <span className="px-2.5 py-1 bg-red-500/10 text-red-400 text-[10px] font-[700] rounded-full uppercase tracking-wide border border-red-500/20">Occupied</span>
              </div>
              <div className="flex items-center gap-4 text-[13px] text-zinc-400">
                <div className="flex items-center gap-1.5 font-[600]"><Users className="w-4 h-4" /> 4 People</div>
                <div className="flex items-center gap-1.5 font-[600]"><Clock className="w-4 h-4" /> 45 mins</div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="flex items-center justify-between text-[11px] font-[700] text-zinc-500 uppercase tracking-widest">
                <span>Active Order</span>
                <span>Qty</span>
              </div>
              <div className="space-y-4">
                {[
                  { name: 'Cappuccino', price: 180, qty: 2 },
                  { name: 'Paneer Tikka Sandwich', price: 320, qty: 1 },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-zinc-800 border border-white/5 rounded-xl flex items-center justify-center">
                        <Utensils className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <p className="text-[14px] font-[600] text-zinc-100">{item.name}</p>
                        <p className="text-[12px] text-zinc-500 mt-0.5">{formatCurrency(item.price)}</p>
                      </div>
                    </div>
                    <span className="text-[14px] font-mono font-[600] text-zinc-300 bg-zinc-800 px-2.5 py-1 rounded-lg border border-white/5">x{item.qty}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-zinc-950/50 border-t border-white/5 space-y-5">
              <div className="flex items-center justify-between text-[18px] font-[800] text-zinc-100 font-display">
                <span>Total</span>
                <span>{formatCurrency(680)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button className="btn-secondary text-[13px] py-2.5 bg-zinc-800 border-white/5 hover:bg-zinc-700 hover:text-zinc-100">Add Item</button>
                <button className="btn-secondary text-[13px] py-2.5 bg-zinc-900 border-white/5 hover:bg-zinc-800">Split Bill</button>
              </div>
              <button className="w-full py-4 bg-amber-500 text-zinc-950 rounded-[16px] font-[700] text-[16px] tracking-wide hover:bg-amber-400 transition-colors shadow-[0_4px_20px_rgba(245,158,11,0.25)]">
                Collect Payment
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-zinc-500">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4">
              <Utensils className="w-8 h-8 text-zinc-400" />
            </div>
            <p className="font-[600] text-[15px]">Select a table to see details</p>
          </div>
        )}
      </div>
    </div>
  );
}
