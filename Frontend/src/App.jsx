import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// Layouts
import UserLayout from "./layouts/UserLayout";
import OwnerLayout from "./layouts/OwnerLayout";
import AdminLayout from "./layouts/AdminLayout";

// Auth
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

// User Pages
import Home from "./pages/User/Home";
import RestaurantDetails from "./pages/User/RestaurantDetails";
import Cart from "./pages/User/Cart";
import Orders from "./pages/User/Orders";

// Owner Pages
import OwnerDashboard from "./pages/Owner/OwnerDashboard";
import ManageRestaurant from "./pages/Owner/ManageRestaurant";
import ManageMenu from "./pages/Owner/ManageMenu";
import OwnerOrders from "./pages/Owner/OwnerOrders";

// Admin Pages
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ManageUsers from "./pages/Admin/ManageUsers";
import ManageRestaurantsAdmin from "./pages/Admin/ManageRestaurants";
import AdminOrders from "./pages/Admin/AdminOrders";
import ManageCategories from "./pages/Admin/ManageCategories";

const PrivateRoute = ({ children, roles }) => {
  const { user } = useSelector((state) => state.auth);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User Routes (Public & Private) */}
        <Route path="/" element={<UserLayout />}>
          <Route index element={<Home />} />
          <Route path="restaurant/:id" element={<RestaurantDetails />} />
          <Route path="cart" element={<PrivateRoute roles={["user"]}><Cart /></PrivateRoute>} />
          <Route path="orders" element={<PrivateRoute roles={["user"]}><Orders /></PrivateRoute>} />
        </Route>

        {/* Owner Routes */}
        <Route path="/owner" element={<PrivateRoute roles={["owner"]}><OwnerLayout /></PrivateRoute>}>
          <Route index element={<OwnerDashboard />} />
          <Route path="restaurant" element={<ManageRestaurant />} />
          <Route path="menu" element={<ManageMenu />} />
          <Route path="orders" element={<OwnerOrders />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<PrivateRoute roles={["admin"]}><AdminLayout /></PrivateRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="restaurants" element={<ManageRestaurantsAdmin />} />
          <Route path="categories" element={<ManageCategories />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
