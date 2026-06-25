import { Outlet, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import { Store, UtensilsCrossed, ClipboardList, LogOut, LayoutDashboard } from "lucide-react";

const OwnerLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-black/40">
      <aside className="w-64 bg-orange-600/90 backdrop-blur-md text-white shadow-xl">
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-tight">Partner Panel</h2>
        </div>
        <nav className="mt-6">
          <Link to="/owner" className="flex items-center px-6 py-3 text-white hover:bg-orange-700/80 transition-colors">
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>
          <Link to="/owner/restaurant" className="flex items-center px-6 py-3 text-white hover:bg-orange-700/80 transition-colors">
            <Store className="w-5 h-5 mr-3" /> Restaurant Profile
          </Link>
          <Link to="/owner/menu" className="flex items-center px-6 py-3 text-white hover:bg-orange-700/80 transition-colors">
            <UtensilsCrossed className="w-5 h-5 mr-3" /> Menu Items
          </Link>
          <Link to="/owner/orders" className="flex items-center px-6 py-3 text-white hover:bg-orange-700/80 transition-colors">
            <ClipboardList className="w-5 h-5 mr-3" /> Live Orders
          </Link>
        </nav>
        <div className="absolute bottom-0 w-64 border-t border-orange-500/50">
          <button onClick={handleLogout} className="flex items-center w-full px-6 py-4 text-white hover:bg-orange-700/80 transition-colors">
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

export default OwnerLayout;
