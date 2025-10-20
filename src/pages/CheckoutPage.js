import React, { useState } from "react";
import axios from "axios";
import { 
  Container, 
  Typography, 
  Box, 
  TextField, 
  Button, 
  CircularProgress,
  Alert,
  Paper,
  Divider
} from '@mui/material';

// Условный тип для элемента корзины
// interface CartItem {
//   id: number;
//   name: string;
//   price: number;
//   quantity: number;
// }

// Предполагаем, что calculateTotalPrice: (items: CartItem[]) => number

export default function CheckoutPage({ cartItems = [], calculateTotalPrice = () => 0 }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  
  // Состояния для управления UI
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const totalPrice = calculateTotalPrice(cartItems);

  const handleSubmit = (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const orderData = {
      customerName: name,
      address,
      phone,
      email,
      items: cartItems,
      totalPrice: totalPrice,
    };

    axios.post("http://localhost:5000/orders", orderData)
      .then((response) => {
        setSuccess(true);
        console.log("Order submitted:", response.data);
        // Здесь можно добавить логику для очистки корзины
      })
      .catch((err) => {
        setError("Ошибка при отправке заказа. Пожалуйста, проверьте данные.");
        console.error("Error submitting order:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Проверка на пустую корзину
  if (cartItems.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Оформление заказа
        </Typography>
        <Alert severity="warning">
          Ваша корзина пуста. Невозможно оформить заказ.
        </Alert>
        {/* Здесь можно добавить ссылку на страницу с продуктами */}
      </Container>
    );
  }

  // Сообщение об успешном заказе
  if (success) {
    return (
      <Container maxWidth="sm" sx={{ mt: 6, textAlign: 'center' }}>
        <Typography variant="h3" color="success.main" gutterBottom>
          🎉 Заказ успешно оформлен!
        </Typography>
        <Typography variant="h6">
          Спасибо за покупку. Мы свяжемся с вами в ближайшее время.
        </Typography>
        {/* Можно добавить кнопку "Вернуться к покупкам" */}
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom align="center">
        Оформление заказа
      </Typography>
      <Paper elevation={3} sx={{ p: { xs: 2, md: 4 }, mt: 3 }}>
        
        {/* Блок с деталями заказа */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            Ваш заказ
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Количество товаров: {cartItems.length}
          </Typography>
          <Typography variant="h4" component="p" color="primary.main" sx={{ mt: 1, fontWeight: 'bold' }}>
            Итого: ${totalPrice.toFixed(2)}
          </Typography>
        </Box>
        
        <Divider sx={{ mb: 4 }} />

        {/* Форма */}
        <Typography variant="h5" gutterBottom>
            Контактная информация и доставка
        </Typography>
        
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gap: 3 }}>
            <TextField 
              label="Имя и Фамилия" 
              fullWidth 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              variant="outlined"
            />
            <TextField 
              label="Адрес доставки" 
              fullWidth 
              value={address} 
              onChange={(e) => setAddress(e.target.value)} 
              required 
              variant="outlined"
              multiline // Позволяет вводить длинный адрес
              rows={2}
            />
            <TextField 
              label="Телефон" 
              fullWidth 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              required 
              variant="outlined"
              type="tel"
            />
            <TextField 
              label="Email" 
              fullWidth 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              variant="outlined"
              type="email"
            />
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 3 }}>
              {error}
            </Alert>
          )}

          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            size="large"
            fullWidth
            sx={{ mt: 4, py: 1.5 }}
            disabled={loading || totalPrice === 0}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {loading ? "Отправка..." : `Оплатить и оформить заказ ($${totalPrice.toFixed(2)})`}
          </Button>
        </form>
      </Paper>
    </Container>
  );
}