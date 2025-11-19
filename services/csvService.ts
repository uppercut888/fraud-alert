import Papa from 'papaparse';
import { Transaction } from '../types';

// Helper to calculate Standard Deviation
const calculateStdDev = (values: number[], mean: number): number => {
  if (values.length <= 1) return 0;
  const squareDiffs = values.map(value => Math.pow(value - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / (values.length - 1); // Sample StdDev
  return Math.sqrt(avgSquareDiff);
};

export const parseAndEnrichCSV = (file: File): Promise<Transaction[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rawData = results.data as any[];
          
          // 1. Normalize Data
          const transactions: Transaction[] = rawData.map((row, index) => ({
            id: row.TransactionID || `TXN-${index}`,
            date: row.Date || row.Timestamp || new Date().toISOString(),
            amount: parseFloat(row.Amount || row.Value || '0'),
            ba: row.BA || row.BusinessArea || row.Account || 'UNKNOWN',
            actCode: row.ActCode || row.ActivityCode || 'MISC',
            description: row.Description || row.Memo || '',
          }));

          // --- Unsupervised Learning: Statistical Anomaly Detection ---

          // A. Group Data
          const baCounts: Record<string, number> = {};
          const actAmounts: Record<string, number[]> = {};

          transactions.forEach((tx) => {
            // Frequency per BA
            baCounts[tx.ba] = (baCounts[tx.ba] || 0) + 1;

            // Amount collection per ActCode for stats
            if (!actAmounts[tx.actCode]) actAmounts[tx.actCode] = [];
            actAmounts[tx.actCode].push(tx.amount);
          });

          // B. Calculate Stats (Mean & StdDev) per Group
          const actStats: Record<string, { mean: number; std: number }> = {};
          Object.keys(actAmounts).forEach(act => {
            const values = actAmounts[act];
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            const std = calculateStdDev(values, mean);
            actStats[act] = { mean, std };
          });

          // Global BA Frequency Stats
          const baFrequencies = Object.values(baCounts);
          const baFreqMean = baFrequencies.reduce((a, b) => a + b, 0) / baFrequencies.length;
          const baFreqStd = calculateStdDev(baFrequencies, baFreqMean);

          // C. Calculate Z-Scores & Anomaly Score per Transaction
          const enrichedTransactions = transactions.map((tx) => {
            const ba_tx_count = baCounts[tx.ba] || 0;
            const stats = actStats[tx.actCode] || { mean: 0, std: 1 };
            
            // Z-Score for Amount (How far is this amount from the average for this ActCode?)
            // Handle divide by zero if std is 0 (e.g., only 1 transaction)
            const z_score_amount = stats.std === 0 ? 0 : (tx.amount - stats.mean) / stats.std;

            // Z-Score for Frequency (Is this BA transacting unusually often?)
            const z_score_ba = baFreqStd === 0 ? 0 : (ba_tx_count - baFreqMean) / baFreqStd;

            // Combined Anomaly Score (Simple weighted heuristics)
            // We weight Amount anomalies higher than frequency anomalies
            // Using absolute value because extremely low amounts can also be anomalies (though usually we care about high)
            // But usually fraud is HIGH amount. Let's focus on positive deviation for amount.
            const amountFactor = z_score_amount > 0 ? z_score_amount : 0; 
            
            // Score calculation
            const anomaly_score = (amountFactor * 0.7) + (Math.abs(z_score_ba) * 0.3);

            return {
              ...tx,
              ba_tx_count,
              act_avg_amount: parseFloat(stats.mean.toFixed(2)),
              z_score_amount: parseFloat(z_score_amount.toFixed(2)),
              z_score_ba: parseFloat(z_score_ba.toFixed(2)),
              anomaly_score: parseFloat(anomaly_score.toFixed(2))
            };
          });

          resolve(enrichedTransactions);
        } catch (err) {
          reject(err);
        }
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};