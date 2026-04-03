import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import api, { API_URL } from '../../config/axios_config';
import { useOutletContext } from 'react-router-dom';
import { Send, Image as ImageIcon, User, Search, Paperclip, X, ArrowLeft, Maximize2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Messages = () => {
  const user = useOutletContext();
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  
  // Image handling states
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [viewerImage, setViewerImage] = useState(null);
  
  // Mobile UI state
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const newSocket = io(API_URL, { withCredentials: true });
    setSocket(newSocket);
    if (user) newSocket.emit("join_room", user.user_id);
    newSocket.on("receive_message", (message) => setMessages((prev) => [...prev, message]));
    return () => newSocket.close();
  }, [user]);

  useEffect(() => { fetchPartners(); }, []);
  useEffect(() => { 
    if (selectedPartner) {
      fetchHistory(selectedPartner.user_id);
    }
  }, [selectedPartner]);
  useEffect(() => { scrollToBottom(); }, [messages]);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  const fetchPartners = async () => {
    try {
      const res = await api.get('/api/chat/partners');
      setPartners(res.data.data);
    } catch (err) { console.error(err); }
  };

  const fetchHistory = async (partnerId) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/chat/history/${partnerId}`);
      setMessages(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Validation
    if (selectedFiles.length + files.length > 3) {
      toast.error("Max 3 images allowed at once.");
      return;
    }

    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isSmall = file.size <= 5 * 1024 * 1024; // 5MB
      if (!isImage) toast.error(`${file.name} is not an image.`);
      if (!isSmall) toast.error(`${file.name} exceeds 5MB.`);
      return isImage && isSmall;
    });

    const newFiles = [...selectedFiles, ...validFiles];
    setSelectedFiles(newFiles);

    // Create previews
    const newPreviews = validFiles.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
    
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index) => {
    const newFiles = [...selectedFiles];
    newFiles.splice(index, 1);
    setSelectedFiles(newFiles);

    URL.revokeObjectURL(previews[index]);
    const newPreviews = [...previews];
    newPreviews.splice(index, 1);
    setPreviews(newPreviews);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFiles.length) || !selectedPartner || uploading) return;

    setUploading(true);
    try {
      let uploadedUrls = [];
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        selectedFiles.forEach(file => formData.append('chat_images', file));
        
        const res = await api.post('/api/chat/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        uploadedUrls = res.data.file_urls;
      }

      // Send text message if exists
      if (newMessage.trim()) {
        const textData = {
          sender_id: user.user_id,
          receiver_id: selectedPartner.user_id,
          message_text: newMessage,
          message_type: 'text'
        };
        socket.emit("send_message", textData);
      }

      // Send image messages
      uploadedUrls.forEach(url => {
        const imageData = {
          sender_id: user.user_id,
          receiver_id: selectedPartner.user_id,
          message_type: 'image',
          file_url: url
        };
        socket.emit("send_message", imageData);
      });

      // Clear state
      setNewMessage("");
      setSelectedFiles([]);
      previews.forEach(p => URL.revokeObjectURL(p));
      setPreviews([]);
    } catch (err) {
      toast.error("Failed to send message.");
    } finally {
      setUploading(false);
    }
  };

  const filteredPartners = partners.filter(p => 
    p.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-120px)] bg-white dark:bg-card-dark rounded-3xl overflow-hidden border border-slate-100 dark:border-border-dark shadow-sm relative">
      {/* Sidebar: Partners List */}
      <div className={`${showChatOnMobile ? 'hidden' : 'flex'} md:flex w-full md:w-80 border-r border-slate-100 dark:border-border-dark flex-col bg-white dark:bg-card-dark`}>
        <div className="p-6 border-b border-slate-100 dark:border-border-dark">
          <h2 className="text-xl font-bold mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input 
              type="text" 
              placeholder="Search users..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-gray-800 rounded-xl text-xs border-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredPartners.map(p => (
            <div 
              key={p.user_id}
              onClick={() => {
                setSelectedPartner(p);
                setShowChatOnMobile(true);
              }}
              className={`p-4 flex items-center gap-3 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-gray-800/50 ${selectedPartner?.user_id === p.user_id ? 'bg-primary/5 border-r-4 border-primary' : ''}`}
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm">
                {p.username[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold truncate text-secondary dark:text-white">{p.username}</h4>
                <p className="text-[10px] text-muted uppercase tracking-widest">{p.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`${showChatOnMobile ? 'flex' : 'hidden'} md:flex flex-1 flex-col bg-slate-50/30 dark:bg-card-dark/50 overflow-hidden`}>
        {selectedPartner ? (
          <>
            {/* Chat Head */}
            <div className="p-4 bg-white dark:bg-card-dark border-b border-slate-100 dark:border-border-dark flex items-center gap-3 shrink-0">
              <button 
                onClick={() => setShowChatOnMobile(false)}
                className="md:hidden p-2 -ml-2 text-muted hover:text-primary transition-colors"
                aria-label="Back to contacts"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm">
                {selectedPartner.username[0].toUpperCase()}
              </div>
              <div>
                <h3 className="text-sm font-bold">{selectedPartner.username}</h3>
                <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  Online
                </p>
              </div>
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg, i) => {
                const isSentByMe = msg.sender_id === user?.user_id;
                return (
                  <div key={i} className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'} group animate-fade-in`}>
                    <div className={`max-w-[75%] rounded-2xl p-3 shadow-sm relative ${isSentByMe ? 'bg-primary text-white ml-12' : 'bg-white dark:bg-gray-800 border border-slate-100 dark:border-border-dark mr-12'}`}>
                      {msg.message_type === 'image' ? (
                        <div className="relative group/img cursor-pointer" onClick={() => setViewerImage(`${API_URL}${msg.file_url}`)}>
                           <img src={`${API_URL}${msg.file_url}`} className="max-w-full rounded-xl hover:brightness-90 transition-all shadow-md" alt="upload" />
                           <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 bg-black/20 rounded-xl transition-opacity">
                              <Maximize2 className="text-white w-6 h-6 drop-shadow-lg" />
                           </div>
                        </div>
                      ) : (
                        <p className="text-xs leading-relaxed">{msg.message_text}</p>
                      )}
                      <span className={`text-[8px] mt-1 block opacity-60 font-medium ${isSentByMe ? 'text-right' : 'text-left'}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 bg-white dark:bg-card-dark border-t border-slate-100 dark:border-border-dark transition-all duration-300">
               {/* Previews */}
               {previews.length > 0 && (
                 <div className="flex gap-3 mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-border-dark animate-slide-up">
                    {previews.map((src, idx) => (
                      <div key={idx} className="relative group h-20 w-20">
                        <img src={src} className="h-full w-full object-cover rounded-xl border border-white shadow-sm" alt="preview" />
                        <button 
                          onClick={() => removeFile(idx)}
                          className="absolute -top-2 -right-2 p-1 bg-danger text-white rounded-full hover:bg-danger/80 transition-colors shadow-lg scale-0 group-hover:scale-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                 </div>
               )}

              <form onSubmit={handleSendMessage} className="flex items-center gap-3 bg-slate-50 dark:bg-gray-800 p-2 rounded-2xl border border-transparent focus-within:border-primary/20 transition-all">
                <label className="p-2 text-muted hover:text-primary cursor-pointer transition-colors relative">
                  <ImageIcon className="w-5 h-5 transition-transform active:scale-90" />
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    multiple 
                    ref={fileInputRef}
                    onChange={handleFileSelect} 
                  />
                  {selectedFiles.length > 0 && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-white text-[8px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800">
                      {selectedFiles.length}
                    </span>
                  )}
                </label>
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-xs md:text-sm"
                />
                <button 
                  type="submit" 
                  disabled={(!newMessage.trim() && !selectedFiles.length) || uploading}
                  className="p-3 bg-primary text-white rounded-xl hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
                >
                  <Send className={`w-4 h-4 ${uploading ? 'animate-pulse' : ''}`} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted gap-4">
            <div className="p-8 bg-slate-100 dark:bg-gray-800 rounded-full shadow-inner">
              <User className="w-12 h-12 opacity-20" />
            </div>
            <p className="text-sm font-bold uppercase tracking-[0.2em]">Select a conversation</p>
          </div>
        )}
      </div>

      {/* Full-screen Image Viewer */}
      {viewerImage && (
        <div 
          className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-12 animate-fade-in"
          onClick={() => setViewerImage(null)}
        >
           <button className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all border border-white/20 group backdrop-blur-md">
             <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
           </button>
           <img 
            src={viewerImage} 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-scale-up" 
            alt="full-screen" 
            onClick={(e) => e.stopPropagation()}
           />
        </div>
      )}
    </div>
  );
};

export default Messages;
