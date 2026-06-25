import { Outlet, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import { ShoppingCart, User, LogOut } from "lucide-react";

const UserLayout = () => {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="min-h-screen font-sans bg-black/40">
      <nav className="bg-white/90 backdrop-blur-md shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center">
              <Link to="/" className="flex-shrink-0 flex items-center">
                <span className="text-3xl font-extrabold text-orange-500 tracking-tight">SwiggyClone</span>
              </Link>
            </div>
            <div className="flex items-center space-x-8">
              <Link to="/" className="text-gray-700 hover:text-orange-500 font-medium font-medium transition-colors">Home</Link>
              
              {user && user.role === "user" && (
                <>
                  <Link to="/orders" className="text-gray-700 hover:text-orange-500 font-medium transition-colors">Orders</Link>
                  <Link to="/cart" className="relative text-gray-700 hover:text-orange-500 transition-colors">
                    <ShoppingCart className="w-6 h-6" />
                    {cartItems.length > 0 && (
                      <span className="absolute -top-2 -right-2 bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                        {cartItems.length}
                      </span>
                    )}
                  </Link>
                </>
              )}

              {user ? (
                <div className="flex items-center space-x-4">
                  <span className="text-gray-800 font-semibold flex items-center"><User className="w-4 h-4 mr-1"/> {user.username}</span>
                  <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                  {user.role === 'admin' && <Link to="/admin" className="text-sm bg-gray-800 text-white px-3 py-1 rounded">Admin</Link>}
                  {user.role === 'owner' && <Link to="/owner" className="text-sm bg-orange-600 text-white px-3 py-1 rounded">Dashboard</Link>}
                </div>
              ) : (
                <div className="flex space-x-4">
                  <Link to="/login" className="text-gray-700 hover:text-orange-500 font-medium flex items-center">Login</Link>
                  <Link to="/register" className="bg-black text-white px-5 py-2 rounded hover:bg-gray-800 transition-colors font-medium">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default UserLayout;
