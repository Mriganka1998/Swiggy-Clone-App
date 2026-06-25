import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Star, Clock } from "lucide-react";

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/restaurants");
        setRestaurants(data);
        setFilteredRestaurants(data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch restaurants");
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setFilteredRestaurants(restaurants);
      return;
    }
    const lower = searchTerm.toLowerCase();
    const filtered = restaurants.filter(r => 
      r.name.toLowerCase().includes(lower) || 
      (r.description && r.description.toLowerCase().includes(lower)) ||
      (r.address?.city && r.address.city.toLowerCase().includes(lower))
    );
    setFilteredRestaurants(filtered);
  };

  if (loading) return <div className="text-center py-20 text-xl text-gray-600 font-medium animate-pulse">Loading restaurants...</div>;
  if (error) return <div className="text-center py-20 text-red-500 font-medium">{error}</div>;

  return (
    <div className="min-h-screen pb-10 px-4 pt-8">
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 mb-4 tracking-tight drop-shadow-sm">
            Top restaurant chains in your area
          </h1>
          <form onSubmit={handleSearch} className="mt-8 mx-auto flex bg-white p-2 rounded-full shadow-lg w-full max-w-xl border border-gray-200">
            <input 
              type="text" 
              placeholder="Search for restaurant, cuisine or city" 
              className="flex-1 px-4 py-2 outline-none rounded-l-full bg-transparent text-gray-700" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-full font-bold transition-colors">Search</button>
          </form>
        </div>

        {filteredRestaurants.length === 0 ? (
          <p className="text-gray-500 text-lg text-center">No restaurants matched your search.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredRestaurants.map((restaurant) => (
              <Link to={`/restaurant/${restaurant._id}`} key={restaurant._id} className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 bg-white">
                  <img
                    src={restaurant.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80"}
                    alt={restaurant.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-white truncate drop-shadow-md">{restaurant.name}</h3>
                  </div>
                </div>
                <div className="mt-3 px-2 bg-white/60 backdrop-blur-sm rounded-lg p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-green-700 font-bold bg-green-100 px-2 py-0.5 rounded text-sm shadow-sm">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      {restaurant.rating || "New"}
                    </div>
                    <div className="flex items-center text-gray-700 text-sm font-medium">
                      <Clock className="w-4 h-4 mr-1" />
                      30-40 min
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mt-2 line-clamp-1 font-medium">{restaurant.description}</p>
                  <p className="text-gray-500 text-xs mt-1 truncate">{restaurant.address?.street}, {restaurant.address?.city}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
