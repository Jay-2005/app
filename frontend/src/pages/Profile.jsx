import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Progress } from "../components/ui/progress";
import { User, Award, MapPin, Calendar, TrendingUp, Target, Settings } from "lucide-react";
import { mockUsers, mockIncidents, mockBadges, getMockUserProfile } from "../mock/mockData";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [userIncidents, setUserIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Mock loading current user profile
        const profile = await getMockUserProfile("user_001");
        setUser(profile);
        
        // Get user's incidents
        const incidents = mockIncidents.filter(incident => incident.reporterId === profile.id);
        setUserIncidents(incidents);
      } catch (error) {
        console.error("Failed to load profile:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const getNextLevelPoints = (currentPoints) => {
    const levels = [0, 500, 1000, 2000, 5000, 10000];
    const nextLevel = levels.find(level => level > currentPoints);
    return nextLevel || levels[levels.length - 1];
  };

  const getLevelProgress = (currentPoints) => {
    const nextLevelPoints = getNextLevelPoints(currentPoints);
    const previousLevelPoints = getNextLevelPoints(currentPoints - 1) || 0;
    const progress = ((currentPoints - previousLevelPoints) / (nextLevelPoints - previousLevelPoints)) * 100;
    return Math.min(progress, 100);
  };

  const getBadgeDetails = (badgeId) => {
    return mockBadges.find(badge => badge.id === badgeId);
  };

  const getUserTypeColor = (userType) => {
    const colors = {
      community_member: "bg-emerald-100 text-emerald-700 border-emerald-300",
      fisherman: "bg-blue-100 text-blue-700 border-blue-300",
      scientist: "bg-purple-100 text-purple-700 border-purple-300",
      authority: "bg-red-100 text-red-700 border-red-300"
    };
    return colors[userType] || colors.community_member;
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

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <Card className="text-center p-12">
          <CardContent>
            <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Profile not found</h3>
            <p className="text-gray-500">Please try again later</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Profile Header */}
      <Card className="shadow-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="p-8">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="relative">
              <Avatar className="h-32 w-32 ring-4 ring-white shadow-2xl">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="text-3xl font-bold bg-emerald-100 text-emerald-700">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-yellow-900 rounded-full p-2 font-bold text-sm">
                #{user.rank}
              </div>
            </div>
            
            <div className="flex-1 text-center lg:text-left space-y-4">
              <div>
                <h1 className="text-4xl font-bold mb-2">{user.name}</h1>
                <Badge variant="outline" className={`${getUserTypeColor(user.userType)} border-white text-lg px-4 py-1`}>
                  {user.userType.replace('_', ' ')}
                </Badge>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-6 text-emerald-100">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{user.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {user.joinDate.toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-6 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{user.points}</div>
                  <div className="text-sm text-emerald-200">Conservation Points</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{user.reportsCount}</div>
                  <div className="text-sm text-emerald-200">Reports Submitted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{user.badges.length}</div>
                  <div className="text-sm text-emerald-200">Badges Earned</div>
                </div>
              </div>
            </div>
            
            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-emerald-700">
              <Settings className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress Section */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-800">
            <TrendingUp className="h-5 w-5" />
            Progress & Level
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Current Level</span>
              <span className="text-sm text-gray-600">{user.points} / {getNextLevelPoints(user.points)} points</span>
            </div>
            <Progress value={getLevelProgress(user.points)} className="h-3" />
            <p className="text-xs text-gray-500 mt-2">
              {getNextLevelPoints(user.points) - user.points} points needed for next level
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-emerald-50 rounded-lg">
              <Target className="h-8 w-8 mx-auto mb-2 text-emerald-600" />
              <div className="text-lg font-bold text-emerald-800">Level 5</div>
              <p className="text-sm text-emerald-600">Conservation Expert</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Award className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-lg font-bold text-blue-800">{user.badges.length}/10</div>
              <p className="text-sm text-blue-600">Badges Collected</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
              <div className="text-lg font-bold text-yellow-800">#{user.rank}</div>
              <p className="text-sm text-yellow-600">Global Rank</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="activity">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-emerald-800">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userIncidents.length === 0 ? (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">No reports submitted yet</p>
                    <Button asChild className="mt-4 bg-emerald-600 hover:bg-emerald-700">
                      <a href="/report">Submit Your First Report</a>
                    </Button>
                  </div>
                ) : (
                  userIncidents.map((incident) => (
                    <div key={incident.id} className="border border-emerald-100 rounded-lg p-4 hover:bg-emerald-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-800">{incident.title}</h4>
                        <Badge className={
                          incident.status === "verified" ? "bg-green-100 text-green-800" :
                          incident.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                          "bg-blue-100 text-blue-800"
                        }>
                          {incident.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{incident.description.substring(0, 100)}...</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{incident.location.name}</span>
                        <span>{incident.date.toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="badges">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-emerald-800">Achievement Badges</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {user.badges.map((badgeId) => {
                  const badge = getBadgeDetails(badgeId);
                  if (!badge) return null;
                  
                  return (
                    <Card key={badge.id} className="text-center border-2 border-emerald-200 bg-emerald-50">
                      <CardContent className="p-6 space-y-4">
                        <div className="text-4xl">{badge.icon}</div>
                        <div>
                          <h3 className="font-bold text-lg text-emerald-800">{badge.name}</h3>
                          <p className="text-sm text-emerald-600">{badge.description}</p>
                        </div>
                        <Badge variant="outline" className="border-emerald-300 text-emerald-700">
                          {badge.rarity.toUpperCase()}
                        </Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              
              {user.badges.length === 0 && (
                <div className="text-center py-8">
                  <Award className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">No badges earned yet</p>
                  <p className="text-sm text-gray-500">Start reporting incidents to earn your first badge!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-emerald-800">Impact Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-emerald-50 rounded">
                  <span className="text-emerald-700">Reports Verified</span>
                  <span className="font-bold text-emerald-800">
                    {userIncidents.filter(i => i.status === "verified").length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                  <span className="text-blue-700">Under Investigation</span>
                  <span className="font-bold text-blue-800">
                    {userIncidents.filter(i => i.status === "investigating").length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                  <span className="text-yellow-700">Pending Review</span>
                  <span className="font-bold text-yellow-800">
                    {userIncidents.filter(i => i.status === "pending").length}
                  </span>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-emerald-800">Conservation Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg">
                  <div className="text-3xl font-bold text-emerald-800 mb-2">12.5 Ha</div>
                  <p className="text-emerald-600">Mangrove Area Protected</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded">
                    <div className="text-lg font-bold text-blue-800">3</div>
                    <p className="text-xs text-blue-600">Threats Prevented</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded">
                    <div className="text-lg font-bold text-green-800">95%</div>
                    <p className="text-xs text-green-600">Accuracy Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;