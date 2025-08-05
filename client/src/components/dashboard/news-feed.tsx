import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Newspaper, ExternalLink, Activity, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { APP_CONFIG } from '../../lib/constants';
import moment from 'moment';

interface NewsItem {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail?: string;
}

export default function NewsFeed() {
  const { data: newsData, isLoading, error } = useQuery<NewsItem[]>({
    queryKey: ['/api/news'],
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
      transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
      className="h-full"
    >
      <Card className="glass-card premium-shadow h-full flex flex-col">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-white flex items-center">
              <Newspaper className="w-5 h-5 mr-2 text-[hsl(267,84%,81%)]" />
              Cybersecurity Newspaper
            </CardTitle>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-3 h-3 bg-green-400 rounded-full"
            />
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col">
          <div className="space-y-4 flex-1 max-h-96 overflow-y-auto news-scroll">
            {newsData.map((item, index) => (
              <NewsItemCard key={item.id} item={item} index={index} />
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[hsla(0,0%,100%,0.1)]">
            <Button
              variant="ghost"
              className="w-full text-[hsl(267,84%,81%)] hover:text-[hsl(267,70%,74%)] hover:bg-[hsla(0,0%,100%,0.05)] transition-all duration-200"
            >
              View All Newspaper
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function NewsItemCard({ item, index }: { item: NewsItem; index: number }) {
  const timeAgo = moment(item.publishedAt).fromNow();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className="glass-card hover:bg-[hsla(0,0%,100%,0.15)] transition-all duration-200 cursor-pointer">
        <CardContent className="p-4">
          <div className="flex space-x-3">
            {/* Thumbnail */}
            {item.thumbnail && (
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="flex-shrink-0"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-12 h-12 object-cover rounded-lg weather-icon-glow"
                />
              </motion.div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
              <motion.h3 
                className="text-sm font-semibold text-white line-clamp-2 mb-1 leading-tight"
                whileHover={{ color: 'hsl(267, 84%, 81%)' }}
              >
                {item.title}
              </motion.h3>
              
              <p className="text-xs text-slate-400 line-clamp-2 mb-2 leading-relaxed">
                {item.description}
              </p>
              
              <div className="flex items-center text-xs text-[hsl(267,84%,81%)]">
                <Clock className="w-3 h-3 mr-1" />
                <span>{timeAgo}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function NewsSkeleton() {
  return (
    <Card className="glass-card premium-shadow h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-48 bg-[hsla(240,3.7%,15.9%,1)]" />
          <Skeleton className="h-3 w-3 rounded-full bg-[hsla(240,3.7%,15.9%,1)]" />
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i} className="glass-card">
              <CardContent className="p-4">
                <div className="flex space-x-3">
                  <Skeleton className="w-12 h-12 rounded-lg bg-[hsla(240,3.7%,15.9%,1)]" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full bg-[hsla(240,3.7%,15.9%,1)]" />
                    <Skeleton className="h-3 w-3/4 bg-[hsla(240,3.7%,15.9%,1)]" />
                    <Skeleton className="h-3 w-20 bg-[hsla(240,3.7%,15.9%,1)]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function NewsError() {
  return (
    <Card className="glass-card premium-shadow h-full">
      <CardContent className="p-8 text-center flex flex-col justify-center h-full">
        <Activity className="w-12 h-12 mx-auto mb-4 text-slate-500" />
        <h3 className="text-lg font-semibold text-white mb-2">Newspaper Unavailable</h3>
        <p className="text-slate-400">Failed to load news feed. Please try again later.</p>
      </CardContent>
    </Card>
  );
}
