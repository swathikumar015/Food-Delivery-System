import { Link } from 'react-router-dom';
import { Clock, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Restaurant } from '@/types';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  return (
    <Link to={`/restaurant/${restaurant.id}`}>
      <Card className="group overflow-hidden transition-all hover:shadow-lg">
        <div className="aspect-video overflow-hidden bg-muted">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
        <CardContent className="p-4">
          <h3 className="mb-1 text-lg font-semibold">{restaurant.name}</h3>
          <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
            {restaurant.description}
          </p>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{restaurant.delivery_time}</span>
            </div>
            <div className="flex items-center gap-1 font-medium">
              <Star className="h-4 w-4 fill-secondary text-secondary" />
              <span>{restaurant.rating}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default RestaurantCard;
