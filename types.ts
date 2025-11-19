export interface Transaction {
  id: string;
  date: string;
  amount: number;
  ba: string; // Business Area or Account
  actCode: string; // Activity Code
  description: string;
  // Derived features
  ba_tx_count?: number;
  act_avg_amount?: number;
  
  // Statistical Features (Unsupervised)
  z_score_amount?: number; // จำนวนเท่าของ SD ที่ยอดเงินห่างจากค่าเฉลี่ย
  z_score_ba?: number; // ความผิดปกติของความถี่
  anomaly_score?: number; // คะแนนรวมความผิดปกติทางสถิติ (0-100)

  [key: string]: any;
}

export interface FraudAnalysisResult {
  id: string;
  fraudScore: number; // 0.0 to 1.0 (Final AI Score)
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  reasoning: string;
  keyFeatures: string[];
}

export interface AnalysisStats {
  totalTransactions: number;
  highRiskCount: number;
  totalAmount: number;
  avgFraudScore: number;
}

export enum AppState {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}