import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Optionally verify token on page load
    const verify = async () => {
      setLoading(true);
      try {
        await authService.verifyResetToken(token);
        setValid(true);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired token');
        setValid(false);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!password || password.length < 6) return setError('Password must be at least 6 characters');
    if (password !== confirm) return setError('Passwords do not match');

    setSubmitting(true);
    try {
      const res = await authService.resetPassword(token, password);
      // Expected response: { token, user }
      if (res.token) {
        // If server returned user info, use it. Otherwise fetch profile using the token.
        if (res.user) {
          login(res.user, res.token);
          const role = res.user?.role;
          if (role === 'company') navigate('/company/dashboard');
          else if (role === 'admin') navigate('/admin/dashboard');
          else navigate('/student/dashboard');
        } else {
          // store token and try to fetch profile
          login({}, res.token);
          try {
            const profile = await authService.getProfile();
            // replace the placeholder user with real profile
            login(profile, res.token);
            const role = profile?.role;
            if (role === 'company') navigate('/company/dashboard');
            else if (role === 'admin') navigate('/admin/dashboard');
            else navigate('/student/dashboard');
          } catch (e) {
            void e; // ignore
            // unable to fetch profile, go to login page where token verification will run
            navigate('/login');
          }
        }
      } else {
        // in case server returns a message
        navigate('/login');
      }
    } catch (err) {
      console.error('Reset password error', err);
      // Prefer server-provided message
      const serverMessage = err?.response?.data?.message || err?.response?.data || null;
      const status = err?.response?.status;
      if (serverMessage) {
        setError(`Failed to reset password${status ? ` (status ${status})` : ''}: ${typeof serverMessage === 'string' ? serverMessage : JSON.stringify(serverMessage)}`);
      } else if (err?.message) {
        setError(`Failed to reset password: ${err.message}`);
      } else {
        setError('Failed to reset password');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Verifying token...</div>;

  if (!valid) return <div className="min-h-screen flex items-center justify-center">{error || 'Invalid token'} <div className="mt-2"><a href="/forgot-password" className="text-blue-600 underline">Request a new reset link</a></div></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Reset password</h2>
        <p className="mt-2 text-center text-sm text-gray-600">Enter a new password for your account.</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="card">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">{error}</div>}

            <div>
              <label className="block text-sm font-medium text-gray-700">New password</label>
              <div className="mt-1">
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-input w-full" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Confirm password</label>
              <div className="mt-1">
                <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} className="form-input w-full" required />
              </div>
            </div>

            <div>
              <button type="submit" className="w-full btn-primary" disabled={submitting}>{submitting ? 'Resetting...' : 'Reset password'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
