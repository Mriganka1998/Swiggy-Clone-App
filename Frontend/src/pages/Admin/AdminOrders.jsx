import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      const { data } = await axios.get("http://localhost:5000/api/order", config);
      setOrders(data);
    } catch (error) {
      console.error(error);
    }
  };

  const confirmOrder = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      await axios.put(`http://localhost:5000/api/order/${id}`, { status: 'Order booked successfully' }, config);
      fetchOrders();
    } catch (error) {
      alert("Failed to confirm order");
    }
  };

  const deleteOrder = async (id) => {
    if(!window.confirm("Are you sure you want to completely delete this order?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      await axios.delete(`http://localhost:5000/api/order/${id}`, config);
      fetchOrders();
    } catch (error) {
      alert("Failed to delete order");
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">All Platform Orders</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Restaurant</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order._id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order._id.substring(order._id.length - 6).toUpperCase()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.restaurant?.name || "Deleted"}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.user?.username}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">₹{order.totalAmount}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' : order.status === 'Order booked successfully' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                  {order.status === 'Pending' && (
                    <button onClick={() => confirmOrder(order._id)} className="text-blue-600 hover:text-blue-900 font-bold">Confirm Food</button>
                  )}
                  <button onClick={() => deleteOrder(order._id)} className="text-red-600 hover:text-red-900 font-bold">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
