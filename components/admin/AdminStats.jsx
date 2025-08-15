import React from "react";
import { Film, Tv, Star, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminStats({ movies, tvShows }) {
  const totalContent = movies.length + tvShows.length;
  const averageMovieRating = movies.reduce((acc, movie) => acc + (movie.imdb_rating || 0), 0) / movies.length || 0;
  const averageTvShowRating = tvShows.reduce((acc, show) => acc + (show.imdb_rating || 0), 0) / tvShows.length || 0;
  const recentlyAdded = [...movies, ...tvShows]
    .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
    .length;

  const stats = [
    {
      title: "Total Movies",
      value: movies.length,
      icon: Film,
      color: "text-blue-500"
    },
    {
      title: "Total TV Shows", 
      value: tvShows.length,
      icon: Tv,
      color: "text-purple-500"
    },
    {
      title: "Average Rating",
      value: ((averageMovieRating + averageTvShowRating) / 2).toFixed(1),
      icon: Star,
      color: "text-yellow-500"
    },
    {
      title: "Total Content",
      value: totalContent,
      icon: Calendar,
      color: "text-green-500"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <Card key={stat.title} className="bg-gray-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}