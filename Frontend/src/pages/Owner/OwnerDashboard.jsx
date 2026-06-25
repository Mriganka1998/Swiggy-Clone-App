import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { DollarSign, ShoppingBag, Utensils, Clock, CheckCircle, XCircle } from "lucide-react";

const OwnerDashboard = () => {
  const [stats, setStats] = useState({
    revenue: 0,
    totalOrders: 0,
    menuItems: 0,
    pending: 0,
    delivered: 0,
    cancelled: 0
  });

  const [orderData, setOrderData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        
        // Fetch owner's orders
        const { data: ordersData } = await axios.get("http://localhost:5000/api/order", config);
        
        // Fetch all restaurants and find owner's restaurant
        const { data: resData } = await axios.get("http://localhost:5000/api/restaurants");
        const myRes = resData.find(r => r.owner._id === user._id || r.owner === user._id);
        
        let menuItemsCount = 0;
        if (myRes) {
          const { data: menuData } = await axios.get(`http://localhost:5000/api/food/restaurant/${myRes._id}`);
          menuItemsCount = menuData.length;
        }

        let totalRev = 0;
        let pendingCnt = 0;
        let deliveredCnt = 0;
        let cancelledCnt = 0;

        ordersData.forEach(o => {
          if (o.status === "Delivered") {
            totalRev += o.totalAmount;
            deliveredCnt++;
          } else if (o.status === "Pending") {
            pendingCnt++;
          } else if (o.status === "Cancelled") {
            cancelledCnt++;
          }
        });

        setStats({
          revenue: totalRev,
          totalOrders: ordersData.length,
          menuItems: menuItemsCount,
          pending: pendingCnt,
          delivered: deliveredCnt,
          cancelled: cancelledCnt
        });

        // Mock data for charts since we don't have historical timeline data in the db
        const mockOrderTrend = [
          { name: "Jan", orders: 12 },
          { name: "Feb", orders: 19 },
          { name: "Mar", orders: 15 },
          { name: "Apr", orders: 22 },
          { name: "May", orders: Math.max(10, ordersData.length * 2) },
          { name: "Jun", orders: ordersData.length + 5 }
        ];
        
        const mockRevenueTrend = [
          { name: "Mon", revenue: 500 },
          { name: "Tue", revenue: 800 },
          { name: "Wed", revenue: 600 },
          { name: "Thu", revenue: 1200 },
          { name: "Fri", revenue: totalRev > 0 ? totalRev / 2 : 1500 },
          { name: "Sat", revenue: totalRev > 0 ? totalRev * 0.8 : 2200 },
          { name: "Sun", revenue: totalRev > 0 ? totalRev : 2500 }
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
    { title: "TOTAL ORDERS", value: stats.totalOrders, icon: ShoppingBag, color: "bg-blue-100 text-blue-700", border: "border-blue-500", shadow: "shadow-blue-100" },
    { title: "MENU ITEMS", value: stats.menuItems, icon: Utensils, color: "bg-yellow-100 text-yellow-700", border: "border-yellow-500", shadow: "shadow-yellow-100" },
    { title: "PENDING ORDERS", value: stats.pending, icon: Clock, color: "bg-purple-100 text-purple-700", border: "border-purple-500", shadow: "shadow-purple-100" },
    { title: "DELIVERED", value: stats.delivered, icon: CheckCircle, color: "bg-pink-100 text-pink-700", border: "border-pink-500", shadow: "shadow-pink-100" },
    { title: "CANCELLED", value: stats.cancelled, icon: XCircle, color: "bg-red-100 text-red-700", border: "border-red-500", shadow: "shadow-red-100" }
  ];

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="bg-gray-900 text-white p-6 rounded-xl shadow-lg mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Restaurant Analytics</h1>
          <p className="text-gray-400 mt-1">Monitor your restaurant's performance</p>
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
          <h3 className="text-lg font-bold text-gray-700 mb-6">Revenue Overview (Weekly)</h3>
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
          <h3 className="text-lg font-bold text-gray-700 mb-6">Order Activity (Monthly)</h3>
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

export default OwnerDashboard;
