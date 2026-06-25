import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } }; // using dummy secret key 'admin123' which we'll configure
      const { data } = await axios.get("http://localhost:5000/api/auth/users", config);
      setUsers(data);
    } catch (error) {
      console.error(error);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}`, 'x-secret-key': 'admin123' } };
      await axios.put(`http://localhost:5000/api/auth/users/${id}/toggle`, {}, config);
      fetchUsers();
    } catch (error) {
      alert("Failed to toggle status");
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Manage Users</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
        <ul className="divide-y">
          {users.map(u => (
            <li key={u._id} className="py-4 flex justify-between items-center">
              <div>
                <p className="font-bold">{u.username} ({u.role})</p>
                <p className="text-sm text-gray-500">{u.email}</p>
              </div>
              <button 
                onClick={() => toggleStatus(u._id)}
                className={`px-4 py-1 rounded text-sm font-bold text-white ${u.isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}
              >
                {u.isActive ? 'Block' : 'Unblock'}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ManageUsers;
