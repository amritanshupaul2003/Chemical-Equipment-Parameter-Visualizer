'use client';

import React, { useState } from 'react';

const SimpleTestPage: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testSteps = async () => {
    addLog('🚀 Starting network test...');
    
    // Step 1: Check if we can reach the backend at all
    try {
      addLog('📍 Step 1: Testing basic connectivity...');
      const response = await fetch('http://localhost:8000/');
      addLog(`✅ Backend reachable: ${response.status}`);
    } catch (error) {
      addLog(`❌ Backend unreachable: ${error}`);
      return;
    }

    // Step 2: Test API endpoint
    try {
      addLog('📍 Step 2: Testing API endpoint...');
      const response = await fetch('http://localhost:8000/api/');
      addLog(`✅ API endpoint: ${response.status}`);
    } catch (error) {
      addLog(`❌ API endpoint failed: ${error}`);
      return;
    }

    // Step 3: Test without CORS headers (like a normal browser request)
    try {
      addLog('📍 Step 3: Testing browser-like request...');
      const testData = {
        username: `testuser${Date.now()}`,
        email: `test${Date.now()}@example.com`,
        password: 'testpass123'
      };

      const response = await fetch('http://localhost:8000/api/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData),
      });
      
      addLog(`✅ Registration request sent: ${response.status}`);
      const data = await response.json();
      addLog(`✅ Response: ${JSON.stringify(data)}`);
    } catch (error) {
      addLog(`❌ Registration failed: ${error}`);
    }

    addLog('🏁 Test completed!');
  };

  return (
    <div className="min-h-screen p-8 bg-background">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Network Connection Test</h1>
        
        <button 
          onClick={testSteps}
          className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Start Test
        </button>

        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg h-96 overflow-y-auto">
          <h2 className="font-semibold mb-2">Test Logs:</h2>
          {logs.length === 0 ? (
            <p className="text-gray-500">Click "Start Test" to begin...</p>
          ) : (
            <div className="space-y-1 font-mono text-sm">
              {logs.map((log, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-1">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 p-4 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
          <h3 className="font-semibold mb-2">Troubleshooting Tips:</h3>
          <ul className="text-sm space-y-1">
            <li>• Make sure Django backend is running on port 8000</li>
            <li>• Check browser console for additional errors</li>
            <li>• Try in incognito mode</li>
            <li>• Disable browser extensions temporarily</li>
            <li>• Check Windows firewall settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SimpleTestPage;