import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const ManageRestaurant = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "", image: "", street: "", city: "" });
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        // Find if this owner has a restaurant
        const { data } = await axios.get("http://localhost:5000/api/restaurants");
        const myRes = data.find(r => r.owner._id === user._id || r.owner === user._id);
        if (myRes) {
          setRestaurant(myRes);
          setFormData({
            name: myRes.name,
            description: myRes.description,
            image: myRes.image || "",
            street: myRes.address?.street || "",
            city: myRes.address?.city || ""
          });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchRestaurant();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const payload = {
        name: formData.name,
        description: formData.description,
        image: formData.image,
        address: { street: formData.street, city: formData.city }
      };

      if (restaurant) {
        await axios.put(`http://localhost:5000/api/restaurants/${restaurant._id}`, payload, config);
        alert("Restaurant updated!");
      } else {
        const { data } = await axios.post("http://localhost:5000/api/restaurants", payload, config);
        setRestaurant(data);
        alert("Restaurant created!");
      }
    } catch (error) {
      alert(error.response?.data?.error || "Error saving restaurant");
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{restaurant ? "Update Profile" : "Create Restaurant"}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Name</label>
          <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500" rows="3" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Image URL</label>
          <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Street Address</label>
            <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500" value={formData.street} onChange={(e) => setFormData({...formData, street: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">City</label>
            <input required type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
          </div>
        </div>
        <button type="submit" className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500">
          Save Details
        </button>
      </form>
    </div>
  );
};

export default ManageRestaurant;
