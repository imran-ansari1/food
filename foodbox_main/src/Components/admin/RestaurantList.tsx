import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { restaurantItem } from '../../utils/index';
import ToggleSwitch from './ToggleSwitch';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface RestaurantListProps {
  onAddClick: () => void;
  onEditClick: (item: restaurantItem) => void;
}

const RestaurantList: React.FC<RestaurantListProps> = ({ onAddClick, onEditClick }) => {
  const [items, setItems] = useState<restaurantItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPopup, setShowPopup] = useState<number | null>(null);

  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const baseURL = import.meta.env.VITE_API_BASE_URL;
  const axiosInstance = axios.create({
    baseURL,
    headers: token ? { 'x-access-token': token } : {},
  });

  const fetchList = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/restaurant/restaurants');
      setItems(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load restaurants.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this restaurant?')) return;
    try {
      await axiosInstance.delete(`/restaurant/restaurant/${id}`);
      setItems(prev => prev.filter(r => r.restaurant_id !== id));
      setShowPopup(null);
      toast.success('Restaurant deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete restaurant');
    }
  };

  const handleDeactivate = async (restaurant_id: number) => {
    try {
      setError("")
     
      await axiosInstance.put(`/restaurant/deactivate/${restaurant_id}`)
     setItems((prev)=>prev.map((item)=>{
      if(item.restaurant_id===restaurant_id)item.isactive=2;
      return item
     }))
    
    } catch (err) {
      setError(err?.response?.data?.message||'Failed to activate restaurant');
      // console.error('Error deactivating restaurant:', err);
    }
  };

  const handleActivate = async (restaurant_id: number) => {
    try {
     setError("")
      await axiosInstance.put(`/restaurant/activate/${restaurant_id}`)
      setItems((prev)=>prev.map((item)=>{
      if(item.restaurant_id===restaurant_id)item.isactive=1;
      return item
     }))
    } catch (err) {
      setError(err?.response?.data?.message||'Failed to activate restaurant');
      // console.error('Error activating restaurant:', err);
    }
  };
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Restaurant List</h2>
        {/* <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Add Restaurant
        </button> */}
      </div>

      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Cuisine</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-6 text-gray-500">
                <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full" /> Loading...
              </td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">No restaurants found.</td></tr>
            ) : (
              items.map(item => (
                <tr key={item.restaurant_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <img src={`${import.meta.env.VITE_API_BASE_URL}${item.logo}`} alt={item.restaurant_name} className="w-10 h-10 rounded object-cover" />
                    {item.restaurant_name}
                  </td>
                  <td className="px-4 py-3 text-green-600">{item.cuisine_type}</td>
                  <td className="px-4 py-3">{item.restaurant_type}</td>
                  <td className="px-4 py-3">{item.contact_number}</td>
                   <td className="px-4 py-3">

                     <ToggleSwitch
                      checked={item.isactive === 1}
                      disabled={loading}
                      onChange={() => {
                       if(item.isactive===1)handleDeactivate(item.restaurant_id)
                        else handleActivate(item.restaurant_id)
                      }}
                      tooltipActive="Click to inactive"
                      tooltipInactive="Click to active"
                    />
                   </td>

                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                        onClick={() =>
                          navigate(
                            `/restaurantdetails/${
                              item.restaurant_name
                                .toLowerCase()
                                .trim()
                                .replace(/\s+/g, '-')
                                .replace(/[^\w-]/g, '')
                            }/${item.restaurant_id}`
                          )
                        }
                        className="text-green-600 hover:underline"
                      >
                        View
                      </button>
                    <button onClick={() => onEditClick(item)} className="text-blue-600 hover:underline">Edit</button>
                    <button onClick={() => setShowPopup(item.restaurant_id)} className="text-red-600 hover:underline text-sm">Delete</button>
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
        message="Are you sure you want to delete this restaurant?"
      />
    </div>
  );
};

export default RestaurantList;
