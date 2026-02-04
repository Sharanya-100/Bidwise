"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar } from "@/components/Navbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { Package, Hammer, TrendingUp, Trophy, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await apiClient.get("/dashboard");
        setDashboardData(response.data.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboard();
    }
  }, [user]);

  if (loading) {
    return (
      <ProtectedRoute>
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const stats = dashboardData?.stats || {};

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
          <p className="text-muted-foreground mt-2">
            Here&apos;s an overview of your auction activity
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Products"
            value={stats.products?.total || 0}
            description={`${stats.products?.inAuction || 0} in auction`}
            icon={<Package className="h-6 w-6 text-blue-600" />}
          />
          <StatCard
            title="Active Auctions"
            value={stats.auctions?.active || 0}
            description={`${stats.auctions?.total || 0} total auctions`}
            icon={<Hammer className="h-6 w-6 text-purple-600" />}
          />
          <StatCard
            title="Total Bids"
            value={stats.bids?.total || 0}
            description={`${stats.bids?.active || 0} active bids`}
            icon={<TrendingUp className="h-6 w-6 text-green-600" />}
          />
          <StatCard
            title="Auctions Won"
            value={stats.wonAuctions || 0}
            description={formatCurrency(stats.totalSpent || 0) + " spent"}
            icon={<Trophy className="h-6 w-6 text-yellow-600" />}
          />
        </div>

        {/* Earnings Card */}
        <Card className="mb-8 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-green-600" />
              Total Earnings
            </CardTitle>
            <CardDescription>Revenue from completed auctions</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-green-600">
              {formatCurrency(stats.totalEarnings || 0)}
            </p>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Products</CardTitle>
              <CardDescription>Your latest product listings</CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData?.recent?.products?.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.recent.products
                    .slice(0, 3)
                    .map((product: any) => (
                      <div
                        key={product._id}
                        className="flex justify-between items-center p-3 rounded-lg border"
                      >
                        <div>
                          <p className="font-medium">{product.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {product.category}
                          </p>
                        </div>
                        <span className="text-sm font-semibold">
                          {formatCurrency(product.basePrice)}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No products yet
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Auctions</CardTitle>
              <CardDescription>Your latest auction activity</CardDescription>
            </CardHeader>
            <CardContent>
              {dashboardData?.recent?.auctions?.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.recent.auctions
                    .slice(0, 3)
                    .map((auction: any) => (
                      <div
                        key={auction._id}
                        className="flex justify-between items-center p-3 rounded-lg border"
                      >
                        <div>
                          <p className="font-medium">{auction.title}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {auction.status}
                          </p>
                        </div>
                        <span className="text-sm font-semibold">
                          {auction.totalBids}{" "}
                          {auction.totalBids === 1 ? "bid" : "bids"}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No auctions yet
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function StatCard({ title, value, description, icon }: any) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}
