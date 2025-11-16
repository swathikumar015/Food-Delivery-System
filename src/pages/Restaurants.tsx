import RestaurantCard from '@/components/RestaurantCard';
import { useQuery } from '@tanstack/react-query';
import { fetchRestaurants } from '@/lib/api';

const Restaurants = () => {
  const { data: restaurants = [], isLoading, error } = useQuery({
    queryKey: ['restaurants'],
    queryFn: fetchRestaurants,
  });

  return (
    <div className="min-h-screen bg-muted/30 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h1 className="mb-3 text-4xl font-bold">All Restaurants</h1>
          <p className="text-lg text-muted-foreground">
            {isLoading ? 'Loading…' : error ? 'Failed to load' : `Choose from ${restaurants.length} amazing restaurants`}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {restaurants.map((restaurant: any) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Restaurants;
