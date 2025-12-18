import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AllMenuItem } from '../../utils/index';
import ToggleSwitch from '../../Components/admin/ToggleSwitch'; // Make sure this path is correct
import { toast } from 'react-toastify';
import ConfirmationModal from '../modals/ConfirmationModal';

interface AllMenuListProps {
  onAddClick: () => void;
  onEditClick: (item: AllMenuItem) => void;
}

const AllMenuList: React.FC<AllMenuListProps> = ({ onAddClick, onEditClick }) => {
  const [menuItems, setMenuItems] = useState<AllMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchItem, setSearchItem] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);

  const fetchAllMenuItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}menu/getmenus`);
      setMenuItems(res.data);
    } catch (err) {
      console.log(err, error);
      setError("Failed to fetch menu items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMenuItems();
  }, []);

  const handleDelete = async (menu_id: string) => {
    if ((showPopup === null)) return;
    {
      try {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}menu/${menu_id}`);
        setMenuItems((prevItems) => prevItems.filter(item => item.menu_id !== menu_id));
        setShowPopup(null);
        toast.success('Item deleted successfully');
      } catch (err) {
        toast.error('Failed to delete item');
        console.log(err)
      }
    }
  };

  const handleStatusToggle = async (menuId: string, currentStatus: boolean) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}menu/${menuId}/status`, {
        is_active: !currentStatus ? 1 : 0,
      });
      // Update local state after successful status change
      setMenuItems(prev =>
        prev.map(item =>
          item.menu_id === menuId ? { ...item, is_active: !currentStatus ? 1 : 0 } : item
        )
      );
    } catch (err) {
      alert("Failed to update status");
    }
  };
  const filteredMenuItems = menuItems.filter(item =>
  item.dish_name.toLowerCase().includes(searchItem) ||
    item.category.toLowerCase().includes(searchItem) ||
    item.cuisine_type.toLowerCase().includes(searchItem) ||
    item.restaurant_name.toLowerCase().includes(searchItem)
  )  

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Menu List</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
          disabled
        >
          + Add Menu
        </button>
      </div>
        <div className="mb-4">
      <input
        type="text"
        placeholder="Search menu..."
        value={searchItem}
        onChange={(e) => setSearchItem(e.target.value)}
        className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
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
              <th className="px-4 py-3">Restaurant Name</th>
              <th className="px-4 py-3">Restaurant Type</th>
              <th className="px-4 py-3 text-center">Status</th>  {/* Added this */}
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading...
                </td>
              </tr>
            ) : filteredMenuItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-6 text-gray-400">
                  No menu items found.
                </td>
              </tr>
            ) : (
              filteredMenuItems.map((item) => (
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
                  <td className="px-4 py-3 text-green-600 font-semibold">₹{item.price}</td>
                  <td className="px-4 py-3">{item.category || '-'}</td>
                  <td className="px-4 py-3">
                    {item.is_veg ? (
                      <span className="text-green-600 font-bold">Veg</span>
                    ) : (
                      <span className="text-red-500 font-bold">Non-Veg</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{item.restaurant_name || '-'}</td>
                  <td className="px-4 py-3">{item.restaurant_type || '-'}</td>
                  {/* Status Toggle Column */}
                  <td className="px-4 py-3 text-center">
                    <ToggleSwitch
                      checked={item.is_active === 1}
                      onChange={() => handleStatusToggle(item.menu_id, item.is_active === 1)}
                    />
                  </td>
                  <td className="px-4 py-3 flex flex-col gap-2 items-center justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(item)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setShowPopup(item.menu_id)}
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
      <ConfirmationModal
        isOpen={showPopup !== null}
        onClose={() => setShowPopup(null)}
        onConfirm={() => showPopup && handleDelete(showPopup)}        
        title="Confirm Delete"
        message="Are you sure you want to delete this item?"
      />
    </div>
  );
};

export default AllMenuList;
