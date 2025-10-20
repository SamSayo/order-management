import React, { useState, useEffect } from 'react';
import axios from "axios";
import { 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  CardActions, 
  Button, 
  IconButton, 
  List, 
  ListItem, 
  ListItemText, 
  Box, 
  TextField, 
  Divider,
  Alert,
  CircularProgress
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';

function CartPage(){
    // Состояние продуктов и корзины
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        axios.get("http://localhost:5000/products")
        .then((res) => {
            setProducts(res.data);
            setError(null);
        })
        .catch((err) => {
            console.error("Ошибка загрузки данных:", err);
            setError("Не удалось загрузить каталог товаров.");
        })
        .finally(() => setLoading(false));
    }, []);
    
    // Функции управления корзиной
    const addToCart = (product) => {
        const existing = cart.find((item) => item.id === product.id);
        if (existing) {
            // Ограничиваем количество доступным запасом (stock)
            setCart(cart.map((item) => 
                item.id === product.id 
                ? { ...item, quantity: Math.min(item.quantity + 1, product.stock || Infinity) } 
                : item
            ));
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const changeQuantity = (id, newQuantity) => {
        const productStock = products.find(p => p.id === id)?.stock || Infinity;
        const parsedQuantity = parseInt(newQuantity, 10);
        
        if (isNaN(parsedQuantity) || parsedQuantity < 1) return; // Игнорировать некорректный ввод

        setCart(cart.map((item) => 
            item.id === id 
            ? { ...item, quantity: Math.max(1, Math.min(parsedQuantity, productStock)) } 
            : item
        ));
    };

    const removeFromCart = (id) => {
        setCart(cart.filter((item) => item.id !== id));
    };

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // --- UI-логика ---

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ textAlign: 'center', mt: 4 }}>
                <CircularProgress />
                <Typography variant="h6" sx={{ mt: 2 }}>
                    Загрузка каталога и корзины...
                </Typography>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Alert severity="error">{error}</Alert>
            </Container>
        );
    }


    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom align="center">
                Каталог и Корзина
            </Typography>

            <Grid container spacing={4}>
                {/* Левая колонка: Каталог товаров */}
                <Grid item xs={12} md={8}>
                    <Typography variant="h4" gutterBottom>
                        Доступные товары
                    </Typography>
                    <Grid container spacing={3}>
                        {products.map((p) => (
                            <Grid item key={p.id} xs={12} sm={6}>
                                <Card sx={{ display: 'flex', height: '100%', flexDirection: 'column' }}>
                                    {/* Здесь можно добавить компонент CardMedia для изображения */}
                                    <Box 
                                        sx={{ 
                                            height: 140, 
                                            backgroundColor: '#f5f5f5', 
                                            display: 'flex', 
                                            justifyContent: 'center', 
                                            alignItems: 'center',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        {/* Если `imageUrl` существует */}
                                        {p.imageUrl ? (
                                            <img 
                                                src={p.imageUrl} 
                                                alt={p.name} 
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                            />
                                        ) : (
                                            <Typography variant="caption" color="text.secondary">
                                                Нет изображения
                                            </Typography>
                                        )}
                                    </Box>
                                    <CardContent sx={{ flexGrow: 1 }}>
                                        <Typography variant="h6" component="h3">
                                            {p.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {p.description}
                                        </Typography>
                                        <Typography variant="h5" color="primary.main" sx={{ mt: 1 }}>
                                            {p.price} ₽
                                        </Typography>
                                    </CardContent>
                                    <CardActions>
                                        <Button 
                                            onClick={() => addToCart(p)} 
                                            variant="contained" 
                                            size="small" 
                                            startIcon={<AddShoppingCartIcon />}
                                            disabled={p.stock <= (cart.find(item => item.id === p.id)?.quantity || 0)} // Отключение, если товара нет в наличии
                                        >
                                            В корзину
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>

                {/* Правая колонка: Корзина */}
                <Grid item xs={12} md={4}>
                    <Typography variant="h4" gutterBottom>
                        Ваша корзина
                    </Typography>
                    
                    {cart.length === 0 ? (
                        <Alert severity="info">Корзина пуста. Добавьте товары из каталога.</Alert>
                    ) : (
                        <Box component={List} sx={{ bgcolor: 'background.paper', border: '1px solid #e0e0e0', borderRadius: 1, p: 0 }}>
                            {cart.map((item) => (
                                <React.Fragment key={item.id}>
                                    <ListItem 
                                        alignItems="flex-start" 
                                        secondaryAction={
                                            <IconButton edge="end" aria-label="delete" onClick={() => removeFromCart(item.id)}>
                                                <DeleteIcon />
                                            </IconButton>
                                        }
                                        sx={{ py: 2 }}
                                    >
                                        <Box sx={{ width: 60, height: 60, mr: 2, overflow: 'hidden', borderRadius: '4px' }}>
                                            {/* Изображение товара в корзине */}
                                            {item.imageUrl && (
                                                <img 
                                                    src={item.imageUrl} 
                                                    alt={item.name} 
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            )}
                                        </Box>
                                        <ListItemText
                                            primary={item.name}
                                            secondary={`Цена: ${item.price} ₽ | Сумма: ${(item.price * item.quantity).toFixed(2)} ₽`}
                                        />
                                        <TextField
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => changeQuantity(item.id, e.target.value)}
                                            inputProps={{ 
                                                min: "1", 
                                                max: item.stock || undefined, 
                                                style: { textAlign: 'center', padding: '8px' } 
                                            }}
                                            size="small"
                                            sx={{ width: '70px', ml: 2 }}
                                        />
                                    </ListItem>
                                    <Divider component="li" />
                                </React.Fragment>
                            ))}
                        </Box>
                    )}
                    
                    {cart.length > 0 && (
                        <Box sx={{ mt: 3, p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                Итого: {total.toFixed(2)} ₽
                            </Typography>
                            <Button variant="contained" color="success" fullWidth sx={{ mt: 2 }} 
                                // Логика перехода на страницу оформления заказа
                                onClick={() => console.log('Переход к оформлению заказа')}
                            >
                                Оформить заказ
                            </Button>
                        </Box>
                    )}
                </Grid>
            </Grid>
        </Container>
    );
}

export default CartPage;