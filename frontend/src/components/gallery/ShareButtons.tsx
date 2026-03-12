import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, Twitter, Linkedin, } from 'lucide-react';

interface ShareButtonsProps {
  title: string;
  slug: string;
}

export function ShareButtons({ title, slug }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/gallery/${slug}`;
  const ogUrl = `${window.location.origin}/api/gallery/${slug}/og`;
  const text = `Check out "${title}" on Architecto`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(ogUrl)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const shareLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(ogUrl)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="sm" onClick={shareTwitter} title="Share on X/Twitter" className="gap-1.5 px-2.5">
        <Twitter className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Tweet</span>
      </Button>
      <Button variant="outline" size="sm" onClick={shareLinkedIn} title="Share on LinkedIn" className="gap-1.5 px-2.5">
        <Linkedin className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Share</span>
      </Button>
      <Button variant="outline" size="sm" onClick={copyLink} title="Copy link" className="gap-1.5 px-2.5">
        {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
      </Button>
    </div>
  );
}
