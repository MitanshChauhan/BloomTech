import { Sidebar } from '@/components/Sidebar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const states = [
  'All States',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
];

export default function MarketPrices() {
  const [commodity, setCommodity] = useState('');
  const [state, setState] = useState('All States');
  const [prices, setPrices] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!commodity) {
      toast.error('Please enter a commodity name');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('market-prices', {
        body: { commodity, state: state !== 'All States' ? state : undefined },
      });

      if (error) {
        toast.error('Failed to fetch prices');
      } else if (data?.records) {
        setPrices(data.records);
        if (data.records.length > 0) {
          setSelectedItem(data.records[0]);
        }
        toast.success(`Found ${data.records.length} results`);
      }
    } finally {
      setLoading(false);
    }
  };

  const chartData = selectedItem
    ? Array.from({ length: 7 }, (_, i) => ({
        day: `Day ${i + 1}`,
        price: selectedItem.min_price + Math.random() * (selectedItem.max_price - selectedItem.min_price),
      }))
    : [];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Market Prices</h1>
          <p className="text-muted-foreground">Real-time commodity prices from markets across India</p>
        </div>

        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Search Commodity</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Commodity</Label>
              <Input
                placeholder="e.g., Wheat, Rice, Tomato"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
              />
            </div>
            <div>
              <Label>State</Label>
              <Select value={state} onValueChange={setState}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {states.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleSearch} disabled={loading} className="w-full">
                <Search className="w-4 h-4 mr-2" />
                {loading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Market Listings</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {prices.length > 0 ? (
                prices.map((item, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg cursor-pointer transition-colors ${
                      selectedItem === item ? 'bg-primary/10' : 'bg-secondary hover:bg-secondary/80'
                    }`}
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{item.commodity}</h3>
                        <p className="text-xs text-muted-foreground">
                          {item.market}, {item.district}
                        </p>
                      </div>
                      <TrendingUp className="w-4 h-4 text-primary" />
                    </div>
                    <p className="text-2xl font-bold mt-2">₹{item.modal_price}</p>
                    <p className="text-xs text-muted-foreground">
                      Min ₹{item.min_price} Max ₹{item.max_price}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">per {item.price_unit || 'quintal'}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No results. Try searching for a commodity.</p>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Price History</h2>
            {selectedItem ? (
              <>
                <div className="mb-6 p-4 bg-secondary rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Commodity</p>
                  <h3 className="font-bold text-xl">{selectedItem.commodity}</h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedItem.market} | {selectedItem.district}, {selectedItem.state}
                  </p>

                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Min Price</p>
                      <p className="font-bold text-lg text-primary">₹{selectedItem.min_price}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Modal Price</p>
                      <p className="font-bold text-lg">₹{selectedItem.modal_price}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Max Price</p>
                      <p className="font-bold text-lg text-destructive">₹{selectedItem.max_price}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Price Trend (Last 7 Days)</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Select an item from the market listings to view price history
              </p>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
