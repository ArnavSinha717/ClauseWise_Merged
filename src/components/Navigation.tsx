import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scale, Home, Upload, MessageCircle } from 'lucide-react';
import { useBackend } from '../hooks/useBackend';

export const Navigation: React.FC = () => {
  const location = useLocation();
  const { status: backendStatus } = useBackend();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/upload', label: 'Upload', icon: Upload },
    { path: '/chat', label: 'Chat', icon: MessageCircle },
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-xl">
              <Scale className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">ClauseWise</h1>
              <p className="text-xs text-gray-500">Legal AI Assistant</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-8">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-all ${
                  location.pathname === path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Backend Status */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              backendStatus.connected ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span className={`text-sm font-medium ${
              backendStatus.connected ? 'text-green-700' : 'text-red-700'
            }`}>
              {backendStatus.connected ? 'Connected' : 'Offline'}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
};