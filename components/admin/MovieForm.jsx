import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InvokeLLM } from "@/integrations/Core";

export default function MovieForm({ movie, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    imdb_id: movie?.imdb_id || "",
    video_url: movie?.video_url || "",
    is_featured: movie?.is_featured || false
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [moviePreview, setMoviePreview] = useState(null);

  const fetchMovieData = async () => {
    if (!formData.imdb_id.trim()) {
      alert('Please enter an IMDb ID');
      return;
    }

    setIsLoading(true);
    try {
      const response = await InvokeLLM({
        prompt: `Get detailed information for the movie with IMDb ID: ${formData.imdb_id}. 
        
        Please provide comprehensive movie details including title, description, year, duration in minutes, rating (G/PG/PG-13/R/NC-17), IMDb rating, genres, main cast members, director, and high-quality poster and backdrop image URLs.
        
        For the poster and backdrop URLs, try to find official movie poster images and wide backdrop/hero images that would work well for a streaming service.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            year: { type: "number" },
            duration: { type: "number" },
            rating: { type: "string" },
            imdb_rating: { type: "number" },
            genre: { type: "array", items: { type: "string" } },
            cast: { type: "array", items: { type: "string" } },
            director: { type: "string" },
            poster_url: { type: "string" },
            backdrop_url: { type: "string" }
          }
        }
      });

      if (response && response.title) {
        setMoviePreview({
          ...response,
          imdb_id: formData.imdb_id,
          video_url: formData.video_url,
          is_featured: formData.is_featured,
          status: "active"
        });
      } else {
        alert('Could not fetch movie data. Please check the IMDb ID.');
      }
    } catch (error) {
      console.error('Error fetching movie data:', error);
      alert('Error fetching movie data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!moviePreview) {
      alert('Please fetch movie data first');
      return;
    }

    if (!formData.video_url.trim()) {
      alert('Please enter a stream URL');
      return;
    }

    const movieData = {
      ...moviePreview,
      video_url: formData.video_url,
      is_featured: formData.is_featured
    };

    onSave(movieData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              {movie ? 'Edit Movie' : 'Add New Movie'}
            </h2>
            <Button variant="ghost" size="icon" onClick={onCancel} className="text-gray-400 hover:text-white">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* IMDb ID Input */}
            <div className="space-y-2">
              <Label htmlFor="imdb_id" className="text-white">IMDb ID *</Label>
              <div className="flex gap-2">
                <Input
                  id="imdb_id"
                  value={formData.imdb_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, imdb_id: e.target.value }))}
                  placeholder="e.g., tt0468569"
                  className="bg-gray-800 border-gray-700 text-white flex-1"
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  onClick={fetchMovieData}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 px-6"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Fetching...
                    </>
                  ) : (
                    'Fetch Data'
                  )}
                </Button>
              </div>
              <p className="text-sm text-gray-400">
                Enter the IMDb ID (found in the movie's IMDb URL, e.g., tt0468569 for The Dark Knight)
              </p>
            </div>

            {/* Stream URL Input */}
            <div className="space-y-2">
              <Label htmlFor="video_url" className="text-white">Stream URL (Embed) *</Label>
              <Input
                id="video_url"
                value={formData.video_url}
                onChange={(e) => setFormData(prev => ({ ...prev, video_url: e.target.value }))}
                placeholder="https://www.youtube.com/embed/VIDEO_ID"
                className="bg-gray-800 border-gray-700 text-white"
                required
              />
              <p className="text-sm text-gray-400">
                YouTube embed URL or other embed video URL
              </p>
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_featured"
                checked={formData.is_featured}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
              />
              <Label htmlFor="is_featured" className="text-white">
                Feature in hero section
              </Label>
            </div>

            {/* Movie Preview */}
            {moviePreview && (
              <div className="bg-gray-800 rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">Movie Preview</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Poster */}
                  <div>
                    <img
                      src={moviePreview.poster_url || 'https://images.unsplash.com/photo-1489599037548-44c3e85b3abc?w=300'}
                      alt={moviePreview.title}
                      className="w-full aspect-[2/3] object-cover rounded-lg"
                    />
                  </div>

                  {/* Details */}
                  <div className="md:col-span-2 space-y-3">
                    <h4 className="text-xl font-bold text-white">{moviePreview.title}</h4>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-300">
                      {moviePreview.year && <span>{moviePreview.year}</span>}
                      {moviePreview.rating && (
                        <>
                          <span>•</span>
                          <span className="border border-gray-500 px-2 py-0.5 text-xs rounded">
                            {moviePreview.rating}
                          </span>
                        </>
                      )}
                      {moviePreview.duration && (
                        <>
                          <span>•</span>
                          <span>{Math.floor(moviePreview.duration / 60)}h {moviePreview.duration % 60}m</span>
                        </>
                      )}
                      {moviePreview.imdb_rating && (
                        <>
                          <span>•</span>
                          <span className="flex items-center">
                            <span className="text-yellow-500 mr-1">★</span>
                            {moviePreview.imdb_rating}/10
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-gray-300 text-sm leading-relaxed">
                      {moviePreview.description}
                    </p>

                    {moviePreview.genre && moviePreview.genre.length > 0 && (
                      <div>
                        <span className="text-gray-400 text-sm">Genres: </span>
                        <span className="text-white text-sm">{moviePreview.genre.join(', ')}</span>
                      </div>
                    )}

                    {moviePreview.director && (
                      <div>
                        <span className="text-gray-400 text-sm">Director: </span>
                        <span className="text-white text-sm">{moviePreview.director}</span>
                      </div>
                    )}

                    {moviePreview.cast && moviePreview.cast.length > 0 && (
                      <div>
                        <span className="text-gray-400 text-sm">Cast: </span>
                        <span className="text-white text-sm">{moviePreview.cast.slice(0, 4).join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-700">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-red-600 hover:bg-red-700"
                disabled={!moviePreview || isLoading}
              >
                {movie ? 'Update Movie' : 'Create Movie'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}