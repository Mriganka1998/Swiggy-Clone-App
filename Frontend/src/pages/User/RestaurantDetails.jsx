import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../store/cartSlice";
import axios from "axios";
import { Star, Clock, Info } from "lucide-react";

const RestaurantDetails = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [resData, foodData] = await Promise.all([
          axios.get(`http://localhost:5000/api/restaurants/${id}`),
          axios.get(`http://localhost:5000/api/food/restaurant/${id}`)
        ]);
        setRestaurant(resData.data);
        setFoodItems(foodData.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleAddToCart = (food) => {
    if (!user) {
      alert("Please login to add items to cart");
      return;
    }
    dispatch(
      addToCart({
        foodItem: food._id,
        name: food.name,
        price: food.price,
        restaurant: id,
        quantity: 1,
      })
    );
  };

  if (loading) return <div className="text-center py-20 text-xl font-medium text-gray-500 animate-pulse">Loading menu...</div>;
  if (!restaurant) return <div className="text-center py-20 text-red-500 font-medium">Restaurant not found</div>;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Restaurant Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{restaurant.name}</h1>
          <p className="text-gray-500 mt-2">{restaurant.description}</p>
          <div className="flex items-center space-x-4 mt-4 text-sm text-gray-500 font-medium">
            <span className="flex items-center"><Star className="w-4 h-4 mr-1 text-green-500 fill-current" /> {restaurant.rating || "New"} Rating</span>
            <span>•</span>
            <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> 30-40 min</span>
          </div>
          <p className="text-gray-400 text-sm mt-2 flex items-center">
             <Info className="w-4 h-4 mr-1" /> {restaurant.address?.street}, {restaurant.address?.city}
          </p>
        </div>
      </div>

      {/* Menu Section */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">Recommended</h2>
      
      <div className="space-y-6">
        {foodItems.filter(item => item.isAvailable).map((item) => (
          <div key={item._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex justify-between items-center hover:shadow-md transition-shadow">
            <div className="flex-1 pr-6">
              <div className="flex items-center">
                <span className={`w-4 h-4 border flex items-center justify-center mr-2 rounded-sm ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                  <span className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></span>
                </span>
                <h3 className="text-lg font-bold text-gray-800">{item.name}</h3>
              </div>
              <p className="text-gray-900 font-semibold mt-1">₹{item.price}</p>
              <p className="text-gray-500 text-sm mt-2 line-clamp-2">{item.description}</p>
            </div>
            <div className="relative w-32 h-32 flex-shrink-0">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">No Image</div>
              )}
              <button 
                onClick={() => handleAddToCart(item)}
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white text-green-600 font-bold border border-gray-200 px-6 py-2 rounded-lg shadow-sm hover:shadow transition-all uppercase text-sm w-max"
              >
                Add
              </button>
            </div>
          </div>
        ))}
        {foodItems.length === 0 && (
          <p className="text-gray-500 text-center py-10 bg-gray-50 rounded-xl">No food items available for this restaurant.</p>
        )}
      </div>
    </div>
  );
};

export default RestaurantDetails;
