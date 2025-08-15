
import React, { useState, useEffect } from "react";
import { Movie } from "@/entities/Movie";
import { TvShow } from "@/entities/TvShow";
import { Search, Filter, Grid, List, Star, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function BrowsePage() {
  const [movies, setMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [filteredContent, setFilteredContent] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [loading, setLoading] = useState(true);

  const genres = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family", "Fantasy", "Horror", "Music", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western"];

  useEffect(() => {
    loadContent();
    // Check URL for search parameter
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, []);

  useEffect(() => {
    filterAndSortContent();
  }, [movies, tvShows, searchQuery, selectedGenre, selectedType, sortBy]);

  const loadContent = async () => {
    try {
      const [moviesData, tvShowsData] = await Promise.all([
        Movie.filter({ status: "active" }, "-created_date", 100),
        TvShow.filter({ status: { $in: ["ongoing", "completed"] } }, "-created_date", 100)
      ]);
      setMovies(moviesData);
      setTvShows(tvShowsData);
    } catch (error) {
      console.error("Error loading content:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortContent = () => {
    let content = [];
    
    // Filter by type
    if (selectedType === "movies") {
      content = movies;
    } else if (selectedType === "tvshows") {
      content = tvShows;
    } else {
      content = [...movies, ...tvShows];
    }

    // Filter by genre
    if (selectedGenre !== "all") {
      content = content.filter(item => item.genre?.includes(selectedGenre));
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      content = content.filter(item => 
        item.title.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.cast?.some(actor => actor.toLowerCase().includes(query)) ||
        item.director?.toLowerCase().includes(query) ||
        item.creator?.toLowerCase().includes(query)
      );
    }

    // Sort content
    switch (sortBy) {
      case "newest":
        content.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
        break;
      case "oldest":
        content.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
        break;
      case "year_desc":
        content.sort((a, b) => (b.year || 0) - (a.year || 0));
        break;
      case "year_asc":
        content.sort((a, b) => (a.year || 0) - (b.year || 0));
        break;
      case "rating":
        content.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
        break;
      case "title":
        content.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    setFilteredContent(content);
  };

  const handleContentClick = (item) => {
    const contentType = item.duration ? 'movie' : 'tvshow';
    window.location.href = createPageUrl(`Watch?id=${item.id}&type=${contentType}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white px-4 md:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">Browse Content</h1>
        
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search movies, TV shows, actors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-900 border-gray-700 text-white placeholder-gray-400 focus:border-red-500"
            />
          </div>

          {/* Type Filter */}
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-full md:w-32 bg-gray-900 border-gray-700 text-white">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="movies">Movies</SelectItem>
              <SelectItem value="tvshows">TV Shows</SelectItem>
            </SelectContent>
          </Select>

          {/* Genre Filter */}
          <Select value={selectedGenre} onValueChange={setSelectedGenre}>
            <SelectTrigger className="w-full md:w-32 bg-gray-900 border-gray-700 text-white">
              <SelectValue placeholder="Genre" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              <SelectItem value="all">All Genres</SelectItem>
              {genres.map((genre) => (
                <SelectItem key={genre} value={genre}>{genre}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-40 bg-gray-900 border-gray-700 text-white">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="year_desc">Year (New to Old)</SelectItem>
              <SelectItem value="year_asc">Year (Old to New)</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="title">A-Z</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode */}
          <Tabs value={viewMode} onValueChange={setViewMode}>
            <TabsList className="bg-gray-900">
              <TabsTrigger value="grid" className="p-2">
                <Grid className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="list" className="p-2">
                <List className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Results Count */}
        <p className="text-gray-400 text-sm">
          {filteredContent.length} result{filteredContent.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Content Grid/List */}
      <AnimatePresence mode="wait">
        {viewMode === "grid" ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6"
          >
            {filteredContent.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                onClick={() => handleContentClick(item)}
                className="cursor-pointer group transform transition-all duration-300 hover:scale-105"
              >
                <div className="relative overflow-hidden rounded-lg bg-gray-800">
                  <img
                    src={item.poster_url || 'https://images.unsplash.com/photo-1489599037548-44c3e85b3abc?w=400'}
                    alt={item.title}
                    className="w-full aspect-[2/3] object-cover transition-transform duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Button
                      size="icon"
                      className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                    >
                      <Play className="w-6 h-6 fill-current" />
                    </Button>
                  </div>

                  {/* Rating */}
                  {item.imdb_rating && (
                    <div className="absolute top-2 right-2 bg-black/80 rounded-full px-2 py-1 flex items-center space-x-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-xs text-white font-medium">
                        {item.imdb_rating}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="mt-3 space-y-1">
                  <h3 className="font-semibold text-white group-hover:text-red-400 transition-colors duration-300 line-clamp-1">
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
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {filteredContent.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                onClick={() => handleContentClick(item)}
                className="flex items-start space-x-4 bg-gray-900/50 rounded-lg p-4 cursor-pointer hover:bg-gray-800/50 transition-colors duration-300 group"
              >
                <img
                  src={item.poster_url || 'https://images.unsplash.com/photo-1489599037548-44c3e85b3abc?w=200'}
                  alt={item.title}
                  className="w-20 h-28 object-cover rounded-md flex-shrink-0"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg group-hover:text-red-400 transition-colors duration-300">
                    {item.title}
                  </h3>
                  <div className="flex items-center space-x-3 text-sm text-gray-400 mt-1 mb-2">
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
                    {item.imdb_rating && (
                      <>
                        <span>•</span>
                        <div className="flex items-center">
                          <Star className="w-3 h-3 text-yellow-500 fill-current mr-1" />
                          <span>{item.imdb_rating}/10</span>
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm line-clamp-2 mb-2">
                    {item.description}
                  </p>
                  {item.genre && item.genre.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.genre.slice(0, 3).map((g) => (
                        <span key={g} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">
                          {g}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* No Results */}
      {filteredContent.length === 0 && (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No content found</h3>
          <p className="text-gray-500">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}