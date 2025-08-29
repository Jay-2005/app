import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { TreePine, Shield, Users, BarChart3, Camera, MapPin, Award, AlertTriangle } from "lucide-react";

const HomePage = () => {
  const features = [
    {
      icon: Camera,
      title: "Report Incidents",
      description: "Upload geotagged photos of mangrove threats like illegal cutting or pollution",
      color: "bg-red-100 text-red-600"
    },
    {
      icon: MapPin,
      title: "Real-time Monitoring",
      description: "Track incidents with GPS coordinates and satellite data integration",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: Shield,
      title: "AI Validation",
      description: "Automated verification of reports using machine learning algorithms",
      color: "bg-purple-100 text-purple-600"
    },
    {
      icon: Award,
      title: "Community Rewards",
      description: "Earn points and badges for contributing to mangrove conservation",
      color: "bg-yellow-100 text-yellow-600"
    }
  ];

  const stats = [
    { label: "Active Reporters", value: "2,847", icon: Users },
    { label: "Incidents Reported", value: "1,256", icon: AlertTriangle },
    { label: "Mangroves Protected", value: "89.2k Ha", icon: TreePine },
    { label: "Success Rate", value: "94.5%", icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 opacity-90"></div>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `url("data:image/svg+xml,%3csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3e%3cdefs%3e%3cpattern id='grid' width='10' height='10' patternUnits='userSpaceOnUse'%3e%3cpath d='m 10 0 l 0 0 0 10' fill='none' stroke='rgba(255,255,255,0.1)' stroke-width='0.5'/%3e%3c/pattern%3e%3c/defs%3e%3crect width='100' height='100' fill='url(%23grid)'/%3e%3c/svg%3e")`
        }}></div>
        
        <div className="relative max-w-7xl mx-auto text-center">
          <TreePine className="h-16 w-16 mx-auto mb-6 text-white animate-pulse" />
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Protecting Mangroves
            <span className="block text-emerald-300">Through Community Power</span>
          </h1>
          <p className="text-xl md:text-2xl text-emerald-100 mb-8 max-w-3xl mx-auto leading-relaxed">
            Join coastal communities, fishermen, and citizen scientists in monitoring and protecting vital mangrove ecosystems through technology-powered conservation.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 px-8 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105">
              <Link to="/report">Report Incident</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-emerald-700 px-8 py-3 text-lg font-semibold transition-all duration-300">
              <Link to="/dashboard">View Dashboard</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card key={index} className="text-center border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <stat.icon className="h-12 w-12 mx-auto mb-4 text-emerald-600" />
                  <div className="text-3xl font-bold text-emerald-800 mb-2">{stat.value}</div>
                  <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-emerald-800 mb-6">
              How It Works
            </h2>
            <p className="text-lg text-emerald-600 max-w-3xl mx-auto">
              Our platform empowers communities with cutting-edge technology to monitor, report, and protect mangrove ecosystems in real-time.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-none shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 group">
                <CardContent className="p-8">
                  <div className={`${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-800 mb-4">{feature.title}</h3>
                  <p className="text-emerald-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-emerald-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-emerald-200 mb-8 leading-relaxed">
            Join thousands of conservationists protecting our planet's crucial mangrove ecosystems.
          </p>
          <Button asChild size="lg" className="bg-white text-emerald-800 hover:bg-emerald-50 px-8 py-3 text-lg font-semibold transition-all duration-300 hover:scale-105">
            <Link to="/report">Start Reporting Today</Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;