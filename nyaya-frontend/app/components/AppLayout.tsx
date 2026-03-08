'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import { PanelLeftOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useAuth();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
            if (window.innerWidth < 768) {
                setSidebarOpen(false);
            } else {
                setSidebarOpen(true);
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Close sidebar on mobile when route changes
    useEffect(() => {
        if (isMobile) {
            setSidebarOpen(false);
        }
    }, [pathname, isMobile]);

    // Don't render the layout shell if user is not authenticated (protect routes in components or let them redirect)
    if (!isLoading && !user) {
        return <>{children}</>;
    }

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', backgroundColor: '#151517' }}>
            <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                marginLeft: !isMobile && sidebarOpen ? '260px' : '0',
                transition: 'margin-left 0.3s ease',
                height: '100vh',
                position: 'relative'
            }}>
                {/* Mobile Header / Sidebar Toggle */}
                {(!sidebarOpen || isMobile) && (
                    <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', position: 'absolute', top: 0, left: 0, zIndex: 10 }}>
                        <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', color: '#9E9689', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '6px' }} className="hover-bg">
                            <PanelLeftOpen size={20} />
                        </button>
                    </div>
                )}

                {/* Main Content Area */}
                <main style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
                    {children}
                </main>

                {/* Mobile Overlay */}
                {isMobile && sidebarOpen && (
                    <div
                        onClick={() => setSidebarOpen(false)}
                        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 90 }}
                    />
                )}
            </div>
            <style>{`
                .hover-bg:hover { background-color: rgba(255,255,255,0.05) !important; }
            `}</style>
        </div>
    );
}
