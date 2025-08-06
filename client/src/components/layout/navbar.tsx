import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'wouter';
import { 
  Shield, 
  Calendar, 
  Maximize2, 
  Minimize2, 
  UserCog, 
  User, 
  LogOut,
  Menu,
  X 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../hooks/use-auth';
import { APP_CONFIG } from '../../lib/constants';

export default function Navbar() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const [location] = useLocation();

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  };

  const navItems = [
    { path: '/dashboard', icon: Shield, label: 'Dashboard' },
    { path: '/calendar', icon: Calendar, label: 'Calendar' },
    ...(user?.isAdmin ? [{ path: '/admin', icon: UserCog, label: 'Admin' }] : []),
  ];

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="glass-nav fixed w-full top-0 z-50 px-6 py-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <Link href="/dashboard">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-4 cursor-pointer"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-white">{APP_CONFIG.COMPANY_NAME}</h1>
              <p className="text-xs text-slate-400">Rotation Dashboard</p>
            </div>
          </motion.div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-6">
          {/* Navigation Links */}
          <div className="flex items-center space-x-2">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link key={path} href={path}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`btn-secondary ${
                    location === path 
                      ? 'bg-cyan-500 text-white hover:bg-cyan-600' 
                      : 'hover:bg-cyan-500/10 hover:text-cyan-400'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {label}
                </Button>
              </Link>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFullscreen}
              className="btn-secondary"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>

          {/* User Info */}
          {user && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="text-right">
                <p className="text-sm font-medium text-white">{user.username}</p>
                <p className="text-xs text-slate-400">
                  {user.isAdmin ? 'Administrator' : 'User'}
                </p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <User className="w-5 h-5 text-white" />
              </div>
            </motion.div>
          )}

          {/* Logout Button */}
          <Button onClick={logout} className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border-0 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all duration-300">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="btn-secondary"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="lg:hidden mt-4 pt-4 border-t border-[hsla(0,0%,100%,0.1)]"
        >
          <div className="space-y-2">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link key={path} href={path}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start btn-secondary ${
                    location === path 
                      ? 'bg-[hsl(200,98%,39%)] text-[hsl(240,10%,3.9%)]' 
                      : ''
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {label}
                </Button>
              </Link>
            ))}
            
            <div className="pt-4 border-t border-[hsla(0,0%,100%,0.1)]">
              {user && (
                <div className="flex items-center space-x-3 mb-4 px-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-[hsl(200,98%,39%)] to-[hsl(200,85%,45%)] rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{user.username}</p>
                    <p className="text-xs text-slate-400">
                      {user.isAdmin ? 'Administrator' : 'User'}
                    </p>
                  </div>
                </div>
              )}
              
              <Button 
                onClick={logout} 
                className="w-full btn-primary"
                size="sm"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}
