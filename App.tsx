import React, { useState, useMemo } from 'react';
import { parseAndEnrichCSV } from './services/csvService';
import { analyzeFraud } from './services/geminiService';
import { FileUpload } from './components/FileUpload';
import { StatsCards } from './components/StatsCards';
import { FraudTable } from './components/FraudTable';
import { Transaction, FraudAnalysisResult, AppState, AnalysisStats } from './types';
import { ShieldCheck, AlertCircle } from 'lucide-react';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [results, setResults] = useState<FraudAnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    try {
      setError(null);
      setAppState(AppState.PARSING);
      
      // 1. Parse & Unsupervised Learning (Calculate Stats & Z-Scores)
      const parsedData = await parseAndEnrichCSV(file);
      
      if (parsedData.length === 0) {
        throw new Error("ไม่พบข้อมูลธุรกรรมที่ถูกต้องในไฟล์ CSV");
      }

      // Sort by Statistical Anomaly Score (Descending)
      parsedData.sort((a, b) => (b.anomaly_score || 0) - (a.anomaly_score || 0));

      setTransactions(parsedData);

      // 2. Hybrid Analysis: Send only TOP outliers to Gemini
      // We select top 30 most statistically anomalous transactions
      const topOutliers = parsedData.slice(0, 30);

      setAppState(AppState.ANALYZING);
      const analysisResults = await analyzeFraud(topOutliers);
      
      setResults(analysisResults);
      setAppState(AppState.COMPLETE);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างการประมวลผล");
      setAppState(AppState.ERROR);
    }
  };

  // Compute Dashboard Stats
  const stats: AnalysisStats = useMemo(() => {
    if (transactions.length === 0 || results.length === 0) {
      return { totalTransactions: 0, highRiskCount: 0, totalAmount: 0, avgFraudScore: 0 };
    }

    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    const highRiskCount = results.filter(r => r.riskLevel === 'HIGH').length;
    const avgScore = results.reduce((sum, r) => sum + r.fraudScore, 0) / results.length;

    return {
      totalTransactions: transactions.length,
      highRiskCount,
      totalAmount,
      avgFraudScore: avgScore
    };
  }, [transactions, results]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-500 p-2 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                FraudGuard AI
              </h1>
              <p className="text-xs text-gray-400">Hybrid: Statistical Anomaly + Gemini Reasoning</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="px-3 py-1 rounded-full bg-gray-800 border border-gray-700 text-xs text-gray-400">
              Method: Z-Score & IQR
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center text-red-200">
            <AlertCircle className="w-5 h-5 mr-3 text-red-500" />
            {error}
          </div>
        )}

        {/* State Manager */}
        {appState === AppState.IDLE || appState === AppState.PARSING || appState === AppState.ANALYZING ? (
          <div className="max-w-2xl mx-auto mt-12">
             <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-4">อัปโหลดไฟล์บันทึกธุรกรรม</h2>
                <p className="text-gray-400">
                  ระบบจะใช้ <strong>Unsupervised Learning (Z-Score)</strong> เพื่อค้นหาความผิดปกติทางสถิติก่อน
                  จากนั้นจะใช้ <strong>Gemini AI</strong> เพื่อวิเคราะห์บริบทและอธิบายสาเหตุ
                </p>
             </div>
             <FileUpload 
               onFileSelect={handleFileSelect} 
               isLoading={appState === AppState.PARSING || appState === AppState.ANALYZING} 
             />
             
             {appState === AppState.PARSING && (
               <div className="mt-8 text-center text-indigo-300 animate-pulse">
                 กำลังคำนวณค่าทางสถิติ (Mean, SD, Z-Score)...
               </div>
             )}

             {appState === AppState.ANALYZING && (
               <div className="mt-8 text-center">
                 <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                   <span className="relative flex h-3 w-3 mr-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </span>
                    Gemini กำลังวิเคราะห์เหตุผลของรายการที่ผิดปกติทางสถิติ...
                 </div>
               </div>
             )}
          </div>
        ) : (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">ผลการวิเคราะห์ (Hybrid Analysis Results)</h2>
              <button 
                onClick={() => setAppState(AppState.IDLE)}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-sm text-white rounded-lg transition-colors border border-gray-700"
              >
                อัปโหลดไฟล์ใหม่
              </button>
            </div>

            <StatsCards stats={stats} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-3">
                <FraudTable transactions={transactions} results={results} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;