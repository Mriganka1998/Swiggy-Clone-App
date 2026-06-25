import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { Clock, CheckCircle, Package, XCircle } from "lucide-react";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get("http://localhost:5000/api/order", config);
      setOrders(data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch orders", error);
      setLoading(false);
    }
  };

  const cancelOrder = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`http://localhost:5000/api/order/${id}`, config);
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to cancel order");
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 animate-pulse">Loading orders...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Your Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-xl border border-gray-100 shadow-sm text-gray-500">
          No orders found.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-start mb-4 border-b pb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={order.restaurant?.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=50&q=80"} alt={order.restaurant?.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{order.restaurant?.name || "Unknown Restaurant"}</h3>
                    <p className="text-sm text-gray-500">{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</p>
                    <p className="text-xs text-gray-400 mt-1">ORDER #{order._id.substring(order._id.length - 8).toUpperCase()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 justify-end">
                    {order.status === "Delivered" && <CheckCircle className="w-5 h-5 text-green-500" />}
                    {order.status === "Cancelled" && <XCircle className="w-5 h-5 text-red-500" />}
                    {["Pending", "Preparing", "Out for delivery"].includes(order.status) && <Package className="w-5 h-5 text-orange-500" />}
                    <span className={`font-semibold ${order.status === 'Delivered' ? 'text-green-600' : order.status === 'Cancelled' ? 'text-red-600' : 'text-orange-600'}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-gray-900 font-bold mt-2">₹{order.totalAmount}</p>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                {order.items.map((item, idx) => (
                  <p key={idx} className="text-sm text-gray-600">
                    {item.quantity} x {item.name}
                  </p>
                ))}
              </div>

              {order.status === "Pending" && (
                <div className="flex justify-end pt-4 border-t border-dashed">
                  <button onClick={() => cancelOrder(order._id)} className="text-red-600 font-medium hover:text-red-800 text-sm">
                    Cancel Order
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
