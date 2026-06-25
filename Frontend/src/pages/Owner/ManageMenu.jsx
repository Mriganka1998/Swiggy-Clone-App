import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const ManageMenu = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [editId, setEditId] = useState(null);
  const { user } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({ name: "", description: "", price: "", category: "", isVeg: true, image: "" });

  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const { data: resData } = await axios.get("http://localhost:5000/api/restaurants");
        const myRes = resData.find(r => r.owner._id === user._id || r.owner === user._id);
        if (myRes) {
          setRestaurantId(myRes._id);
          fetchMenu(myRes._id);
        }

        const { data: catData } = await axios.get("http://localhost:5000/api/categories");
        setCategories(catData);
        if (catData.length > 0) setFormData(prev => ({...prev, category: catData[0]._id}));
      } catch (error) {
        console.error(error);
      }
    };
    fetchInitData();
  }, [user]);

  const fetchMenu = async (id) => {
    const { data } = await axios.get(`http://localhost:5000/api/food/restaurant/${id}`);
    setItems(data);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!restaurantId) return alert("Please create your restaurant profile first");

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      if (editId) {
        await axios.put(`http://localhost:5000/api/food/${editId}`, formData, config);
        setEditId(null);
        alert("Item updated successfully!");
      } else {
        await axios.post("http://localhost:5000/api/food", formData, config);
        alert("Item added successfully!");
      }
      fetchMenu(restaurantId);
      setFormData({ name: "", description: "", price: "", category: categories.length ? categories[0]._id : "", isVeg: true, image: "" });
    } catch (error) {
      alert(error.response?.data?.error || "Error saving item");
    }
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category?._id || item.category || (categories.length ? categories[0]._id : ""),
      isVeg: item.isVeg,
      image: item.image || ""
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`http://localhost:5000/api/food/${id}`, config);
      fetchMenu(restaurantId);
    } catch (error) {
      alert("Failed to delete item");
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setFormData({ name: "", description: "", price: "", category: categories.length ? categories[0]._id : "", isVeg: true, image: "" });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Menu Management</h2>
      <div className={`bg-white p-6 rounded-xl shadow-sm mb-8 border-t-4 ${editId ? "border-blue-500" : "border-orange-500"}`}>
        <h3 className="text-lg font-semibold mb-4">{editId ? "Update Menu Item" : "Add New Item"}</h3>
        <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required type="text" placeholder="Item Name" className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          <input required type="number" placeholder="Price (₹)" className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
          <textarea required placeholder="Description" className="border p-2 rounded md:col-span-2 focus:outline-none focus:ring-2 focus:ring-orange-500" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
          <input type="text" placeholder="Image URL (Optional)" className="border p-2 rounded md:col-span-2 focus:outline-none focus:ring-2 focus:ring-orange-500" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
          <select className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded" checked={formData.isVeg} onChange={(e) => setFormData({...formData, isVeg: e.target.checked})} />
              <span className="font-medium text-gray-700">Is Vegetarian?</span>
            </label>
          </div>
          <div className="md:col-span-2 flex space-x-4">
            <button type="submit" className="bg-orange-600 text-white font-bold py-2 px-6 rounded hover:bg-orange-700 transition">
              {editId ? "Save Changes" : "Add Item"}
            </button>
            {editId && (
              <button type="button" onClick={cancelEdit} className="bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded hover:bg-gray-400 transition">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
        <h3 className="text-lg font-semibold mb-4">Current Menu</h3>
        {items.length === 0 ? <p className="text-gray-500">No items added yet.</p> : (
          <ul className="divide-y">
            {items.map(item => (
              <li key={item._id} className="py-4 flex justify-between items-center group">
                <div className="flex items-center space-x-4">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-md object-cover shadow-sm border border-gray-200" />
                  ) : (
                    <div className="w-16 h-16 rounded-md bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200 text-xs text-center">No Image</div>
                  )}
                  <div>
                    <h4 className="font-bold text-lg text-gray-800">{item.name} <span className={`text-xs ml-2 px-2 py-0.5 rounded-full ${item.isVeg ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{item.isVeg ? 'Veg' : 'Non-Veg'}</span></h4>
                    <p className="text-sm text-gray-500 font-medium">₹{item.price}</p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-1 max-w-md">{item.description}</p>
                  </div>
                </div>
                <div className="space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(item)} className="text-blue-600 font-bold hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded transition">Edit</button>
                  <button onClick={() => handleDelete(item._id)} className="text-red-600 font-bold hover:text-red-800 bg-red-50 hover:bg-red-100 px-4 py-2 rounded transition">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ManageMenu;
