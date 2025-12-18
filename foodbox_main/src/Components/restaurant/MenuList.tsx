import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MenuItem } from '../../utils/index';
import ToggleSwitch from '../../Components/admin/ToggleSwitch'; // ✅ Make sure this path is correct

interface MenuListProps {
  onAddClick: () => void;
  onEditClick: (item: MenuItem) => void;
}

const MenuList: React.FC<MenuListProps> = ({ onAddClick, onEditClick }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const restaurantId = localStorage.getItem('restaurant_id');

  const fetchmenuItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}menu/getmenubyrestaurantid/${restaurantId}`);
      setMenuItems(res.data);
    } catch (err) {
      console.log(err);
      setError("Failed to fetch menu items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchmenuItems();
    }
  }, [restaurantId]);

  const handleDelete = async (menu_id: string) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}menu/${menu_id}`);
        setMenuItems((prevItems) => prevItems.filter(item => item.menu_id !== menu_id));
      } catch (err) {
        alert('Failed to delete menu item');
      }
    }
  };

  const handleToggleStatus = async (menuId: string, currentStatus: boolean) => {
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}menu/${menuId}/status`;
      console.log(url);

      await axios.put(url, {
        is_active: !currentStatus ? 1 : 0,
      });
      setMenuItems(prev =>
        prev.map(item =>
          item.menu_id === menuId ? { ...item, is_active: !currentStatus ? 1 : 0 } : item
        )
      );
    } catch (err) {
      alert("Failed to update status");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Menu List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add Menu
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Dish Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Veg</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading...
                </td>
              </tr>
            ) : menuItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-6 text-gray-400">
                  No menu items found.
                </td>
              </tr>
            ) : (
              menuItems.map((item) => (
                <tr key={item.menu_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {item.dish_img ? (
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL}${item.dish_img}`}
                        alt={item.dish_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                        <span>No Img</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium">{item.dish_name}</td>
                  <td className="px-4 py-3 text-green-600 font-semibold">₹{item.discounted_price}</td>
                  <td className="px-4 py-3">{item.category || '-'}</td>
                  <td className="px-4 py-3">
                    {item.is_veg ? (
                      <span className="text-green-600 font-bold">Veg</span>
                    ) : (
                      <span className="text-red-500 font-bold">Non-Veg</span>
                    )}
                  </td>

                  {/* ✅ Toggle for Status */}
                  <td className="px-4 py-3 text-center">
                    <ToggleSwitch
                      checked={item.is_active === 1}
                      onChange={() => handleToggleStatus(item.menu_id, item.is_active === 1)}
                    />
                  </td>

                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <div className="flex gap-2">
                      <button
                        className="text-blue-600 hover:underline"
                        onClick={() => onEditClick(item)}
                      >
                        Edit
                      </button>
                    </div>

                    <button
                      onClick={() => handleDelete(item.menu_id)}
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

export default MenuList;
