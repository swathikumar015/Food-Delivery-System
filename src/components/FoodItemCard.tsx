import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FoodItem } from '@/types';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

interface FoodItemCardProps {
  item: Partial<FoodItem> & { id: string; price: number; name: string; restaurant_id: string; inStock?: boolean };
}

const FoodItemCard = ({ item }: FoodItemCardProps) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    if (item.inStock === false) {
      toast.error('This item is currently unavailable');
      return;
    }
    // Cast to full type for cart usage; fill sensible defaults
    const added = addToCart({
      id: item.id,
      restaurant_id: item.restaurant_id,
      name: item.name,
      description: item.description || '',
      price: item.price,
      image: item.image || '/images/placeholder.svg',
      category: (item as any).category || 'Food',
      inStock: item.inStock ?? true,
    } as any);
    if (added) {
      toast.success(`${item.name} added to cart!`);
    } else {
      toast.error('You can only add items from one restaurant per order. Clear your cart to switch restaurants.');
    }
  };

  return (
    <Card className="group overflow-hidden">
      <div className="flex gap-4 p-4">
        <div className="aspect-square w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
          <img
src={item.image || '/images/placeholder.svg'}
            alt={item.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
        <CardContent className="flex flex-1 flex-col justify-between p-0">
          <div>
            <h4 className="mb-1 font-semibold">{item.name}</h4>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {item.description || ''}
            </p>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-lg font-bold text-primary">
              ₹{item.price.toFixed(2)}
            </span>
            {item.inStock === false ? (
              <Button size="sm" disabled variant="outline">Unavailable</Button>
            ) : (
              <Button size="sm" onClick={handleAddToCart}>
                <Plus className="mr-1 h-4 w-4" />
                Add
              </Button>
            )}
          </div>
        </CardContent>
      </div>
    </Card>
  );
};

export default FoodItemCard;
