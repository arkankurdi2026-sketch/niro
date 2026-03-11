/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Trash2, 
  Terminal,
  Cpu,
  MessageSquare,
  Plus,
  Settings,
  MoreVertical,
  ArrowDown,
  Image as ImageIcon,
  UserPlus,
  Save,
  Search,
  Activity,
  Flame,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Timer,
  Clock,
  X,
  Users,
  Music,
  Play,
  Pause,
  SkipForward,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  mediaUrl?: string;
  mediaType?: string;
  timestamp: Date;
  expiresAt?: number;
}

interface Story {
  id: string;
  author: 'user' | 'model';
  content?: string;
  mediaUrl?: string;
  mediaType?: string;
  timestamp: Date;
  expiresAt: number;
}

export default function App() {
  const [niroMessages, setNiroMessages] = useState<Message[]>([]);
  const [groupMessages, setGroupMessages] = useState<Message[]>([]);
  const [activeChat, setActiveChat] = useState<'niro' | 'group'>('niro');
  
  const messages = activeChat === 'niro' ? niroMessages : groupMessages;
  const setMessages = activeChat === 'niro' ? setNiroMessages : setGroupMessages;

  const [stories, setStories] = useState<Story[]>([]);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<string | null>(null);
  const [isImagePickerOpen, setIsImagePickerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [streakCount, setStreakCount] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const moodTracks = [
    { name: 'NEURAL_CHILL', mood: 'Lo-fi', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    { name: 'CYBER_PULSE', mood: 'Cyberpunk', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    { name: 'VOID_ECHO', mood: 'Ambient', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
    { name: 'DEEP_SYNC', mood: 'Focus', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  ];

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  const nextTrack = () => {
    const nextIndex = (currentTrackIndex + 1) % moodTracks.length;
    setCurrentTrackIndex(nextIndex);
    setIsMusicPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current && isMusicPlaying) {
      audioRef.current.play().catch(e => console.error("Audio play failed", e));
    }
  }, [currentTrackIndex]);

  const [friends, setFriends] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);
  const [userEmail] = useState('mediasdiq930@gmail.com'); // Current user from context

  const fetchFriends = async () => {
    try {
      const res = await fetch(`/api/friends/${userEmail}`);
      const data = await res.json();
      setFriends(data);
    } catch (e) {
      console.error("Failed to fetch friends", e);
    }
  };

  const fetchStreak = async () => {
    try {
      const res = await fetch(`/api/user/${userEmail}`);
      const data = await res.json();
      if (data.streak_count !== undefined) {
        setStreakCount(data.streak_count);
      }
    } catch (e) {
      console.error("Failed to fetch streak", e);
    }
  };

  const updateStreak = async () => {
    try {
      const res = await fetch(`/api/user/${userEmail}/activity`, { method: 'POST' });
      const data = await res.json();
      if (data.streak_count !== undefined) {
        setStreakCount(data.streak_count);
      }
    } catch (e) {
      console.error("Failed to update streak", e);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await fetch(`/api/friends/requests/${userEmail}`);
      const data = await res.json();
      setPendingRequests(data);
    } catch (e) {
      console.error("Failed to fetch requests", e);
    }
  };

  const handleSearchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await fetch(`/api/users/search?q=${query}&currentUser=${userEmail}`);
      const data = await res.json();
      setSearchResults(data);
    } catch (e) {
      console.error("Search failed", e);
    }
  };

  const sendFriendRequest = async (receiverEmail: string) => {
    try {
      const res = await fetch('/api/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderEmail: userEmail, receiverEmail })
      });
      if (res.ok) {
        showToast("Friend request sent!");
        setSearchResults(prev => prev.filter(u => u.email !== receiverEmail));
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to send request");
      }
    } catch (e) {
      showToast("Error sending request");
    }
  };

  const respondToRequest = async (requestId: number, action: 'accept' | 'reject') => {
    try {
      const res = await fetch('/api/friends/request/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action, currentUserEmail: userEmail })
      });
      if (res.ok) {
        showToast(action === 'accept' ? "Friend request accepted!" : "Request rejected");
        fetchRequests();
        fetchFriends();
      }
    } catch (e) {
      showToast("Error responding to request");
    }
  };

  useEffect(() => {
    fetchFriends();
    fetchRequests();
    fetchStreak();
    // Poll for requests every 30 seconds
    const interval = setInterval(fetchRequests, 30000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [selfDestructTimer, setSelfDestructTimer] = useState<number | null>(null);
  const [userStatus, setUserStatus] = useState<'online' | 'away' | 'offline'>('online');
  const [systemLogs, setSystemLogs] = useState<{id: number, time: string, message: string, type: 'info'|'warning'|'error'}[]>([
    { id: 1, time: '09:34:15', message: 'Neural link established', type: 'info' },
    { id: 2, time: '09:35:02', message: 'Syncing cognitive patterns', type: 'info' },
    { id: 3, time: '09:36:56', message: 'Search index updated', type: 'info' },
    { id: 4, time: '09:37:57', message: 'Image generation module online', type: 'info' },
    { id: 5, time: '09:48:59', message: 'Latency spike detected', type: 'warning' },
    { id: 6, time: '09:50:55', message: 'Vertical scroll arrangement initialized', type: 'info' },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Screenshot detection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Detect PrintScreen key (Windows/Linux)
      if (e.key === 'PrintScreen') {
        showToast("Screenshot detected!");
      }
      // Detect Cmd+Shift+3 or Cmd+Shift+4 (Mac)
      if (e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4')) {
        showToast("Screenshot detected!");
      }
      // Detect Windows+Shift+S (Windows Snipping Tool)
      if (e.metaKey && e.shiftKey && e.key.toLowerCase() === 's') {
        showToast("Screenshot detected!");
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let currentStream: MediaStream | null = null;
    if (isVideoEnabled && isCallActive) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(s => {
          currentStream = s;
          setStream(s);
        })
        .catch(err => {
          console.error("Camera error:", err);
          setIsVideoEnabled(false);
        });
    } else {
      setStream(null);
    }

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isVideoEnabled, isCallActive]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, isVideoEnabled]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [isCallActive]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.expiresAt || msg.expiresAt > now);
        if (filtered.length !== prev.length) {
          return filtered;
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setSelectedMedia(reader.result as string);
          setSelectedMediaType('audio/webm');
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      showToast("Could not access microphone for recording.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) { // 20MB limit for videos/images
        showToast("File too large. Please select a file under 20MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedMedia(reader.result as string);
        setSelectedMediaType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStory = () => {
    if ((!input.trim() && !selectedMedia) || isLoading) return;

    const newStory: Story = {
      id: Date.now().toString(),
      author: 'user',
      content: input.trim() || undefined,
      mediaUrl: selectedMedia || undefined,
      mediaType: selectedMediaType || undefined,
      timestamp: new Date(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };

    setStories(prev => [...prev, newStory]);
    setInput('');
    setSelectedMedia(null);
    setSelectedMediaType(null);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && !selectedMedia) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      mediaUrl: selectedMedia || undefined,
      mediaType: selectedMediaType || undefined,
      timestamp: new Date(),
      expiresAt: selfDestructTimer ? Date.now() + selfDestructTimer : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    updateStreak();
    const currentInput = input;
    const currentMedia = selectedMedia;
    const currentMediaType = selectedMediaType;
    setInput('');
    setSelectedMedia(null);
    setSelectedMediaType(null);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      let isImageRequest = false;
      let actualPrompt = currentInput;
      
      if (currentInput.trim().toLowerCase().startsWith('/imagine ') || currentInput.trim().toLowerCase().startsWith('/image ')) {
        isImageRequest = true;
        actualPrompt = currentInput.replace(/^\/(imagine|image)\s+/i, '');
      } else if (currentInput.toLowerCase().includes('generate an image') || currentInput.toLowerCase().includes('create an image')) {
        isImageRequest = true;
      }

      if (isImageRequest) {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: actualPrompt,
        });
        
        let generatedImageUrl = '';
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            generatedImageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          }
        }
        
        if (generatedImageUrl) {
          const aiMessage: Message = {
            id: Date.now().toString(),
            role: 'model',
            content: "Here is the generated image:",
            mediaUrl: generatedImageUrl,
            mediaType: 'image/jpeg',
            timestamp: new Date(),
            expiresAt: selfDestructTimer ? Date.now() + selfDestructTimer : undefined,
          };
          setMessages(prev => [...prev, aiMessage]);
        } else {
          throw new Error("Failed to generate image.");
        }
      } else {
        const model = "gemini-3-flash-preview";
        
        const parts: any[] = [];
        
        if (currentMedia) {
          let base64Data = '';
          let mimeType = currentMediaType || 'image/jpeg';
          
          if (currentMedia.startsWith('data:')) {
            base64Data = currentMedia.split(',')[1];
            mimeType = currentMedia.split(';')[0].split(':')[1];
            parts.push({
              inlineData: {
                data: base64Data,
                mimeType: mimeType
              }
            });
          } else {
            try {
              const res = await fetch(currentMedia);
              const blob = await res.blob();
              mimeType = blob.type;
              base64Data = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
                reader.readAsDataURL(blob);
              });
              parts.push({
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType
                }
              });
            } catch (e) {
              console.error("Failed to fetch preset image", e);
            }
          }
        }
        
        if (currentInput.trim()) {
          parts.push({ text: currentInput });
        }

        const history = messages.slice(-6).map(msg => ({
          role: msg.role,
          parts: [{ text: msg.content }]
        }));

        const response = await ai.models.generateContentStream({
          model: model,
          contents: [
            ...history,
            { role: 'user', parts: parts }
          ],
          config: activeChat === 'group' ? {
            systemInstruction: "You are participating in a group chat with the user. You must act as 4 distinct AI personas: Aura_7 (analytical, precise), Xenon_9 (creative, chaotic), Vortex_X (cynical, direct), and Nova_Prime (enthusiastic, supportive). When responding, you must prefix your message with the name of the persona speaking, e.g., 'Aura_7: [message]'. You can have multiple personas respond in a single turn by separating their messages with double newlines. Do not include 'Niro:' in your response."
          } : undefined
        });

        const aiMessageId = Date.now().toString();
        const aiMessage: Message = {
          id: aiMessageId,
          role: 'model',
          content: '',
          timestamp: new Date(),
          expiresAt: selfDestructTimer ? Date.now() + selfDestructTimer : undefined,
        };

        setMessages(prev => [...prev, aiMessage]);

        let fullText = '';
        for await (const chunk of response) {
          fullText += chunk.text;
          setMessages(prev => prev.map(msg => 
            msg.id === aiMessageId ? { ...msg, content: fullText } : msg
          ));
        }
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'model',
        content: "System error: Failed to establish connection with neural network. Please verify API configuration.",
        timestamp: new Date(),
        expiresAt: selfDestructTimer ? Date.now() + selfDestructTimer : undefined,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const presetImages = [
    { id: 1, url: 'https://picsum.photos/seed/tech1/800/600', label: 'Circuitry' },
    { id: 2, url: 'https://picsum.photos/seed/tech2/800/600', label: 'Neural Mesh' },
    { id: 3, url: 'https://picsum.photos/seed/tech3/800/600', label: 'Data Stream' },
    { id: 4, url: 'https://picsum.photos/seed/tech4/800/600', label: 'Quantum Core' },
    { id: 5, url: 'https://picsum.photos/seed/tech5/800/600', label: 'Cyber City' },
    { id: 6, url: 'https://picsum.photos/seed/tech6/800/600', label: 'Bio Interface' },
  ];

  const handleSelectPreset = (url: string) => {
    setSelectedMedia(url);
    setSelectedMediaType('image/jpeg');
    setIsImagePickerOpen(false);
  };

  const displayMessages = React.useMemo(() => {
    if (activeChat === 'niro') return messages.map(m => ({ ...m, sender: m.role === 'user' ? 'user' : 'Niro' }));
    
    const flattened: (Message & { sender: string })[] = [];
    messages.forEach(msg => {
      if (msg.role === 'user') {
        flattened.push({ ...msg, sender: 'user' });
      } else {
        const parts = msg.content.split(/(?=(?:Aura_7|Xenon_9|Vortex_X|Nova_Prime|Niro):\s*)/);
        parts.forEach((part, i) => {
          if (!part.trim()) return;
          const match = part.match(/^([A-Za-z0-9_]+):\s*(.*)/s);
          if (match) {
            flattened.push({
              ...msg,
              id: `${msg.id}-${i}`,
              sender: match[1],
              content: match[2].trim()
            });
          } else {
            flattened.push({
              ...msg,
              id: `${msg.id}-${i}`,
              sender: 'Niro',
              content: part.trim()
            });
          }
        });
      }
    });
    return flattened;
  }, [messages, activeChat]);

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-300 font-sans overflow-hidden">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-6 left-1/2 z-[100] bg-red-500/20 border border-red-500/50 text-white px-4 py-2 rounded-xl backdrop-blur-md shadow-[0_0_20px_rgba(239,68,68,0.2)]"
          >
            <p className="text-sm font-medium">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Story Viewer Modal */}
      <AnimatePresence>
        {activeStoryIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center"
          >
            <button 
              className="absolute top-6 right-6 text-white/50 hover:text-white z-50 p-2"
              onClick={() => setActiveStoryIndex(null)}
            >
              <X className="w-8 h-8" />
            </button>
            
            <div className="w-full max-w-md aspect-[9/16] bg-zinc-900 rounded-3xl overflow-hidden relative border border-white/10 flex flex-col shadow-2xl">
              {/* Progress bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-20">
                <motion.div 
                  key={activeStoryIndex}
                  className="h-full bg-white"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 5, ease: 'linear' }}
                  onAnimationComplete={() => {
                    const validStories = stories.filter(s => s.expiresAt > Date.now());
                    if (activeStoryIndex < validStories.length - 1) {
                      setActiveStoryIndex(activeStoryIndex + 1);
                    } else {
                      setActiveStoryIndex(null);
                    }
                  }}
                />
              </div>
              
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center">
                  {stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.author === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
                <span className="text-white text-sm font-medium drop-shadow-md">
                  {stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.author === 'user' ? 'You' : 'Niro'}
                </span>
                <span className="text-white/50 text-xs ml-2 drop-shadow-md">
                  {stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.timestamp 
                    ? new Date(stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                    : ''}
                </span>
              </div>
              
              <div className="flex-1 relative flex items-center justify-center bg-black">
                {stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.mediaUrl ? (
                  stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].mediaType?.startsWith('video/') ? (
                    <video src={stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].mediaUrl} autoPlay playsInline className="w-full h-full object-cover" />
                  ) : stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].mediaType?.startsWith('audio/') ? (
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center animate-pulse">
                        <Mic className="w-10 h-10 text-emerald-500" />
                      </div>
                      <audio src={stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].mediaUrl} autoPlay controls className="w-full max-w-[250px]" />
                    </div>
                  ) : (
                    <img src={stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].mediaUrl} className="w-full h-full object-contain" />
                  )
                ) : null}
                
                {stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.content && (
                  <div className={`absolute ${stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.mediaUrl ? 'bottom-10 left-4 right-4 bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10' : 'inset-0 flex items-center justify-center p-8'}`}>
                    <p className={`text-white text-center ${stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex]?.mediaUrl ? 'text-sm' : 'text-2xl font-light leading-relaxed'}`}>
                      {stories.filter(s => s.expiresAt > Date.now())[activeStoryIndex].content}
                    </p>
                  </div>
                )}
              </div>
              
              {/* Navigation overlay */}
              <div className="absolute inset-0 flex z-10">
                <div 
                  className="flex-1 cursor-pointer" 
                  onClick={() => setActiveStoryIndex(Math.max(0, activeStoryIndex - 1))}
                />
                <div 
                  className="flex-1 cursor-pointer" 
                  onClick={() => {
                    const validStories = stories.filter(s => s.expiresAt > Date.now());
                    if (activeStoryIndex < validStories.length - 1) {
                      setActiveStoryIndex(activeStoryIndex + 1);
                    } else {
                      setActiveStoryIndex(null);
                    }
                  }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Friend Management Modal */}
      <AnimatePresence>
        {isFriendModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-white">Neural Connections</h2>
                  <p className="text-xs text-zinc-500">Manage your neural links and requests</p>
                </div>
                <button 
                  onClick={() => setIsFriendModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full text-zinc-500 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                {/* Pending Requests */}
                {pendingRequests.length > 0 && (
                  <section>
                    <h3 className="text-[10px] uppercase tracking-[0.2em] text-emerald-500 font-bold mb-4">Incoming Requests</h3>
                    <div className="space-y-3">
                      {pendingRequests.map((req) => (
                        <div key={req.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-white/10 flex items-center justify-center font-bold text-zinc-400">
                              {req.sender_avatar}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-white">{req.sender_name}</div>
                              <div className="text-[10px] text-zinc-500 font-mono">{req.sender_email}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => respondToRequest(req.id, 'accept')}
                              className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 text-xs font-medium rounded-lg hover:bg-emerald-500/20 transition-colors"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => respondToRequest(req.id, 'reject')}
                              className="px-3 py-1.5 bg-red-500/10 text-red-500 text-xs font-medium rounded-lg hover:bg-red-500/20 transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Search Users */}
                <section>
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-4">Search New Links</h3>
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input 
                      type="text" 
                      placeholder="Search by name or email..." 
                      onChange={(e) => handleSearchUsers(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    {searchResults.map((user) => (
                      <div key={user.email} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-white/10 flex items-center justify-center font-bold text-zinc-400">
                            {user.avatar}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">{user.name}</div>
                            <div className="text-[10px] text-zinc-500 font-mono">{user.email}</div>
                          </div>
                        </div>
                        <button 
                          onClick={() => sendFriendRequest(user.email)}
                          className="p-2 bg-white/5 text-zinc-400 rounded-lg hover:bg-emerald-500/10 hover:text-emerald-500 transition-all"
                          title="Send Request"
                        >
                          <UserPlus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {searchResults.length === 0 && (
                      <div className="text-center py-8 text-zinc-600 text-xs italic">
                        Enter a query to find neural nodes
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="border-r border-white/5 bg-[#0A0A0A] flex flex-col overflow-hidden"
      >
        <div className="p-4 border-bottom border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Cpu className="w-5 h-5 text-emerald-500" />
            </div>
            <span className="font-mono font-medium tracking-tight text-white">NIRO_CORE</span>
          </div>
          <button 
            onClick={clearChat}
            className="p-1.5 hover:bg-white/5 rounded-md transition-colors text-zinc-400 hover:text-white"
            title="New Chat Session"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-white/5">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search messages..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {searchQuery ? (
            <div className="px-2 py-4">
              <h3 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold mb-4">Search Results</h3>
              <div className="space-y-2">
                {messages.filter(msg => msg.content.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                  messages.filter(msg => msg.content.toLowerCase().includes(searchQuery.toLowerCase())).map((msg, idx) => (
                    <div key={idx} className="w-full p-3 rounded-lg bg-white/5 text-sm text-zinc-300">
                      <div className="text-[10px] text-emerald-500 mb-1 font-mono uppercase">{msg.role}</div>
                      <div className="line-clamp-3">{msg.content}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-zinc-500 text-center py-4">No messages found</div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="px-2 py-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold mb-4">Active Sessions</h3>
                <div className="space-y-1">
                  <button 
                    onClick={() => setActiveChat('niro')}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeChat === 'niro' ? 'bg-white/5 text-zinc-100' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    }`}
                  >
                    <MessageSquare className={`w-4 h-4 ${activeChat === 'niro' ? 'text-emerald-500' : 'text-zinc-500'}`} />
                    <span className="truncate">Niro Link</span>
                  </button>
                  <button 
                    onClick={() => setActiveChat('group')}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeChat === 'group' ? 'bg-white/5 text-zinc-100' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    }`}
                  >
                    <Users className={`w-4 h-4 ${activeChat === 'group' ? 'text-blue-500' : 'text-zinc-500'}`} />
                    <span className="truncate">Neural Network Group</span>
                  </button>
                </div>
              </div>

              <div className="px-2 py-4 border-t border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">Neural Network</h3>
                    {pendingRequests.length > 0 && (
                      <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    )}
                  </div>
                  <button 
                    onClick={() => setIsFriendModalOpen(true)}
                    className="p-1 hover:bg-white/5 rounded text-zinc-500 hover:text-emerald-500 transition-colors relative"
                    title="Add Neural Link"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {pendingRequests.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-[8px] text-white w-3 h-3 rounded-full flex items-center justify-center font-bold">
                        {pendingRequests.length}
                      </span>
                    )}
                  </button>
                </div>
                <div className="space-y-1">
                  {friends.length > 0 ? (
                    friends.map((friend) => (
                      <button 
                        key={friend.email}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 group transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-md bg-zinc-800 border border-white/10 flex items-center justify-center text-[10px] font-bold text-zinc-400">
                            {friend.avatar}
                          </div>
                          <span className="text-sm text-zinc-400 group-hover:text-zinc-200 truncate">{friend.name}</span>
                        </div>
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          friend.status === 'online' ? 'bg-emerald-500' : 
                          friend.status === 'away' ? 'bg-amber-500' : 'bg-zinc-700'
                        }`} />
                      </button>
                    ))
                  ) : (
                    <div className="text-[10px] text-zinc-600 px-3 py-2 italic">No neural links established</div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button 
            onClick={() => {
              const btn = document.getElementById('save-profile-label');
              if (btn) {
                const originalText = btn.innerText;
                btn.innerText = 'SYNC COMPLETE';
                btn.classList.add('text-emerald-500');
                setTimeout(() => {
                  btn.innerText = originalText;
                  btn.classList.remove('text-emerald-500');
                }, 2000);
              }
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-sm transition-all group"
          >
            <Save className="w-4 h-4 group-hover:text-emerald-500 transition-colors" />
            <span id="save-profile-label">Save Profile</span>
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-sm transition-colors">
            <Settings className="w-4 h-4" />
            <span>System Config</span>
          </button>
          <button 
            onClick={() => {
              const statuses: ('online' | 'away' | 'offline')[] = ['online', 'away', 'offline'];
              setUserStatus(statuses[(statuses.indexOf(userStatus) + 1) % statuses.length]);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left"
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-white/10">
                <User className="w-4 h-4 text-zinc-400" />
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-[#0A0A0A] rounded-full ${
                userStatus === 'online' ? 'bg-emerald-500' : 
                userStatus === 'away' ? 'bg-amber-500' : 'bg-zinc-500'
              }`} />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs text-zinc-300 truncate">arkankurdi2026@gmail.com</span>
              <span className={`text-[10px] font-mono uppercase tracking-wider ${
                userStatus === 'online' ? 'text-emerald-500' : 
                userStatus === 'away' ? 'text-amber-500' : 'text-zinc-500'
              }`}>
                {userStatus}
              </span>
            </div>
          </button>
        </div>
      </motion.aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative bg-[#050505]">
        {/* Header */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-[#050505]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-md transition-colors"
            >
              <Terminal className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h2 className="text-sm font-medium text-white">
                {activeChat === 'group' ? 'Neural Network Group' : 'Neural Interface v2.5'}
              </h2>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-emerald-500/80 uppercase tracking-wider font-mono">
                  {activeChat === 'group' ? '4 Nodes Online' : 'System Online'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            {streakCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full group cursor-default" title="Daily Activity Streak">
                <Flame className="w-4 h-4 text-orange-500 group-hover:animate-bounce" />
                <span className="text-xs font-mono font-bold text-orange-500">{streakCount}</span>
              </div>
            )}
            <div className="hidden lg:flex items-center gap-6 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-500" />
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Latency: <span className="text-zinc-300">12ms</span></span>
              </div>
              <div className="w-px h-3 bg-white/10" />
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Sync: <span className="text-zinc-300">99.9%</span></span>
              </div>
              <div className="w-px h-3 bg-white/10" />
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Load: <span className="text-zinc-300">0.42</span></span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { setIsCallActive(true); setIsVideoEnabled(true); }}
                className="p-2 hover:bg-emerald-500/10 hover:text-emerald-400 rounded-md transition-colors text-zinc-500"
                title="Start Video Link"
              >
                <Video className="w-5 h-5" />
              </button>
              <button 
                onClick={() => { setIsCallActive(true); setIsVideoEnabled(false); }}
                className="p-2 hover:bg-emerald-500/10 hover:text-emerald-400 rounded-md transition-colors text-zinc-500"
                title="Start Voice Link"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button 
                onClick={clearChat}
                className="p-2 hover:bg-red-500/10 hover:text-red-400 rounded-md transition-colors text-zinc-500"
                title="Clear Session"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
                className={`p-2 rounded-md transition-colors ${isRightSidebarOpen ? 'bg-emerald-500/10 text-emerald-500' : 'hover:bg-white/5 text-zinc-500'}`}
                title="System Activity"
              >
                <Activity className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Call Overlay */}
        <AnimatePresence>
          {isCallActive && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-20 bg-[#050505]/95 backdrop-blur-xl flex flex-col items-center justify-center"
            >
              {/* Pulsating rings */}
              <div className="relative flex items-center justify-center mb-12">
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute w-40 h-40 rounded-full border border-emerald-500/30"
                />
                <motion.div 
                  animate={{ scale: [1, 2, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute w-40 h-40 rounded-full border border-emerald-500/20"
                />
                <div className="w-28 h-28 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center z-10 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                  <Bot className="w-12 h-12 text-emerald-500" />
                </div>
              </div>
              
              <h2 className="text-2xl font-mono text-zinc-100 mb-3 tracking-widest">NIRO_CORE</h2>
              <div className="flex items-center gap-3 mb-12">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-emerald-500 font-mono text-sm tracking-widest">
                  {formatTime(callDuration)} • SECURE LINK
                </p>
              </div>

              <div className="flex items-center gap-8">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-5 rounded-full transition-all ${isMuted ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'}`}
                >
                  {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <button 
                  onClick={() => {
                    setIsCallActive(false);
                    setIsVideoEnabled(false);
                  }}
                  className="p-5 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)]"
                >
                  <PhoneOff className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => setIsVideoEnabled(!isVideoEnabled)}
                  className={`p-5 rounded-full transition-all ${!isVideoEnabled ? 'bg-red-500/20 text-red-500 border border-red-500/30' : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'}`}
                >
                  {!isVideoEnabled ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                </button>
              </div>

              {/* Video PIP */}
              <AnimatePresence>
                {isVideoEnabled && stream && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: 20 }}
                    className="absolute bottom-8 right-8 w-48 h-72 bg-zinc-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl z-30"
                  >
                    <video 
                      ref={videoRef}
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                    <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/50 px-2 py-1 rounded-md backdrop-blur-md">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-mono text-white drop-shadow-md">LOCAL_FEED</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar"
        >
          {/* Stories Bar */}
          {stories.filter(s => s.expiresAt > Date.now()).length > 0 && (
            <div className="flex gap-4 pb-4 overflow-x-auto custom-scrollbar border-b border-white/5 mb-8">
              {stories.filter(s => s.expiresAt > Date.now()).map((story, idx) => (
                <button
                  key={story.id}
                  onClick={() => setActiveStoryIndex(idx)}
                  className="flex flex-col items-center gap-2 flex-shrink-0"
                >
                  <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-blue-500 to-emerald-500">
                    <div className="w-full h-full rounded-full border-2 border-[#0A0A0A] overflow-hidden bg-zinc-800 flex items-center justify-center relative">
                      {story.mediaUrl ? (
                        story.mediaType?.startsWith('video/') ? (
                          <video src={story.mediaUrl} className="w-full h-full object-cover" />
                        ) : story.mediaType?.startsWith('audio/') ? (
                          <Mic className="w-6 h-6 text-emerald-500" />
                        ) : (
                          <img src={story.mediaUrl} className="w-full h-full object-cover" />
                        )
                      ) : (
                        <span className="text-[10px] text-zinc-400 px-2 text-center leading-tight line-clamp-3">
                          {story.content}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {story.author === 'user' ? 'You' : 'Niro'}
                  </span>
                </button>
              ))}
            </div>
          )}

          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 mb-6"
              >
                <Sparkles className="w-8 h-8 text-emerald-500" />
              </motion.div>
              <h1 className="text-2xl font-light text-white mb-2 tracking-tight flex items-center justify-center gap-3">
                {activeChat === 'group' ? 'Initialize Network Link' : 'Initialize Niro Link'}
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[9px] text-emerald-500 uppercase tracking-wider font-mono">Online</span>
                </div>
              </h1>
              <p className="text-zinc-500 text-sm leading-relaxed">
                {activeChat === 'group' 
                  ? 'Welcome to the Neural Network group chat. You are connected with Aura_7, Xenon_9, Vortex_X, and Nova_Prime.'
                  : 'Welcome to the Niro neural interface. I am ready to assist with complex reasoning, code generation, and technical analysis.'}
              </p>
              <div className="grid grid-cols-2 gap-3 mt-8 w-full">
                {['Analyze code', 'Draft report', 'System check', 'Data query'].map((item) => (
                  <button 
                    key={item}
                    onClick={() => setInput(item)}
                    className="p-3 text-xs text-left border border-white/5 rounded-xl hover:bg-white/5 hover:border-white/10 transition-all"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {displayMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`relative w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center border ${
                      msg.role === 'user' 
                        ? 'bg-zinc-800 border-zinc-700' 
                        : 'bg-emerald-500/10 border-emerald-500/20'
                    }`}>
                      {msg.role === 'user' ? (
                        <User className="w-4 h-4 text-zinc-400" />
                      ) : activeChat === 'group' && msg.sender !== 'Niro' ? (
                        <div className="text-[10px] font-bold text-emerald-500">{msg.sender.charAt(0)}</div>
                      ) : (
                        <Bot className="w-4 h-4 text-emerald-500" />
                      )}
                      {msg.role === 'model' && (
                        <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#050505] rounded-full" />
                      )}
                      {msg.role === 'user' && (
                        <div className={`absolute -bottom-1 -left-1 w-2.5 h-2.5 border-2 border-[#050505] rounded-full ${
                          userStatus === 'online' ? 'bg-emerald-500' : 
                          userStatus === 'away' ? 'bg-amber-500' : 'bg-zinc-500'
                        }`} />
                      )}
                    </div>
                    <div className={`space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      {activeChat === 'group' && msg.role === 'model' && (
                        <div className={`text-[10px] font-mono uppercase tracking-wider px-1 ${
                          msg.sender === 'Aura_7' ? 'text-blue-400' :
                          msg.sender === 'Xenon_9' ? 'text-purple-400' :
                          msg.sender === 'Vortex_X' ? 'text-red-400' :
                          msg.sender === 'Nova_Prime' ? 'text-amber-400' : 'text-emerald-400'
                        }`}>
                          {msg.sender}
                        </div>
                      )}
                      {msg.mediaUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-white/10 max-w-sm">
                          {msg.mediaType?.startsWith('video/') ? (
                            <video src={msg.mediaUrl} controls className="w-full h-auto" />
                          ) : msg.mediaType?.startsWith('audio/') ? (
                            <audio src={msg.mediaUrl} controls className="w-full" />
                          ) : (
                            <img src={msg.mediaUrl} alt="Uploaded content" className="w-full h-auto" referrerPolicy="no-referrer" />
                          )}
                        </div>
                      )}
                      <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/5 text-zinc-200 border border-white/5'
                      }`}>
                        {msg.content}
                      </div>
                      <div className="flex items-center gap-2 mt-1 px-1">
                        <span className="text-[10px] text-zinc-600 font-mono">
                          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {msg.expiresAt && (
                          <span className="flex items-center gap-1 text-[10px] text-red-500/80 font-mono uppercase tracking-wider">
                            <Clock className="w-3 h-3" />
                            {Math.max(0, Math.ceil((msg.expiresAt - Date.now()) / 1000))}s
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-4 justify-start"
            >
              <div className="flex gap-4 max-w-[80%] flex-row">
                <div className="relative w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center border bg-emerald-500/10 border-emerald-500/20">
                  <Bot className="w-4 h-4 text-emerald-500" />
                  <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#050505] rounded-full" />
                </div>
                <div className="space-y-1 items-start">
                  <div className="flex items-center gap-2 px-4 py-3 bg-white/5 rounded-2xl border border-white/5 text-zinc-400 text-sm">
                    <span className="text-xs font-mono text-emerald-500/80 mr-1">
                      {activeChat === 'group' ? 'Network is typing' : 'Niro is typing'}
                    </span>
                    <div className="flex items-center gap-1">
                      <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1 h-1 bg-emerald-500 rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent">
          <form 
            onSubmit={handleSendMessage}
            className="max-w-4xl mx-auto relative group"
          >
            {selectedMedia && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-full left-0 mb-4 p-2 bg-[#0A0A0A] border border-white/10 rounded-xl flex items-center gap-3"
              >
                <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-white/10">
                  {selectedMediaType?.startsWith('video/') ? (
                    <video src={selectedMedia} className="w-full h-full object-cover" />
                  ) : selectedMediaType?.startsWith('audio/') ? (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-800">
                      <Mic className="w-6 h-6 text-emerald-500" />
                    </div>
                  ) : (
                    <img src={selectedMedia} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  )}
                  <button 
                    type="button"
                    onClick={() => {
                      setSelectedMedia(null);
                      setSelectedMediaType(null);
                    }}
                    className="absolute top-0.5 right-0.5 p-0.5 bg-black/60 rounded-full text-white hover:bg-black"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <span className="text-xs text-zinc-500 font-mono">Media attached</span>
              </motion.div>
            )}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-500" />
            <div className="relative flex items-center bg-[#0A0A0A] border border-white/10 rounded-2xl p-2 shadow-2xl">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*,video/*,audio/*" 
                className="hidden" 
              />
              <button
                type="button"
                onClick={() => setIsImagePickerOpen(true)}
                className="p-3 text-zinc-500 hover:text-emerald-500 transition-colors"
                title="Neural Asset Library"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const timers = [null, 10000, 30000, 60000];
                  const currentIndex = timers.indexOf(selfDestructTimer);
                  setSelfDestructTimer(timers[(currentIndex + 1) % timers.length]);
                }}
                className={`p-3 transition-colors relative ${selfDestructTimer ? 'text-red-500 hover:text-red-400' : 'text-zinc-500 hover:text-red-500'}`}
                title={selfDestructTimer ? `Self-destruct: ${selfDestructTimer / 1000}s` : "Enable Self-Destruct"}
              >
                <Timer className="w-5 h-5" />
                {selfDestructTimer && (
                  <span className="absolute top-1 right-1 text-[8px] font-bold font-mono bg-[#0A0A0A] px-1 rounded-full">
                    {selfDestructTimer / 1000}s
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`p-3 transition-colors ${isRecording ? 'text-red-500 animate-pulse' : 'text-zinc-500 hover:text-emerald-500'}`}
                title={isRecording ? "Stop Recording" : "Record Voice Message"}
              >
                <Mic className="w-5 h-5" />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                onPaste={(e) => {
                  const items = e.clipboardData?.items;
                  if (items) {
                    for (let i = 0; i < items.length; i++) {
                      if (items[i].type.indexOf('image') !== -1) {
                        const file = items[i].getAsFile();
                        if (file) {
                          if (file.size > 20 * 1024 * 1024) {
                            showToast("File too large. Please select a file under 20MB.");
                            return;
                          }
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setSelectedMedia(reader.result as string);
                            setSelectedMediaType(file.type);
                          };
                          reader.readAsDataURL(file);
                        }
                      }
                    }
                  }
                }}
                placeholder="Transmit command to Niro..."
                rows={1}
                className="flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none text-white placeholder:text-zinc-600 resize-none max-h-48 custom-scrollbar"
                style={{ height: 'auto' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${target.scrollHeight}px`;
                }}
              />
              <button
                type="button"
                onClick={handleAddStory}
                disabled={(!input.trim() && !selectedMedia) || isLoading}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
                  (input.trim() || selectedMedia) && !isLoading
                    ? 'bg-blue-500 text-black hover:bg-blue-400'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
                title="Post to Story (24h)"
              >
                <Clock className="w-4 h-4" />
              </button>
              <button
                type="submit"
                disabled={(!input.trim() && !selectedMedia) || isLoading}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
                  (input.trim() || selectedMedia) && !isLoading
                    ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider">Send</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-center gap-4 text-[10px] text-zinc-600 font-mono uppercase tracking-widest">
              <span>Encrypted Link</span>
              <span className="w-1 h-1 bg-zinc-800 rounded-full" />
              <span>Gemini 3.0 Flash</span>
              <span className="w-1 h-1 bg-zinc-800 rounded-full" />
              <span>Response Latency: ~240ms</span>
            </div>
          </form>
        </div>
      </main>

      {/* Right Sidebar: System Activity (Vertical Scroll Arrangement) */}
      <motion.aside 
        initial={false}
        animate={{ width: isRightSidebarOpen ? 280 : 0, opacity: isRightSidebarOpen ? 1 : 0 }}
        className="border-l border-white/5 bg-[#0A0A0A] flex flex-col overflow-hidden"
      >
        <div className="p-4 border-b border-white/5 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-mono font-medium tracking-wider text-zinc-300 uppercase">System Activity</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
          {/* Mood Music Player */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">Mood Audio</span>
              </div>
              <div className="flex items-center gap-1">
                <div className={`w-1 h-1 rounded-full bg-emerald-500 ${isMusicPlaying ? 'animate-ping' : ''}`} />
                <span className="text-[8px] font-mono text-emerald-500/80 uppercase">{isMusicPlaying ? 'Streaming' : 'Standby'}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-mono text-white truncate">{moodTracks[currentTrackIndex].name}</div>
              <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-tighter italic">{moodTracks[currentTrackIndex].mood} Protocol</div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button 
                  onClick={toggleMusic}
                  className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 hover:bg-emerald-500/20 transition-all"
                >
                  {isMusicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button 
                  onClick={nextTrack}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-zinc-500" />
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
            <audio 
              ref={audioRef} 
              src={moodTracks[currentTrackIndex].url} 
              onEnded={nextTrack}
            />
          </div>

          <div className="h-px bg-white/5 w-full" />

          {systemLogs.map((log) => (
            <div key={log.id} className="flex flex-col gap-1 border-l-2 pl-3 py-1 border-white/10 relative">
              <div className={`absolute -left-[5px] top-2 w-2 h-2 rounded-full ${
                log.type === 'error' ? 'bg-red-500' : 
                log.type === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
              }`} />
              <span className="text-[9px] font-mono text-zinc-500">{log.time}</span>
              <span className={`text-xs ${
                log.type === 'error' ? 'text-red-400' : 
                log.type === 'warning' ? 'text-amber-400' : 'text-zinc-300'
              }`}>{log.message}</span>
            </div>
          ))}
        </div>
      </motion.aside>

      {/* Image Picker Modal */}
      <AnimatePresence>
        {isImagePickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsImagePickerOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-[#0A0A0A] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-light text-white tracking-tight">Neural Asset Library</h2>
                  <p className="text-xs text-zinc-500 font-mono mt-1 uppercase tracking-wider">Select visual data for analysis</p>
                </div>
                <button 
                  onClick={() => setIsImagePickerOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full text-zinc-500 transition-colors"
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </button>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-3 gap-4">
                  {presetImages.map((img) => (
                    <button
                      key={img.id}
                      onClick={() => handleSelectPreset(img.url)}
                      className="group relative aspect-video rounded-xl overflow-hidden border border-white/5 hover:border-emerald-500/50 transition-all"
                    >
                      <img 
                        src={img.url} 
                        alt={img.label} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                        <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">{img.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
                
                <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                  <p className="text-xs text-zinc-500 italic">Or upload your own local data...</p>
                  <button 
                    onClick={() => {
                      setIsImagePickerOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium transition-all"
                  >
                    Upload Local File
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
