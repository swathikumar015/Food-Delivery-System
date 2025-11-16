import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchRestaurants, fetchFoodsByRestaurant, apiAdminAddFood, apiAdminDeleteFood, apiAdminUpdateFood } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useAdmin } from '@/contexts/AdminContext';

const Admin = () => {
  const { admin, login, logout, isAuthenticated } = useAdmin();
  const [email, setEmail] = useState('raj@admin.com');
  const [password, setPassword] = useState('admin123');
  const [selected, setSelected] = useState<string>('');

  const qc = useQueryClient();
  const { data: restaurants = [] } = useQuery({ queryKey: ['restaurants'], queryFn: fetchRestaurants });
  const { data: foods = [] } = useQuery({ queryKey: ['foods', selected], queryFn: () => fetchFoodsByRestaurant(selected!), enabled: !!selected });

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [ingredients, setIngredients] = useState('');
  const [isNonVeg, setIsNonVeg] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };

  const addFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await apiAdminAddFood(selected, { name, category, isNonVeg, ingredients, price });
    setName(''); setCategory(''); setIngredients(''); setPrice(0); setIsNonVeg(false);
    qc.invalidateQueries({ queryKey: ['foods', selected] });
  };

  const delFood = async (id: string) => {
    await apiAdminDeleteFood(id);
    qc.invalidateQueries({ queryKey: ['foods', selected] });
  };

  const changePrice = async (id: string, current: number) => {
    const v = prompt('New price (₹)', String(current));
    if (v === null) return;
    const n = Number(v);
    if (Number.isNaN(n) || n < 0) return alert('Enter a valid non-negative number');
    await apiAdminUpdateFood(id, { price: n });
    qc.invalidateQueries({ queryKey: ['foods', selected] });
  };

  const toggleStock = async (id: string, inStock: boolean) => {
    await apiAdminUpdateFood(id, { inStock: !inStock });
    qc.invalidateQueries({ queryKey: ['foods', selected] });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <h1 className="mb-4 text-2xl font-bold">Admin Login</h1>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full">Login</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 p-6">
      <div className="container mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <div className="text-sm">Logged in as {admin?.name} ({admin?.email}) <Button variant="ghost" onClick={logout}>Logout</Button></div>
        </div>

        <div className="mb-6">
          <Label>Select Restaurant</Label>
          <select className="mt-1 w-full rounded-md border p-2" value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">-- Choose --</option>
            {restaurants.map((r: any) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        {selected && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="mb-4 text-xl font-semibold">Add Food Item</h2>
                <form onSubmit={addFood} className="space-y-3">
                  <div>
                    <Label>Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Input value={category} onChange={(e) => setCategory(e.target.value)} />
                  </div>
                  <div>
                    <Label>Price</Label>
                    <Input type="number" step="0.01" value={price} onChange={(e) => setPrice(parseFloat(e.target.value))} required />
                  </div>
                  <div>
                    <Label>Ingredients</Label>
                    <Input value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
                  </div>
                  <div className="flex items-center gap-2">
                    <input id="nonveg" type="checkbox" checked={isNonVeg} onChange={(e) => setIsNonVeg(e.target.checked)} />
                    <Label htmlFor="nonveg">Non-Veg</Label>
                  </div>
                  <Button type="submit">Add</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="mb-4 text-xl font-semibold">Existing Foods</h2>
                <div className="space-y-2">
                  {foods.map((f: any) => (
                    <div key={f.id} className="flex items-center justify-between rounded-md border p-2">
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {f.name}
                          <span className={`rounded-full px-2 py-0.5 text-xs ${f.inStock ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {f.inStock ? 'In stock' : 'Out of stock'}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">{f.category} · ₹{f.price}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={() => changePrice(f.id, f.price)}>Change Price</Button>
                        <Button variant="secondary" onClick={() => toggleStock(f.id, !!f.inStock)}>
                          {f.inStock ? 'Mark Out' : 'Mark In'}
                        </Button>
                        <Button variant="destructive" onClick={() => delFood(f.id)}>Delete</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
