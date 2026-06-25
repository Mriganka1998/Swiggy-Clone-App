import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeFromCart, clearCart } from "../../store/cartSlice";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";

const Cart = () => {
  const { cartItems, restaurantId } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState({
    street: user?.address?.street || "",
    city: user?.address?.city || "",
  });

  const totalAmount = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!deliveryAddress.street || !deliveryAddress.city) {
      alert("Please provide a delivery address");
      return;
    }

    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      await axios.post(
        "http://localhost:5000/api/order",
        {
          restaurant: restaurantId,
          items: cartItems.map(item => ({
            foodItem: item.foodItem,
            name: item.name,
            quantity: item.quantity,
            price: item.price
          })),
          totalAmount,
          deliveryAddress,
          paymentMethod: "COD" // Simplified for this clone
        },
        config
      );

      dispatch(clearCart());
      navigate("/orders");
    } catch (error) {
      alert(error.response?.data?.error || "Checkout failed");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20 flex flex-col items-center">
        <div className="w-64 h-64 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <span className="text-6xl">🛒</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Your cart is empty</h2>
        <p className="text-gray-500 mt-2">You can go to home page to view more restaurants</p>
        <button onClick={() => navigate("/")} className="mt-6 bg-orange-600 text-white px-6 py-2 rounded font-medium hover:bg-orange-700">See Restaurants near you</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-8">
      {/* Cart Items List */}
      <div className="flex-1">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Secure Checkout</h2>
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.foodItem} className="flex justify-between items-center py-3 border-b last:border-0">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{item.name}</h4>
                  <p className="text-sm text-gray-500">₹{item.price} x {item.quantity}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="font-bold text-gray-800">₹{item.price * item.quantity}</span>
                  <button onClick={() => dispatch(removeFromCart(item.foodItem))} className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bill Details & Checkout */}
      <div className="w-full md:w-96">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Bill Details</h3>
          <div className="space-y-3 text-sm text-gray-600 border-b pb-4 mb-4">
            <div className="flex justify-between"><span>Item Total</span><span>₹{totalAmount}</span></div>
            <div className="flex justify-between"><span>Delivery Fee</span><span>₹40</span></div>
            <div className="flex justify-between"><span>Platform Fee</span><span>₹5</span></div>
          </div>
          <div className="flex justify-between font-bold text-lg text-gray-800 mb-6">
            <span>To Pay</span>
            <span>₹{totalAmount + 45}</span>
          </div>

          <div className="mb-6">
            <h4 className="font-semibold text-gray-800 mb-2">Delivery Address</h4>
            <input 
              type="text" 
              placeholder="Street Address" 
              value={deliveryAddress.street}
              onChange={(e) => setDeliveryAddress({...deliveryAddress, street: e.target.value})}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <input 
              type="text" 
              placeholder="City" 
              value={deliveryAddress.city}
              onChange={(e) => setDeliveryAddress({...deliveryAddress, city: e.target.value})}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>

          <button 
            onClick={handleCheckout}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-between items-center px-4"
          >
            <span>₹{totalAmount + 45}</span>
            <span>Place Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
