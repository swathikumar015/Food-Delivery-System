import { useParams, Navigate } from 'react-router-dom';
import { Clock, Star } from 'lucide-react';
import FoodItemCard from '@/components/FoodItemCard';
import { useQuery } from '@tanstack/react-query';
import { fetchRestaurant, fetchFoodsByRestaurant } from '@/lib/api';

const RestaurantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const {
    data: restaurant,
    isLoading: rLoading,
    error: rError,
  } = useQuery({ queryKey: ['restaurant', id], queryFn: () => fetchRestaurant(id!), enabled: !!id });
  const { data: items = [], isLoading: fLoading } = useQuery({
    queryKey: ['foods', id],
    queryFn: () => fetchFoodsByRestaurant(id!),
    enabled: !!id,
  });

  if (rError) return <Navigate to="/restaurants" replace />;
  if (!restaurant && !rLoading) return <Navigate to="/restaurants" replace />;

const header = restaurant || { name: 'Loading…', image: '/images/placeholder.svg', description: '', rating: 0, delivery_time: '', cuisine: '' } as any;

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Restaurant Header */}
      <div className="relative h-64 overflow-hidden bg-card">
        <img
src={header.image || '/images/placeholder.svg'}
          alt={header.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="container mx-auto">
            <h1 className="mb-2 text-4xl font-bold">{header.name}</h1>
            <p className="mb-3 text-lg text-muted-foreground">{header.description || ' '}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-secondary text-secondary" />
                <span className="font-medium">{header.rating || '4.5'}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{header.delivery_time || '30-40 min'}</span>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {header.cuisine || 'Mixed'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="mb-6 text-2xl font-bold">Menu</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(items || []).map((item: any) => (
            <FoodItemCard key={item.id} item={item} />
          ))}
          {fLoading && <div>Loading…</div>}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
