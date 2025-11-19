import React from 'react';
import { AnalysisStats } from '../types';
import { ShieldAlert, Activity, DollarSign, ScanSearch } from 'lucide-react';

interface StatsCardsProps {
  stats: AnalysisStats;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div className="bg-gray-800 border border-gray-700 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-gray-400 text-sm font-medium">ธุรกรรมทั้งหมด</h3>
          <ScanSearch className="w-4 h-4 text-blue-400" />
        </div>
        <p className="text-2xl font-bold text-white">{stats.totalTransactions}</p>
      </div>
      
      <div className="bg-gray-800 border border-gray-700 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-gray-400 text-sm font-medium">ความเสี่ยงสูงที่พบ</h3>
          <ShieldAlert className="w-4 h-4 text-red-500" />
        </div>
        <p className="text-2xl font-bold text-red-400">{stats.highRiskCount}</p>
      </div>

      <div className="bg-gray-800 border border-gray-700 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-gray-400 text-sm font-medium">มูลค่ารวม</h3>
          <DollarSign className="w-4 h-4 text-green-400" />
        </div>
        <p className="text-2xl font-bold text-white">
          ${stats.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
        </p>
      </div>

      <div className="bg-gray-800 border border-gray-700 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-gray-400 text-sm font-medium">คะแนนความเสี่ยงเฉลี่ย</h3>
          <Activity className="w-4 h-4 text-purple-400" />
        </div>
        <p className="text-2xl font-bold text-white">{(stats.avgFraudScore * 100).toFixed(1)}%</p>
      </div>
    </div>
  );
};