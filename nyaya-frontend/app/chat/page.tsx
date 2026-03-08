'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import TypingEffect from '../components/TypingEffect';
import { Send, Mic, MicOff, Plus, MessageSquare, Trash2, Scale, AlertTriangle, ShieldCheck, ExternalLink, Hash, Paperclip, FileCheck, Info, Gavel, FileText, Search } from 'lucide-react';

interface Message {
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
    verification?: {
        status: string;
        hash: string;
        tx: string;
        filename: string;
    };
}
interface Session { id: string; _id?: string; title: string; category: string; messages?: Message[]; }

// Format structured AI legal response
function LegalResponseCard({ content }: { content: string }) {
    const sections = [
        { key: '**Short answer:**', label: 'Short Answer', color: '#C9A227' },
        { key: '**Explanation in simple language:**', label: 'Explanation', color: '#34d399' },
        { key: '**Steps / actions:**', label: 'Steps & Actions', color: '#4ade80' },
        { key: '**Relevant law (if needed):**', label: 'Relevant Law', color: '#f472b6' },
        { key: '**Useful links:**', label: 'Useful Links', color: '#a78bfa' },
    ];

    const parsed: { label: string; color: string; text: string }[] = [];
    let remainder = content;

    for (let i = 0; i < sections.length; i++) {
        const cur = sections[i];
        const startIdx = remainder.indexOf(cur.key);
        if (startIdx === -1) continue;

        const afterKey = startIdx + cur.key.length;

        // Find the next closest header from ANY of the remaining sections
        let endIdx = -1;
        for (let j = i + 1; j < sections.length; j++) {
            const possibleNext = remainder.indexOf(sections[j].key, afterKey);
            if (possibleNext !== -1 && (endIdx === -1 || possibleNext < endIdx)) {
                endIdx = possibleNext;
            }
        }

        const text = (endIdx > -1 ? remainder.substring(afterKey, endIdx) : remainder.substring(afterKey)).trim();
        if (text) parsed.push({ label: cur.label, color: cur.color, text });

        // Update remainder to search after current block
        if (endIdx > -1) {
            remainder = remainder.substring(endIdx);
        } else {
            break; // No more sections possible
        }
    }

    // Extract disclaimer
    const disclaimerMatch = content.match(/\*Disclaimer:[\s\S]*?\*/) || content.match(/Disclaimer:.*/);
    const disclaimer = disclaimerMatch ? disclaimerMatch[0].replace(/\*/g, '') : '';

    if (parsed.length === 0) {
        // Fallback: plain text with basic markdown
        return (
            <div className="markdown-content" style={{ whiteSpace: 'pre-wrap' }}>
                {content.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1').replace(/---/g, '─'.repeat(30))}
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {parsed.map(({ label, color, text }) => (
                <div key={label} style={{ borderLeft: `3px solid ${color}`, paddingLeft: '12px', paddingTop: '4px', paddingBottom: '4px', background: `${color}08`, borderRadius: '0 6px 6px 0' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color, marginBottom: '3px' }}>{label}</div>
                    <div style={{ fontSize: '0.87rem', color: '#D4CCBE', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{text.trim()}</div>
                </div>
            ))}
            {disclaimer && (
                <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: '6px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    <AlertTriangle size={14} color="#fbbf24" style={{ flexShrink: 0, marginTop: '1px' }} />
                    <span style={{ fontSize: '0.75rem', color: '#D4CCBE', fontStyle: 'italic' }}>{disclaimer.trim()}</span>
                </div>
            )}
        </div>
    );
}

function VerificationBadge({ verification }: { verification: Message['verification'] }) {
    const [showDetails, setShowDetails] = useState(false);
    if (!verification) return null;

    return (
        <div style={{ marginTop: '12px', border: '1px solid rgba(52, 211, 153, 0.2)', backgroundColor: 'rgba(52, 211, 153, 0.05)', borderRadius: '8px', overflow: 'hidden' }}>
            <div
                onClick={() => setShowDetails(!showDetails)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(52, 211, 153, 0.08)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
                <ShieldCheck size={16} color="#34d399" />
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#34d399' }}>Document Verified on Blockchain</span>
                <span style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'rgba(212, 204, 190, 0.5)' }}>{showDetails ? 'Hide Details' : 'View Certificate'}</span>
            </div>
            {showDetails && (
                <div style={{ padding: '12px', borderTop: '1px solid rgba(52, 211, 153, 0.1)', background: 'rgba(0,0,0,0.2)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '0.65rem', color: '#9E9689', width: '80px' }}>Filename:</span>
                            <span style={{ fontSize: '0.7rem', color: '#D4CCBE', fontWeight: '500' }}>{verification.filename}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Hash size={12} color="#9E9689" />
                            <span style={{ fontSize: '0.65rem', color: '#9E9689', width: '80px' }}>File Hash:</span>
                            <span style={{ fontSize: '0.7rem', color: '#34d399', fontFamily: 'monospace', wordBreak: 'break-all', flex: 1 }}>{verification.hash}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ExternalLink size={12} color="#9E9689" />
                            <span style={{ fontSize: '0.65rem', color: '#9E9689', width: '80px' }}>Transaction:</span>
                            <span style={{ fontSize: '0.7rem', color: '#60a5fa', fontFamily: 'monospace', wordBreak: 'break-all', flex: 1 }}>{verification.tx}</span>
                        </div>
                        <div style={{ marginTop: '4px', fontSize: '0.6rem', color: '#9E9689', fontStyle: 'italic', textAlign: 'right' }}>
                            Secured via Starknet L2 Anchor
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


function ChatContent() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [currentSession, setCurrentSession] = useState<string | null>(null);
    const [listening, setListening] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [completedTyping, setCompletedTyping] = useState<Set<number>>(new Set());
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const fetchSessions = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/api/chat/sessions`);
            setSessions(res.data);
        } catch (e) { }
    }, []);

    // Handle session loading and new chat reset from URL params
    useEffect(() => {
        const sessionId = searchParams.get('session');
        if (sessionId) {
            if (sessionId !== currentSession) {
                const loadSession = async () => {
                    try {
                        const res = await axios.get(`${API_URL}/api/chat/session/${sessionId}`);
                        setMessages(res.data.messages || []);
                        setCurrentSession(sessionId);
                    } catch (e) {
                        console.error("Failed to load session", e);
                    }
                };
                loadSession();
            }
        } else {
            // Reset to new chat if no session ID
            setCurrentSession(null);
            setMessages([]);
        }
    }, [searchParams, currentSession]);

    useEffect(() => {
        if (isLoading) return; // wait for localStorage to be read
        if (!user) { router.push('/login'); return; }
        fetchSessions();
    }, [user, isLoading, router, fetchSessions]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Welcome message
    useEffect(() => {
        if (user && messages.length === 0 && !currentSession) {
            setMessages([{
                role: 'ai',
                content: `**Issue Identified:** Welcome to NyayaAI!

**Case Category:** General Inquiry

**Applicable Law:** All Indian Laws — IPC, CrPC, Consumer Act, IT Act, Labour Laws

**Explanation (Simple Language):** I am NyayaAI, your AI-powered legal guidance assistant. You can ask me any legal question in English or Hindi. I'll help you understand your rights, applicable laws, and the steps you should take.

**Explanation (Legal Terms):** I operate as an AI legal awareness system, providing jurisprudential guidance based on Indian statutory law.

**Possible Penalties or Rights:** This service is free and available 24/7 for all Indian citizens.

**Immediate Actions You Should Take:**
1. Describe your legal situation in detail
2. Mention the city/state if location matters
3. I'll provide structured legal guidance

**When to Contact Police or Lawyer:** I'll tell you specifically when your case warrants professional legal intervention.

*Disclaimer: This is legal guidance information, not a substitute for professional legal advice.*`,
                timestamp: new Date()
            }]);
        }
    }, [user, messages.length, currentSession]);

    const promptSuggestions = [
        { icon: <Gavel size={18} />, title: "Criminal Offence", text: "What is BNS Section 103?" },
        { icon: <FileText size={18} />, title: "Procedural", text: "How to file an FIR?" },
        { icon: <ShieldCheck size={18} />, title: "Evidence", text: "Can WhatsApp chats be evidence?" },
        { icon: <Search size={18} />, title: "Case Status", text: "How to check my case status?" },
    ];

    const sendMessage = async () => {
        if (!input.trim() || loading) return;
        const userMsg: Message = { role: 'user', content: input, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        const query = input;
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post(`${API_URL}/api/chat/message`, { message: query, sessionId: currentSession });
            const aiMsg: Message = {
                role: 'ai',
                content: res.data.message.content,
                timestamp: new Date(),
                verification: res.data.verification || res.data.message.verification
            };
            setMessages(prev => [...prev, aiMsg]);
            if (!currentSession) setCurrentSession(res.data.sessionId);
            fetchSessions();
        } catch (err: any) {
            const serverError = err.response?.data?.error;
            const explanation = serverError ? serverError : 'I could not reach the server. Please check that the backend is running and your AI configuration is set in the .env file.';
            const errMsg: Message = { role: 'ai', content: `**Issue Identified:** Request Error\n\n**Explanation (Simple Language):** ${explanation}\n\n*Disclaimer: Please try again or check your backend logs for more details.*`, timestamp: new Date() };
            setMessages(prev => [...prev, errMsg]);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || uploading) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('document', file);

        try {
            const res = await axios.post(`${API_URL}/api/documents/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const aiMsg: Message = {
                role: 'ai',
                content: `**Issue Identified:** Document Uploaded & Analyzed\n\n**Case Category:** Document Analysis\n\n**Applicable Law:** Indian Evidence Act / BSA\n\n**Explanation (Simple Language):** I have successfully uploaded and analyzed your document: **${file.name}**. I've extracted the text and secured it on the blockchain for your records.\n\n**Immediate Actions You Should Take:**\n1. You can now ask me specific questions about this document.\n2. Review the extracted summary for any discrepancies.\n\n*Disclaimer: Document analysis is performed by AI. Please verify key details.*`,
                timestamp: new Date(),
                verification: {
                    status: 'verified',
                    hash: res.data.blockchainHash,
                    tx: res.data.blockchainTx,
                    filename: file.name
                }
            };
            setMessages(prev => [...prev, aiMsg]);
        } catch (err) {
            console.error('Upload error:', err);
            alert('Failed to upload document. Please try again.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const loadSession = async (session: Session) => {
        const sid = session._id || session.id;
        try {
            const res = await axios.get(`${API_URL}/api/chat/session/${sid}`);
            setMessages(res.data.messages || []);
            setCurrentSession(sid);
        } catch (e) { }
    };

    const deleteSession = async (e: React.MouseEvent, session: Session) => {
        e.stopPropagation();
        const sid = session._id || session.id;
        try {
            await axios.delete(`${API_URL}/api/chat/session/${sid}`);
            setSessions(prev => prev.filter(s => (s._id || s.id) !== sid));
            if (currentSession === sid) { setCurrentSession(null); setMessages([]); }
        } catch (e) { }
    };

    const newChat = () => {
        setCurrentSession(null);
        setMessages([]);
    };

    const toggleVoice = () => {
        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
        } else {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (!SpeechRecognition) { alert('Speech recognition not supported in this browser. Try Chrome.'); return; }
            const recognition = new SpeechRecognition();
            recognition.lang = 'en-IN';
            recognition.interimResults = false;
            recognition.onresult = (e: any) => {
                const transcript = e.results[0][0].transcript;
                setInput(prev => prev + transcript);
                setListening(false);
            };
            recognition.onerror = () => setListening(false);
            recognition.onend = () => setListening(false);
            recognition.start();
            recognitionRef.current = recognition;
            setListening(true);
        }
    };

    const categoryColor: Record<string, string> = {
        'Criminal': '#fca5a5', 'Civil': '#93c5fd', 'Cybercrime': '#c4b5fd',
        'Consumer Protection': '#6ee7b7', 'Property Dispute': '#fcd34d',
        'Family Dispute': '#f9a8d4', 'Employment': '#86efac', 'Other': '#94a3b8'
    };

    return (
        <div style={{ display: 'flex', height: '100vh', paddingTop: '64px' }}>
            {/* Main chat */}

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', transition: 'margin 0.3s ease' }} className="main-with-sidebar">
                {/* Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {messages.map((msg, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', animation: 'fadeInUp 0.3s ease' }}>
                            {msg.role === 'user' ? (
                                <div className="chat-message-user">{msg.content}</div>
                            ) : (
                                <div className="chat-message-ai" style={{ width: '100%', maxWidth: '100%' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid rgba(201,162,39,0.15)' }}>
                                        <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: 'linear-gradient(135deg, #C9A227, #E0C56E)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <Scale size={13} color="#0E0E10" />
                                        </div>
                                        <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#C9A227', letterSpacing: '0.5px' }}>NYAYAAI LEGAL GUIDANCE</span>
                                    </div>
                                    {idx === messages.length - 1 && msg.role === 'ai' && !completedTyping.has(idx) ? (
                                        <TypingEffect
                                            text={msg.content}
                                            onComplete={() => {
                                                setCompletedTyping(prev => new Set(prev).add(idx));
                                                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                                            }}
                                        />
                                    ) : (
                                        <LegalResponseCard content={msg.content} />
                                    )}
                                    {msg.verification && <VerificationBadge verification={msg.verification} />}
                                </div>
                            )}
                            <span style={{ fontSize: '0.68rem', color: '#9E9689', marginTop: '4px' }}>
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-message-ai" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 20px', minWidth: '120px' }}>
                            <div className="dot-flashing" style={{ marginLeft: '12px' }} />
                        </div>
                    )}

                    {messages.length <= 1 && !loading && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', maxWidth: '800px', margin: '40px auto 0' }}>
                            {promptSuggestions.map((s, i) => (
                                <div key={i} className="suggestion-bubble" onClick={() => setInput(s.text)}>
                                    <div style={{ color: '#C9A227', marginBottom: '4px' }}>{s.icon}</div>
                                    <div style={{ fontWeight: '600', color: '#F1E8D8', fontSize: '0.85rem' }}>{s.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#9E9689' }}>{s.text}</div>
                                </div>
                            ))}
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input area */}
                <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(14,14,16,0.95)' }}>
                    <div style={{ display: 'flex', gap: '10px', maxWidth: '900px', margin: '0 auto' }}>
                        <button onClick={toggleVoice} style={{
                            width: '44px', height: '44px', borderRadius: '10px', border: `1px solid ${listening ? '#C9A227' : 'rgba(255,255,255,0.1)'}`,
                            background: listening ? 'rgba(201,162,39,0.15)' : 'rgba(255,255,255,0.04)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            color: listening ? '#C9A227' : '#9E9689', animation: listening ? 'pulse-gold 1.5s infinite' : 'none'
                        }}>
                            {listening ? <Mic size={18} /> : <MicOff size={18} />}
                        </button>

                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            style={{ display: 'none' }}
                            accept=".pdf,image/*"
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            style={{
                                width: '44px', height: '44px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                                background: uploading ? 'rgba(52, 211, 153, 0.1)' : 'rgba(255,255,255,0.04)',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                color: uploading ? '#34d399' : '#9E9689', transition: 'all 0.2s'
                            }}
                        >
                            {uploading ? <div className="loading-spinner" style={{ width: '16px', height: '16px' }} /> : <Paperclip size={18} />}
                        </button>

                        <textarea value={input} onChange={e => setInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                            placeholder="Describe your legal situation... (e.g., 'My landlord is refusing to return my deposit')"
                            className="input-field" rows={1} style={{ flex: 1, resize: 'none', minHeight: '44px', maxHeight: '120px', lineHeight: '1.5', paddingTop: '11px' }}
                        />

                        <button onClick={sendMessage} disabled={!input.trim() || loading} className="btn-primary" style={{
                            width: '44px', height: '44px', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', flexShrink: 0,
                            opacity: !input.trim() || loading ? 0.5 : 1
                        }}>
                            <Send size={18} />
                        </button>
                    </div>
                    <p style={{ textAlign: 'center', fontSize: '0.7rem', color: '#9E9689', marginTop: '8px' }}>
                        Press Enter to send · Shift+Enter for new line · Click mic for voice input
                    </p>
                </div>
            </div>
        </div >
    );
}

import AppLayout from '../components/AppLayout';

export default function ChatPage() {
    return (
        <AppLayout>
            <ChatContent />
        </AppLayout>
    );
}

