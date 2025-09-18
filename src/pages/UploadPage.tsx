import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, AlertCircle, Globe, CheckCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { useBackend } from '../hooks/useBackend';
import { Document } from '../types';

export const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    setDocument, 
    selectedLanguage, 
    setSelectedLanguage, 
    languages,
    setAnalysisResults,
    setChatMessages 
  } = useAppContext();
  
  const { uploadDocument } = useApi();
  const { status: backendStatus } = useBackend();
  
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === 'application/pdf');
    
    if (pdfFile) {
      setSelectedFile(pdfFile);
      setError(null);
    } else {
      setError('Please select a PDF file');
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please select a PDF file');
      }
    }
  }, []);

  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const response = await uploadDocument(selectedFile);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success && response.data) {
        const newDocument: Document = {
          id: response.data.document_id,
          name: response.data.filename,
          uploadedAt: new Date(),
          status: 'ready',
        };
        
        setDocument(newDocument);
        // Reset analysis results for new document
        setAnalysisResults({});
        setChatMessages([]);
        
        // Navigate to chat page after successful upload
        setTimeout(() => {
          navigate('/chat');
        }, 1000);
      } else {
        setError(response.error || 'Upload failed');
        setUploadProgress(0);
      }
    } catch (error) {
      setError('Upload failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  }, [selectedFile, uploadDocument, setDocument, setAnalysisResults, setChatMessages, navigate]);

  const fileSizeMB = selectedFile ? selectedFile.size / (1024 * 1024) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Upload Your Legal Document
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload a PDF legal document to get started with AI-powered analysis, 
            risk assessment, and interactive chat.
          </p>
        </div>

        {/* Backend Status Warning */}
        {!backendStatus.connected && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-900">Backend Server Offline</h3>
                <p className="text-red-700 mt-1">
                  Please start the backend server to upload documents.
                </p>
                <code className="mt-2 block bg-red-100 p-2 rounded text-sm font-mono">
                  python run_backend.py
                </code>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                <Upload className="h-6 w-6 mr-3 text-blue-600" />
                Document Upload
              </h2>

              {/* Drag and Drop Area */}
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                  dragActive
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                } ${!backendStatus.connected ? 'opacity-50 cursor-not-allowed' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center space-y-4">
                  <div className="bg-blue-100 p-4 rounded-full">
                    <Upload className="h-12 w-12 text-blue-600" />
                  </div>
                  
                  <div>
                    <p className="text-xl font-medium text-gray-900 mb-2">
                      Drop your PDF here, or{' '}
                      <label className="text-blue-600 hover:text-blue-700 cursor-pointer underline">
                        browse files
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileSelect}
                          className="hidden"
                          disabled={!backendStatus.connected || isUploading}
                        />
                      </label>
                    </p>
                    <p className="text-gray-500">
                      PDF files only, maximum 10MB
                    </p>
                  </div>
                </div>
              </div>

              {/* Selected File Display */}
              {selectedFile && (
                <div className="mt-8 space-y-6">
                  <div className="flex items-center space-x-4 p-6 bg-gray-50 rounded-xl border border-gray-200">
                    <FileText className="h-8 w-8 text-gray-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-lg font-medium text-gray-900 truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-gray-500">
                        {fileSizeMB.toFixed(1)} MB
                      </p>
                    </div>
                    {fileSizeMB <= 10 && (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    )}
                  </div>

                  {/* File Size Error */}
                  {fileSizeMB > 10 && (
                    <div className="flex items-center space-x-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
                      <AlertCircle className="h-5 w-5 flex-shrink-0" />
                      <span>File too large! Maximum size is 10MB.</span>
                    </div>
                  )}

                  {/* Upload Progress */}
                  {isUploading && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Uploading...</span>
                        <span className="text-gray-600">{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Upload Button */}
                  {fileSizeMB <= 10 && (
                    <button
                      onClick={handleUpload}
                      disabled={!backendStatus.connected || isUploading}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isUploading ? (
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Processing Document...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <Upload className="h-5 w-5" />
                          <span>Upload & Process Document</span>
                        </div>
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="mt-6 flex items-center space-x-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Settings Sidebar */}
          <div className="space-y-6">
            {/* Language Selection */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Globe className="h-5 w-5 mr-2 text-blue-600" />
                Language Settings
              </h3>
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Select your preferred language for analysis:
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Upload Guidelines */}
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">
                📋 Upload Guidelines
              </h3>
              <ul className="space-y-2 text-blue-800 text-sm">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-blue-600 flex-shrink-0" />
                  <span>PDF format only</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-blue-600 flex-shrink-0" />
                  <span>Maximum file size: 10MB</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-blue-600 flex-shrink-0" />
                  <span>Legal documents work best</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-blue-600 flex-shrink-0" />
                  <span>Text-based PDFs preferred</span>
                </li>
              </ul>
            </div>

            {/* Features Preview */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border border-purple-200 p-6">
              <h3 className="text-lg font-semibold text-purple-900 mb-4">
                🚀 What's Next?
              </h3>
              <ul className="space-y-3 text-purple-800 text-sm">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>AI-powered document analysis</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>Risk assessment and warnings</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>Interactive chat with your document</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>Voice input and text-to-speech</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};