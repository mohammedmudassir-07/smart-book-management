import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Trash2 } from 'lucide-react';

interface CartItem {
  id: string;
  quantity: number;
  book_id: string;
  books: {
    id: string;
    title: string;
    author: string;
    price: number;
    stock: number;
  };
}

const Cart = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchCartItems();
    }
  }, [user]);

  const fetchCartItems = async () => {
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        id,
        quantity,
        book_id,
        books (
          id,
          title,
          author,
          price,
          stock
        )
      `)
      .eq('user_id', user?.id);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fetch cart items',
      });
    } else {
      setCartItems(data || []);
    }
  };

  const removeFromCart = async (itemId: string) => {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to remove item',
      });
    } else {
      fetchCartItems();
      toast({
        title: 'Success!',
        description: 'Item removed from cart',
      });
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: newQuantity })
      .eq('id', itemId);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update quantity',
      });
    } else {
      fetchCartItems();
    }
  };

  const handleCheckout = async () => {
    if (!user || cartItems.length === 0) return;

    setLoadingCheckout(true);

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + (item.books.price * item.quantity),
      0
    );

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: totalAmount,
        status: 'completed',
      })
      .select()
      .single();

    if (orderError) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create order',
      });
      setLoadingCheckout(false);
      return;
    }

    const orderItems = cartItems.map((item) => ({
      order_id: order.id,
      book_id: item.book_id,
      quantity: item.quantity,
      price: item.books.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create order items',
      });
      setLoadingCheckout(false);
      return;
    }

    const { error: clearError } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id);

    if (clearError) {
      toast({
        variant: 'destructive',
        title: 'Warning',
        description: 'Order placed but failed to clear cart',
      });
    }

    toast({
      title: 'Success!',
      description: 'Order placed successfully',
    });

    navigate('/orders');
    setLoadingCheckout(false);
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + (item.books.price * item.quantity),
    0
  );

  if (loading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <Card className="border-2 shadow-xl">
            <CardContent className="py-16 text-center">
              <div className="text-6xl mb-4">🛒</div>
              <p className="text-xl text-muted-foreground mb-6">Your cart is empty</p>
              <Button 
                onClick={() => navigate('/dashboard')}
                size="lg"
                className="shadow-lg hover:shadow-xl transition-all"
              >
                Browse Books
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id} className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-xl mb-1">{item.books.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{item.books.author}</p>
                        <p className="text-2xl font-bold text-primary">
                          ${item.books.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 bg-muted/50 rounded-lg p-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-8 w-8 p-0"
                          >
                            -
                          </Button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.books.stock}
                            className="h-8 w-8 p-0"
                          >
                            +
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.id)}
                          className="hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="lg:sticky lg:top-4 h-fit">
              <Card className="border-2 shadow-xl">
                <CardContent className="p-6 space-y-6">
                  <h2 className="text-2xl font-bold">Order Summary</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between text-lg">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold">${totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between font-bold text-xl">
                      <span>Total</span>
                      <span className="text-primary text-2xl">${totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  <Button
                    className="w-full h-12 text-lg shadow-lg hover:shadow-xl transition-all"
                    onClick={handleCheckout}
                    disabled={loadingCheckout}
                  >
                    {loadingCheckout ? 'Processing...' : 'Proceed to Checkout'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
