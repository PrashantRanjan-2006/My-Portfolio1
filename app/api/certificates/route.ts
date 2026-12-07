import { NextResponse } from "next/server";
import { portfolioConfig } from "@/portfolio.config";

export interface CertificateItem {
  id: string;
  title: string;
  url: string;
  kind: "PDF" | "Image" | "Folder" | "File";
}

function getFolderId(url: string): string | null {
  const match = url.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function decodeHtml(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function detectKind(title: string, url: string): CertificateItem["kind"] {
  if (url.includes("/folders/")) return "Folder";
  const lower = title.toLowerCase();
  if (lower.endsWith(".pdf")) return "PDF";
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(lower)) return "Image";
  return "File";
}

export async function GET() {
  const folderId = getFolderId(portfolioConfig.personal.certificates);
  if (!folderId) {
    return NextResponse.json({ certificates: [], error: "Invalid Drive folder URL" }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`,
      { next: { revalidate: 300 } }
    );

    if (!response.ok) {
      return NextResponse.json(
        { certificates: [], error: `Drive returned ${response.status}` },
        { status: response.status }
      );
    }

    const html = await response.text();
    const entryRegex =
      /<div class="flip-entry" id="entry-([^"]+)"[\s\S]*?<a href="([^"]+)"[\s\S]*?<div class="flip-entry-title">([\s\S]*?)<\/div>/g;

    const certificates: CertificateItem[] = [];
    let match: RegExpExecArray | null;

    while ((match = entryRegex.exec(html)) !== null) {
      const id = match[1];
      const url = decodeHtml(match[2]);
      const title = decodeHtml(match[3]);
      if (id && title && url) {
        certificates.push({
          id,
          title,
          url,
          kind: detectKind(title, url),
        });
      }
    }

    return NextResponse.json({ certificates });
  } catch (error) {
    console.error("[Certificates API Error]", error);
    return NextResponse.json(
      { certificates: [], error: "Failed to load certificates from Google Drive." },
      { status: 500 }
    );
  }
}
