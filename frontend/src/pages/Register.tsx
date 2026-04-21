import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { generateKeyPair, exportPublicKey } from '../lib/encryption';
import { Shield, Key } from 'lucide-react';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsGenerating(true);
    
    try {
      // 1. Generate ECDH Key Pair locally
      const keyPair = await generateKeyPair();
      const pubKeyBase64 = await exportPublicKey(keyPair.publicKey);

      // 2. Register user to backend with their public key
      const response = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            username, 
            password,
            public_key: pubKeyBase64
        }),
      });

      if (!response.ok) {
        throw new Error('Registration failed. Username may exist.');
      }

      const userData = await response.json();

      // 3. Automatically login the user
      const loginResponse = await fetch('http://localhost:8000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      
      const loginData = await loginResponse.json();

      // In production, we'd wrap `keyPair.privateKey` encryption with the user's `password`
      // and store it in localStorage so they can login safely.
      // For Phase 1, we just set the private key locally in Zustand for the current session.
      setAuth(loginData.access_token, { id: userData.id, username: userData.username }, keyPair.privateKey);

      navigate('/chat');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Shield className="mx-auto h-12 w-12 text-emerald-500" />
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
          Generate Cryptographic Identity
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-700">
          <form className="space-y-6" onSubmit={handleRegister}>
            <div>
              <label className="block text-sm font-medium text-slate-300">
                Agent Alias (Username)
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 bg-slate-900 text-white focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300">
                Master Passphrase
              </label>
              <div className="mt-1 text-xs text-slate-400 mb-2">Used to encrypt your private key locally.</div>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 bg-slate-900 text-white focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-500 text-sm bg-red-500/10 p-3 rounded">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900 transition-colors disabled:opacity-50"
              >
                {isGenerating ? 'Generating Keys...' : 'Register Identity'}
                {!isGenerating && <Key className="w-4 h-4 ml-2" />}
              </button>
            </div>
          </form>
          
          <div className="mt-6 text-center text-sm text-slate-400">
            Already have an identity? <Link to="/login" className="text-emerald-500 hover:text-emerald-400">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
