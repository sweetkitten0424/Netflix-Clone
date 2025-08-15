import React, { useState } from "react";
import { X, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { UploadFile } from "@/integrations/Core";

const genres = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family", "Fantasy", "Horror", "Music", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western"];

export default function ContentForm({ type, content, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    title: content?.title || "",
    description: content?.description || "",
    year: content?.year || new Date().getFullYear(),
    duration: content?.duration || "",
    seasons: content?.seasons || "",
    episodes: content?.episodes || "",
    rating: content?.rating || "",
    imdb_rating: content?.imdb_rating || "",
    genre: content?.genre || [],
    cast: content?.cast || [""],
    director: content?.director || "",
    creator: content?.creator || "",
    poster_url: content?.poster_url || "",
    backdrop_url: content?.backdrop_url || "",
    trailer_url: content?.trailer_url || "",
    video_url: content?.video_url || "",
    is_featured: content?.is_featured || false,
    status: content?.status || (type === 'movie' ? 'active' : 'ongoing')
  });

  const [uploading, setUploading] = useState({
    poster: false,
    backdrop: false,
    trailer: false,
    video: false
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGenreToggle = (genre) => {
    setFormData(prev => ({
      ...prev,
      genre: prev.genre.includes(genre)
        ? prev.genre.filter(g => g !== genre)
        : [...prev.genre, genre]
    }));
  };

  const handleCastChange = (index, value) => {
    const newCast = [...formData.cast];
    newCast[index] = value;
    setFormData(prev => ({ ...prev, cast: newCast }));
  };

  const addCastMember = () => {
    setFormData(prev => ({ ...prev, cast: [...prev.cast, ""] }));
  };

  const removeCastMember = (index) => {
    setFormData(prev => ({ ...prev, cast: prev.cast.filter((_, i) => i !== index) }));
  };

  const handleFileUpload = async (file, field) => {
    const uploadType = field.replace('_url', '');
    setUploading(prev => ({ ...prev, [uploadType]: true }));
    
    try {
      const { file_url } = await UploadFile({ file });
      handleInputChange(field, file_url);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload file. Please try again.");
    } finally {
      setUploading(prev => ({ ...prev, [uploadType]: false }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Clean up cast array (remove empty entries)
    const cleanedData = {
      ...formData,
      cast: formData.cast.filter(actor => actor.trim() !== ""),
      year: parseInt(formData.year),
      duration: formData.duration ? parseInt(formData.duration) : undefined,
      seasons: formData.seasons ? parseInt(formData.seasons) : undefined,
      episodes: formData.episodes ? parseInt(formData.episodes) : undefined,
      imdb_rating: formData.imdb_rating ? parseFloat(formData.imdb_rating) : undefined
    };

    onSave(cleanedData);
  };

  const movieRatings = ["G", "PG", "PG-13", "R", "NC-17"];
  const tvRatings = ["TV-Y", "TV-Y7", "TV-G", "TV-PG", "TV-14", "TV-MA"];
  const movieStatuses = ["active", "coming_soon", "archived"];
  const tvStatuses = ["ongoing", "completed", "cancelled", "coming_soon"];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              {content ? `Edit ${type === 'movie' ? 'Movie' : 'TV Show'}` : `Add New ${type === 'movie' ? 'Movie' : 'TV Show'}`}
            </h2>
            <Button variant="ghost" size="icon" onClick={onCancel} className="text-gray-400 hover:text-white">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-white">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year" className="text-white">Year *</Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleInputChange('year', e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-white">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="bg-gray-800 border-gray-700 text-white h-24"
                placeholder="Enter a brief synopsis..."
              />
            </div>
{/* Movie/TV Show Specific Fields */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {type === 'movie' ? (
                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-white">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) => handleInputChange('duration', e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="seasons" className="text-white">Seasons</Label>
                    <Input
                      id="seasons"
                      type="number"
                      value={formData.seasons}
                      onChange={(e) => handleInputChange('seasons', e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="episodes" className="text-white">Total Episodes</Label>
                    <Input
                      id="episodes"
                      type="number"
                      value={formData.episodes}
                      onChange={(e) => handleInputChange('episodes', e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="rating" className="text-white">Content Rating</Label>
                <Select value={formData.rating} onValueChange={(value) => handleInputChange('rating', value)}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Select rating" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {(type === 'movie' ? movieRatings : tvRatings).map((rating) => (
                      <SelectItem key={rating} value={rating}>{rating}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Additional Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="imdb_rating" className="text-white">IMDB Rating</Label>
                <Input
                  id="imdb_rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={formData.imdb_rating}
                  onChange={(e) => handleInputChange('imdb_rating', e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="director" className="text-white">
                  {type === 'movie' ? 'Director' : 'Creator'}
                </Label>
                <Input
                  id={type === 'movie' ? 'director' : 'creator'}
                  value={type === 'movie' ? formData.director : formData.creator}
                  onChange={(e) => handleInputChange(type === 'movie' ? 'director' : 'creator', e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-white">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {(type === 'movie' ? movieStatuses : tvStatuses).map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Genres */}
            <div className="space-y-2">
              <Label className="text-white">Genres</Label>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {genres.map((genre) => (
                  <div key={genre} className="flex items-center space-x-2">
                    <Checkbox
                      id={genre}
                      checked={formData.genre.includes(genre)}
                      onCheckedChange={() => handleGenreToggle(genre)}
                    />
                    <Label htmlFor={genre} className="text-sm text-gray-300">{genre}</Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Cast */}
            <div className="space-y-2">
              <Label className="text-white">Cast</Label>
              {formData.cast.map((actor, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Input
                    value={actor}
                    onChange={(e) => handleCastChange(index, e.target.value)}
                    placeholder="Actor name"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCastMember(index)}
                    className="text-gray-400 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCastMember}
                className="mt-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Cast Member
              </Button>
            </div>

            {/* File Uploads */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { field: 'poster_url', label: 'Poster Image', type: 'poster' },
                { field: 'backdrop_url', label: 'Backdrop Image', type: 'backdrop' },
                { field: 'trailer_url', label: 'Trailer URL', type: 'trailer' },
                { field: 'video_url', label: 'Video URL', type: 'video' }
              ].map(({ field, label, type }) => (
                <div key={field} className="space-y-2">
                  <Label className="text-white">{label}</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      value={formData[field]}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      placeholder="Enter URL or upload file"
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                    {(field === 'poster_url' || field === 'backdrop_url') && (
                      <label className="cursor-pointer">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="relative overflow-hidden"
                          disabled={uploading[type]}
                        >
                          {uploading[type] ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                        </Button>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file, field);
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_featured"
                checked={formData.is_featured}
                onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
              />
              <Label htmlFor="is_featured" className="text-white">
                Feature in hero section
              </Label>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-700">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit" className="bg-red-600 hover:bg-red-700">
                {content ? 'Update' : 'Create'} {type === 'movie' ? 'Movie' : 'TV Show'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}