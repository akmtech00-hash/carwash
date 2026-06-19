'use client';

import { Phone, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || '1234567890';
const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE || '1234567890';

export default function SupportFAB() {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3">
      <motion.a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi, I need help with my booking`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <MessageCircle className="w-6 h-6 text-white" />
      </motion.a>
      <motion.a
        href={`tel:${SUPPORT_PHONE}`}
        className="w-14 h-14 bg-cyan rounded-full flex items-center justify-center shadow-lg hover:bg-cyan-dark transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <Phone className="w-6 h-6 text-navy" />
      </motion.a>
    </div>
  );
}
