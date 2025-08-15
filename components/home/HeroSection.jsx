import React, { useState, useEffect } from "react";
import { Play, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function HeroSection({ content }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % content.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [content.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % content.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + content.length) % content.length);
  };

  const currentContent = content[currentIndex];
  const contentType = currentContent.duration ? 'movie' : 'tvshow';

  return (
    <div className="relative h-screen overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${currentContent.backdrop_url || currentContent.poster_url || 'https://images.unsplash.com/photo-1489599037548-44c3e85b3abc?w=1920'})` 
            }}
          />
          
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 flex items-center h-full">
        <div className="px-4 md:px-8 max-w-4xl">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-6"
          >
            <h1 className="text-4xl md:text-7xl font-bold leading-tight">
              {currentContent.title}
            </h1>
            
            <div className="flex items-center space-x-4 text-sm md:text-base text-gray-300">
              {currentContent.year && <span>{currentContent.year}</span>}
              {currentContent.rating && (
                <>
                  <span>•</span>
                  <span className="border border-gray-500 px-2 py-1 text-xs">
                    {currentContent.rating}
                  </span>
                </>
              )}
              {currentContent.duration && (
                <>
                  <span>•</span>
                  <span>{Math.floor(currentContent.duration / 60)}h {currentContent.duration % 60}m</span>
                </>
              )}
              {currentContent.seasons && (
                <>
                  <span>•</span>
                  <span>{currentContent.seasons} Season{currentContent.seasons > 1 ? 's' : ''}</span>
                </>
              )}
              {currentContent.imdb_rating && (
                <>
                  <span>•</span>
                  <span className="flex items-center">
                    <span className="text-yellow-500 mr-1">★</span>
                    {currentContent.imdb_rating}/10
                  </span>
                </>
              )}
            </div>

            <p className="text-lg md:text-xl text-gray-200 max-w-2xl leading-relaxed line-clamp-3">
              {currentContent.description}
            </p>

            <div className="flex space-x-4">
              <Button 
                onClick={() => window.location.href = createPageUrl(`Watch?id=${currentContent.id}&type=${contentType}`)}
                className="bg-white text-black hover:bg-gray-200 px-8 py-3 text-lg font-semibold rounded-lg flex items-center space-x-2 transition-all duration-300 transform hover:scale-105"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play</span>
              </Button>
              
              <Button 
                variant="outline"
                className="border-gray-500 text-white hover:border-white hover:bg-white/10 px-8 py-3 text-lg font-semibold rounded-lg flex items-center space-x-2 transition-all duration-300"
              >
                <Info className="w-5 h-5" />
                <span>More Info</span>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {content.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/30 hover:bg-black/60 text-white border-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-black/30 hover:bg-black/60 text-white border-0"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        </>
      )}

      {/* Indicators */}
      {content.length > 1 && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          {content.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'bg-white' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}