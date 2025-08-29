import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, Eye, MessageSquare } from "lucide-react";
import { mockIncidents, mockAuthorities, getMockIncidents } from "../mock/mockData";

const AuthorityDashboard = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [reviewNote, setReviewNote] = useState("");

  useEffect(() => {
    const loadIncidents = async () => {
      try {
        const data = await getMockIncidents();
        setIncidents(data);
      } catch (error) {
        console.error("Failed to load incidents:", error);
      } finally {
        setLoading(false);
      }
    };

    loadIncidents();
  }, []);

  const handleReview = (incidentId, action, note) => {
    setIncidents(prev => prev.map(incident => 
      incident.id === incidentId 
        ? { ...incident, status: action, reviewNote: note, reviewedAt: new Date() }
        : incident
    ));
    setSelectedIncident(null);
    setReviewNote("");
  };

  const getStatusColor = (status) => {
    const colors = {
      verified: "bg-green-100 text-green-800 border-green-300",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      investigating: "bg-blue-100 text-blue-800 border-blue-300",
      rejected: "bg-red-100 text-red-800 border-red-300"
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const pendingIncidents = incidents.filter(i => i.status === "pending");
  const underReview = incidents.filter(i => i.status === "investigating");
  const completedReviews = incidents.filter(i => ["verified", "rejected"].includes(i.status));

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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-emerald-600" />
          <div>
            <h1 className="text-4xl font-bold text-emerald-800">Authority Dashboard</h1>
            <p className="text-emerald-600">Review and validate community reports</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-emerald-800">{pendingIncidents.length}</div>
          <p className="text-sm text-gray-600">Pending Reviews</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card className="text-center shadow-lg border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <Clock className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
            <div className="text-2xl font-bold text-yellow-800">{pendingIncidents.length}</div>
            <p className="text-sm text-yellow-700">Pending</p>
          </CardContent>
        </Card>
        
        <Card className="text-center shadow-lg border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <Eye className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold text-blue-800">{underReview.length}</div>
            <p className="text-sm text-blue-700">Under Review</p>
          </CardContent>
        </Card>
        
        <Card className="text-center shadow-lg border-green-200 bg-green-50">
          <CardContent className="p-4">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold text-green-800">
              {incidents.filter(i => i.status === "verified").length}
            </div>
            <p className="text-sm text-green-700">Verified</p>
          </CardContent>
        </Card>
        
        <Card className="text-center shadow-lg border-red-200 bg-red-50">
          <CardContent className="p-4">
            <XCircle className="h-8 w-8 mx-auto mb-2 text-red-600" />
            <div className="text-2xl font-bold text-red-800">
              {incidents.filter(i => i.status === "rejected").length}
            </div>
            <p className="text-sm text-red-700">Rejected</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
          <TabsTrigger value="pending">Pending ({pendingIncidents.length})</TabsTrigger>
          <TabsTrigger value="reviewing">Reviewing ({underReview.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedReviews.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <div className="space-y-6">
            {pendingIncidents.length === 0 ? (
              <Card className="text-center p-12">
                <CardContent>
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-400" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">All caught up!</h3>
                  <p className="text-gray-500">No pending reports to review</p>
                </CardContent>
              </Card>
            ) : (
              pendingIncidents.map((incident) => (
                <Card key={incident.id} className="shadow-lg hover:shadow-xl transition-all duration-300">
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
                          <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                            <AlertTriangle className="h-12 w-12 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="lg:w-2/3 space-y-4">
                        <div className="flex justify-between items-start">
                          <h3 className="text-xl font-bold text-emerald-800">{incident.title}</h3>
                          <Badge className={getStatusColor(incident.status)}>
                            {incident.status.toUpperCase()}
                          </Badge>
                        </div>

                        <p className="text-gray-700">{incident.description}</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                          <div><strong>Reporter:</strong> {incident.reporter}</div>
                          <div><strong>Location:</strong> {incident.location.name}</div>
                          <div><strong>Date:</strong> {incident.date.toLocaleDateString()}</div>
                          <div><strong>Category:</strong> {incident.category.replace('_', ' ')}</div>
                        </div>

                        {incident.aiValidation && (
                          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <h4 className="font-semibold text-blue-800 mb-2">AI Analysis</h4>
                            <div className="text-sm space-y-1">
                              <div><strong>Confidence:</strong> {(incident.aiValidation.confidence * 100).toFixed(1)}%</div>
                              <div><strong>Detected Threats:</strong> {incident.aiValidation.threats.join(', ')}</div>
                              <div><strong>Status:</strong> 
                                <Badge variant={incident.aiValidation.validated ? "default" : "secondary"} className="ml-2">
                                  {incident.aiValidation.validated ? "Validated" : "Needs Review"}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-3 pt-4 border-t">
                          <Button
                            onClick={() => handleReview(incident.id, "investigating", "Under review")}
                            variant="outline"
                            className="border-blue-300 text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Review
                          </Button>
                          <Button
                            onClick={() => handleReview(incident.id, "verified", "Verified after review")}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => setSelectedIncident(incident)}
                            variant="destructive"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="reviewing">
          <div className="space-y-6">
            {underReview.map((incident) => (
              <Card key={incident.id} className="shadow-lg border-blue-200">
                <CardHeader className="bg-blue-50">
                  <CardTitle className="text-blue-800 flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Under Review: {incident.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <p className="text-gray-700 mb-4">{incident.description}</p>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleReview(incident.id, "verified", "Verified after thorough review")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => setSelectedIncident(incident)}
                      variant="destructive"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="space-y-6">
            {completedReviews.map((incident) => (
              <Card key={incident.id} className="shadow-lg opacity-75">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">{incident.title}</h3>
                    <Badge className={getStatusColor(incident.status)}>
                      {incident.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-gray-600 mb-2">{incident.description}</p>
                  <div className="text-sm text-gray-500">
                    <div>Reviewed on: {incident.reviewedAt?.toLocaleDateString()}</div>
                    {incident.reviewNote && <div>Note: {incident.reviewNote}</div>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Rejection Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-red-800">Reject Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Rejecting report: <strong>{selectedIncident.title}</strong></p>
              <Textarea
                placeholder="Reason for rejection (required)"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                className="min-h-[100px]"
              />
              <div className="flex gap-3">
                <Button
                  onClick={() => setSelectedIncident(null)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleReview(selectedIncident.id, "rejected", reviewNote)}
                  variant="destructive"
                  className="flex-1"
                  disabled={!reviewNote.trim()}
                >
                  Reject Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Authority Info */}
      <Card className="shadow-lg bg-gradient-to-r from-emerald-50 to-teal-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-800">
            <Shield className="h-5 w-5" />
            Authority Team
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {mockAuthorities.map((authority) => (
              <div key={authority.id} className="flex items-center gap-4 p-4 bg-white rounded-lg">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={authority.avatar} alt={authority.name} />
                  <AvatarFallback className="bg-emerald-100 text-emerald-700">
                    {authority.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-gray-800">{authority.name}</h4>
                  <p className="text-sm text-gray-600">{authority.role}</p>
                  <p className="text-xs text-gray-500">{authority.department}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthorityDashboard;