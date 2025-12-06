import React, { useEffect, useState } from 'react';
import API from '../services/api';

const TestConnection = () => {
  const [status, setStatus] = useState('Testing...');
  const [error, setError] = useState(null);

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      setStatus('Testing connection to backend...');
      const response = await API.get('/test');
      setStatus(`✅ Connected! ${response.data.message}`);
    } catch (err) {
      setError(err.message);
      setStatus('❌ Connection failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Backend Connection Test</h2>
      <div className="mb-4">
        <div className="text-sm font-medium text-gray-700">Status:</div>
        <div className={`mt-1 p-2 rounded ${error ? 'bg-red-100' : 'bg-green-100'}`}>
          {status}
        </div>
      </div>
      
      {error && (
        <div className="mb-4">
          <div className="text-sm font-medium text-gray-700">Error:</div>
          <div className="mt-1 p-2 bg-red-50 rounded text-red-700 text-sm">
            {error}
          </div>
          <div className="mt-2 text-sm text-gray-600">
            <p>Make sure:</p>
            <ol className="list-decimal list-inside ml-2 mt-1">
              <li>Backend server is running on port 5000</li>
              <li>No other service is using port 5000</li>
              <li>Check backend console for errors</li>
            </ol>
          </div>
        </div>
      )}
      
      <button
        onClick={testConnection}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition duration-150"
      >
        Test Again
      </button>
    </div>
  );
};

export default TestConnection;