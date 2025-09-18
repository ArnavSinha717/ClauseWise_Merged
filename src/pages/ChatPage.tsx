import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Send, 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  FileText, 
  Shield, 
  Globe,
  Upload,
  Trash2,
  Copy
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { useVoice } from '../hooks/useVoice';
import { useBackend } from '../hooks/useBackend';
import { ChatMessage } from '../types';

export const ChatPage: React.FC = () => {
  const {
    document,
    selectedLanguage,
    languages,
    analysisResults,
    setAnalysisResults,
    chatMessages,
    setChatMessages,
  } = useAppContext();

  const { 
    simplifyDocument, 
    assessRisk, 
    chatWithDocument, 
    translateText 
  } = useApi();
  
  const { status: backendStatus } = useBackend();
  
  const {
    voiceState,
    startRecording,
    stopRecording,
    clearTranscript,
    speak,
    stopSpeaking,
  } = useVoice();

  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeOperation, setActiveOperation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSend = useCallback(async () => {
    if (!inputMessage.trim() || isProcessing || !document) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date(),
    };

    setChatMessages([...chatMessages, userMessage]);
    setInputMessage('');
    setIsProcessing(true);
    setError(null);

    try {
      const response = await chatWithDocument(document.id, inputMessage.trim(), selectedLanguage);

      if (response.success && response.data) {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.data.answer,
          timestamp: new Date(),
          sources: response.data.sources,
        };

        setChatMessages(prev => [...prev, assistantMessage]);
      } else {
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `❌ Error: ${response.error || 'Could not process question.'}`,
          timestamp: new Date(),
        };

        setChatMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };

      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  }, [inputMessage, isProcessing, document, chatMessages, setChatMessages, chatWithDocument, selectedLanguage]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleUseTranscript = () => {
    if (voiceState.transcript.trim()) {
      setInputMessage(voiceState.transcript.trim());
      clearTranscript();
    }
  };

  const handleSimplify = async () => {
    if (!document) return;
    
    setActiveOperation('simplify');
    setIsProcessing(true);
    setError(null);
    
    try {
      const response = await simplifyDocument(document.id);
      
      if (response.success && response.data) {
        setAnalysisResults(prev => ({
          ...prev,
          simplified: response.data.simplified_text,
        }));
      } else {
        setError(response.error || 'Simplification failed');
      }
    } catch (error) {
      setError('Simplification failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsProcessing(false);
      setActiveOperation(null);
    }
  };

  const handleAssessRisk = async () => {
    if (!document) return;
    
    setActiveOperation('risk');
    setIsProcessing(true);
    setError(null);
    
    try {
      const response = await assessRisk(document.id);
      
      if (response.success && response.data) {
        setAnalysisResults(prev => ({
          ...prev,
          riskAssessment: response.data.risk_assessment,
        }));
      } else {
        setError(response.error || 'Risk assessment failed');
      }
    } catch (error) {
      setError('Risk assessment failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsProcessing(false);
      setActiveOperation(null);
    }
  };

  const handleTranslate = async () => {
    if (!analysisResults.simplified) return;
    
    setActiveOperation('translate');
    setIsProcessing(true);
    setError(null);
    
    try {
      const response = await translateText(analysisResults.simplified, selectedLanguage);
      
      if (response.success && response.data) {
        setAnalysisResults(prev => ({
          ...prev,
          translated: response.data.translated_text,
        }));
      } else {
        setError(response.error || 'Translation failed');
      }
    } catch (error) {
      setError('Translation failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsProcessing(false);
      setActiveOperation(null);
    }
  };

  const sampleQuestions = [
    'What are the main obligations in this document?',
    'What are the payment terms?',
    'Are there any penalties mentioned?',
    'What happens if the contract is breached?',
    'What are the termination conditions?',
  ];

  const selectedLangName = languages.find(lang => lang.code === selectedLanguage)?.name;

  if (!document) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-12">
              <Upload className="h-16 w-16 text-gray-400 mx-auto mb-6" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                No Document Uploaded
              </h2>
              <p className="text-gray-600 mb-8">
                Please upload a legal document first to start chatting with AI.
              </p>
              <Link
                to="/upload"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all"
              >
                <Upload className="h-5 w-5" />
                <span>Upload Document</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Chat with Your Document
          </h1>
          <p className="text-xl text-gray-600">
            Ask questions, get analysis, and interact with your legal document using AI
          </p>
        </div>

        {/* Backend Status Warning */}
        {!backendStatus.connected && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <Shield className="h-6 w-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-900">Backend Server Offline</h3>
                <p className="text-red-700 mt-1">
                  Please start the backend server to use chat features.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-5 w-5 text-red-600 flex-shrink-0" />
              <span className="text-red-700">{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Chat Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Document Analysis Actions */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Document Analysis
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <button
                  onClick={handleSimplify}
                  disabled={isProcessing}
                  className="group p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 p-2 rounded-lg group-hover:bg-blue-200 transition-colors">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">Simplify Document</h3>
                      <p className="text-sm text-gray-600">Get plain-English summary</p>
                    </div>
                  </div>
                  {activeOperation === 'simplify' && isProcessing && (
                    <div className="mt-2 flex items-center space-x-2 text-blue-600">
                      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Generating...</span>
                    </div>
                  )}
                </button>

                <button
                  onClick={handleAssessRisk}
                  disabled={isProcessing}
                  className="group p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-red-100 p-2 rounded-lg group-hover:bg-red-200 transition-colors">
                      <Shield className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">Assess Risks</h3>
                      <p className="text-sm text-gray-600">Identify potential issues</p>
                    </div>
                  </div>
                  {activeOperation === 'risk' && isProcessing && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Analyzing...</span>
                    </div>
                  )}
                </button>
              </div>

              {analysisResults.simplified && selectedLanguage !== 'en' && (
                <button
                  onClick={handleTranslate}
                  disabled={isProcessing}
                  className="flex items-center space-x-3 px-4 py-3 bg-green-50 border border-green-200 text-green-800 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Globe className="h-5 w-5" />
                  <span className="font-medium">
                    Translate to {selectedLangName}
                  </span>
                  {activeOperation === 'translate' && isProcessing && (
                    <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </button>
              )}
            </div>

            {/* Analysis Results */}
            {(analysisResults.simplified || analysisResults.riskAssessment || analysisResults.translated) && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Analysis Results
                </h2>
                <div className="space-y-4">
                  {analysisResults.simplified && (
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                        <FileText className="h-5 w-5 mr-2 text-blue-600" />
                        Simplified Summary
                      </h3>
                      <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap mb-4">
                        {analysisResults.simplified}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => speak(analysisResults.simplified!)}
                          className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>Listen</span>
                        </button>
                        <button
                          onClick={stopSpeaking}
                          className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                        >
                          <VolumeX className="h-4 w-4" />
                          <span>Stop</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {analysisResults.riskAssessment && (
                    <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                      <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
                        <Shield className="h-5 w-5 mr-2 text-red-600" />
                        Risk Assessment
                      </h3>
                      <div className="prose prose-red max-w-none text-red-800 leading-relaxed whitespace-pre-wrap mb-4">
                        {analysisResults.riskAssessment}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => speak(analysisResults.riskAssessment!)}
                          className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>Listen</span>
                        </button>
                        <button
                          onClick={stopSpeaking}
                          className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                        >
                          <VolumeX className="h-4 w-4" />
                          <span>Stop</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {analysisResults.translated && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                      <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
                        <Globe className="h-5 w-5 mr-2 text-blue-600" />
                        Translation
                      </h3>
                      <div className="prose prose-blue max-w-none text-blue-800 leading-relaxed whitespace-pre-wrap mb-4">
                        {analysisResults.translated}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => speak(analysisResults.translated!)}
                          className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>Listen</span>
                        </button>
                        <button
                          onClick={stopSpeaking}
                          className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                        >
                          <VolumeX className="h-4 w-4" />
                          <span>Stop</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Chat Interface */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Interactive Chat
              </h2>

              {/* Sample Questions */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">💡 Try these questions:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {sampleQuestions.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => !isProcessing && setInputMessage(question)}
                      disabled={isProcessing}
                      className="text-left p-3 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title={question}
                    >
                      ❓ {question}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Messages */}
              <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto space-y-4 mb-6">
                {chatMessages.length === 0 ? (
                  <p className="text-gray-500 text-center italic">
                    Start a conversation by asking a question below...
                  </p>
                ) : (
                  chatMessages.slice(-10).map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[80%] p-4 rounded-lg ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-200 text-gray-900'
                        }`}
                      >
                        <div className="whitespace-pre-wrap">{message.content}</div>
                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-gray-200 text-sm text-gray-600">
                            📚 Sources: {message.sources.join(', ')}
                          </div>
                        )}
                        {message.role === 'assistant' && (
                          <div className="flex items-center space-x-2 mt-3">
                            <button
                              onClick={() => speak(message.content)}
                              className="flex items-center space-x-1 px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors"
                            >
                              <Volume2 className="h-3 w-3" />
                              <span>Speak</span>
                            </button>
                            <button
                              onClick={stopSpeaking}
                              className="flex items-center space-x-1 px-2 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700 transition-colors"
                            >
                              <VolumeX className="h-3 w-3" />
                              <span>Stop</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-gray-200 p-4 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-gray-600">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Voice Input */}
              {voiceState.isSupported && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center space-x-4 mb-3">
                    <button
                      onClick={voiceState.isRecording ? stopRecording : startRecording}
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        voiceState.isRecording
                          ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                          : 'bg-blue-500 hover:bg-blue-600'
                      } text-white shadow-lg hover:shadow-xl transform hover:scale-105`}
                    >
                      {voiceState.isRecording ? (
                        <MicOff className="h-5 w-5" />
                      ) : (
                        <Mic className="h-5 w-5" />
                      )}
                    </button>
                    
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">
                        {voiceState.isRecording
                          ? '🔴 Recording... Click to stop'
                          : 'Click the microphone to start voice input'
                        }
                      </p>
                      {voiceState.error && (
                        <p className="text-sm text-red-600 mt-1">
                          {voiceState.error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-3 min-h-[60px] mb-3">
                    <div className="text-sm text-gray-500 mb-1">Voice transcript:</div>
                    <div className="text-gray-900">
                      {voiceState.transcript || (
                        <span className="text-gray-400 italic">
                          Your speech will appear here...
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={clearTranscript}
                      className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Clear</span>
                    </button>
                    
                    <button
                      onClick={handleUseTranscript}
                      disabled={!voiceState.transcript.trim()}
                      className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Use This Text</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Chat Input */}
              <div className="flex items-end space-x-3">
                <div className="flex-1">
                  <textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask a question about the document... (or use voice input above)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    rows={3}
                    disabled={isProcessing || !backendStatus.connected}
                  />
                </div>
                <button
                  onClick={handleSend}
                  disabled={!inputMessage.trim() || isProcessing || !backendStatus.connected}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  <Send className="h-4 w-4" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Document Info */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📄 Current Document
              </h3>
              <div className="space-y-3">
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-green-800">
                    Active Document
                  </div>
                  <div className="text-sm text-green-600 truncate">
                    {document.name}
                  </div>
                </div>
                <Link
                  to="/upload"
                  className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload New Document</span>
                </Link>
              </div>
            </div>

            {/* Language Settings */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Globe className="h-5 w-5 mr-2 text-blue-600" />
                Language
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Current: <span className="font-medium">{selectedLangName}</span>
              </p>
              <Link
                to="/upload"
                className="text-sm text-blue-600 hover:text-blue-700 underline"
              >
                Change language settings
              </Link>
            </div>

            {/* Voice Features Info */}
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">
                🎤 Voice Features
              </h3>
              <div className="space-y-2 text-blue-800 text-sm">
                <div className="flex items-center space-x-2">
                  <Mic className="h-4 w-4" />
                  <span><strong>Speech-to-Text:</strong> Click microphone to speak</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Volume2 className="h-4 w-4" />
                  <span><strong>Text-to-Speech:</strong> Click speak buttons on responses</span>
                </div>
              </div>
            </div>

            {/* Help */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                💡 Tips
              </h3>
              <ul className="space-y-2 text-gray-700 text-sm">
                <li>• Ask specific questions about clauses</li>
                <li>• Request explanations in simple terms</li>
                <li>• Use voice input for convenience</li>
                <li>• Listen to responses with text-to-speech</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};