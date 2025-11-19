import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (isLoading) return;
    
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      onFileSelect(file);
    } else {
      alert('กรุณาอัปโหลดไฟล์ CSV เท่านั้น');
    }
  }, [isLoading, onFileSelect]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className={`
        w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center
        transition-all duration-200 cursor-pointer
        ${isLoading 
          ? 'border-gray-600 bg-gray-900/50 opacity-50 cursor-not-allowed' 
          : 'border-indigo-500/50 bg-gray-800/50 hover:bg-gray-800 hover:border-indigo-400'
        }
      `}
    >
      <input
        type="file"
        accept=".csv"
        onChange={handleChange}
        disabled={isLoading}
        className="hidden"
        id="file-upload"
      />
      <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer w-full h-full justify-center">
        <div className="p-4 rounded-full bg-indigo-500/10 mb-4">
          {isLoading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-400"></div>
          ) : (
            <FileSpreadsheet className="w-8 h-8 text-indigo-400" />
          )}
        </div>
        <h3 className="text-lg font-semibold text-white">
          {isLoading ? 'กำลังประมวลผลข้อมูล...' : 'อัปโหลดไฟล์ CSV (H_ZCSR181H)'}
        </h3>
        <p className="text-gray-400 mt-2 text-sm">
          ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์
        </p>
      </label>
    </div>
  );
};