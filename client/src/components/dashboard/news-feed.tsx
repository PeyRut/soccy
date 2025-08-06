import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Shield, ExternalLink, Activity, Clock, AlertTriangle, Zap, Search, Bug, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { APP_CONFIG } from '../../lib/constants';
import moment from 'moment';
import axios from 'axios';
import DOMPurify from 'dompurify';

interface NewsItem {
  guid: string;
  title: string;
  description: string;
  pubDate: string;
  thumbnail?: string;
  link: string;
}

const severityConfig = {
  critical: { 
    color: 'bg-red-600/90 text-white border-red-500', 
    icon: AlertTriangle, 
    glow: 'shadow-red-500/40',
    cardBg: 'border-red-500/30 bg-red-500/5'
  },
  high: { 
    color: 'bg-orange-600/90 text-white border-orange-500', 
    icon: Zap, 
    glow: 'shadow-orange-500/40',
    cardBg: 'border-orange-500/30 bg-orange-500/5'
  },
  medium: { 
    color: 'bg-blue-600/90 text-white border-blue-500', 
    icon: Search, 
    glow: 'shadow-blue-500/40',
    cardBg: 'border-blue-500/30 bg-blue-500/5'
  },
  low: { 
    color: 'bg-teal-600/90 text-white border-teal-500', 
    icon: Bug, 
    glow: 'shadow-teal-500/40',
    cardBg: 'border-teal-500/30 bg-teal-500/5'
  },
  info: { 
    color: 'bg-cyan-600/90 text-white border-cyan-500', 
    icon: Activity, 
    glow: 'shadow-cyan-500/40',
    cardBg: 'border-cyan-500/30 bg-cyan-500/5'
  }
};

const getSeverity = (title: string): keyof typeof severityConfig => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('critical') || lowerTitle.includes('zero-day') || lowerTitle.includes('emergency')) return 'critical';
  if (lowerTitle.includes('high') || lowerTitle.includes('severe') || lowerTitle.includes('major')) return 'high';
  if (lowerTitle.includes('moderate') || lowerTitle.includes('warning')) return 'medium';
  if (lowerTitle.includes('low') || lowerTitle.includes('minor')) return 'low';
  return 'info';
};

// Fetcher function for useQuery
const fetchNews = async () => {
  const rssUrl = 'https://feeds.feedburner.com/TheHackersNews';
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
  const { data } = await axios.get(apiUrl);
  if (data.status === 'ok') {
    return data.items;
  }
  throw new Error('Failed to fetch news');
};

export default function NewsFeed() {
  const { data: newsData, isLoading, error } = useQuery<NewsItem[]>({
    queryKey: ['cybersecurityNews'],
    queryFn: fetchNews,
    refetchInterval: APP_CONFIG.NEWS_UPDATE_INTERVAL,
    staleTime: APP_CONFIG.NEWS_UPDATE_INTERVAL,
  });

  if (isLoading) {
    return <NewsSkeleton />;
  }

  if (error || !newsData) {
    return <NewsError />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      className="h-full"
    >
      <Card className="border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl shadow-2xl shadow-cyan-500/20 h-full flex flex-col overflow-hidden">
        
        {/* Professional Header */}
        <CardHeader className="pb-3 flex-shrink-0 bg-gradient-to-r from-slate-800/80 to-slate-700/80 border-b-2 border-cyan-500/30">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center space-x-3 text-lg font-bold">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                <Database className="w-4 h-4 text-white" />
              </div>
              <span>Threat Intelligence</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            </div>
          </div>
        </CardHeader>

        {/* Clean Content Area */}
        <CardContent className="flex-1 flex flex-col p-3 overflow-hidden">
          <div className="space-y-2 flex-1 overflow-y-auto scrollbar-thin scrollbar-track-slate-800 scrollbar-thumb-cyan-500/50">
            <AnimatePresence>
              {newsData.map((item, index) => (
                <ThreatCard key={item.guid} item={item} index={index} />
              ))}
            </AnimatePresence>
          </div>

          {/* Simple Action Button */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-3 pt-3 border-t border-cyan-500/20 flex-shrink-0"
          >
            <Button
              variant="ghost"
              className="w-full text-cyan-300 hover:text-cyan-200 hover:bg-cyan-500/10 transition-all duration-300 text-sm py-2 border border-cyan-500/30 hover:border-cyan-400/50"
            >
              <span>View All Intelligence</span>
              <ExternalLink className="w-3 h-3 ml-2" />
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ThreatCard({ item, index }: { item: NewsItem; index: number }) {
  const timeAgo = moment(item.pubDate).fromNow();
  const severity = getSeverity(item.title);
  const config = severityConfig[severity];
  const SeverityIcon = config.icon;

  const sanitizedDescription = DOMPurify.sanitize(item.description);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ 
        duration: 0.3, 
        delay: index * 0.05,
      }}
      whileHover={{ 
        scale: 1.01,
        transition: { duration: 0.2 }
      }}
    >
      <a href={item.link} target="_blank" rel="noopener noreferrer">
        <Card className={`cursor-pointer transition-all duration-300 border ${config.cardBg} hover:shadow-lg ${config.glow}`}>
          <CardContent className="p-3">
            <div className="flex items-start space-x-3">
              
              {/* Severity Icon */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${config.color} shadow-md`}>
                <SeverityIcon className="w-4 h-4" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="text-sm font-semibold text-white line-clamp-2 leading-tight hover:text-cyan-300 transition-colors">
                    {item.title}
                  </h3>
                  <Badge className={`ml-2 text-xs px-2 py-0.5 ${config.color} flex-shrink-0 font-bold`}>
                    {severity.toUpperCase()}
                  </Badge>
                </div>
                
                <div 
                  className="text-xs text-slate-300 line-clamp-2 mb-2 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
                />
                
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center text-cyan-400">
                    <Clock className="w-3 h-3 mr-1" />
                    <span>{timeAgo}</span>
                  </div>
                  <div className="flex items-center text-slate-400">
                    <Activity className="w-3 h-3 mr-1" />
                    <span>The Hacker News</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </a>
    </motion.div>
  );
}

function NewsSkeleton() {
  return (
    <Card className="border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl shadow-2xl h-full flex flex-col">
      <CardHeader className="pb-3 bg-gradient-to-r from-slate-800/80 to-slate-700/80 border-b-2 border-cyan-500/30">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-36 bg-slate-700/50" />
          <Skeleton className="h-4 w-16 bg-slate-700/50" />
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-3">
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="border border-slate-600/40">
                <CardContent className="p-3">
                  <div className="flex items-start space-x-3">
                    <Skeleton className="w-8 h-8 rounded-lg bg-slate-700/50" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-3 w-full bg-slate-700/50" />
                      <Skeleton className="h-3 w-3/4 bg-slate-700/50" />
                      <Skeleton className="h-2 w-1/2 bg-slate-700/50" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function NewsError() {
  return (
    <Card className="border-2 border-red-500/30 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl shadow-2xl h-full">
      <CardContent className="p-6 text-center flex flex-col justify-center h-full">
        <motion.div
          animate={{ 
            rotate: [0, 5, -5, 0],
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-400" />
        </motion.div>
        <h3 className="text-base font-semibold text-white mb-2">Feed Unavailable</h3>
        <p className="text-slate-400 text-sm">Unable to load threat data.</p>
      </CardContent>
    </Card>
  );
}