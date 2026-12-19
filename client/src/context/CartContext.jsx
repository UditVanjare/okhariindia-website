import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchPublicSettings } from '../api/settings.js';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'okhariindia_cart_v1';
const DEFAULT_FREE_SHIPPING_THRESHOLD = 99900; // ₹999 in paise
const DEFAULT_DELIVERY_CHARGE = 4000; // ₹40 in paise

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [shippingConfig, setShippingConfig] = useState({
    freeShippingEnabled: true,
    freeShippingThreshold: DEFAULT_FREE_SHIPPING_THRESHOLD,
    deliveryCharge: DEFAULT_DELIVERY_CHARGE,
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    fetchPublicSettings()
      .then((res) => {
        if (res?.data) {
          setShippingConfig({
            freeShippingEnabled: res.data.freeShippingEnabled !== false,
            freeShippingThreshold: res.data.freeShippingThreshold ?? DEFAULT_FREE_SHIPPING_THRESHOLD,
            deliveryCharge: res.data.deliveryCharge ?? DEFAULT_DELIVERY_CHARGE,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Error saving cart to local storage', e);
    }
  }, [items]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const addItem = (product, variant, qty = 1) => {
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.sku === variant.sku);
      if (existingIndex > -1) {
        // Move updated item to the very top so last added/modified is always first
        const updatedItem = { ...prevItems[existingIndex], qty: prevItems[existingIndex].qty + qty };
        const others = prevItems.filter((_, idx) => idx !== existingIndex);
        return [updatedItem, ...others];
      }

      const newItem = {
        productId: product._id,
        name: product.name,
        hindiName: product.hindiName || '',
        slug: product.slug,
        sku: variant.sku,
        variantLabel: variant.label,
        weightGrams: variant.weightGrams,
        price: variant.price, // in paise
        mrp: variant.mrp, // in paise
        stock: variant.stock,
        image: product.images?.[0]?.url || '',
        qty,
      };
      // Place newly added product at the top of the array
      return [newItem, ...prevItems];
    });

    showToast(`Added ${product.name} (${variant.label}) to cart!`);
  };

  const updateQty = (sku, newQty) => {
    if (newQty <= 0) {
      removeItem(sku);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) => (item.sku === sku ? { ...item, qty: newQty } : item))
    );
  };

  const removeItem = (sku) => {
    setItems((prevItems) => prevItems.filter((item) => item.sku !== sku));
  };

  const clearCart = () => {
    setItems([]);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  // Calculations
  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotalPaise = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeDeliveryEnabled = Boolean(shippingConfig.freeShippingEnabled);
  const isFreeDelivery = Boolean(freeDeliveryEnabled && subtotalPaise >= shippingConfig.freeShippingThreshold);
  const remainingForFreeDeliveryPaise = Math.max(0, shippingConfig.freeShippingThreshold - subtotalPaise);
  const freeShippingProgressPercent =
    shippingConfig.freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotalPaise / shippingConfig.freeShippingThreshold) * 100))
      : 100;
  const deliveryChargePaise = totalItems === 0 || isFreeDelivery ? 0 : shippingConfig.deliveryCharge;
  const totalPaise = subtotalPaise + deliveryChargePaise;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotalPaise,
        deliveryChargePaise,
        totalPaise,
        freeDeliveryEnabled,
        isFreeDelivery,
        freeShippingThresholdPaise: shippingConfig.freeShippingThreshold,
        remainingForFreeDeliveryPaise,
        freeShippingProgressPercent,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        toastMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

