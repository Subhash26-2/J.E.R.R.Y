import React from 'react';
import { ExternalLink, Newspaper, TrendingUp, ShieldAlert } from 'lucide-react';
import { NewsArticle } from '../types';

interface NewsBriefingCardProps {
  articles: NewsArticle[];
  type?: 'world' | 'finance';
  onOpenMonitor?: () => void;
}

export const NewsBriefingCard: React.FC<NewsBriefingCardProps> = ({
  articles,
  type = 'world',
  onOpenMonitor,
}) => {
  if (!articles || articles.length === 0) return null;

  return (
    <div className="hud-panel rounded-xl p-4 my-3 border border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-cyan-500/20">
        <div className="flex items-center gap-2">
          {type === 'finance' ? (
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          ) : (
            <Newspaper className="w-5 h-5 text-cyan-400" />
          )}
          <h4 className="font-orbitron text-sm font-semibold tracking-wider text-cyan-200 uppercase">
            {type === 'finance' ? 'LIVE FINANCE BRIEFING' : 'GLOBAL NEWS HEADLINES'}
          </h4>
        </div>

        {onOpenMonitor && (
          <button
            onClick={onOpenMonitor}
            className="px-2.5 py-1 text-xs font-mono-tech text-cyan-300 bg-cyan-950/80 border border-cyan-500/50 hover:bg-cyan-900/60 rounded flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            Open Visual Monitor
          </button>
        )}
      </div>

      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
        {articles.map((item, index) => (
          <div
            key={index}
            className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 hover:border-cyan-500/30 transition-all group"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 text-[10px] font-mono-tech font-bold bg-cyan-950 text-cyan-300 rounded border border-cyan-500/30">
                {item.source}
              </span>
              <h5 className="font-semibold text-xs sm:text-sm text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                {item.title}
              </h5>
            </div>
            {item.summary && (
              <p className="text-xs text-slate-300/80 line-clamp-2 mt-1 leading-relaxed">
                {item.summary}
              </p>
            )}
            {item.link && item.link !== '#' && (
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-cyan-400 hover:underline mt-2"
              >
                <span>Read source</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
