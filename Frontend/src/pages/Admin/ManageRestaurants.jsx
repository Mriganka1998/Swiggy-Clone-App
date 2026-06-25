import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const ManageRestaurantsAdmin = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "", description: "", image: "", street: "", city: "",
    ownerName: "", ownerEmail: "", ownerPassword: ""
  });
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      const { data } = await axios.get("http://localhost:5000/api/restaurants/admin/all", config);
      setRestaurants(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddRestaurant = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      const payload = {
        name: formData.name,
        description: formData.description,
        image: formData.image,
        address: { street: formData.street, city: formData.city },
        ownerName: formData.ownerName,
        ownerEmail: formData.ownerEmail,
        ownerPassword: formData.ownerPassword
      };
      
      await axios.post("http://localhost:5000/api/restaurants/admin", payload, config);
      
      alert("Restaurant added successfully!");
      setShowForm(false);
      setFormData({
        name: "", description: "", image: "", street: "", city: "",
        ownerName: "", ownerEmail: "", ownerPassword: ""
      });
      fetchRestaurants();
    } catch (error) {
      alert("Failed to add restaurant: " + (error.response?.data?.error || error.message));
    }
  };

  const deleteRestaurant = async (id) => {
    if (!window.confirm("Are you sure you want to delete this restaurant?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      await axios.delete(`http://localhost:5000/api/restaurants/${id}`, config);
      fetchRestaurants();
    } catch (error) {
      alert("Failed to delete restaurant");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manage Restaurants</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gray-900 text-white px-4 py-2 rounded font-bold hover:bg-gray-800 transition"
        >
          {showForm ? "Close Form" : "Add New Restaurant"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border-t-4 border-gray-900">
          <h2 className="text-xl font-bold mb-6">Create Restaurant & Assign Owner</h2>
          <form onSubmit={handleAddRestaurant} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">Restaurant Details</h3>
              <input required type="text" placeholder="Restaurant Name" className="w-full border p-2 rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <textarea required placeholder="Description" className="w-full border p-2 rounded h-24" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              <input type="text" placeholder="Image URL (Optional)" className="w-full border p-2 rounded" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
              <div className="flex gap-4">
                <input required type="text" placeholder="Street" className="w-1/2 border p-2 rounded" value={formData.street} onChange={e => setFormData({...formData, street: e.target.value})} />
                <input required type="text" placeholder="City" className="w-1/2 border p-2 rounded" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">Owner Credentials</h3>
              <p className="text-xs text-gray-500 mb-2">If the email already exists, the restaurant will be assigned to that existing owner account. Otherwise, a new owner account will be created.</p>
              <input required type="text" placeholder="Owner Full Name" className="w-full border p-2 rounded" value={formData.ownerName} onChange={e => setFormData({...formData, ownerName: e.target.value})} />
              <input required type="email" placeholder="Owner Email Address" className="w-full border p-2 rounded" value={formData.ownerEmail} onChange={e => setFormData({...formData, ownerEmail: e.target.value})} />
              <input required type="password" placeholder="Assign Owner Password" className="w-full border p-2 rounded" value={formData.ownerPassword} onChange={e => setFormData({...formData, ownerPassword: e.target.value})} />
            </div>

            <div className="md:col-span-2 mt-4">
              <button type="submit" className="w-full bg-orange-600 text-white font-bold py-3 rounded-lg hover:bg-orange-700 transition">
                Create Restaurant
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
        {restaurants.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No restaurants added yet.</p>
        ) : (
          <ul className="divide-y">
            {restaurants.map(r => (
              <li key={r._id} className="py-4 flex justify-between items-center">
                <div>
                  <p className="font-bold text-lg">{r.name}</p>
                  <p className="text-sm text-gray-500">
                    Location: {r.address?.city} | Owner: <span className="font-semibold">{r.owner?.username || "Unknown"}</span> ({r.owner?.email || "N/A"})
                  </p>
                </div>
                <button 
                  onClick={() => deleteRestaurant(r._id)}
                  className="px-4 py-2 rounded text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ManageRestaurantsAdmin;
