import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, AlertCircle, Play, Sparkles, Send, Square, User } from 'lucide-react';
import { useLiveSession } from './hooks/useLiveSession';
import { ConnectionState } from './types';
import AvatarVisualizer from './components/AvatarVisualizer';

// Updated Avatar - Blonde professional woman (Roja)
const ROJA_AVATAR = "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=400&fit=crop&q=80";

const App: React.FC = () => {
  const { 
    connect, 
    disconnect, 
    connectionState, 
    error, 
    inputAnalyser, 
    outputAnalyser,
    logs,
    sendTextMessage
  } = useLiveSession();

  const [inputText, setInputText] = useState('');
  const isConnected = connectionState === ConnectionState.CONNECTED;
  const isConnecting = connectionState === ConnectionState.CONNECTING;
  const logsContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of logs
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const handleToggleConnection = () => {
    if (isConnected || isConnecting) {
      disconnect();
    } else {
      connect();
    }
  };

  const handleSendText = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputText.trim() && isConnected) {
      sendTextMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-600 rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-rose-600 rounded-full blur-[120px] opacity-20"></div>
      </div>

      <div className="z-10 w-full max-w-2xl flex flex-col items-center gap-6 h-[100dvh] py-4">
        
        {/* Header */}
        <div className="text-center space-y-2 flex-shrink-0 pt-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="bg-gradient-to-r from-blue-500 to-rose-500 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Muthu's Roja</h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Friendly AI Companion. Talk or Type.
          </p>
        </div>

        {/* Main Content Area */}
        <div className="w-full flex-1 flex flex-col gap-4 min-h-0 relative">
            
            {/* Avatars Container (Replaces Voice Box) */}
            <div className="w-full flex-shrink-0 bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden transition-all duration-300">
                {/* Status Badge */}
                <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
                    <div className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-500 animate-pulse' : 
                    isConnecting ? 'bg-yellow-500 animate-bounce' : 
                    'bg-red-500'
                    }`}></div>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    {connectionState === ConnectionState.CONNECTING ? 'Connecting...' : 
                    connectionState === ConnectionState.CONNECTED ? 'Live' : 'Offline'}
                    </span>
                </div>

                <div className="flex justify-around items-center h-full gap-8">
                    {/* User Avatar */}
                    <div className="flex flex-col items-center gap-2">
                        <AvatarVisualizer 
                            analyser={inputAnalyser}
                            isActive={isConnected}
                            icon={User}
                            alt="User"
                            borderColor="#3b82f6" // Blue
                            glowColor="#3b82f6"
                        />
                        <span className="text-xs font-medium text-blue-300 uppercase tracking-widest opacity-80">You</span>
                    </div>

                    {/* AI Avatar */}
                    <div className="flex flex-col items-center gap-2">
                         <AvatarVisualizer 
                            analyser={outputAnalyser}
                            isActive={isConnected}
                            src={ROJA_AVATAR}
                            alt="Roja"
                            borderColor="#e11d48" // Rose Red
                            glowColor="#e11d48"
                        />
                        <span className="text-xs font-medium text-rose-300 uppercase tracking-widest opacity-80">Roja</span>
                    </div>
                </div>
            </div>

            {/* Chat Logs */}
            <div 
                ref={logsContainerRef}
                className="flex-1 bg-slate-950/50 backdrop-blur-md rounded-2xl border border-slate-800 overflow-y-auto p-4 space-y-4 scroll-smooth"
            >
                {logs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                        <p className="italic text-sm">Conversation logs will appear here...</p>
                        {!isConnected && (
                            <button
                                onClick={handleToggleConnection}
                                disabled={isConnecting}
                                className={`
                                flex items-center justify-center gap-3 px-6 py-3 rounded-full font-semibold text-base transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg
                                bg-white text-slate-900 hover:bg-slate-200
                                ${isConnecting ? 'opacity-70 cursor-not-allowed' : ''}
                                `}
                            >
                                <Play className="w-4 h-4 fill-current" />
                                <span>Start Conversation</span>
                            </button>
                        )}
                    </div>
                ) : (
                    logs.map((log) => (
                        <div 
                            key={log.id} 
                            className={`flex ${log.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div 
                                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                    log.role === 'user' 
                                        ? 'bg-blue-600/20 text-blue-100 border border-blue-500/30 rounded-br-sm' 
                                        : 'bg-slate-800/80 text-slate-200 border border-slate-700 rounded-bl-sm'
                                }`}
                            >
                                <div className="font-xs opacity-50 mb-1 uppercase tracking-wider text-[10px]">
                                    {log.role === 'user' ? 'You' : 'Roja'}
                                </div>
                                {log.text}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 text-red-400 bg-red-900/20 px-4 py-2 rounded-lg border border-red-900/50 w-full justify-center">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Input Area */}
        <div className="w-full flex-shrink-0">
          <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-xl p-2 flex items-center gap-2 shadow-lg">
             {/* Mic / Stop Button */}
             <button
                onClick={handleToggleConnection}
                disabled={isConnecting}
                className={`
                  p-3 rounded-lg transition-all duration-200 flex-shrink-0
                  ${isConnected 
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30' 
                    : 'bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-600/30'
                  }
                  ${isConnecting ? 'opacity-50 cursor-not-allowed' : ''}
                `}
                title={isConnected ? "Disconnect" : "Connect"}
              >
                {isConnected ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isConnected ? "Type a message..." : "Connect to start chatting..."}
                disabled={!isConnected}
                className="flex-1 bg-transparent border-none outline-none text-white placeholder-slate-500 text-sm px-2"
              />

              {/* Send Button */}
              <button
                onClick={() => handleSendText()}
                disabled={!isConnected || !inputText.trim()}
                className={`
                  p-3 rounded-lg transition-all duration-200 flex-shrink-0
                  ${inputText.trim() && isConnected
                    ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-md transform hover:scale-105' 
                    : 'bg-slate-700/30 text-slate-500 cursor-not-allowed'
                  }
                `}
              >
                <Send className="w-5 h-5" />
              </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;