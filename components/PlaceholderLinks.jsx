'use client';
import { useEffect } from 'react';

// Links with href="#" are placeholders and do nothing when clicked.
export default function PlaceholderLinks() {
  useEffect(() => {
    const onClick = (e) => { if (e.target.closest('a[href="#"]')) e.preventDefault(); };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
