'use client';
import { useState, useEffect } from 'react';

interface TypingEffectProps {
    text: string;
    speed?: number; // Speed in ms per word
    onComplete?: () => void;
}

export default function TypingEffect({ text, speed = 40, onComplete }: TypingEffectProps) {
    const [displayedText, setDisplayedText] = useState('');
    const words = text.split(' ');

    useEffect(() => {
        let currentWordIndex = 0;
        setDisplayedText(''); // Reset when text changes

        const interval = setInterval(() => {
            if (currentWordIndex < words.length) {
                setDisplayedText(prev => prev + (prev ? ' ' : '') + words[currentWordIndex]);
                currentWordIndex++;
            } else {
                clearInterval(interval);
                if (onComplete) onComplete();
            }
        }, speed);

        return () => clearInterval(interval);
    }, [text, speed, onComplete]);

    return <span>{displayedText}</span>;
}
