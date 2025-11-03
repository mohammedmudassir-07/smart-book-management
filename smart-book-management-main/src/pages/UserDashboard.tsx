import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { ShoppingCart, Heart, Package, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { bookImages } from '@/assets/bookImages';

interface DashboardStats {
  totalOrders: number;
  totalSpent: number;
  favoritesCount: number;
}

interface RecentOrder {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
  order_items: {
    quantity: number;
    books: {
      title: string;
      image_url: string;
    };
  }[];
}

interface FavoriteBook {
  id: string;
  books: {
    id: string;
    title: string;
    author: string;
    price: number;
    image_url: string;
  };
}

const UserDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({ totalOrders: 0, totalSpent: 0, favoritesCount: 0 });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [favoriteBooks, setFavoriteBooks] = useState<FavoriteBook[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    // Fetch total orders and spent
    const { data: orders } = await supabase
      .from('orders')
      .select('total_amount')
      .eq('user_id', user?.id);

    const totalOrders = orders?.length || 0;
    const totalSpent = orders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

    // Fetch favorites count
    const { count: favoritesCount } = await supabase
      .from('favorites')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user?.id);

    setStats({ totalOrders, totalSpent, favoritesCount: favoritesCount || 0 });

    // Fetch recent orders
    const { data: recentOrdersData } = await supabase
      .from('orders')
      .select(`
        id,
        total_amount,
        status,
        created_at,
        order_items(
          quantity,
          books(title, image_url)
        )
      `)
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
      .limit(5);

    setRecentOrders(recentOrdersData || []);

    // Fetch favorite books
    const { data: favoritesData } = await supabase
      .from('favorites')
      .select(`
        id,
        books(id, title, author, price, image_url)
      `)
      .eq('user_id', user?.id)
      .limit(6);

    setFavoriteBooks(favoritesData || []);
  };

  if (loading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          Welcome Back!
        </h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <Package className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">All time purchases</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
              <TrendingUp className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats.totalSpent.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">Lifetime value</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Favorite Books</CardTitle>
              <Heart className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.favoritesCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Books you love</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Recent Purchases
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate('/orders')}>
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No orders yet. Start shopping!</p>
                <Button onClick={() => navigate('/books')} className="mt-4">
                  Browse Books
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        {order.order_items.slice(0, 3).map((item, idx) => (
                          <img
                            key={idx}
                            src={bookImages[item.books.image_url] || item.books.image_url || '/placeholder.svg'}
                            alt={item.books.title}
                            className="w-10 h-10 rounded-full border-2 border-background object-cover"
                          />
                        ))}
                      </div>
                      <div>
                        <p className="font-medium">{order.order_items.length} item(s)</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${Number(order.total_amount).toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Favorite Books */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Your Favorite Books
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate('/books')}>
                Explore More
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {favoriteBooks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Heart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No favorites yet. Find books you'll love!</p>
                <Button onClick={() => navigate('/books')} className="mt-4">
                  Browse Books
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {favoriteBooks.map((fav) => (
                  <div key={fav.id} className="group cursor-pointer" onClick={() => navigate('/books')}>
                    <div className="aspect-[3/4] relative overflow-hidden rounded-lg mb-2">
                      <img
                        src={bookImages[fav.books.image_url] || fav.books.image_url || '/placeholder.svg'}
                        alt={fav.books.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <h4 className="font-medium text-sm line-clamp-2">{fav.books.title}</h4>
                    <p className="text-xs text-muted-foreground">{fav.books.author}</p>
                    <p className="text-sm font-bold text-primary">${Number(fav.books.price).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserDashboard;
