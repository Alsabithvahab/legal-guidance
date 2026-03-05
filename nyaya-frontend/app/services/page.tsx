'use client';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { useAuth, API_URL, AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
    Scale, Search, ExternalLink, MessageSquare, ChevronDown, ChevronRight,
    Landmark, Building2, MapPin, Globe, Shield, BookOpen, Briefcase,
    Heart, GraduationCap, FileText, Phone, Wallet, Smartphone
} from 'lucide-react';

interface CentralService {
    id: string; name: string; icon: string; description: string;
    website: string; category: string; features: string[];
}
interface StateServiceItem {
    name: string; website: string; description: string;
}
interface StateData {
    state: string; code: string; isUT?: boolean; services: StateServiceItem[];
}

const categoryIcons: Record<string, any> = {
    'Legal': Scale, 'Consumer': Shield, 'Employment': Briefcase,
    'Finance': Wallet, 'Documents': FileText, 'Welfare': Heart,
    'Health': Heart, 'General': Smartphone, 'Education': GraduationCap,
};

function ServicesContent() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'central' | 'states' | 'uts'>('central');
    const [centralServices, setCentralServices] = useState<CentralService[]>([]);
    const [states, setStates] = useState<StateData[]>([]);
    const [uts, setUts] = useState<StateData[]>([]);
    const [expandedState, setExpandedState] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/services`);
                setCentralServices(res.data.central);
                setStates(res.data.states);
                setUts(res.data.unionTerritories);
            } catch (err) {
                console.error('Failed to fetch services:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);

    const categories = useMemo(() => {
        const cats = new Set(centralServices.map(s => s.category));
        return ['All', ...Array.from(cats)];
    }, [centralServices]);

    const filteredCentral = useMemo(() => {
        return centralServices.filter(s => {
            const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.description.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [centralServices, searchQuery, selectedCategory]);

    const filteredStates = useMemo(() => {
        const list = activeTab === 'uts' ? uts : states;
        if (!searchQuery) return list;
        return list.filter(s =>
            s.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.services.some(svc => svc.name.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [states, uts, activeTab, searchQuery]);

    const toggleState = (code: string) => {
        setExpandedState(prev => prev === code ? null : code);
    };

    if (loading) {
        return (
            <main style={{ paddingTop: '64px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ width: '40px', height: '40px', margin: '0 auto 16px' }} />
                    <p style={{ color: '#9E9689' }}>Loading government services...</p>
                </div>
            </main>
        );
    }

    return (
        <main style={{ paddingTop: '64px', minHeight: '100vh' }}>
            {/* Hero Header */}
            <section style={{
                padding: '60px 24px 40px',
                background: 'radial-gradient(ellipse at 50% 0%, rgba(201,162,39,0.08) 0%, transparent 60%)',
                borderBottom: '1px solid rgba(201,162,39,0.1)',
                textAlign: 'center'
            }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px',
                    padding: '6px 16px', borderRadius: '20px', marginBottom: '24px',
                    background: 'rgba(201,162,39,0.1)', border: '1px solid rgba(201,162,39,0.3)',
                    fontSize: '0.75rem', color: '#C9A227', fontWeight: '600', letterSpacing: '0.5px'
                }}>
                    <Landmark size={14} />
                    GOVERNMENT SERVICES DIRECTORY
                </div>

                <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: '900', color: '#F1E8D8', marginBottom: '16px', lineHeight: '1.2' }}>
                    Central & State <span className="gold-gradient">Government Services</span>
                </h1>
                <p style={{ color: '#D4CCBE', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto 32px', lineHeight: '1.7' }}>
                    Access legal aid, police portals, land records, welfare schemes, and citizen services across India. Click "Ask AI" to learn more about any service.
                </p>

                {/* Search */}
                <div style={{ maxWidth: '500px', margin: '0 auto', position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9E9689' }} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search services, states, or schemes..."
                        className="input-field"
                        style={{ paddingLeft: '42px', fontSize: '0.95rem' }}
                    />
                </div>
            </section>

            {/* Tab Navigation */}
            <div style={{
                display: 'flex', gap: '4px', padding: '16px 24px', maxWidth: '1200px', margin: '0 auto',
                borderBottom: '1px solid rgba(255,255,255,0.06)'
            }}>
                {[
                    { key: 'central' as const, label: 'Central Government', icon: Landmark, count: centralServices.length },
                    { key: 'states' as const, label: 'State Governments', icon: Building2, count: states.length },
                    { key: 'uts' as const, label: 'Union Territories', icon: MapPin, count: uts.length },
                ].map(tab => (
                    <button key={tab.key} onClick={() => { setActiveTab(tab.key); setSearchQuery(''); setSelectedCategory('All'); }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                            fontSize: '0.88rem', fontWeight: '600', transition: 'all 0.2s ease',
                            background: activeTab === tab.key ? 'rgba(201,162,39,0.15)' : 'transparent',
                            color: activeTab === tab.key ? '#C9A227' : '#9E9689',
                            borderBottom: activeTab === tab.key ? '2px solid #C9A227' : '2px solid transparent',
                        }}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                        <span style={{
                            padding: '2px 8px', borderRadius: '10px', fontSize: '0.7rem',
                            background: activeTab === tab.key ? 'rgba(201,162,39,0.2)' : 'rgba(255,255,255,0.06)',
                            color: activeTab === tab.key ? '#E0C56E' : '#9E9689'
                        }}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Content */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>

                {/* === Central Government Tab === */}
                {activeTab === 'central' && (
                    <>
                        {/* Category Filter */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
                            {categories.map(cat => (
                                <button key={cat} onClick={() => setSelectedCategory(cat)}
                                    style={{
                                        padding: '6px 14px', borderRadius: '20px', cursor: 'pointer',
                                        fontSize: '0.78rem', fontWeight: '600', transition: 'all 0.2s ease',
                                        background: selectedCategory === cat ? 'rgba(201,162,39,0.15)' : 'rgba(255,255,255,0.04)',
                                        color: selectedCategory === cat ? '#C9A227' : '#9E9689',
                                        border: selectedCategory === cat ? '1px solid rgba(201,162,39,0.3)' : '1px solid rgba(255,255,255,0.08)',
                                    }}
                                >{cat}</button>
                            ))}
                        </div>

                        {/* Services Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
                            {filteredCentral.map(service => {
                                const CatIcon = categoryIcons[service.category] || Globe;
                                return (
                                    <div key={service.id} className="glass-card" style={{
                                        padding: '24px', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column',
                                    }}
                                        onMouseEnter={e => { (e.currentTarget).style.transform = 'translateY(-3px)'; (e.currentTarget).style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)'; }}
                                        onMouseLeave={e => { (e.currentTarget).style.transform = ''; (e.currentTarget).style.boxShadow = ''; }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '14px' }}>
                                            <div style={{
                                                width: '48px', height: '48px', borderRadius: '12px', fontSize: '1.5rem',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                background: 'rgba(201,162,39,0.08)', border: '1px solid rgba(201,162,39,0.2)', flexShrink: 0
                                            }}>
                                                {service.icon}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#F1E8D8', marginBottom: '4px' }}>{service.name}</h3>
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                    padding: '2px 8px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: '600',
                                                    background: 'rgba(201,162,39,0.1)', color: '#E0C56E'
                                                }}>
                                                    <CatIcon size={10} /> {service.category}
                                                </span>
                                            </div>
                                        </div>

                                        <p style={{ fontSize: '0.85rem', color: '#9E9689', lineHeight: '1.6', marginBottom: '14px', flex: 1 }}>
                                            {service.description}
                                        </p>

                                        {/* Features */}
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                                            {service.features.map(feat => (
                                                <span key={feat} style={{
                                                    padding: '3px 10px', borderRadius: '12px', fontSize: '0.7rem',
                                                    background: 'rgba(255,255,255,0.04)', color: '#D4CCBE',
                                                    border: '1px solid rgba(255,255,255,0.06)'
                                                }}>{feat}</span>
                                            ))}
                                        </div>

                                        {/* Actions */}
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <a href={service.website} target="_blank" rel="noopener noreferrer"
                                                style={{
                                                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                                    padding: '9px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600',
                                                    background: 'rgba(255,255,255,0.05)', color: '#D4CCBE',
                                                    border: '1px solid rgba(255,255,255,0.08)', transition: 'all 0.2s ease',
                                                    textDecoration: 'none'
                                                }}
                                                onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(255,255,255,0.1)'; }}
                                                onMouseLeave={e => { (e.currentTarget).style.background = 'rgba(255,255,255,0.05)'; }}
                                            >
                                                <ExternalLink size={13} /> Visit Website
                                            </a>
                                            <Link href={`/chat`}
                                                style={{
                                                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                                    padding: '9px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600',
                                                    background: 'linear-gradient(135deg, #C9A227, #E0C56E)', color: '#0E0E10',
                                                    border: 'none', transition: 'all 0.2s ease', textDecoration: 'none'
                                                }}
                                                onMouseEnter={e => { (e.currentTarget).style.boxShadow = '0 4px 16px rgba(201,162,39,0.4)'; }}
                                                onMouseLeave={e => { (e.currentTarget).style.boxShadow = ''; }}
                                            >
                                                <MessageSquare size={13} /> Ask AI
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {filteredCentral.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '60px 24px', color: '#9E9689' }}>
                                <Search size={40} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
                                <p style={{ fontSize: '1.05rem' }}>No services found matching "{searchQuery}"</p>
                            </div>
                        )}
                    </>
                )}

                {/* === States / UTs Tab === */}
                {(activeTab === 'states' || activeTab === 'uts') && (
                    <>
                        <p style={{ color: '#9E9689', fontSize: '0.88rem', marginBottom: '20px' }}>
                            {activeTab === 'states'
                                ? `Showing all ${filteredStates.length} states — click any state to view its legal and citizen services.`
                                : `Showing all ${filteredStates.length} Union Territories — click any to view services.`}
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {filteredStates.map(stateData => (
                                <div key={stateData.code} className="glass-card" style={{
                                    overflow: 'hidden', transition: 'all 0.2s ease',
                                    border: expandedState === stateData.code
                                        ? '1px solid rgba(201,162,39,0.3)'
                                        : '1px solid rgba(255,255,255,0.06)'
                                }}>
                                    {/* State Header */}
                                    <button onClick={() => toggleState(stateData.code)} style={{
                                        width: '100%', display: 'flex', alignItems: 'center', gap: '14px',
                                        padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer',
                                        textAlign: 'left', transition: 'background 0.2s ease',
                                    }}
                                        onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(201,162,39,0.04)'; }}
                                        onMouseLeave={e => { (e.currentTarget).style.background = 'none'; }}
                                    >
                                        <div style={{
                                            width: '42px', height: '42px', borderRadius: '10px',
                                            background: expandedState === stateData.code
                                                ? 'linear-gradient(135deg, #C9A227, #E0C56E)'
                                                : 'rgba(201,162,39,0.08)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '0.85rem', fontWeight: '800',
                                            color: expandedState === stateData.code ? '#0E0E10' : '#C9A227',
                                            flexShrink: 0, transition: 'all 0.2s ease'
                                        }}>
                                            {stateData.code}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '1rem', fontWeight: '700', color: '#F1E8D8' }}>{stateData.state}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#9E9689' }}>{stateData.services.length} services available</div>
                                        </div>
                                        {expandedState === stateData.code
                                            ? <ChevronDown size={18} color="#C9A227" />
                                            : <ChevronRight size={18} color="#9E9689" />}
                                    </button>

                                    {/* Expanded Services */}
                                    {expandedState === stateData.code && (
                                        <div style={{
                                            padding: '0 20px 20px',
                                            borderTop: '1px solid rgba(201,162,39,0.1)',
                                            animation: 'fadeInUp 0.3s ease'
                                        }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', paddingTop: '16px' }}>
                                                {stateData.services.map(svc => (
                                                    <div key={svc.name} style={{
                                                        padding: '16px', borderRadius: '10px',
                                                        background: 'rgba(255,255,255,0.03)',
                                                        border: '1px solid rgba(255,255,255,0.06)',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                        onMouseEnter={e => { (e.currentTarget).style.borderColor = 'rgba(201,162,39,0.2)'; (e.currentTarget).style.background = 'rgba(201,162,39,0.04)'; }}
                                                        onMouseLeave={e => { (e.currentTarget).style.borderColor = 'rgba(255,255,255,0.06)'; (e.currentTarget).style.background = 'rgba(255,255,255,0.03)'; }}
                                                    >
                                                        <h4 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#F1E8D8', marginBottom: '6px' }}>{svc.name}</h4>
                                                        <p style={{ fontSize: '0.78rem', color: '#9E9689', lineHeight: '1.5', marginBottom: '12px' }}>{svc.description}</p>
                                                        <div style={{ display: 'flex', gap: '8px' }}>
                                                            <a href={svc.website} target="_blank" rel="noopener noreferrer"
                                                                style={{
                                                                    display: 'flex', alignItems: 'center', gap: '4px',
                                                                    padding: '6px 12px', borderRadius: '6px', fontSize: '0.73rem', fontWeight: '600',
                                                                    background: 'rgba(255,255,255,0.05)', color: '#D4CCBE',
                                                                    border: '1px solid rgba(255,255,255,0.08)', textDecoration: 'none',
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                                onMouseEnter={e => (e.currentTarget).style.background = 'rgba(255,255,255,0.1)'}
                                                                onMouseLeave={e => (e.currentTarget).style.background = 'rgba(255,255,255,0.05)'}
                                                            >
                                                                <ExternalLink size={11} /> Visit
                                                            </a>
                                                            <Link href="/chat"
                                                                style={{
                                                                    display: 'flex', alignItems: 'center', gap: '4px',
                                                                    padding: '6px 12px', borderRadius: '6px', fontSize: '0.73rem', fontWeight: '600',
                                                                    background: 'rgba(201,162,39,0.1)', color: '#C9A227',
                                                                    border: '1px solid rgba(201,162,39,0.2)', textDecoration: 'none',
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                                onMouseEnter={e => (e.currentTarget).style.background = 'rgba(201,162,39,0.2)'}
                                                                onMouseLeave={e => (e.currentTarget).style.background = 'rgba(201,162,39,0.1)'}
                                                            >
                                                                <MessageSquare size={11} /> Ask AI
                                                            </Link>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {filteredStates.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '60px 24px', color: '#9E9689' }}>
                                <Search size={40} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
                                <p style={{ fontSize: '1.05rem' }}>No states found matching "{searchQuery}"</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Footer CTA */}
            <section style={{
                padding: '60px 24px', textAlign: 'center',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(201,162,39,0.03)'
            }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#F1E8D8', marginBottom: '12px' }}>
                    Need help with a <span className="gold-gradient">government service</span>?
                </h2>
                <p style={{ color: '#9E9689', marginBottom: '24px', fontSize: '0.95rem' }}>
                    Ask NyayaAI about eligibility, application process, grievance redressal, or your legal rights.
                </p>
                <Link href={user ? '/chat' : '/register'} className="btn-primary" style={{
                    padding: '14px 36px', fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: '8px'
                }}>
                    <MessageSquare size={18} />
                    {user ? 'Ask AI Now' : 'Get Free Legal Guidance'}
                    <ChevronRight size={16} />
                </Link>
            </section>
        </main>
    );
}

export default function ServicesPage() {
    return (
        <AuthProvider>
            <Navbar />
            <ServicesContent />
        </AuthProvider>
    );
}
