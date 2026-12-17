import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, ExternalLink, QrCode, X } from 'lucide-react';

interface ServiceQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  publicUrl: string;
  onOpenPublicForm: () => void;
}

export const ServiceQrModal: React.FC<ServiceQrModalProps> = ({
  isOpen,
  onClose,
  title,
  publicUrl,
  onOpenPublicForm,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      QRCode.toDataURL(publicUrl, { width: 260, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(''));
    }
  }, [isOpen, publicUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-[#1E3A8A] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <QrCode className="size-4 text-[#FACC15]" strokeWidth={1.7} />
            <h3 className="text-sm font-semibold">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
            aria-label="ዝጋ"
          >
            <X className="size-4" strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 p-6 text-center">
          {qrDataUrl && (
            <div className="inline-block rounded-xl border border-slate-200 bg-white p-3">
              <img src={qrDataUrl} alt={title} className="mx-auto size-52" />
            </div>
          )}

          <div className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
            <input
              type="text"
              readOnly
              value={publicUrl}
              className="flex-1 bg-transparent font-mono text-[11px] text-slate-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(publicUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1 rounded-md bg-[#1E3A8A] px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#172E6E]"
            >
              <Copy className="size-3" strokeWidth={1.7} />
              <span>{copied ? 'ተቀድቷል' : 'ቅዳ'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPublicForm();
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] py-2.5 text-xs font-semibold text-slate-950 transition-[transform,background-color] duration-150 hover:bg-[#FDE047] active:scale-[0.98]"
          >
            <ExternalLink className="size-3.5 text-[#1E3A8A]" strokeWidth={1.8} />
            <span>የህዝብ ቅጹን አሁን ክፈት</span>
          </button>
        </div>
      </div>
    </div>
  );
};
