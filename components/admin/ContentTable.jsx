import React, { useState } from "react";
import { format } from "date-fns";
import { Edit, Trash2, Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ContentTable({ content, type, onEdit, onDelete, onView }) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredContent = content.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
      case 'ongoing':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'coming_soon':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'archived':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Search content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-gray-900 border-gray-700 text-white placeholder-gray-400 focus:border-red-500"
        />
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-800">
              <TableHead className="text-gray-400">Poster</TableHead>
              <TableHead className="text-gray-400">Title</TableHead>
              <TableHead className="text-gray-400">Year</TableHead>
              <TableHead className="text-gray-400">
                {type === 'movie' ? 'Duration' : 'Seasons'}
              </TableHead>
              <TableHead className="text-gray-400">Rating</TableHead>
              <TableHead className="text-gray-400">Status</TableHead>
              <TableHead className="text-gray-400">Created</TableHead>
              <TableHead className="text-gray-400">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredContent.map((item) => (
              <TableRow key={item.id} className="border-gray-800 hover:bg-gray-800/50">
                <TableCell>
                  <img
                    src={item.poster_url || 'https://images.unsplash.com/photo-1489599037548-44c3e85b3abc?w=100'}
                    alt={item.title}
                    className="w-12 h-16 object-cover rounded"
                  />
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-white">{item.title}</p>
                    {item.genre && item.genre.length > 0 && (
                      <p className="text-sm text-gray-400">
                        {item.genre.slice(0, 2).join(', ')}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-gray-300">{item.year}</TableCell>
                <TableCell className="text-gray-300">
                  {type === 'movie' 
                    ? `${Math.floor((item.duration || 0) / 60)}h ${(item.duration || 0) % 60}m`
                    : `${item.seasons || 0} season${(item.seasons || 0) > 1 ? 's' : ''}`
                  }
                </TableCell>
                <TableCell>
                  {item.imdb_rating ? (
                    <div className="flex items-center space-x-1">
                      <span className="text-yellow-500">★</span>
                      <span className="text-gray-300">{item.imdb_rating}</span>
                    </div>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className={getStatusColor(item.status)}>
                    {item.status?.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-400">
                  {format(new Date(item.created_date), 'MMM d, yyyy')}
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onView(item)}
                      className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-800"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(item)}
                      className="h-8 w-8 text-gray-400 hover:text-white hover:bg-gray-800"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(item.id)}
                      className="h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredContent.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          No content found matching your search.
        </div>
      )}
    </div>
  );
}