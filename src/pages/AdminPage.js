import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Grid,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

export default function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    imageUrl: "",
    stock: ""
  });

  useEffect(() => {
    axios.get("http://localhost:5000/orders").then((res) => setOrders(res.data));
    axios.get("http://localhost:5000/products").then((res) => setProducts(res.data));
  }, []);

  const updateOrderStatus = (id, status) => {
    axios.patch(`http://localhost:5000/orders/${id}`, { status })
      .then(() => {
        setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
      });
  };

  const deleteProduct = (id) => {
    axios.delete(`http://localhost:5000/products/${id}`)
      .then(() => setProducts(products.filter(p => p.id !== id)));
  };

  const addProduct = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/products", newProduct)
      .then((res) => {
        setProducts([...products, res.data]);
        setNewProduct({ name: "", description: "", price: "", category: "", imageUrl: "", stock: "" });
      });
  };

  const saveEditedProduct = (e) => {
    e.preventDefault();
    axios.put(`http://localhost:5000/products/${editingProduct.id}`, editingProduct)
      .then((res) => {
        setProducts(products.map(p => p.id === res.data.id ? res.data : p));
        setEditingProduct(null);
      });
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Админ-панель
      </Typography>

      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Список заказов
        </Typography>
        {orders.length === 0 ? (
          <Typography variant="body1">Нет заказов</Typography>
        ) : (
          <Grid container spacing={3}>
            {orders.map(order => (
              <Grid item xs={12} md={6} key={order.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h5" gutterBottom>
                      Заказ №{order.id}
                    </Typography>
                    <List disablePadding>
                      <ListItem disablePadding>
                        <ListItemText primary="Имя:" secondary={order.customerName} />
                      </ListItem>
                      <ListItem disablePadding>
                        <ListItemText primary="Телефон:" secondary={order.phone} />
                      </ListItem>
                      <ListItem disablePadding>
                        <ListItemText primary="Адрес:" secondary={order.address} />
                      </ListItem>
                      <ListItem disablePadding>
                        <ListItemText primary="Email:" secondary={order.email} />
                      </ListItem>
                      <ListItem disablePadding>
                        <ListItemText
                          primary="Статус:"
                          secondary={
                            <FormControl size="small" sx={{ minWidth: 120 }}>
                              <InputLabel id={`status-label-${order.id}`}>Статус</InputLabel>
                              <Select
                                labelId={`status-label-${order.id}`}
                                label="Статус"
                                value={order.status || "Новый"}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              >
                                <MenuItem value="Новый">Новый</MenuItem>
                                <MenuItem value="В обработке">В обработке</MenuItem>
                                <MenuItem value="Отправлен">Отправлен</MenuItem>
                                <MenuItem value="Доставлен">Доставлен</MenuItem>
                              </Select>
                            </FormControl>
                          }
                        />
                      </ListItem>
                    </List>
                    <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
                      Товары:
                    </Typography>
                    <List disablePadding>
                      {order.items.map((i, index) => (
                        <ListItem key={index} disablePadding>
                          <ListItemText primary={`${i.name} × ${i.quantity} = ${i.price * i.quantity} ₽`} />
                        </ListItem>
                      ))}
                    </List>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      Итого: {order.totalPrice} ₽
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      <Box>
        <Typography variant="h4" component="h2" gutterBottom>
          Управление товарами
        </Typography>

        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Название</TableCell>
                <TableCell>Описание</TableCell>
                <TableCell>Цена</TableCell>
                <TableCell>Остаток</TableCell>
                <TableCell>Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map(p => (
                <TableRow key={p.id}>
                  {editingProduct?.id === p.id ? (
                    <>
                      <TableCell colSpan={5}>
                        <form onSubmit={saveEditedProduct} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <TextField label="Название" value={editingProduct.name} onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })} />
                          <TextField label="Описание" value={editingProduct.description} onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })} />
                          <TextField type="number" label="Цена" value={editingProduct.price} onChange={e => setEditingProduct({ ...editingProduct, price: e.target.value })} />
                          <TextField label="Категория" value={editingProduct.category} onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })} />
                          <TextField label="URL изображения" value={editingProduct.imageUrl} onChange={e => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })} />
                          <TextField type="number" label="Остаток" value={editingProduct.stock} onChange={e => setEditingProduct({ ...editingProduct, stock: e.target.value })} />
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button type="submit" variant="contained">Сохранить</Button>
                            <Button type="button" variant="outlined" onClick={() => setEditingProduct(null)}>Отмена</Button>
                          </Box>
                        </form>
                      </TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>{p.description}</TableCell>
                      <TableCell>{p.price} ₽</TableCell>
                      <TableCell>{p.stock}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => setEditingProduct(p)} color="primary">
                          <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => deleteProduct(p.id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography variant="h5" component="h3" gutterBottom>
          Добавить новый товар
        </Typography>
        <Paper sx={{ p: 2 }}>
          <form onSubmit={addProduct} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <TextField label="Название" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} required />
            <TextField label="Описание" value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} required />
            <TextField type="number" label="Цена" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} required />
            <TextField label="Категория" value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} />
            <TextField label="URL изображения" value={newProduct.imageUrl} onChange={e => setNewProduct({ ...newProduct, imageUrl: e.target.value })} />
            <TextField type="number" label="Остаток" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
            <Button type="submit" variant="contained">Добавить</Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
}