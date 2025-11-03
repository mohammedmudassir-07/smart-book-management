import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, ShoppingCart, Star, TrendingUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent/5">
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-20 pb-16 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 inline-block">
            <div className="text-6xl mb-4 animate-bounce">📚</div>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent leading-tight">
            Welcome to SmartBooks
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 leading-relaxed">
            Your complete bookstore management system. Discover thousands of books across all genres!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate('/auth')}
              className="text-lg px-10 py-6 shadow-2xl hover:shadow-primary/50 transition-all hover:scale-105"
            >
              Start Exploring
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => navigate('/dashboard')}
              className="text-lg px-10 py-6 border-2 hover:border-primary transition-all hover:scale-105"
            >
              Browse Books
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <Card className="border-2 hover:border-primary transition-all hover:shadow-xl hover:-translate-y-2 duration-300">
            <CardContent className="p-6 text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-bold mb-2">Vast Collection</h3>
              <p className="text-muted-foreground">
                Thousands of books across all genres and categories
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-2 hover:border-primary transition-all hover:shadow-xl hover:-translate-y-2 duration-300">
            <CardContent className="p-6 text-center">
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-bold mb-2">Easy Shopping</h3>
              <p className="text-muted-foreground">
                Simple checkout process with secure transactions
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-2 hover:border-primary transition-all hover:shadow-xl hover:-translate-y-2 duration-300">
            <CardContent className="p-6 text-center">
              <Star className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-bold mb-2">Quality Books</h3>
              <p className="text-muted-foreground">
                Curated selection of bestsellers and classics
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-2 hover:border-primary transition-all hover:shadow-xl hover:-translate-y-2 duration-300">
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-bold mb-2">Best Prices</h3>
              <p className="text-muted-foreground">
                Competitive pricing on all our books
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="max-w-4xl mx-auto bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border-2 border-primary/20">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Your Reading Journey?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of happy readers today
            </p>
            <Button 
              size="lg" 
              onClick={() => navigate('/auth')}
              className="text-lg px-12 py-6 shadow-2xl hover:shadow-primary/50 transition-all hover:scale-110"
            >
              Sign Up Now
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Index;
