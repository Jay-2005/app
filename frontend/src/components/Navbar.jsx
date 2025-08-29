import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu, TreePine, Shield, MapPin, Trophy, User, AlertTriangle, LogOut, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  const publicNavItems = [
    { href: "/", label: "Home", icon: TreePine },
  ];

  const authenticatedNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: MapPin },
    { href: "/report", label: "Report Incident", icon: AlertTriangle },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    ...(user?.user_type === 'authority' ? [{ href: "/authority", label: "Authority", icon: Shield }] : []),
    { href: "/profile", label: "Profile", icon: User },
  ];

  const navItems = user ? authenticatedNavItems : publicNavItems;

  const NavLink = ({ href, label, icon: Icon, mobile = false }) => (
    <Link
      to={href}
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-emerald-100 ${
        location.pathname === href 
          ? "bg-emerald-600 text-white hover:bg-emerald-700" 
          : "text-emerald-700 hover:text-emerald-900"
      } ${mobile ? "w-full" : ""}`}
      onClick={() => mobile && setIsOpen(false)}
    >
      <Icon size={18} />
      <span className={mobile ? "text-base" : "hidden sm:inline"}>{label}</span>
    </Link>
  );

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-emerald-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-emerald-800 font-bold text-xl">
            <TreePine className="h-8 w-8 text-emerald-600" />
            <span className="hidden sm:inline">Mangrove Watch</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
            
            {user ? (
              <Button
                onClick={logout}
                variant="ghost"
                className="flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-900"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            ) : (
              <div className="flex items-center space-x-2">
                <Button asChild variant="ghost" className="text-emerald-700 hover:bg-emerald-100">
                  <Link to="/login">
                    <LogIn size={18} className="mr-2" />
                    Login
                  </Link>
                </Button>
                <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
                  <Link to="/register">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-emerald-700">
                <Menu size={24} />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col space-y-4 mt-8">
                {navItems.map((item) => (
                  <NavLink key={item.href} {...item} mobile />
                ))}
                
                {user ? (
                  <Button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    variant="ghost"
                    className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-900 justify-start"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </Button>
                ) : (
                  <div className="flex flex-col space-y-2">
                    <Button asChild variant="ghost" className="w-full justify-start text-emerald-700 hover:bg-emerald-100">
                      <Link to="/login" onClick={() => setIsOpen(false)}>
                        <LogIn size={18} className="mr-2" />
                        Login
                      </Link>
                    </Button>
                    <Button asChild className="w-full bg-emerald-600 hover:bg-emerald-700">
                      <Link to="/register" onClick={() => setIsOpen(false)}>
                        Sign Up
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;