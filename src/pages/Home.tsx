import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RestaurantCard from '@/components/RestaurantCard';
import { useQuery } from '@tanstack/react-query';
import { fetchRestaurants } from '@/lib/api';
import heroImage from '@/assets/hero-food.jpg';

const Home = () => {
  const { data: restaurants = [] } = useQuery({ queryKey: ['restaurants'], queryFn: fetchRestaurants });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Delicious food delivery"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-background/30" />
        </div>
        
        <div className="relative container mx-auto flex h-full items-center px-4">
          <div className="max-w-2xl">
            <h1 className="mb-4 text-5xl font-bold leading-tight md:text-6xl">
              Delicious Food{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Delivered Fast
              </span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground">
              Order from your favorite restaurants and get fresh, hot meals delivered to your doorstep in minutes.
            </p>
            <Link to="/restaurants">
              <Button size="lg" className="text-lg">
                Browse Restaurants
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="bg-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="mb-10 text-center">
            <h2 className="mb-3 text-3xl font-bold md:text-4xl">Featured Restaurants</h2>
            <p className="text-lg text-muted-foreground">
              Explore our hand-picked selection of top restaurants
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {restaurants.slice(0, 4).map((restaurant: any) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link to="/restaurants">
              <Button variant="outline" size="lg">
                View All Restaurants
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
