import React, { useEffect, useState } from "react";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://dummyjson.com/products")
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.products.slice(0, 15));
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const addToCart = (product) => {
    setCart((prevCart) => {
      const quantity = prevCart[product.id]?.qty || 0;

      if (quantity + 1 > product.stock) {
        return prevCart;
      }

      return {
        ...prevCart,
        [product.id]: {
          product: product,
          qty: quantity + 1
        }
      };
    });
  };

  const updateQuantity = (id, change) => {
    setCart((prevCart) => {
      const item = prevCart[id];
      if (!item) return prevCart;

      const newQty = item.qty + change;

      if (newQty <= 0) {
        const updatedCart = { ...prevCart };
        delete updatedCart[id];
        return updatedCart;
      }

      if (newQty > item.product.stock) {
        return prevCart;
      }

      return {
        ...prevCart,
        [id]: { ...item, qty: newQty }
      };
    });
  };

  let totalItems = 0;
  let totalPrice = 0;

  Object.values(cart).forEach((item) => {
    totalItems += item.qty;
    totalPrice += item.qty * item.product.price;
  });

  if (loading) {
    return <p style={{ padding: 20 }}>Loading products...</p>;
  }

  return (
    <div style={styles.container}>
      <h2>Mini E-Commerce App</h2>

      <div style={styles.grid}>
        {products.map((product) => (
          <div key={product.id} style={styles.card}>
            <h4>{product.title}</h4>
            <p>Price: ₹{product.price}</p>
            <p>Category: {product.category}</p>
            <p
              style={{
                color: product.stock > 0 ? "green" : "red",
                fontWeight: "bold"
              }}
            >
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </p>
            <button
              disabled={product.stock === 0}
              onClick={() => addToCart(product)}
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 30 }}>Cart</h3>

      {totalItems === 0 && <p>Cart is empty</p>}

      {Object.values(cart).map((item) => (
        <div key={item.product.id} style={styles.cartRow}>
          <span>{item.product.title}</span>
          <button onClick={() => updateQuantity(item.product.id, -1)}>-</button>
          <span>{item.qty}</span>
          <button onClick={() => updateQuantity(item.product.id, 1)}>+</button>
        </div>
      ))}

      <p><strong>Total Items:</strong> {totalItems}</p>
      <p><strong>Total Price:</strong> ₹{totalPrice.toFixed(2)}</p>
    </div>
  );
}

const styles = {
  container: {
    padding: 20,
    fontFamily: "Arial"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: 16
  },
  card: {
    border: "1px solid #ccc",
    padding: 12,
    borderRadius: 6
  },
  cartRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    marginBottom: 8
  }
};

export default App;
