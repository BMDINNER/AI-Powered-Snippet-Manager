import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@bmdnpm/logreg';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faArrowRight, faCode } from '@fortawesome/free-solid-svg-icons';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

interface ZodIssueLike {
  path: (string | number | symbol)[];
  message: string;
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate('/snippets');
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setGlobalError(null);
    setErrors({});

    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      const validationErrors: Record<string, string> = {};

      const errorObject = result.error as unknown as {
        issues?: ZodIssueLike[];
        errors?: ZodIssueLike[];
      };

      const rawIssues: ZodIssueLike[] = errorObject.issues ?? errorObject.errors ?? [];

      rawIssues.forEach((issue) => {
        const path = issue.path[0];
        if (typeof path === 'string' && !validationErrors[path]) {
          validationErrors[path] = issue.message;
        }
      });

      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      const authResult = await login(formData);
      if ('csrfToken' in authResult && typeof authResult.csrfToken === 'string') {
        localStorage.setItem('csrfToken', authResult.csrfToken);
      }
      navigate('/snippets');
    } catch (err: any) {
      console.error('Login error:', err);

      if (err.response?.status === 401) {
        setGlobalError('Invalid email or password. Please try again.');
      } else if (err.response?.data?.message) {
        setGlobalError(err.response.data.message);
      } else if (err.message) {
        setGlobalError(err.message);
      } else {
        setGlobalError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <Container size="sm" className="relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-gray-800 to-gray-600 rounded-2xl shadow-lg mb-4">
            <FontAwesomeIcon icon={faCode} className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to continue to AI Snippets</p>
        </div>

        <Card className="bg-white shadow-xl p-8 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {globalError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {globalError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <Input
                  label="Email address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  icon={faEnvelope}
                  required
                  placeholder="you@example.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <Input
                  label="Password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  icon={faLock}
                  required
                  placeholder="*********"
                />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>
            </div>

            <Button
              type="submit"
              fullWidth
              loading={loading}
              icon={faArrowRight}
              iconPosition="right"
              className="bg-gradient-to-r from-gray-800 to-gray-600 hover:from-gray-900 hover:to-gray-700 text-white py-3"
            >
              Sign in
            </Button>

            <p className="text-center text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-gray-800 hover:text-gray-900 font-semibold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </form>
        </Card>
      </Container>
    </div>
  );
};