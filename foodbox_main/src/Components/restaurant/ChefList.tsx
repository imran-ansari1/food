import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ToggleSwitch from '../../Components/admin/ToggleSwitch';

interface ChefItem {
  chef_id: number;
  chef_name: string;
  chef_image: string;
  designation: string;
  description: string;
  isactive: number;
}

interface ChefListProps {
  onAddClick: () => void;
  onEditClick: (item: ChefItem) => void;
}

const ChefList: React.FC<ChefListProps> = ({ onAddClick, onEditClick }) => {
  const [chefs, setChefs] = useState<ChefItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const restaurantId = localStorage.getItem('restaurant_id');

  const fetchChefs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}chefs/getchefsbyrestaurantid/${restaurantId}`);
      setChefs(res.data);
    } catch (err) {
      setError("Failed to fetch chefs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchChefs();
    }
  }, [restaurantId]);

  const handleDelete = async (chef_id: number) => {
    if (window.confirm('Are you sure you want to delete this chef?')) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}chefs/${chef_id}`);
        setChefs((prev) => prev.filter(item => item.chef_id !== chef_id));
      } catch (err) {
        alert('Failed to delete chef');
      }
    }
  };

  const handleToggleStatus = async (chef_id: number, currentStatus: number) => {
    try {
    const newStatus = currentStatus === 1 ? 0 : 1;
    await axios.put(`${import.meta.env.VITE_API_BASE_URL}chefs/updatestatus/${chef_id}`, {
      isactive: newStatus,
    });
      setChefs(prevChefs => prevChefs.map(chef => 
        chef.chef_id === chef_id ? { ...chef, isactive: newStatus } : chef
    ));
    
  } catch (err) {
    alert("Failed to update status");
  }
};

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Chef List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add Chef
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading...
                </td>
              </tr>
            ) : chefs.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-400">
                  No chefs found.
                </td>
              </tr>
            ) : (
              chefs.map((item) => (
                <tr key={item.chef_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {item.chef_image ? (
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL}${item.chef_image}`}
                        alt={item.chef_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                        <span>No Img</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">{item.chef_name}</td>
                  <td className="px-4 py-3">{item.designation || '-'}</td>
                  <td className="px-4 py-3">{item.description || '-'}</td>
                  <td className="px-4 py-3">
                    <ToggleSwitch
                      checked={item.isactive === 1}
                      onChange={() => handleToggleStatus(item.chef_id, item.isactive)}
                      tooltipActive='Click to Inactive'
                      tooltipInactive='Click to Active'
                    />
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.chef_id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ChefList; 