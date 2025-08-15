
import React, { useState, useEffect } from "react";
import { Movie } from "@/entities/Movie";
import { TvShow } from "@/entities/TvShow";
import { User } from "@/entities/User";
import { Plus, Film, Tv, Users, BarChart3, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createPageUrl } from "@/utils";
import AdminStats from "../components/admin/AdminStats";
import ContentTable from "../components/admin/ContentTable";
import ContentForm from "../components/admin/ContentForm"; // Keep this import for TV Shows
import MovieForm from "../components/admin/MovieForm"; // Add this import for MovieForm

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [movies, setMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [showTvShowForm, setShowTvShowForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [editingTvShow, setEditingTvShow] = useState(null);

  useEffect(() => {
    checkAdminAccess();
    loadContent();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const currentUser = await User.me();
      if (currentUser.role !== 'admin') {
        window.location.href = createPageUrl('Home');
        return;
      }
      setUser(currentUser);
    } catch (error) {
      window.location.href = createPageUrl('Home');
    }
  };

  const loadContent = async () => {
    try {
      const [moviesData, tvShowsData] = await Promise.all([
        Movie.list("-created_date", 100),
        TvShow.list("-created_date", 100)
      ]);
      setMovies(moviesData);
      setTvShows(tvShowsData);
    } catch (error) {
      console.error("Error loading content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMovieSave = async (movieData) => {
    try {
      if (editingMovie) {
        await Movie.update(editingMovie.id, movieData);
      } else {
        await Movie.create(movieData);
      }
      setShowMovieForm(false);
      setEditingMovie(null);
      loadContent();
    } catch (error) {
      console.error("Error saving movie:", error);
    }
  };

  const handleTvShowSave = async (tvShowData) => {
    try {
      if (editingTvShow) {
        await TvShow.update(editingTvShow.id, tvShowData);
      } else {
        await TvShow.create(tvShowData);
      }
      setShowTvShowForm(false);
      setEditingTvShow(null);
      loadContent();
    } catch (error) {
      console.error("Error saving TV show:", error);
    }
  };

  const handleMovieEdit = (movie) => {
    setEditingMovie(movie);
    setShowMovieForm(true);
  };

  const handleTvShowEdit = (tvShow) => {
    setEditingTvShow(tvShow);
    setShowTvShowForm(true);
  };

  const handleMovieDelete = async (movieId) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await Movie.delete(movieId);
        loadContent();
      } catch (error) {
        console.error("Error deleting movie:", error);
      }
    }
  };

  const handleTvShowDelete = async (tvShowId) => {
    if (window.confirm('Are you sure you want to delete this TV show?')) {
      try {
        await TvShow.delete(tvShowId);
        loadContent();
      } catch (error) {
        console.error("Error deleting TV show:", error);
      }
    }
  };

  const handleContentView = (item, type) => {
    window.open(createPageUrl(`Watch?id=${item.id}&type=${type}`), '_blank');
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
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Manage your streaming content</p>
      </div>

      {/* Stats */}
      <AdminStats movies={movies} tvShows={tvShows} />

      {/* Content Management */}
      <div className="mt-12">
        <Tabs defaultValue="movies" className="w-full">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <TabsList className="bg-gray-900">
              <TabsTrigger value="movies" className="flex items-center space-x-2">
                <Film className="w-4 h-4" />
                <span>Movies ({movies.length})</span>
              </TabsTrigger>
              <TabsTrigger value="tvshows" className="flex items-center space-x-2">
                <Tv className="w-4 h-4" />
                <span>TV Shows ({tvShows.length})</span>
              </TabsTrigger>
            </TabsList>

            <div className="flex space-x-3">
              <Button 
                onClick={() => {
                  setShowMovieForm(true);
                  setEditingMovie(null); // Ensure editingMovie is null for new movie creation
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Movie
              </Button>
              <Button 
                onClick={() => {
                  setShowTvShowForm(true);
                  setEditingTvShow(null); // Ensure editingTvShow is null for new TV show creation
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add TV Show
              </Button>
            </div>
          </div>

          <TabsContent value="movies">
            <ContentTable
              content={movies}
              type="movie"
              onEdit={handleMovieEdit}
              onDelete={handleMovieDelete}
              onView={(item) => handleContentView(item, 'movie')}
            />
          </TabsContent>

          <TabsContent value="tvshows">
            <ContentTable
              content={tvShows}
              type="tvshow"
              onEdit={handleTvShowEdit}
              onDelete={handleTvShowDelete}
              onView={(item) => handleContentView(item, 'tvshow')}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Movie Form Modal */}
      {showMovieForm && (
        <MovieForm
          movie={editingMovie} // Renamed prop from content to movie
          onSave={handleMovieSave}
          onCancel={() => {
            setShowMovieForm(false);
            setEditingMovie(null);
          }}
        />
      )}

      {/* TV Show Form Modal */}
      {showTvShowForm && (
        <ContentForm
          type="tvshow"
          content={editingTvShow}
          onSave={handleTvShowSave}
          onCancel={() => {
            setShowTvShowForm(false);
            setEditingTvShow(null);
          }}
        />
      )}
    </div>
  );
}
