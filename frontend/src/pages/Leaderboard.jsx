import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Trophy, Medal, Award, Users, Star, TrendingUp } from "lucide-react";
import { mockUsers, mockBadges, getMockUsers } from "../mock/mockData";

const Leaderboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await getMockUsers();
        // Sort users by points for leaderboard
        const sortedUsers = [...data].sort((a, b) => b.points - a.points);
        setUsers(sortedUsers);
      } catch (error) {
        console.error("Failed to load users:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <span className="font-bold text-emerald-600">#{rank}</span>;
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white";
    if (rank === 2) return "bg-gradient-to-r from-gray-300 to-gray-500 text-white";
    if (rank === 3) return "bg-gradient-to-r from-amber-400 to-amber-600 text-white";
    return "bg-gradient-to-r from-emerald-500 to-teal-600 text-white";
  };

  const getBadgeColor = (rarity) => {
    const colors = {
      common: "bg-gray-100 text-gray-700 border-gray-300",
      uncommon: "bg-green-100 text-green-700 border-green-300", 
      rare: "bg-blue-100 text-blue-700 border-blue-300",
      epic: "bg-purple-100 text-purple-700 border-purple-300"
    };
    return colors[rarity] || colors.common;
  };

  const getUserTypeColor = (userType) => {
    const colors = {
      community_member: "bg-emerald-100 text-emerald-700",
      fisherman: "bg-blue-100 text-blue-700",
      scientist: "bg-purple-100 text-purple-700",
      authority: "bg-red-100 text-red-700"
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

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-emerald-800 flex items-center justify-center gap-3">
          <Trophy className="h-10 w-10 text-yellow-500" />
          Community Leaderboard
        </h1>
        <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
          Recognizing our top contributors in mangrove conservation efforts. Every report makes a difference!
        </p>
      </div>

      <Tabs defaultValue="leaderboard" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
          <TabsTrigger value="leaderboard">Rankings</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="leaderboard">
          {/* Top 3 Podium */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {users.slice(0, 3).map((user, index) => {
              const rank = index + 1;
              return (
                <Card key={user.id} className={`text-center shadow-xl border-2 ${
                  rank === 1 ? 'border-yellow-300 bg-gradient-to-br from-yellow-50 to-amber-50' :
                  rank === 2 ? 'border-gray-300 bg-gradient-to-br from-gray-50 to-slate-50' :
                  'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50'
                } ${rank === 1 ? 'md:order-2 md:-mt-4' : rank === 2 ? 'md:order-1' : 'md:order-3'}`}>
                  <CardContent className="p-6 space-y-4">
                    <div className="relative">
                      <Avatar className="h-20 w-20 mx-auto ring-4 ring-white shadow-lg">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="text-xl font-bold bg-emerald-100 text-emerald-700">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute -top-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center ${getRankBadge(rank)}`}>
                        {getRankIcon(rank)}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{user.name}</h3>
                      <Badge variant="outline" className={getUserTypeColor(user.userType)}>
                        {user.userType.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="text-3xl font-bold text-emerald-700">{user.points}</div>
                      <p className="text-sm text-gray-600">Conservation Points</p>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div>{user.reportsCount} Reports</div>
                      <div>{user.badges.length} Badges Earned</div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Remaining Rankings */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <Users className="h-5 w-5" />
                Complete Rankings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.slice(3).map((user, index) => {
                  const rank = index + 4;
                  return (
                    <div key={user.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-emerald-600 text-white rounded-full font-bold">
                          #{rank}
                        </div>
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback className="bg-emerald-100 text-emerald-700">
                            {user.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-semibold text-gray-800">{user.name}</h4>
                          <p className="text-sm text-gray-600">{user.location}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <Badge variant="outline" className={getUserTypeColor(user.userType)}>
                          {user.userType.replace('_', ' ')}
                        </Badge>
                        <div className="text-right">
                          <div className="font-bold text-emerald-700">{user.points} pts</div>
                          <div className="text-sm text-gray-600">{user.reportsCount} reports</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="badges">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-emerald-800">
                <Award className="h-5 w-5" />
                Achievement Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {mockBadges.map((badge) => (
                  <Card key={badge.id} className={`text-center border-2 ${getBadgeColor(badge.rarity)}`}>
                    <CardContent className="p-6 space-y-4">
                      <div className="text-4xl">{badge.icon}</div>
                      <div>
                        <h3 className="font-bold text-lg">{badge.name}</h3>
                        <p className="text-sm opacity-80">{badge.description}</p>
                      </div>
                      <Badge variant="outline" className={getBadgeColor(badge.rarity)}>
                        {badge.rarity.toUpperCase()}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center shadow-lg">
              <CardContent className="p-6 space-y-2">
                <Users className="h-8 w-8 mx-auto text-emerald-600" />
                <div className="text-2xl font-bold text-emerald-800">{users.length}</div>
                <p className="text-sm text-gray-600">Active Contributors</p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-lg">
              <CardContent className="p-6 space-y-2">
                <Trophy className="h-8 w-8 mx-auto text-yellow-500" />
                <div className="text-2xl font-bold text-emerald-800">
                  {users.reduce((sum, user) => sum + user.points, 0).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600">Total Points Earned</p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-lg">
              <CardContent className="p-6 space-y-2">
                <Star className="h-8 w-8 mx-auto text-blue-500" />
                <div className="text-2xl font-bold text-emerald-800">
                  {users.reduce((sum, user) => sum + user.reportsCount, 0)}
                </div>
                <p className="text-sm text-gray-600">Reports Submitted</p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-lg">
              <CardContent className="p-6 space-y-2">
                <TrendingUp className="h-8 w-8 mx-auto text-green-500" />
                <div className="text-2xl font-bold text-emerald-800">94.5%</div>
                <p className="text-sm text-gray-600">Success Rate</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Leaderboard;