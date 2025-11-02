import { useParams, Navigate } from 'react-router-dom';
import { Clock, Star } from 'lucide-react';
import FoodItemCard from '@/components/FoodItemCard';
import { restaurants, foodItems } from '@/data/mockData';

const RestaurantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const restaurant = restaurants.find((r) => r.id === id);
  const items = foodItems.filter((item) => item.restaurant_id === id);

  if (!restaurant) {
    return <Navigate to="/restaurants" replace />;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Restaurant Header */}
      <div className="relative h-64 overflow-hidden bg-card">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="container mx-auto">
            <h1 className="mb-2 text-4xl font-bold">{restaurant.name}</h1>
            <p className="mb-3 text-lg text-muted-foreground">{restaurant.description}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-secondary text-secondary" />
                <span className="font-medium">{restaurant.rating}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{restaurant.delivery_time}</span>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {restaurant.cuisine}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="mb-6 text-2xl font-bold">Menu</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <FoodItemCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
