"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Award, ExternalLink, FileText, Folder, Image as ImageIcon, Loader2, X } from "lucide-react";

interface CertificateItem {
  id: string;
  title: string;
  url: string;
  kind: "PDF" | "Image" | "Folder" | "File";
}

interface CertificatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  driveUrl: string;
}

export function CertificatesModal({ isOpen, onClose, driveUrl }: CertificatesModalProps) {
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || certificates.length > 0) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch("/api/certificates")
      .then((res) => res.json())
      .then((data: { certificates?: CertificateItem[]; error?: string }) => {
        if (cancelled) return;
        if (data.error && (!data.certificates || data.certificates.length === 0)) {
          setError(data.error);
        } else {
          setCertificates(data.certificates ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not load certificates right now.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, certificates.length]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Certificates"
    >
      <div
        className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E6E6E6] bg-[#FFFFFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E8E8E5] bg-[#FAFAF8] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B5CF6]/10 text-[#5B5CF6]">
              <Award size={18} />
            </div>
            <div>
              <h2 className="font-serif text-lg font-medium text-[#1A1A1A] sm:text-xl">
                Certificates &amp; Credentials
              </h2>
              <p className="text-xs text-[#666666]">
                {certificates.length > 0
                  ? `${certificates.length} certificates synced from Google Drive`
                  : "All verified certificates from Google Drive"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E6E6] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1A1A] transition-colors hover:bg-[#F5F5F2]"
            >
              <span>Open in Drive</span>
              <ExternalLink size={13} />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificates modal"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E6E6] bg-white text-[#666666] transition-colors hover:bg-[#F5F5F2] hover:text-[#1A1A1A]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="max-h-[70vh] overflow-y-auto bg-[#F8F8F5] p-5 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-xs text-[#666666]">
              <Loader2 size={24} className="mb-3 animate-spin text-[#5B5CF6]" />
              <span>Loading certificates from Google Drive...</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-[#E6E6E6] bg-white p-6 text-center">
              <p className="text-sm font-medium text-[#1A1A1A]">{error}</p>
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1A1A1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A2A]"
              >
                <span>View Certificates in Google Drive</span>
                <ExternalLink size={13} />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => {
                const Icon =
                  cert.kind === "Folder"
                    ? Folder
                    : cert.kind === "Image"
                      ? ImageIcon
                      : FileText;

                return (
                  <a
                    key={cert.id}
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between rounded-xl border border-[#E8E8E5] bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B5CF6]/40 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F2] text-[#1A1A1A] transition-colors group-hover:bg-[#5B5CF6]/10 group-hover:text-[#5B5CF6]">
                        <Icon size={17} />
                      </div>
                      <span className="rounded-md border border-[#E8E8E5] bg-[#FAFAF8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#666666]">
                        {cert.kind}
                      </span>
                    </div>

                    <div className="mt-3">
                      <h3 className="line-clamp-2 text-xs font-semibold text-[#1A1A1A] sm:text-sm">
                        {cert.title}
                      </h3>
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#5B5CF6] group-hover:underline">
                        <span>View Certificate</span>
                        <ExternalLink size={11} />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
