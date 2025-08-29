import React, { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { useToast } from "../hooks/use-toast";
import { Camera, MapPin, Upload, AlertCircle, CheckCircle } from "lucide-react";
import { mockCategories, submitMockReport } from "../mock/mockData";

const ReportIncident = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    severity: "",
    location: { lat: "", lng: "", name: "" },
    photos: []
  });

  const [locationStatus, setLocationStatus] = useState("idle"); // idle, loading, success, error

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLocationCapture = () => {
    setLocationStatus("loading");
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData(prev => ({
            ...prev,
            location: {
              lat: latitude.toFixed(6),
              lng: longitude.toFixed(6),
              name: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
            }
          }));
          setLocationStatus("success");
          toast({
            title: "Location captured successfully",
            description: `Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          });
        },
        (error) => {
          setLocationStatus("error");
          toast({
            title: "Location access denied",
            description: "Please enable location services or enter coordinates manually",
            variant: "destructive"
          });
        }
      );
    } else {
      setLocationStatus("error");
      toast({
        title: "Geolocation not supported",
        description: "Please enter coordinates manually",
        variant: "destructive"
      });
    }
  };

  const handlePhotoUpload = (event) => {
    const files = Array.from(event.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          photos: [...prev.photos, e.target.result]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.category) {
      toast({
        title: "Missing required fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await submitMockReport(formData);
      
      toast({
        title: "Report submitted successfully!",
        description: "Your report has been sent for AI validation and review",
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        category: "",
        severity: "",
        location: { lat: "", lng: "", name: "" },
        photos: []
      });
      setLocationStatus("idle");
    } catch (error) {
      toast({
        title: "Submission failed",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-emerald-800">Report an Incident</h1>
        <p className="text-lg text-emerald-600 max-w-2xl mx-auto">
          Help protect mangrove ecosystems by reporting threats, damage, or suspicious activities. 
          Your contribution makes a difference in conservation efforts.
        </p>
      </div>

      {/* Main Form */}
      <Card className="shadow-xl border-none">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
          <CardTitle className="text-2xl flex items-center gap-2">
            <AlertCircle className="h-6 w-6" />
            Incident Report Form
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800">
                  Incident Title *
                </label>
                <Input
                  placeholder="Brief description of the incident"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  className="border-emerald-200 focus:border-emerald-500"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800">
                  Category *
                </label>
                <Select onValueChange={(value) => handleInputChange("category", value)}>
                  <SelectTrigger className="border-emerald-200 focus:border-emerald-500">
                    <SelectValue placeholder="Select incident type" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCategories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        <Badge variant="outline" className="mr-2">
                          {category.name}
                        </Badge>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-emerald-800">
                Detailed Description *
              </label>
              <Textarea
                placeholder="Provide detailed information about what you observed, when it happened, and any other relevant details..."
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                className="border-emerald-200 focus:border-emerald-500 min-h-[120px]"
              />
            </div>

            {/* Severity and Location */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800">
                  Severity Level
                </label>
                <Select onValueChange={(value) => handleInputChange("severity", value)}>
                  <SelectTrigger className="border-emerald-200 focus:border-emerald-500">
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low - Minor impact</SelectItem>
                    <SelectItem value="medium">Medium - Moderate concern</SelectItem>
                    <SelectItem value="high">High - Urgent action needed</SelectItem>
                    <SelectItem value="critical">Critical - Emergency response</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-emerald-800">
                  Location
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Location name or coordinates"
                    value={formData.location.name}
                    onChange={(e) => handleInputChange("location", {...formData.location, name: e.target.value})}
                    className="border-emerald-200 focus:border-emerald-500"
                  />
                  <Button
                    type="button"
                    onClick={handleLocationCapture}
                    disabled={locationStatus === "loading"}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {locationStatus === "loading" ? (
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : locationStatus === "success" ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <MapPin className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Photo Upload */}
            <div className="space-y-4">
              <label className="text-sm font-semibold text-emerald-800">
                Upload Photos
              </label>
              <div className="border-2 border-dashed border-emerald-300 rounded-lg p-6 text-center hover:border-emerald-500 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="photo-upload"
                />
                <label htmlFor="photo-upload" className="cursor-pointer">
                  <Camera className="h-12 w-12 mx-auto mb-4 text-emerald-600" />
                  <p className="text-emerald-700 font-medium">Click to upload photos</p>
                  <p className="text-sm text-emerald-600 mt-2">PNG, JPG up to 10MB each</p>
                </label>
              </div>

              {/* Photo Preview */}
              {formData.photos.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {formData.photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={photo}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg shadow-md"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              >
                Save as Draft
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-700 px-8"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Submitting...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Submit Report
                  </div>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Information Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-blue-200 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <AlertCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-800 mb-2">Reporting Guidelines</h3>
                <p className="text-sm text-blue-600">
                  Provide accurate information and clear photos. False reports may result in account suspension.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-800 mb-2">AI Validation</h3>
                <p className="text-sm text-green-600">
                  Reports are automatically validated using machine learning to ensure accuracy and authenticity.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportIncident;