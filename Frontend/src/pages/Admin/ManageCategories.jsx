import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/categories");
      setCategories(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      if (editId) {
        await axios.put(`http://localhost:5000/api/categories/${editId}`, { name }, config);
        setEditId(null);
      } else {
        await axios.post("http://localhost:5000/api/categories", { name }, config);
      }
      setName("");
      fetchCategories();
    } catch (error) {
      console.error("Save category error:", error);
      alert("Failed to save category: " + (error.response?.data?.error || error.message));
    }
  };

  const handleEdit = (category) => {
    setEditId(category._id);
    setName(category.name);
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      await axios.delete(`http://localhost:5000/api/categories/${id}`, config);
      fetchCategories();
    } catch (error) {
      alert("Failed to delete category");
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Manage Categories</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6 mb-8 border-t-4 border-gray-900">
        <h2 className="text-xl font-bold mb-4">{editId ? "Update Category" : "Add New Category"}</h2>
        <form onSubmit={handleSubmit} className="flex space-x-4">
          <input required type="text" placeholder="Category Name" className="border p-2 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-gray-900" value={name} onChange={e => setName(e.target.value)} />
          <button type="submit" className="bg-gray-900 text-white px-6 py-2 rounded font-bold hover:bg-gray-800 transition">
            {editId ? "Update Category" : "Add Category"}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setName(""); }} className="bg-gray-300 text-gray-800 px-4 py-2 rounded font-bold hover:bg-gray-400 transition">
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
        <ul className="divide-y">
          {categories.map(c => (
            <li key={c._id} className="py-4 flex justify-between items-center group">
              <p className="font-bold text-lg">{c.name}</p>
              <div className="space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(c)} className="text-blue-500 font-bold hover:text-blue-700 bg-blue-50 px-3 py-1 rounded">Edit</button>
                <button onClick={() => deleteCategory(c._id)} className="text-red-500 font-bold hover:text-red-700 bg-red-50 px-3 py-1 rounded">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ManageCategories;
