import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Building,
  CheckCircle2,
  Code,
  Flame,
  Hash,
  Heart,
  Lightbulb,
  MessageSquare,
  Search,
  Send,
  Smile,
  Sparkles,
  Trash2,
  User,
  Users
} from 'lucide-react';
import { ChannelMeta, CommunityMessage } from '../types';
import {
  deleteCommunityMessage,
  fetchCommunityChannels,
  fetchMessages,
  likeCommunityMessage,
  sendCommunityMessage
} from '../api';

interface CommunityTabProps {
  isAdmin: boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const DEFAULT_CHANNELS: ChannelMeta[] = [
  {
    id: 'general',
    name: 'general-hub',
    title: '#general-hub',
    description: 'Open campus square for daily student news, clubs, meetups & banter',
    icon: 'MessageSquare',
  },
  {
    id: 'lost-found',
    name: 'lost-and-found',
    title: '#lost-and-found',
    description: 'Report misplaced student IDs, keys, water bottles & found gear',
    icon: 'Search',
  },
  {
    id: 'tech-projects',
    name: 'tech-and-coding',
    title: '#tech-and-coding',
    description: 'Hackathon team formation, coding doubts, open source & club collabs',
    icon: 'Code',
  },
  {
    id: 'hostel-mess',
    name: 'hostel-and-mess',
    title: '#hostel-and-mess',
    description: 'Hostel facilities, laundry timing, mess food reviews & room life',
    icon: 'Building',
  },
  {
    id: 'academics',
    name: 'academic-circle',
    title: '#academic-circle',
    description: 'Exam study tips, lecture slides, question papers & assignment help',
    icon: 'BookOpen',
  },
];

export const CommunityTab: React.FC<CommunityTabProps> = ({ isAdmin, showToast }) => {
  const [channels, setChannels] = useState<ChannelMeta[]>(DEFAULT_CHANNELS);
  const [activeChannel, setActiveChannel] = useState<string>('general');
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  // User Profile state for chat
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('cc_user_name') || 'Student Member');
  const [department, setDepartment] = useState<string>(() => localStorage.getItem('cc_user_dept') || 'Computer Science 26');
  const [editingProfile, setEditingProfile] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Load channels metadata
  useEffect(() => {
    fetchCommunityChannels()
      .then(data => {
        if (Array.isArray(data) && data.length) setChannels(data);
      })
      .catch(() => {});
  }, []);

  // Fetch channel messages
  const loadChannelMessages = async (channelId: string) => {
    try {
      setLoading(true);
      const data = await fetchMessages(channelId);
      setMessages(data);
      scrollToBottom();
    } catch {
      showToast('Could not load channel messages', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadChannelMessages(activeChannel);
  }, [activeChannel]);

  // WebSocket for Live Chat
  useEffect(() => {
    const ws = new WebSocket('ws://127.0.0.1:8000/api/ws/chat');
    wsRef.current = ws;

    ws.onopen = () => {
      // Keep alive ping every 25 seconds
      const pingInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ action: 'ping' }));
        }
      }, 25000);
      return () => clearInterval(pingInterval);
    };

    ws.onmessage = event => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'new_chat_message' && payload.message) {
          const msg = payload.message as CommunityMessage;
          if (msg.channel === activeChannel) {
            setMessages(prev => {
              if (prev.some(m => m.id === msg.id)) return prev;
              return [...prev, msg];
            });
            scrollToBottom();
          }
        } else if (payload.type === 'message_liked') {
          setMessages(prev =>
            prev.map(m => (m.id === payload.message_id ? { ...m, likes: payload.likes } : m))
          );
        } else if (payload.type === 'message_deleted') {
          setMessages(prev => prev.filter(m => m.id !== payload.message_id));
        }
      } catch {}
    };

    // Polling fallback every 6 seconds if websocket drops
    const fallbackPoll = setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        fetchMessages(activeChannel)
          .then(data => setMessages(data))
          .catch(() => {});
      }
    }, 6000);

    return () => {
      clearInterval(fallbackPoll);
      ws.close();
    };
  }, [activeChannel]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    try {
      setIsSending(true);
      const userRole = isAdmin ? 'Admin' : 'Student';
      const created = await sendCommunityMessage({
        channel: activeChannel,
        user_name: userName.trim() || 'Campus Citizen',
        user_role: userRole,
        department: department.trim() || 'Campus Member',
        content: inputText.trim(),
      });

      setInputText('');
      setMessages(prev => (prev.some(m => m.id === created.id) ? prev : [...prev, created]));
      scrollToBottom();
    } catch {
      showToast('Failed to send message', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleLikeMessage = async (msgId: number) => {
    try {
      // Optimistic update
      setMessages(prev =>
        prev.map(m => (m.id === msgId ? { ...m, likes: m.likes + 1 } : m))
      );
      await likeCommunityMessage(msgId);
    } catch {
      showToast('Could not register like', 'error');
    }
  };

  const handleDeleteMessage = async (msgId: number) => {
    if (!confirm('Delete this message?')) return;
    try {
      await deleteCommunityMessage(msgId);
      setMessages(prev => prev.filter(m => m.id !== msgId));
      showToast('Message deleted', 'info');
    } catch {
      showToast('Failed to delete message', 'error');
    }
  };

  const handleSaveProfile = () => {
    localStorage.setItem('cc_user_name', userName);
    localStorage.setItem('cc_user_dept', department);
    setEditingProfile(false);
    showToast('Saved profile handle!', 'success');
  };

  const addQuickEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
  };

  const currentChannelMeta = channels.find(c => c.id === activeChannel) || channels[0];

  const getChannelIcon = (iconName: string) => {
    if (iconName === 'Search') return <Search size={15} />;
    if (iconName === 'Code') return <Code size={15} />;
    if (iconName === 'Building') return <Building size={15} />;
    if (iconName === 'BookOpen') return <BookOpen size={15} />;
    return <MessageSquare size={15} />;
  };

  const formatRelativeTime = (timeStr: string) => {
    const mins = Math.max(0, Math.floor((Date.now() - new Date(timeStr).getTime()) / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  return (
    <div className="community-page-container">
      {/* Community Layout (Sidebar + Chat Area) */}
      <div className="community-layout-card">
        {/* Left: Channels Sidebar */}
        <aside className="community-sidebar">
          <div className="channels-header">
            <div className="channels-title-row">
              <Users size={18} />
              <span>COMMUNITY CHANNELS</span>
            </div>
            <span className="channels-count">{channels.length} rooms</span>
          </div>

          <div className="channels-list">
            {channels.map(ch => {
              const isActive = ch.id === activeChannel;
              return (
                <button
                  key={ch.id}
                  className={`channel-item-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveChannel(ch.id)}
                >
                  <div className="channel-btn-left">
                    <span className="channel-icon">{getChannelIcon(ch.icon)}</span>
                    <span className="channel-name">{ch.title}</span>
                  </div>
                  {isActive && <span className="channel-active-dot" />}
                </button>
              );
            })}
          </div>

          {/* User Profile Card at bottom of sidebar */}
          <div className="user-profile-strip">
            <div className="user-avatar-circle">
              {userName.slice(0, 2).toUpperCase()}
            </div>
            <div className="user-info-text">
              <strong className="user-name-title">{userName}</strong>
              <span className="user-dept-sub">{department}</span>
            </div>
            <button
              className="btn-edit-profile"
              onClick={() => setEditingProfile(prev => !prev)}
              title="Edit chat display name & branch"
            >
              {editingProfile ? 'Done' : 'Edit'}
            </button>
          </div>

          {/* Inline Profile Editor */}
          {editingProfile && (
            <div className="profile-editor-popover">
              <label>
                Your Display Name:
                <input
                  type="text"
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  className="profile-input"
                />
              </label>
              <label>
                Department / Year:
                <input
                  type="text"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  placeholder="e.g. Mech '26 / Warden"
                  className="profile-input"
                />
              </label>
              <button className="btn-primary small" onClick={handleSaveProfile}>
                Save Handle
              </button>
            </div>
          )}
        </aside>

        {/* Right: Chat Window */}
        <div className="chat-window-area">
          {/* Channel Top Header */}
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="header-title-row">
                <Hash size={20} className="hash-icon" />
                <h3>{currentChannelMeta.name}</h3>
                <span className="online-pill">
                  <span className="pulse-dot" /> 38 online
                </span>
              </div>
              <p className="channel-desc">{currentChannelMeta.description}</p>
            </div>

            {isAdmin && <span className="admin-chat-badge">Moderator Active</span>}
          </div>

          {/* Message Stream */}
          <div className="chat-messages-stream">
            {loading ? (
              <div className="chat-loading-state">
                <p>Connecting to {currentChannelMeta.title} stream...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="chat-empty-state">
                <MessageSquare size={38} className="empty-icon" />
                <h4>No messages in {currentChannelMeta.title} yet</h4>
                <p>Be the first to start the conversation!</p>
              </div>
            ) : (
              messages.map(msg => {
                const isMe = msg.user_name.toLowerCase() === userName.toLowerCase();
                const isNotice = msg.content.startsWith('[FOUND]') || msg.content.startsWith('[LOST]');

                return (
                  <div
                    key={msg.id}
                    className={`message-bubble-wrap ${isMe ? 'message-own' : ''} ${isNotice ? 'message-highlight' : ''}`}
                  >
                    <div className="msg-avatar">
                      {msg.user_name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="msg-content-column">
                      <div className="msg-header-row">
                        <strong className="msg-author">{msg.user_name}</strong>
                        <span className={`msg-role-tag role-${msg.user_role.toLowerCase().replace(/[^a-z]/g, '')}`}>
                          {msg.user_role}
                        </span>
                        <span className="msg-dept">{msg.department}</span>
                        <span className="dot">•</span>
                        <span className="msg-timestamp">{formatRelativeTime(msg.created_at)}</span>
                      </div>

                      <div className="msg-text-box">
                        <p>{msg.content}</p>
                      </div>

                      {/* Message Actions Row */}
                      <div className="msg-actions-row">
                        <button
                          className={`btn-like-reaction ${msg.likes > 0 ? 'active' : ''}`}
                          onClick={() => handleLikeMessage(msg.id)}
                          title="Like this message"
                        >
                          <Heart size={13} className={msg.likes > 0 ? 'fill-red' : ''} />
                          <span>{msg.likes > 0 ? msg.likes : ''}</span>
                        </button>

                        {isAdmin && (
                          <button
                            className="btn-msg-delete"
                            onClick={() => handleDeleteMessage(msg.id)}
                            title="Delete inappropriate message"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reaction Emojis Bar */}
          <div className="chat-quick-emojis">
            <span className="emoji-hint">Quick Emojis:</span>
            {['❤️', '👍', '🔥', '🚀', '💡', '📚', '🍕', '🙏', '💯'].map(emoji => (
              <button
                key={emoji}
                type="button"
                className="emoji-chip"
                onClick={() => addQuickEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Message Input Box */}
          <form onSubmit={handleSendMessage} className="chat-input-bar">
            <div className="input-field-wrap">
              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder={`Message in ${currentChannelMeta.title}... (Shift+Enter for notes)`}
                className="chat-text-input"
              />
            </div>

            <button
              type="submit"
              className="btn-send-chat"
              disabled={isSending || !inputText.trim()}
            >
              <Send size={16} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
