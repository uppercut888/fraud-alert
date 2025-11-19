import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, FraudAnalysisResult } from "../types";

// Initialize GenAI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFraud = async (transactions: Transaction[]): Promise<FraudAnalysisResult[]> => {
  // We assume 'transactions' passed here are already the Top N outliers from the CSV service
  // to save tokens and focus AI on explaining *why* they are suspicious.
  const batch = transactions.slice(0, 40); 

  const prompt = `
    คุณคือ Senior Fraud Analyst ที่ทำงานร่วมกับระบบ Statistical Anomaly Detection
    
    ระบบสถิติได้คัดกรอง "รายการที่ผิดปกติ (Outliers)" มาให้คุณแล้ว โดยใช้ Z-Score
    ข้อมูลประกอบด้วย:
    - 'z_score_amount': ค่าเบี่ยงเบนมาตรฐานของยอดเงิน (ยิ่งมาก ยิ่งผิดปกติสูงกว่าค่าเฉลี่ยของกลุ่ม)
    - 'z_score_ba': ค่าเบี่ยงเบนความถี่ของบัญชี (BA)
    - 'description': คำอธิบายรายการ
    
    หน้าที่ของคุณคือ:
    1. อ่าน Description และ Context ของธุรกรรมที่ระบบสถิติ Flag มา
    2. ประเมินว่าความผิดปกติทางสถิตินี้ ("ตัวเลขสูงผิดปกติ") สอดคล้องกับพฤติกรรมการทุจริตหรือไม่ หรือเป็นแค่รายการใหญ่ปกติ
    3. ตัดสินใจ Final Verdict (Risk Level)
    
    ให้ตอบกลับเป็น JSON array:
    - id: รหัสธุรกรรม
    - fraudScore: 0.0 - 1.0 (ปรับคะแนนจากทางสถิติได้ตามวิจารณญาณของคุณ)
    - riskLevel: "LOW", "MEDIUM", "HIGH"
    - reasoning: อธิบายเหตุผลภาษาไทย (เช่น "ยอดเงินสูงผิดปกติถึง 5SD และเป็นค่าใช้จ่ายที่คำอธิบายคลุมเครือ")
    - keyFeatures: Array ระบุจุดสังเกต (เช่น "Z-Score Amount = 12.5", "Description น่าสงสัย")
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: prompt },
          { text: JSON.stringify(batch) }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              fraudScore: { type: Type.NUMBER },
              riskLevel: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] },
              reasoning: { type: Type.STRING },
              keyFeatures: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              }
            },
            required: ["id", "fraudScore", "riskLevel", "reasoning", "keyFeatures"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("ไม่ได้รับการตอบกลับจาก Gemini");
    
    const results = JSON.parse(text) as FraudAnalysisResult[];
    return results;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};