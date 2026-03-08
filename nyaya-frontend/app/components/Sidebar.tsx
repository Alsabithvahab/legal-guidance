'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { MessageSquare, Search, Plus, MapPin, LogOut, PanelLeftClose, PanelLeftOpen, Scale, X } from 'lucide-react';

interface Session { id?: string; _id?: string; title: string; category: string; updatedAt?: string; createdAt?: string; }

export default function Sidebar({ isOpen, toggleSidebar }: { isOpen: boolean; toggleSidebar: () => void }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const [sessions, setSessions] = useState<Session[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        if (!user) return;
        const fetchSessions = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/chat/sessions`);
                setSessions(res.data);
            } catch (e) {
                console.error("Failed to load history for sidebar", e);
            }
        };
        fetchSessions();
    }, [user, pathname]); // Re-fetch occasionally when navigating

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const filteredSessions = sessions.filter(s =>
        (s.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.category || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, bottom: 0,
            width: '260px',
            backgroundColor: '#0E0E10', // Dark background for sidebar
            borderRight: '1px solid rgba(255, 255, 255, 0.1)',
            zIndex: 100,
            display: 'flex', flexDirection: 'column',
            transition: 'transform 0.3s ease',
            transform: isOpen ? 'translateX(0)' : 'translateX(-100%)'
        }}>
            {/* Top actions */}
            <div style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <div style={{
                            width: '28px', height: '28px', borderRadius: '6px',
                            background: 'linear-gradient(135deg, #C9A227, #E0C56E)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Scale size={16} color="#0E0E10" strokeWidth={2.5} />
                        </div>
                        <span style={{ fontSize: '1rem', fontWeight: '700', color: '#F1E8D8' }}>NyayaAI</span>
                    </Link>
                    <button onClick={toggleSidebar} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#9E9689', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '6px' }} className="hover-bg" title="Close Sidebar">
                        <X size={18} />
                    </button>
                </div>


                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <Link href="/chat" style={{
                        flex: 1, padding: '10px 12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px',
                        color: '#F1E8D8', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontWeight: '500'
                    }} className="hover-brightness">
                        <Plus size={16} /> New chat
                    </Link>
                    <div
                        onClick={() => setIsSearching(!isSearching)}
                        style={{
                            padding: '10px', background: isSearching ? 'rgba(201, 162, 39, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                            border: `1px solid ${isSearching ? 'rgba(201, 162, 39, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
                            borderRadius: '8px',
                            color: isSearching ? '#C9A227' : '#9E9689', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                            transition: 'all 0.2s'
                        }} className="hover-brightness"
                    >
                        <Search size={16} />
                    </div>
                </div>

                {isSearching && (
                    <div style={{ marginBottom: '12px', position: 'relative' }}>
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search chats..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%', padding: '8px 12px 8px 32px', background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
                                color: '#F1E8D8', fontSize: '0.8rem', outline: 'none'
                            }}
                        />
                        <Search size={14} color="#6A6256" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                        {searchQuery && (
                            <X
                                size={14}
                                color="#6A6256"
                                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}
                                onClick={() => setSearchQuery('')}
                            />
                        )}
                    </div>
                )}

                <Link href="/nearby" style={{
                    padding: '10px 12px', background: pathname === '/nearby' ? 'rgba(201, 162, 39, 0.1)' : 'transparent', borderRadius: '8px',
                    color: pathname === '/nearby' ? '#C9A227' : '#D4CCBE', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none',
                    border: pathname === '/nearby' ? '1px solid rgba(201, 162, 39, 0.2)' : '1px solid transparent'
                }} className="hover-bg">
                    <MapPin size={16} /> Find Help
                </Link>
            </div>

            {/* Chat History List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 16px 12px' }}>
                <div style={{ padding: '8px', fontSize: '0.7rem', fontWeight: '600', color: '#9E9689', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {searchQuery ? 'Search results' : 'Your chats'}
                </div>
                {filteredSessions.length === 0 ? (
                    <div style={{ padding: '8px', fontSize: '0.8rem', color: '#6A6256', fontStyle: 'italic' }}>
                        {searchQuery ? 'No matches found.' : 'No recent chats.'}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {filteredSessions.map(session => {
                            const sid = session._id || session.id || '';
                            const isActive = typeof window !== 'undefined' && window.location.search.includes(sid);
                            return (
                                <Link key={sid} href={`/chat?session=${sid}`} style={{
                                    display: 'block', padding: '8px 10px', borderRadius: '6px',
                                    color: isActive ? '#F1E8D8' : '#D4CCBE',
                                    background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                                    fontSize: '0.82rem', textDecoration: 'none',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                }} className="hover-bg">
                                    {session.title || "Legal Query"}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Profile area */}
            <div style={{ padding: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                {user ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px', borderRadius: '8px' }} className="hover-bg">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                                background: 'linear-gradient(135deg, #C9A227, #E0C56E)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.8rem', fontWeight: '700', color: '#0E0E10'
                            }}>
                                {user.name[0].toUpperCase()}
                            </div>
                            <span style={{ fontSize: '0.85rem', color: '#F1E8D8', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {user.name}
                            </span>
                        </div>
                        <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#9E9689', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <LogOut size={16} />
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Link href="/login" className="btn-secondary" style={{ width: '100%', padding: '8px', textAlign: 'center', fontSize: '0.85rem' }}>Login</Link>
                        <Link href="/register" className="btn-primary" style={{ width: '100%', padding: '8px', textAlign: 'center', fontSize: '0.85rem' }}>Get Started</Link>
                    </div>
                )}
            </div>

            <style>{`
                .hover-bg:hover { background-color: rgba(255,255,255,0.05) !important; }
                .hover-brightness:hover { filter: brightness(1.2); }
            `}</style>
        </div>
    );
}
