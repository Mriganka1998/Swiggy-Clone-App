import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cartItems: JSON.parse(localStorage.getItem("cart")) || [],
  restaurantId: localStorage.getItem("cartRestaurant") || null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      // Enforce single restaurant per cart logic
      if (state.restaurantId && state.restaurantId !== item.restaurant) {
        // Clear cart if adding from a new restaurant (Swiggy logic)
        state.cartItems = [];
        state.restaurantId = item.restaurant;
      } else if (!state.restaurantId) {
        state.restaurantId = item.restaurant;
      }

      const existItem = state.cartItems.find((x) => x.foodItem === item.foodItem);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.foodItem === existItem.foodItem ? item : x
        );
      } else {
        state.cartItems = [...state.cartItems, item];
      }
      localStorage.setItem("cart", JSON.stringify(state.cartItems));
      localStorage.setItem("cartRestaurant", state.restaurantId);
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x.foodItem !== action.payload);
      if (state.cartItems.length === 0) {
        state.restaurantId = null;
      }
      localStorage.setItem("cart", JSON.stringify(state.cartItems));
      localStorage.setItem("cartRestaurant", state.restaurantId || "");
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.restaurantId = null;
      localStorage.removeItem("cart");
      localStorage.removeItem("cartRestaurant");
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
