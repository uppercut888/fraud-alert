import React from 'react';
import { Transaction, FraudAnalysisResult } from '../types';
import { AlertTriangle, CheckCircle, AlertOctagon, BarChart2 } from 'lucide-react';

interface FraudTableProps {
  transactions: Transaction[];
  results: FraudAnalysisResult[];
}

export const FraudTable: React.FC<FraudTableProps> = ({ transactions, results }) => {
  // Sort by fraud score descending
  const sortedResults = [...results].sort((a, b) => b.fraudScore - a.fraudScore);
  
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'HIGH': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'MEDIUM': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      default: return 'text-green-400 bg-green-400/10 border-green-400/20';
    }
  };

  const getRiskLabel = (level: string) => {
    switch (level) {
      case 'HIGH': return 'สูง';
      case 'MEDIUM': return 'ปานกลาง';
      default: return 'ต่ำ';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'HIGH': return <AlertOctagon className="w-4 h-4 mr-1" />;
      case 'MEDIUM': return <AlertTriangle className="w-4 h-4 mr-1" />;
      default: return <CheckCircle className="w-4 h-4 mr-1" />;
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-white">ผลการวิเคราะห์ความเสี่ยง (Statistical + AI Analysis)</h2>
        <span className="text-xs text-gray-400 flex items-center">
          <BarChart2 className="w-3 h-3 mr-1" />
          แสดงเฉพาะรายการที่มีความผิดปกติทางสถิติสูงสุด (Top Statistical Outliers)
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-400">
          <thead className="bg-gray-900/50 text-gray-200 font-medium">
            <tr>
              <th className="p-4">ID / Description</th>
              <th className="p-4">จำนวนเงิน (Amount)</th>
              <th className="p-4">ค่าสถิติ (Z-Score)</th>
              <th className="p-4">AI Risk Level</th>
              <th className="p-4">เหตุผลวิเคราะห์ (AI Reasoning)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {sortedResults.map((res) => {
              const tx = transactions.find(t => t.id === res.id);
              return (
                <tr key={res.id} className="hover:bg-gray-700/30 transition-colors">
                  <td className="p-4">
                     <div className="font-mono text-white mb-1">{res.id}</div>
                     <div className="text-xs text-gray-500 truncate max-w-[200px]">{tx?.description}</div>
                  </td>
                  <td className="p-4 text-white">
                    ${tx?.amount.toLocaleString()}
                    <div className="text-xs text-gray-500 mt-1">Act Avg: ${tx?.act_avg_amount?.toLocaleString()}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      {tx?.z_score_amount && tx.z_score_amount > 2 && (
                         <span className="text-xs bg-red-500/20 text-red-300 px-2 py-0.5 rounded border border-red-500/30">
                           Amt: +{tx.z_score_amount} SD
                         </span>
                      )}
                      {tx?.z_score_ba && Math.abs(tx.z_score_ba) > 2 && (
                         <span className="text-xs bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30">
                           Freq: {tx.z_score_ba} SD
                         </span>
                      )}
                      {(!tx?.z_score_amount || tx.z_score_amount <= 2) && <span className="text-xs text-gray-600">-</span>}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRiskColor(res.riskLevel)}`}>
                      {getRiskIcon(res.riskLevel)}
                      {getRiskLabel(res.riskLevel)}
                    </span>
                  </td>
                  <td className="p-4">
                    <p className="text-gray-300 mb-1 text-sm">{res.reasoning}</p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};