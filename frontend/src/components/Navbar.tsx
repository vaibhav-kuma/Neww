import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../context/SubscriptionContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { subscription } = useSubscription();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="bg-dark-900 border-b border-dark-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white">Streamly</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-300 hover:text-white transition-colors">
              Home
            </Link>
            <Link to="/categories" className="text-gray-300 hover:text-white transition-colors">
              Categories
            </Link>
            <Link to="/live" className="text-gray-300 hover:text-white transition-colors">
              Live
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-primary-400 hover:text-primary-300 transition-colors">
                Admin
              </Link>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {!user ? (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                {!subscription && user.role !== 'admin' && (
                  <Link to="/subscribe" className="btn-primary text-sm">
                    Subscribe
                  </Link>
                )}
                
                {user.role === 'admin' && (
                  <span className="text-xs bg-primary-600 text-white px-2 py-1 rounded">
                    Admin
                  </span>
                )}
                
                <div className="relative group">
                  <button className="flex items-center space-x-2 text-gray-300 hover:text-white">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </button>
                  
                  {/* Dropdown */}
                  <div className="absolute right-0 mt-2 w-48 bg-dark-800 rounded-lg shadow-lg border border-dark-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="py-2">
                      <Link to="/profile" className="block px-4 py-2 text-gray-300 hover:bg-dark-700">
                        Profile
                      </Link>
                      <Link to="/notifications" className="block px-4 py-2 text-gray-300 hover:bg-dark-700">
                        Notifications
                      </Link>
                      {subscription && (
                        <Link to="/subscription" className="block px-4 py-2 text-gray-300 hover:bg-dark-700">
                          My Subscription
                        </Link>
                      )}
                      <hr className="border-dark-700 my-2" />
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-red-400 hover:bg-dark-700">
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
