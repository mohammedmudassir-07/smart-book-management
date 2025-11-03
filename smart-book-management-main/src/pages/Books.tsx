import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Search, ShoppingCart, Heart } from 'lucide-react';
import { bookImages } from '@/assets/bookImages';

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  category_id: string;
}

interface Category {
  id: string;
  name: string;
}

const Books = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchBooks();
      fetchCategories();
      fetchFavorites();
    }
  }, [user]);

  const fetchBooks = async () => {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fetch books',
      });
    } else {
      setBooks(data || []);
    }
  };

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    setCategories(data || []);
  };

  const fetchFavorites = async () => {
    const { data } = await supabase
      .from('favorites')
      .select('book_id')
      .eq('user_id', user?.id);
    
    setFavorites(data?.map(f => f.book_id) || []);
  };

  const toggleFavorite = async (bookId: string) => {
    if (!user) return;

    if (favorites.includes(bookId)) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('book_id', bookId);
      
      setFavorites(favorites.filter(id => id !== bookId));
      toast({ title: 'Removed from favorites' });
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: user.id, book_id: bookId });
      
      setFavorites([...favorites, bookId]);
      toast({ title: 'Added to favorites' });
    }
  };

  const addToCart = async (bookId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('cart_items')
      .upsert({
        user_id: user.id,
        book_id: bookId,
        quantity: 1,
      }, {
        onConflict: 'user_id,book_id',
        ignoreDuplicates: false,
      });

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to add to cart',
      });
    } else {
      toast({
        title: 'Success!',
        description: 'Book added to cart',
      });
    }
  };

  const filteredBooks = books.filter((book) => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || book.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Discover Your Next Adventure
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our curated collection of books across all genres
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8 max-w-4xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by title or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-base shadow-lg border-2 focus:border-primary transition-all"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-[240px] h-12 shadow-lg border-2">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <Card key={book.id} className="overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 group flex flex-col">
              <div className="aspect-[3/4] relative overflow-hidden bg-muted">
                <img
                  src={bookImages[book.image_url] || book.image_url || '/placeholder.svg'}
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm font-semibold">
                  ${Number(book.price).toFixed(2)}
                </div>
                <button
                  onClick={() => toggleFavorite(book.id)}
                  className="absolute top-2 left-2 p-2 bg-background/80 rounded-full hover:bg-background transition-colors"
                >
                  <Heart
                    className={`h-5 w-5 ${favorites.includes(book.id) ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`}
                  />
                </button>
              </div>
              
              <CardContent className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-lg mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                  {book.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                  {book.description}
                </p>
                <div className="flex items-center justify-between gap-2 mt-auto">
                  <div className="text-sm">
                    <span className={book.stock > 0 ? 'text-green-600' : 'text-red-600'}>
                      {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
                    </span>
                  </div>
                  <Button
                    onClick={() => addToCart(book.id)}
                    disabled={book.stock === 0}
                    size="sm"
                    className="gap-1"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-xl text-muted-foreground font-medium">No books found</p>
            <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Books;
