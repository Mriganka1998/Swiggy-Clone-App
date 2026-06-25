import { Outlet, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import { Users, Store, ClipboardList, LogOut, LayoutDashboard, Tag } from "lucide-react";

const AdminLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-black/40">
      <aside className="w-64 bg-gray-900/90 backdrop-blur-md text-white shadow-xl">
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-tight text-white">Admin Hub</h2>
        </div>
        <nav className="mt-6">
          <Link to="/admin" className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800/80 hover:text-white transition-colors">
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>
          <Link to="/admin/users" className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800/80 hover:text-white transition-colors">
            <Users className="w-5 h-5 mr-3" /> Manage Users
          </Link>
          <Link to="/admin/restaurants" className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800/80 hover:text-white transition-colors">
            <Store className="w-5 h-5 mr-3" /> Restaurants
          </Link>
          <Link to="/admin/categories" className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800/80 hover:text-white transition-colors">
            <Tag className="w-5 h-5 mr-3" /> Categories
          </Link>
          <Link to="/admin/orders" className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800/80 hover:text-white transition-colors">
            <ClipboardList className="w-5 h-5 mr-3" /> All Orders
          </Link>
        </nav>
        <div className="absolute bottom-0 w-64 border-t border-gray-800/50">
          <button onClick={handleLogout} className="flex items-center w-full px-6 py-4 text-gray-300 hover:bg-gray-800/80 hover:text-white transition-colors">
            <LogOut className="w-5 h-5 mr-3" /> Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-8 bg-white/20 backdrop-blur-sm">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
