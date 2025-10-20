import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  CircularProgress,
  Box,
} from '@mui/material';

// Условный тип для продукта, чтобы было понятнее
// interface Product {
//   id: number;
//   name: string;
//   description: string;
//   price: number;
// }

function HomePage() {
  // Имитация состояния загрузки и ошибки для лучшего UX
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Используем setLoading для управления состоянием загрузки
    setLoading(true);
    axios.get('http://localhost:5000/products')
      .then(response => {
        setProducts(response.data);
        setError(null);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setError('Не удалось загрузить список товаров.');
        setProducts([]); // Очистить продукты при ошибке
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // ---

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ textAlign: 'center', mt: 4 }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Загрузка товаров...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ textAlign: 'center', mt: 4 }}>
        <Typography variant="h5" color="error">
          {error}
        </Typography>
      </Container>
    );
  }
  
  // ---

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h2" component="h1" gutterBottom align="center">
        Наши Продукты
      </Typography>
      
      {products.length === 0 && !loading ? (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6">
            К сожалению, товары не найдены.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={4}>
          {products.map(product => (
            <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  boxShadow: 3, 
                  transition: '0.3s',
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-4px)',
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h5" component="h2" gutterBottom>
                    {product.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {product.description}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mt: 1, mb: 2 }}>
                    ${product.price}
                  </Typography>
                </CardContent>
                <Box sx={{ p: 2, pt: 0 }}>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      fullWidth
                      // Добавить здесь логику для добавления в корзину или просмотра
                      onClick={() => console.log('View product', product.id)}
                    >
                      Подробнее
                    </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}

export default HomePage;