'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HistoryPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/chat');
    }, [router]);

    return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#151517' }}>
            <div className="loading-spinner" style={{ width: '40px', height: '40px' }} />
        </div>
    );
}

