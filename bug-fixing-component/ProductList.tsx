import React, { useState, useEffect } from 'react';
import './ProductList.css';

// Типы
interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

interface ProductListProps {
  initialProducts?: Product[];
}

const ProductList: React.FC<ProductListProps> = ({ initialProducts = [] }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: '' });
  const [error, setError] = useState<string | null>(null);

  // Загрузка из localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('products');
      if (saved) {
        const parsed = JSON.parse(saved);
        setProducts(parsed);
      }
    } catch (err) {
      setError('Ошибка загрузки данных');
    }
  }, []);

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  // Получение уникальных категорий
  const categories = products.map(p => p.category).filter((cat, index, arr) => arr.indexOf(cat) === index);

  // Фильтрация и сортировка продуктов
  const filteredAndSortedProducts = products
    .filter(product => filterCategory === 'all' || product.category === filterCategory)
    .sort((a, b) => {
      return sortOrder === 'asc' ? a.price - b.price : b.price - a.price;
    });

  // Общая стоимость
  const totalPrice = filteredAndSortedProducts.reduce((sum, product) => sum + product.price, 0);

  // Добавление продукта
  const handleAddProduct = () => {
    if (!newProduct.name.trim() || !newProduct.price || !newProduct.category) {
      setError('Заполните все поля');
      return;
    }

    const price = parseFloat(newProduct.price);
    if (isNaN(price) || price <= 0) {
      setError('Цена должна быть положительным числом');
      return;
    }

    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    
    const product: Product = {
      id: newId,
      name: newProduct.name.trim(),
      price: price,
      category: newProduct.category,
    };

    setProducts([...products, product]);
    setNewProduct({ name: '', price: '', category: '' });
    setError(null);
  };

  // Удаление продукта
  const handleDeleteProduct = (id: number) => {
    setProducts(products.filter(p => p.id !== id));
  };

  // Обработка изменения фильтра
  const handleFilterChange = (category: string) => {
    setFilterCategory(category);
  };

  // Подписка на изменения localStorage от других вкладок
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'products' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setProducts(parsed);
        } catch (err) {
          setError(err.message);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
  }, []);

  // Логирование изменений
  useEffect(() => {
    console.log('Продукты изменены:', products);
    console.log('Фильтр:', filterCategory);
    console.log('Сортировка:', sortOrder);
  }, [products, filterCategory, sortOrder]);

  // Обработка Enter в форме
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddProduct();
    }
  };

  return (
    <div className="product-list">
      <h2>Список продуктов</h2>

      {error && (
        <div className="error" onClick={() => setError(null)}>
          {error} (кликните, чтобы закрыть)
        </div>
      )}

      {/* Форма добавления */}
      <div className="add-product-form">
        <input
          type="text"
          placeholder="Название"
          value={newProduct.name}
          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
          onKeyPress={handleKeyPress}
        />
        <input
          type="number"
          placeholder="Цена"
          value={newProduct.price}
          onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
          onKeyPress={handleKeyPress}
        />
        <select
          value={newProduct.category}
          onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
        >
          <option value="">Выберите категорию</option>
          {categories.map((cat, index) => (
            <option key={index} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button onClick={handleAddProduct}>Добавить</button>
      </div>

      {/* Фильтры и сортировка */}
      <div className="controls">
        <div className="filter">
          <label>Категория: </label>
          <select value={filterCategory} onChange={(e) => handleFilterChange(e.target.value)}>
            <option value="all">Все</option>
            {categories.map((cat, index) => (
              <option key={index} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="sort">
          <label>Сортировка: </label>
          <button onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
            {sortOrder === 'asc' ? '↑ По возрастанию' : '↓ По убыванию'}
          </button>
        </div>
      </div>

      {/* Список продуктов */}
      <div className="products">
        {filteredAndSortedProducts.length === 0 ? (
          <div className="empty">Нет продуктов</div>
        ) : (
          filteredAndSortedProducts.map((product, index) => (
            <div key={index} className="product-item">
              <span className="product-name">{product.name}</span>
              <span className="product-category">{product.category}</span>
              <span className="product-price">{product.price} ₽</span>
              <button onClick={() => handleDeleteProduct(product.id)}>Удалить</button>
            </div>
          ))
        )}
      </div>

      {/* Общая стоимость */}
      <div className="total">
        Общая стоимость: <strong>{totalPrice.toFixed(2)} ₽</strong>
      </div>
    </div>
  );
};

export default ProductList;

