import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { DollarSign, Users, Store, ShoppingBag, Clock, CheckCircle } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    restaurants: 0,
    orders: 0,
    revenue: 0,
    pending: 0,
    delivered: 0
  });

  const [orderData, setOrderData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
        
        const [usersRes, restRes, ordersRes] = await Promise.all([
          axios.get("http://localhost:5000/api/auth/users", config),
          axios.get("http://localhost:5000/api/restaurants/admin/all", config),
          axios.get("http://localhost:5000/api/order", config)
        ]);

        const usersCount = usersRes.data.length;
        const restCount = restRes.data.length;
        const ordersList = ordersRes.data;

        let totalRev = 0;
        let pendingCnt = 0;
        let deliveredCnt = 0;

        ordersList.forEach(o => {
          if (o.status === "Delivered") {
            totalRev += o.totalAmount;
            deliveredCnt++;
          } else if (o.status === "Pending") {
            pendingCnt++;
          }
        });

        setStats({
          users: usersCount,
          restaurants: restCount,
          orders: ordersList.length,
          revenue: totalRev,
          pending: pendingCnt,
          delivered: deliveredCnt
        });

        // Mock data for charts since we don't have historical data in a fresh DB
        const mockOrderTrend = [
          { name: "Jan", orders: 40 },
          { name: "Feb", orders: 30 },
          { name: "Mar", orders: 45 },
          { name: "Apr", orders: Math.max(10, ordersList.length * 2) },
          { name: "May", orders: Math.max(20, ordersList.length * 3) },
          { name: "Jun", orders: ordersList.length + 15 }
        ];
        
        const mockRevenueTrend = [
          { name: "Mon", revenue: 1200 },
          { name: "Tue", revenue: 1900 },
          { name: "Wed", revenue: 1500 },
          { name: "Thu", revenue: 2200 },
          { name: "Fri", revenue: totalRev > 0 ? totalRev / 2 : 2500 },
          { name: "Sat", revenue: totalRev > 0 ? totalRev : 3200 },
          { name: "Sun", revenue: totalRev > 0 ? totalRev * 1.5 : 4000 }
        ];

        setOrderData(mockOrderTrend);
        setRevenueData(mockRevenueTrend);

      } catch (error) {
        console.error("Dashboard fetch error", error);
      }
    };
    fetchAllData();
  }, [user]);

  const cards = [
    { title: "TOTAL REVENUE", value: `₹${stats.revenue}`, icon: DollarSign, color: "bg-green-100 text-green-700", border: "border-green-500", shadow: "shadow-green-100" },
    { title: "TOTAL USERS", value: stats.users, icon: Users, color: "bg-pink-100 text-pink-700", border: "border-pink-500", shadow: "shadow-pink-100" },
    { title: "TOTAL RESTAURANTS", value: stats.restaurants, icon: Store, color: "bg-yellow-100 text-yellow-700", border: "border-yellow-500", shadow: "shadow-yellow-100" },
    { title: "TOTAL ORDERS", value: stats.orders, icon: ShoppingBag, color: "bg-blue-100 text-blue-700", border: "border-blue-500", shadow: "shadow-blue-100" },
    { title: "PENDING ORDERS", value: stats.pending, icon: Clock, color: "bg-purple-100 text-purple-700", border: "border-purple-500", shadow: "shadow-purple-100" },
    { title: "DELIVERED", value: stats.delivered, icon: CheckCircle, color: "bg-red-100 text-red-700", border: "border-red-500", shadow: "shadow-red-100" }
  ];

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="bg-gray-900 text-white p-6 rounded-xl shadow-lg mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Analytics Overview</h1>
          <p className="text-gray-400 mt-1">Welcome back to the admin control panel</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {cards.map((card, idx) => (
          <div key={idx} className={`bg-white rounded-xl p-6 flex items-center shadow-md border-b-4 ${card.border} hover:shadow-lg transition-shadow duration-300`}>
            <div className={`p-4 rounded-full ${card.color} mr-5`}>
              <card.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{card.title}</p>
              <h3 className="text-3xl font-extrabold text-gray-800 mt-1">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-700 mb-6">Revenue Trend (Weekly)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <RechartsTooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-700 mb-6">Order Growth (Monthly)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={orderData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                <Line type="monotone" dataKey="orders" stroke="#3B82F6" strokeWidth={4} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 8}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
