import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowRight, Sparkles } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      localStorage.setItem('chatmate_token', 'mock_token_123');
      setIsLoading(false);
      navigate('/');
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Dynamic Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="z-10 w-full max-w-md p-8 relative">
        {/* Glassmorphism Card */}
        <div className="absolute inset-0 bg-secondary/40 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl" />
        
        <div className="relative z-20 flex flex-col items-center">
          <div className="bg-primary/20 p-4 rounded-2xl mb-6 shadow-inner ring-1 ring-white/10">
            <MessageSquare size={40} className="text-primary drop-shadow-md" />
          </div>
          
          <h1 className="text-4xl font-extrabold mb-2 tracking-tight bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
            ChatMate
          </h1>
          <p className="text-muted-foreground mb-8 text-center flex items-center gap-2">
            Your intelligent AI companion <Sparkles size={16} className="text-primary" />
          </p>

          <form onSubmit={handleLogin} className="w-full space-y-5">
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground/80 pl-1">Email</label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-inner"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground/80 pl-1">Password</label>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-inner"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full relative group overflow-hidden rounded-xl p-[1px] mt-4 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-primary via-blue-500 to-primary rounded-xl opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative bg-black/20 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-all duration-300 group-hover:bg-transparent">
                <span className="font-semibold text-white drop-shadow-sm">
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </span>
                {!isLoading && <ArrowRight size={18} className="text-white group-hover:translate-x-1 transition-transform" />}
              </div>
            </button>
          </form>
          
          <p className="mt-8 text-xs text-muted-foreground/60 text-center">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
