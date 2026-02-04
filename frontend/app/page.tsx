import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Gavel, Zap, Shield, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-primary">
            <Gavel className="inline-block mr-2 h-8 w-8" />
            Bid-Wise
          </Link>
          <nav className="flex gap-4">
            <Link href="/auctions">
              <Button variant="ghost">Browse Auctions</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">
            Win Amazing Deals with{" "}
            <span className="text-primary">Real-Time Bidding</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of bidders in the most exciting online auction
            platform. Bid on unique items, sell your products, and win
            incredible deals.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg">
                Start Bidding Now
              </Button>
            </Link>
            <Link href="/auctions">
              <Button size="lg" variant="outline" className="text-lg">
                Browse Auctions
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Bid-Wise?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Zap className="h-10 w-10 text-primary" />}
              title="Real-Time Bidding"
              description="Experience instant bid updates with our live Socket.io integration"
            />
            <FeatureCard
              icon={<Shield className="h-10 w-10 text-primary" />}
              title="Secure & Safe"
              description="JWT authentication and encrypted transactions keep your data safe"
            />
            <FeatureCard
              icon={<TrendingUp className="h-10 w-10 text-primary" />}
              title="Track Your Success"
              description="Comprehensive dashboard to monitor your bids, wins, and earnings"
            />
            <FeatureCard
              icon={<Gavel className="h-10 w-10 text-primary" />}
              title="Easy to Use"
              description="Intuitive interface makes buying and selling a breeze"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Bidding?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join our community today and discover amazing deals
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="text-lg">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2026 Bid-Wise. All rights reserved.</p>
          <p className="mt-2">Built with Next.js, Node.js, and Socket.io</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
