"use client";
import React, { useState, useMemo } from "react";
// Grouping component imports from Shadcn UI
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// Removed AvatarImage since it used a placeholder that was not defined

// Grouping icon imports from lucide-react
import {
  Package,
  MapPin,
  Clock,
  CheckCircle,
  User,
  Phone,
  Mail,
  Star,
  TrendingUp,
  DollarSign,
} from "lucide-react";
// Added DollarSign for better semantics in earnings

/**
 * --- Helper Functions ---
 * Moved outside the component to prevent re-creation on every render,
 * improving performance slightly, especially for functions used frequently.
 */

// Define color maps outside the component
const STATUS_COLORS = {
  ready: { badge: "bg-blue-500", text: "Ready for Pickup" },
  picked_up: { badge: "bg-green-600", text: "Picked Up" },
  delivered: { badge: "bg-gray-500", text: "Delivered" }, // Added 'delivered' state for completeness
};

const PRIORITY_COLORS = {
  high: "bg-red-500 hover:bg-red-600",
  normal: "bg-gray-500 hover:bg-gray-600",
};

const getStatusDetails = (status) =>
  STATUS_COLORS[status] || STATUS_COLORS.delivered;
const getPriorityColor = (priority) =>
  PRIORITY_COLORS[priority] || PRIORITY_COLORS.normal;

export default function DeliveryApp() {
  const [activeOrders, setActiveOrders] = useState([
    {
      id: "ORD-001",
      customer: "Sarah Johnson",
      address: "123 Oak Street, Apt 4B",
      items: 3,
      distance: "2.5 km",
      status: "picked_up",
      priority: "high",
      estimatedTime: "15 min",
    },
    {
      id: "ORD-002",
      customer: "Mike Chen",
      address: "456 Pine Avenue",
      items: 1,
      distance: "4.2 km",
      status: "ready",
      priority: "normal",
      estimatedTime: "25 min",
    },
    {
      id: "ORD-003",
      customer: "Emma Wilson",
      address: "789 Maple Drive, Suite 12",
      items: 5,
      distance: "1.8 km",
      status: "ready",
      priority: "normal",
      estimatedTime: "12 min",
    },
  ]);

  const [completedOrders] = useState([
    {
      id: "ORD-098",
      customer: "David Brown",
      address: "321 Elm Street",
      items: 2,
      completedAt: "2 hours ago",
      rating: 5,
      earnings: 12.5, // Storing as number for calculation/consistency
    },
    {
      id: "ORD-097",
      customer: "Lisa Garcia",
      address: "654 Birch Lane",
      items: 4,
      completedAt: "3 hours ago",
      rating: 4,
      earnings: 18.0,
    },
    {
      id: "ORD-096",
      customer: "Tom Anderson",
      address: "987 Cedar Court",
      items: 1,
      completedAt: "4 hours ago",
      rating: 5,
      earnings: 8.5,
    },
    {
      id: "ORD-095",
      customer: "Maria Rodriguez",
      address: "147 Spruce Way",
      items: 3,
      completedAt: "5 hours ago",
      rating: 5,
      earnings: 15.0,
    },
  ]);

  const [profile] = useState({
    name: "John Doe",
    email: "john.doe@delivery.com",
    phone: "+1 (555) 123-4567",
    rating: 4.8,
    totalDeliveries: 247,
    successRate: 98.5,
    earnings: {
      today: 125.5, // Storing as number
      week: 892.0,
      month: 3456.0,
    },
  });

  // Helper to format currency (assuming USD based on data)
  const formatCurrency = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
      }).format,
    []
  );

  /**
   * --- Handlers ---
   * Using functional updates for state modification is generally best practice.
   */
  const handlePickup = (orderId) => {
    setActiveOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId ? { ...order, status: "picked_up" } : order
      )
    );
  };

  const handleComplete = (orderId) => {
    // In a real app, this would move the order to a 'completed' state array
    // Here, we just filter it out for simplicity.
    setActiveOrders((prevOrders) =>
      prevOrders.filter((order) => order.id !== orderId)
    );
  };

  /**
   * --- Render Components ---
   * Breaking down the Card components into smaller, focused components (not shown
   * here to keep it in a single file, but good practice).
   */

  const ActiveOrderCard = ({ order }) => {
    const statusDetails = getStatusDetails(order.status);
    const priorityColor = getPriorityColor(order.priority);

    return (
      <Card
        key={order.id}
        className="hover:shadow-xl transition-all duration-300 border-l-4 border-l-blue-500"
      >
        <CardHeader className="bg-blue-50/50">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">{order.customer}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-2 font-medium text-gray-700">
                <MapPin className="w-4 h-4 text-blue-600" />
                {order.address}
              </CardDescription>
            </div>
            <Badge className={`${priorityColor} text-white`}>
              {order.priority.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-3 gap-4 mb-4 text-gray-700">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">{order.items} items</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">{order.distance}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium">{order.estimatedTime}</span>
            </div>
          </div>

          <Badge
            className={`${statusDetails.badge} text-white mb-6 font-semibold`}
            variant="secondary"
          >
            {statusDetails.text}
          </Badge>

          <div className="flex gap-2">
            {order.status === "ready" ? (
              <Button
                onClick={() => handlePickup(order.id)}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Mark as Picked Up
              </Button>
            ) : (
              <Button
                onClick={() => handleComplete(order.id)}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Complete Delivery
              </Button>
            )}
            <Button
              variant="outline"
              className="text-gray-700 hover:bg-gray-100"
            >
              Navigate
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const CompletedOrderCard = ({ order }) => (
    <Card
      key={order.id}
      className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow"
    >
      <CardContent className="pt-6 bg-purple-50/30">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{order.customer}</h3>
            <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
              <MapPin className="w-4 h-4 text-purple-600" />
              {order.address}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Completed {order.completedAt}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-yellow-500 mb-2">
              <Star className="w-4 h-4 fill-current" />
              <span className="font-semibold text-lg">
                {order.rating.toFixed(1)}
              </span>
            </div>
            <p className="text-xl font-bold text-green-700">
              {formatCurrency(order.earnings)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1 font-medium">
            <Package className="w-4 h-4" />
            {order.items} items
          </span>
          <Badge variant="outline" className="text-xs font-semibold">
            {order.id}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );

  const EmptyState = ({ color, icon: Icon, title, description }) => (
    <Card className="border-2 border-dashed border-gray-300 shadow-inner">
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div
          className={`w-20 h-20 ${color}-100 rounded-full flex items-center justify-center mb-4`}
        >
          <Icon className={`w-10 h-10 text-${color}-500`} />
        </div>
        <p className="text-gray-700 text-xl font-semibold mb-2">{title}</p>
        <p className="text-gray-500 text-sm text-center max-w-sm">
          {description}
        </p>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Added pt-4 to account for the fixed header on desktop/larger screens */}
      <div className="max-w-6xl mx-auto p-4 pb-[150px] sm:pb-4">
        <header className="mb-6">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-2">
            Driver Dashboard
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your route and track your performance.
          </p>
        </header>

        <Tabs defaultValue="active" className="w-full">
          {/* TabsList for desktop and mobile */}
          <TabsList className="w-full sticky top-0 z-10 sm:relative sm:grid sm:grid-cols-3 sm:gap-2 sm:h-auto sm:bg-transparent sm:shadow-none sm:rounded-lg mb-6 bg-white border-b border-gray-200">
            {/* Mobile Tab Bar (Fixed Bottom) - Hiding on small screens and showing on large ones */}
            <TabsList className="fixed bottom-0 left-0 right-0 grid w-full grid-cols-3 h-24 rounded-none border-t border-gray-300 bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.15)] z-20 sm:hidden">
              <TabsTrigger
                value="active"
                className="flex flex-col gap-1 py-4 text-gray-500 data-[state=active]:text-blue-600 data-[state=active]:bg-transparent data-[state=active]:border-none"
              >
                <Package className="w-6 h-6" />
                <span className="text-xs font-semibold">Active</span>
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="flex flex-col gap-1 py-4 text-gray-500 data-[state=active]:text-purple-600 data-[state=active]:bg-transparent data-[state=active]:border-none"
              >
                <Clock className="w-6 h-6" />
                <span className="text-xs font-semibold">History</span>
              </TabsTrigger>
              <TabsTrigger
                value="profile"
                className="flex flex-col gap-1 py-4 text-gray-500 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:border-none"
              >
                <User className="w-6 h-6" />
                <span className="text-xs font-semibold">Profile</span>
              </TabsTrigger>
            </TabsList>

            {/* Desktop Tab Bar - Showing on large screens only */}
            <div className="hidden sm:grid grid-cols-3 gap-2">
              <TabsTrigger
                value="active"
                className="text-base py-3 data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-md"
              >
                Active Orders ({activeOrders.length})
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="text-base py-3 data-[state=active]:bg-purple-500 data-[state=active]:text-white data-[state=active]:shadow-md"
              >
                History ({completedOrders.length})
              </TabsTrigger>
              <TabsTrigger
                value="profile"
                className="text-base py-3 data-[state=active]:bg-green-500 data-[state=active]:text-white data-[state=active]:shadow-md"
              >
                My Profile
              </TabsTrigger>
            </div>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {activeOrders.length === 0 ? (
              <EmptyState
                color="blue"
                icon={Package}
                title="No Active Orders Yet"
                description="You're all caught up! New delivery orders will appear here when they're assigned to you."
              />
            ) : (
              activeOrders.map((order) => (
                <ActiveOrderCard key={order.id} order={order} />
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {completedOrders.length === 0 ? (
              <EmptyState
                color="purple"
                icon={Clock}
                title="No Delivery History"
                description="Your completed deliveries will appear here. Start delivering to build your history!"
              />
            ) : (
              completedOrders.map((order) => (
                <CompletedOrderCard key={order.id} order={order} />
              ))
            )}
          </TabsContent>

          <TabsContent value="profile">
            <div className="space-y-6">
              <Card className="border-t-4 border-t-green-500">
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl flex items-center gap-2 text-gray-800">
                    <User className="w-6 h-6 text-green-600" />
                    {profile.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-6 mb-6">
                    <Avatar className="w-20 h-20 border-2 border-gray-200">
                      {/* Placeholder for real image */}
                      <AvatarFallback className="text-2xl bg-green-500 text-white">
                        {profile.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-bold">{profile.name}</h3>
                      <div className="flex items-center gap-1 text-yellow-500 mt-1">
                        <Star className="w-5 h-5 fill-current" />
                        <span className="font-semibold text-lg">
                          {profile.rating.toFixed(1)}
                        </span>
                        <span className="text-gray-500 text-sm ml-1">
                          ({profile.totalDeliveries} deliveries)
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3 p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center gap-3 text-gray-700">
                      <Mail className="w-5 h-5 text-gray-500" />
                      <span className="font-medium">{profile.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <Phone className="w-5 h-5 text-gray-500" />
                      <span className="font-medium">{profile.phone}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-2 text-blue-700 mb-2">
                        <Package className="w-5 h-5" />
                        <span className="text-sm font-semibold">
                          Total Deliveries
                        </span>
                      </div>
                      <p className="text-3xl font-extrabold text-gray-800">
                        {profile.totalDeliveries}
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center gap-2 text-green-700 mb-2">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-sm font-semibold">
                          Success Rate
                        </span>
                      </div>
                      <p className="text-3xl font-extrabold text-gray-800">
                        {profile.successRate}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-800">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Earnings Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1 font-medium">
                        Today
                      </p>
                      <p className="text-xl font-bold text-green-700">
                        {formatCurrency(profile.earnings.today)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1 font-medium">
                        This Week
                      </p>
                      <p className="text-xl font-bold text-green-700">
                        {formatCurrency(profile.earnings.week)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1 font-medium">
                        This Month
                      </p>
                      <p className="text-xl font-bold text-green-700">
                        {formatCurrency(profile.earnings.month)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button className="w-full text-lg py-6" variant="outline">
                <User className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
