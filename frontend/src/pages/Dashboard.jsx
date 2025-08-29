import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { MapPin, Calendar, Eye, ThumbsUp, Filter, Search } from "lucide-react";
import { mockIncidents, mockCategories, getMockIncidents } from "../mock/mockData";

const Dashboard = () => {
  const [incidents, setIncidents] = useState([]);
  const [filteredIncidents, setFilteredIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  useEffect(() => {
    const loadIncidents = async () => {
      try {
        const data = await getMockIncidents();
        setIncidents(data);
        setFilteredIncidents(data);
      } catch (error) {
        console.error("Failed to load incidents:", error);
      } finally {
        setLoading(false);
      }
    };

    loadIncidents();
  }, []);

  useEffect(() => {
    let filtered = incidents;

    if (searchTerm) {
      filtered = filtered.filter(incident => 
        incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.location.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(incident => incident.category === selectedCategory);
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(incident => incident.status === selectedStatus);
    }

    setFilteredIncidents(filtered);
  }, [incidents, searchTerm, selectedCategory, selectedStatus]);

  const getStatusColor = (status) => {
    const colors = {
      verified: "bg-green-100 text-green-800 border-green-300",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      investigating: "bg-blue-100 text-blue-800 border-blue-300",
      rejected: "bg-red-100 text-red-800 border-red-300"
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: "bg-green-50 border-green-200 text-green-700",
      medium: "bg-yellow-50 border-yellow-200 text-yellow-700",
      high: "bg-orange-50 border-orange-200 text-orange-700",
      critical: "bg-red-50 border-red-200 text-red-700"
    };
    return colors[severity] || "bg-gray-50 border-gray-200 text-gray-700";
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-emerald-800 mb-2">Incident Dashboard</h1>
          <p className="text-emerald-600">Monitor and track mangrove conservation reports</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-emerald-700 border-emerald-300">
            {filteredIncidents.length} Reports Found
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-800">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search incidents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-emerald-200 focus:border-emerald-500"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="border-emerald-200 focus:border-emerald-500">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {mockCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="border-emerald-200 focus:border-emerald-500">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSelectedStatus("all");
              }}
              variant="outline"
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Incidents Grid */}
      <div className="grid gap-6">
        {filteredIncidents.length === 0 ? (
          <Card className="text-center p-12">
            <CardContent>
              <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No incidents found</h3>
              <p className="text-gray-500">Try adjusting your search criteria or filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredIncidents.map((incident) => (
            <Card key={incident.id} className="shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Image */}
                  <div className="lg:w-1/3">
                    {incident.photos && incident.photos.length > 0 ? (
                      <img
                        src={incident.photos[0]}
                        alt={incident.title}
                        className="w-full h-48 object-cover rounded-lg shadow-md"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-lg flex items-center justify-center">
                        <MapPin className="h-12 w-12 text-emerald-400" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="lg:w-2/3 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <h3 className="text-xl font-bold text-emerald-800">{incident.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(incident.status)}>
                          {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
                        </Badge>
                        {incident.severity && (
                          <Badge variant="outline" className={getSeverityColor(incident.severity)}>
                            {incident.severity.toUpperCase()}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <p className="text-gray-700 line-clamp-3">{incident.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-emerald-600">
                        <MapPin className="h-4 w-4" />
                        <span>{incident.location.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-600">
                        <Calendar className="h-4 w-4" />
                        <span>{incident.date.toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>By: <strong className="text-emerald-700">{incident.reporter}</strong></span>
                        <div className="flex items-center gap-1">
                          <ThumbsUp className="h-4 w-4" />
                          <span>{incident.upvotes}</span>
                        </div>
                        {incident.aiValidation?.confidence && (
                          <span>AI Confidence: <strong className="text-blue-600">{(incident.aiValidation.confidence * 100).toFixed(1)}%</strong></span>
                        )}
                      </div>
                      
                      <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Load More Button */}
      {filteredIncidents.length > 0 && (
        <div className="text-center">
          <Button 
            variant="outline" 
            size="lg"
            className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
          >
            Load More Reports
          </Button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;