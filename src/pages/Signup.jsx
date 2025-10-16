import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient.js';

const Signup = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate('/login');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Form validation
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match (पासवर्ड मेल नहीं खाते)');
    }
    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters (पासवर्ड कम से कम 6 अक्षरों का होना चाहिए)');
    }

    setLoading(true);
    
    try {
      // Create user with Supabase Auth
      const { data: authData, error: signUpError } = await signUp(formData.email, formData.password);
      
      if (signUpError) throw signUpError;

      // Insert user data into web_portal_users table
      const { error: profileError } = await supabase
        .from('web_portal_users')
        .insert([
          { 
            email: formData.email,
            full_name: formData.full_name,
          }
        ]);

      if (profileError) throw profileError;

      // Show success message and prepare for redirect
      setSuccess('Account created successfully! Redirecting to login... (खाता सफलतापूर्वक बनाया गया! लॉगिन पेज पर पुनर्निर्देशित किया जा रहा है...)');
      
      // Reset form
      setFormData({
        full_name: '',
        email: '',
        password: '',
        confirmPassword: ''
      });

    } catch (err) {
      console.error('Signup error:', err);
      const errorMessage = err.message || 'Failed to create account (खाता बनाने में विफल)';
      setError(errorMessage.includes('already registered') 
        ? 'Email already in use (यह ईमेल पहले से उपयोग में है)' 
        : errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-gray-100 to-gray-200 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Sign Up (पंजीकरण करें)
        </h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md mb-4" role="alert">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md mb-4" role="alert">
            {success}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="fullName" className="block text-gray-700 text-sm font-medium mb-1">
              Full Name (पूरा नाम)
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              className="border border-gray-300 rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              placeholder="John Doe"
              value={formData.full_name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-gray-700 text-sm font-medium mb-1">
              Email (ईमेल)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="border border-gray-300 rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-gray-700 text-sm font-medium mb-1">
              Password (पासवर्ड)
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength="6"
              className="border border-gray-300 rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-gray-700 text-sm font-medium mb-1">
              Confirm Password (पासवर्ड की पुष्टि करें)
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength="6"
              className="border border-gray-300 rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Sign Up (पंजीकरण करें)'}
            </button>
          </div>
        </form>

        <div className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
            Log In (लॉग इन करें)
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;