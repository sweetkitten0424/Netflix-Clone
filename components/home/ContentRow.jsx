import React, { useRef } from "react";
import { ChevronLeft, ChevronRight, Star, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function ContentRow({ title, content, priority = "normal" }) {
  const scrollContainerRef = useRef(null);

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = container.clientWidth * 0.8;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleContentClick = (item) => {
    const contentType = item.duration ? 'movie' : 'tvshow';
    window.location.href = createPageUrl(`Watch?id=${item.id}&type=${contentType}`);
  };

  return (
    <div className="relative group">
      <h2 className="text-2xl md:text-3xl font-bold mb-4 px-4 md:px-0">{title}</h2>
      
      <div className="relative">
        {/* Scroll Buttons */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 text-white border-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <ChevronLeft className="w-6 h-6" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 text-white border-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <ChevronRight className="w-6 h-6" />
        </Button>

        {/* Content Container */}
        <div 
          ref={scrollContainerRef}
          className="flex space-x-3 overflow-x-auto scrollbar-hide pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {content.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: priority === 'high' ? index * 0.05 : index * 0.1 }}
              onClick={() => handleContentClick(item)}
              className="flex-shrink-0 w-48 md:w-64 cursor-pointer group/item transform transition-all duration-300 hover:scale-105"
            >
              <div className="relative overflow-hidden rounded-lg bg-gray-800">
                <img
                  src={item.poster_url || 'https://images.unsplash.com/photo-1489599037548-44c3e85b3abc?w=400'}
                  alt={item.title}
                  className="w-full aspect-[2/3] object-cover transition-transform duration-300 group-hover/item:scale-110"
                  loading="lazy"
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <Button
                    size="icon"
                    className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                  >
                    <Play className="w-6 h-6 fill-current" />
                  </Button>
                </div>

                {/* Rating Badge */}
                {item.imdb_rating && (
                  <div className="absolute top-2 right-2 bg-black/80 rounded-full px-2 py-1 flex items-center space-x-1">
                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                    <span className="text-xs text-white font-medium">
                      {item.imdb_rating}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Content Info */}
              <div className="mt-3 space-y-1">
                <h3 className="font-semibold text-white group-hover/item:text-red-400 transition-colors duration-300 line-clamp-1">
                  {item.title}
                </h3>
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                  {item.year && <span>{item.year}</span>}
                  {item.rating && (
                    <>
                      <span>•</span>
                      <span>{item.rating}</span>
                    </>
                  )}
                  {item.duration && (
                    <>
                      <span>•</span>
                      <span>{Math.floor(item.duration / 60)}h {item.duration % 60}m</span>
                    </>
                  )}
                  {item.seasons && (
                    <>
                      <span>•</span>
                      <span>{item.seasons} Season{item.seasons > 1 ? 's' : ''}</span>
                    </>
                  )}
                </div>
                {item.genre && item.genre.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.genre.slice(0, 2).map((g) => (
                      <span key={g} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">
                        {g}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}