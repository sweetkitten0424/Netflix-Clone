import React, { useState, useEffect } from "react";
import { Movie } from "@/entities/Movie";
import { TvShow } from "@/entities/TvShow";
import { User } from "@/entities/User";
import { Play, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";
import HeroSection from "../components/home/HeroSection";
import ContentRow from "../components/home/ContentRow";

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [featuredContent, setFeaturedContent] = useState([]);
  const [movies, setMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContent();
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      // User not logged in
    }
  };

  const loadContent = async () => {
    try {
      const [moviesData, tvShowsData] = await Promise.all([
        Movie.filter({ status: "active" }, "-created_date", 50),
        TvShow.filter({ status: { $in: ["ongoing", "completed"] } }, "-created_date", 50)
      ]);

      setMovies(moviesData);
      setTvShows(tvShowsData);

      // Get featured content
      const featured = [...moviesData, ...tvShowsData].filter(item => item.is_featured);
      setFeaturedContent(featured.length > 0 ? featured : [...moviesData, ...tvShowsData].slice(0, 5));
    } catch (error) {
      console.error("Error loading content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    await User.loginWithRedirect(window.location.href);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black flex items-center justify-center">
        <div className="text-center max-w-2xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent">
            StreamFlix
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8">
            Unlimited movies, TV shows and more
          </p>
          <p className="text-lg text-gray-400 mb-12">
            Watch anywhere. Cancel anytime.
          </p>
          <Button 
            onClick={handleLogin}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg font-semibold rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            Get Started
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-red-600"></div>
      </div>
    );
  }

  const actionMovies = movies.filter(movie => movie.genre?.includes("Action"));
  const comedyMovies = movies.filter(movie => movie.genre?.includes("Comedy"));
  const dramaShows = tvShows.filter(show => show.genre?.includes("Drama"));
  const trendingContent = [...movies, ...tvShows].sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)).slice(0, 20);

  return (
    <div className="bg-black text-white">
      {/* Hero Section */}
      {featuredContent.length > 0 && (
        <HeroSection content={featuredContent} />
      )}

      {/* Content Rows */}
      <div className="px-4 md:px-8 pb-20 space-y-12">
        {trendingContent.length > 0 && (
          <ContentRow 
            title="Trending Now" 
            content={trendingContent}
            priority="high"
          />
        )}
        
        {movies.length > 0 && (
          <ContentRow 
            title="Popular Movies" 
            content={movies.slice(0, 20)}
          />
        )}

        {actionMovies.length > 0 && (
          <ContentRow 
            title="Action Movies" 
            content={actionMovies}
          />
        )}

        {tvShows.length > 0 && (
          <ContentRow 
            title="TV Shows" 
            content={tvShows.slice(0, 20)}
          />
        )}

        {comedyMovies.length > 0 && (
          <ContentRow 
            title="Comedy Movies" 
            content={comedyMovies}
          />
        )}

        {dramaShows.length > 0 && (
          <ContentRow 
            title="Drama Series" 
            content={dramaShows}
          />
        )}
      </div>
    </div>
  );
}