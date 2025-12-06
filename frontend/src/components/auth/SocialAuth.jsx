import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

const SocialAuth = () => {
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      // In a real app, you would open Google OAuth popup
      // For demo, we'll simulate with a mock
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${
        process.env.REACT_APP_GOOGLE_CLIENT_ID
      }&redirect_uri=${
        encodeURIComponent(process.env.REACT_APP_GOOGLE_REDIRECT_URI)
      }&response_type=code&scope=email profile`;
      
      window.open(googleAuthUrl, '_blank');
    } catch (error) {
      console.error('Google login error:', error);
    }
  };

  const handleFacebookLogin = async () => {
    try {
      const facebookAuthUrl = `https://www.facebook.com/v12.0/dialog/oauth?client_id=${
        process.env.REACT_APP_FACEBOOK_CLIENT_ID
      }&redirect_uri=${
        encodeURIComponent(process.env.REACT_APP_FACEBOOK_REDIRECT_URI)
      }&scope=email`;
      
      window.open(facebookAuthUrl, '_blank');
    } catch (error) {
      console.error('Facebook login error:', error);
    }
  };

  const handleGithubLogin = async () => {
    try {
      const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${
        process.env.REACT_APP_GITHUB_CLIENT_ID
      }&redirect_uri=${
        encodeURIComponent(process.env.REACT_APP_GITHUB_REDIRECT_URI)
      }&scope=user:email`;
      
      window.open(githubAuthUrl, '_blank');
    } catch (error) {
      console.error('GitHub login error:', error);
    }
  };

  const handleOAuthCallback = async (provider, code) => {
    try {
      let response;
      
      switch (provider) {
        case 'google':
          response = await authService.googleAuth(code);
          break;
        case 'facebook':
          response = await authService.facebookAuth(code);
          break;
        case 'github':
          response = await authService.githubAuth(code);
          break;
        default:
          throw new Error('Invalid provider');
      }

      if (response.success) {
        localStorage.setItem('token', response.accessToken);
        localStorage.setItem('user', JSON.stringify(response.user));
        navigate('/');
      }
    } catch (error) {
      console.error(`${provider} auth error:`, error);
    }
  };

  // Check for OAuth callback on component mount
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const provider = urlParams.get('provider');

    if (code && provider) {
      handleOAuthCallback(provider, code);
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  return (
    <div className="mt-6">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400">
            Or continue with
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {/* Google */}
        <button
          onClick={handleGoogleLogin}
          className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <span className="sr-only">Sign in with Google</span>
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"
            />
          </svg>
        </button>

        {/* Facebook */}
        <button
          onClick={handleFacebookLogin}
          className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <span className="sr-only">Sign in with Facebook</span>
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path fill="none" d="M0 0h24v24H0z"/>
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        </button>

        {/* GitHub */}
        <button
          onClick={handleGithubLogin}
          className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <span className="sr-only">Sign in with GitHub</span>
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
        <p>We'll never post to your social media without permission.</p>
      </div>
    </div>
  );
};

export default SocialAuth;