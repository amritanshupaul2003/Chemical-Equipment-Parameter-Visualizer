// Debug version of the AuthPage component
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User as UserIcon, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { apiService } from '@/services/api';
import { LoginRequest, RegisterRequest } from '@/types/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const DebugAuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    console.log('🚀 Submitting form:', { isLogin, formData });

    try {
      if (isLogin) {
        console.log('🔑 Attempting login...');
        const loginData: LoginRequest = {
          username: formData.username,
          password: formData.password,
        };

        const response = await apiService.login(loginData);
        console.log('✅ Login response:', response.data);

        apiService.setAuthToken(response.data.access);
        apiService.setRefreshToken(response.data.refresh);

        setSuccess('Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      } else {
        console.log('📝 Attempting registration...');
        const registerData: RegisterRequest = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
        };

        console.log('📤 Sending registration data:', registerData);
        const response = await apiService.register(registerData);
        console.log('✅ Registration response:', response.data);

        setSuccess('Registration successful! Please login.');
        setIsLogin(true);
        // Clear form
        setFormData({ username: '', email: '', password: '' });
      }
    } catch (err: unknown) {
      console.error('❌ Authentication error:', err);

      let errorMessage = 'Authentication failed';
      let debugInfo: Record<string, any> = {};

      const apiError = err as { response?: { data?: { detail?: string; message?: string }; status?: number } };

      if (apiError.response?.data?.detail) {
        errorMessage = apiError.response.data.detail;
        debugInfo = {
          status: apiError.response.status,
          data: apiError.response.data,
          message: errorMessage
        };
      } else if (apiError.response?.data?.message) {
        errorMessage = apiError.response.data.message;
        debugInfo = {
          status: apiError.response.status,
          data: apiError.response.data,
          message: errorMessage
        };
      } else if (err instanceof Error) {
        errorMessage = err.message;
        debugInfo = { message: err.message, name: err.name };
      } else {
        debugInfo = { rawError: err };
      }

      console.log('📋 Error details:', debugInfo);

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const testAPIConnection = async () => {
    console.log('🔍 Testing API connection...');

    // Test 1: Simple connectivity test
    try {
      console.log('📍 Testing basic connectivity to backend...');
      const response = await fetch('http://localhost:8000/api/', {
        method: 'GET',
        mode: 'cors',
      });
      console.log('🌐 Basic API test response:', response.status, response.statusText);
    } catch (error) {
      console.error('🚨 Basic connectivity failed:', error);
      return;
    }

    // Test 2: OPTIONS preflight
    try {
      console.log('📍 Testing OPTIONS preflight...');
      const optionsResponse = await fetch('http://localhost:8000/api/register/', {
        method: 'OPTIONS',
        mode: 'cors',
        headers: {
          'Origin': 'http://localhost:3002',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type',
        },
      });
      console.log('✈️ OPTIONS response:', optionsResponse.status, optionsResponse.statusText);
      console.log('📋 OPTIONS headers:', [...optionsResponse.headers.entries()]);
    } catch (error) {
      console.error('🚨 OPTIONS preflight failed:', error);
    }

    // Test 3: Direct POST
    try {
      console.log('📍 Testing direct POST request...');
      const testData = {
        username: 'directtest' + Date.now(),
        email: `direct${Date.now()}@test.com`,
        password: 'testpass123'
      };

      const postResponse = await fetch('http://localhost:8000/api/register/', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData),
      });

      console.log('📤 POST response status:', postResponse.status);
      console.log('📤 POST headers:', [...postResponse.headers.entries()]);

      const data = await postResponse.json();
      console.log('📤 POST response data:', data);
    } catch (error) {
      console.error('🚨 Direct POST failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-foreground">
            {isLogin ? 'Sign In (Debug Mode)' : 'Create Account (Debug Mode)'}
          </h2>
          <button
            onClick={testAPIConnection}
            className="mt-2 text-xs text-primary hover:underline"
          >
            Test API Connection
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-card p-8 rounded-lg border border-border shadow-lg"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              name="username"
              type="text"
              label="Username"
              value={formData.username}
              onChange={handleInputChange}
              required
              placeholder="Enter your username"
              icon={<UserIcon className="h-4 w-4" />}
            />

            {!isLogin && (
              <Input
                name="email"
                type="email"
                label="Email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Enter your email"
                icon={<Mail className="h-4 w-4" />}
              />
            )}

            <div className="relative">
              <Input
                name="password"
                type={showPassword ? 'text' : 'password'}
                label="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
                placeholder="Enter your password"
                icon={<Lock className="h-4 w-4" />}
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-md bg-destructive/10 border border-destructive/20"
              >
                <p className="text-sm text-destructive">{error}</p>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-md bg-green-500/10 border border-green-500/20"
              >
                <p className="text-sm text-green-600">{success}</p>
              </motion.div>
            )}

            <Button
              type="submit"
              className="w-full"
              loading={loading}
              disabled={loading}
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setSuccess(null);
              }}
              className="text-sm text-primary hover:underline"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </motion.div>

        {/* Debug Info */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>API URL: {process.env.NEXT_PUBLIC_API_URL}</p>
          <p>Frontend URL: {typeof window !== 'undefined' ? window.location.origin : 'N/A'}</p>
          <p>Auth Status: {apiService.isAuthenticated() ? 'Authenticated' : 'Not Authenticated'}</p>
          <p>Token: {apiService.getAuthToken() ? 'Present' : 'Missing'}</p>
        </div>
      </div>
    </div>
  );
};

export default DebugAuthPage;