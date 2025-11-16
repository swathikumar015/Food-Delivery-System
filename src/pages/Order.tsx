import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { apiMakePayment, apiPlaceOrder } from '@/lib/api';
import { useState } from 'react';

const Order = () => {
  const { cart, getTotal, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [landmark, setLandmark] = useState('');
  const [floorNo, setFloorNo] = useState('');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [paymentType, setPaymentType] = useState<'UPI' | 'Cash' | 'Credit Card' | 'Debit Card'>('UPI');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/order');
    }
  }, [isAuthenticated, navigate]);

  const handlePlaceOrder = async () => {
    try {
      if (!user) return;
      if (cart.length === 0) return navigate('/cart');
      
      // Validate address fields are filled
      if (!landmark.trim() || !floorNo.trim() || !area.trim() || !street.trim()) {
        toast.error('Please fill all address fields before placing order');
        return;
      }
      
      const restaurantId = cart[0].restaurant_id;
      const allSame = cart.every((i) => i.restaurant_id === restaurantId);
      if (!allSame) {
        toast.error('All items in an order must be from the same restaurant');
        return;
      }
      // Expand quantities to item ids (schema has no quantity field)
      const food_ids: Array<string> = [];
      cart.forEach((item) => {
        for (let i = 0; i < item.quantity; i++) food_ids.push(item.id);
      });

      const order = await apiPlaceOrder({
        customer_id: user.id,
        restaurant_id: restaurantId,
        landmark: landmark.trim(),
        floor_no: floorNo.trim(),
        area: area.trim(),
        street: street.trim(),
        food_ids,
      });

      await apiMakePayment({ order_id: order.Order_id, customer_id: Number(user.id), type: paymentType });

      clearCart();
      toast.success('Order placed successfully!');
      navigate('/');
    } catch (e: any) {
      toast.error(e.message || 'Failed to place order');
    }
  };

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30 py-12">
      <div className="container mx-auto max-w-2xl px-4">
        <div className="mb-8 text-center">
          <CheckCircle className="mx-auto mb-4 h-16 w-16 text-primary" />
          <h1 className="mb-2 text-3xl font-bold">Confirm Your Order</h1>
          <p className="text-muted-foreground">
            Review your order before placing it
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="mb-4 text-xl font-semibold">Delivery Details</h2>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Name:</span> {user?.name}
              </p>
              <p>
                <span className="font-medium">Email:</span> {user?.email}
              </p>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="landmark">Landmark *</Label>
                <Input id="landmark" value={landmark} onChange={(e) => setLandmark(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="floor">Floor No *</Label>
                <Input id="floor" value={floorNo} onChange={(e) => setFloorNo(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">Area *</Label>
                <Input id="area" value={area} onChange={(e) => setArea(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="street">Street *</Label>
                <Input id="street" value={street} onChange={(e) => setStreet(e.target.value)} required />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="mb-4 text-xl font-semibold">Order Items</h2>
            <div className="mb-4">
              <Label className="mr-2">Payment Method</Label>
              <select
                className="rounded-md border px-3 py-2"
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value as any)}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
              </select>
            </div>
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.name} x {item.quantity}
                  </span>
                  <span className="font-medium">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="border-t pt-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{getTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span>₹50.00</span>
                </div>
                <div className="mt-2 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">
                    ₹{(getTotal() + 50).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button className="w-full" size="lg" onClick={handlePlaceOrder}>
          Place Order
        </Button>
      </div>
    </div>
  );
};

export default Order;
