import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Coupon } from '../../utils';
import ToggleSwitch from '../../Components/admin/ToggleSwitch';  // ToggleSwitch import
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';

interface CouponListProps {
  onAddClick: () => void;
  onEditClick: (coupon: Coupon) => void;
}

const AllCouponList: React.FC<CouponListProps> = ({ onAddClick, onEditClick }) => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState<number | null>(null);
   const [searchTerm, setSearchTerm] = useState('');


  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}coupons/getall`);
      setCoupons(res.data);
    } catch (err) {
      setError("Failed to fetch coupons");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No expiration';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return 'Invalid date';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };
  const handleDelete = async (couponId: number) => {
    try {
      setLoading(true);
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}coupons/delete/${couponId}`);
      await fetchCoupons();
      toast.success('Coupon deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete coupon');
    } finally {
      setLoading(false);
      setShowPopup(null);
    }
  };
  

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Coupons</h2>
        <button
          className="bg-[#e52b34] text-white px-4 py-2 rounded-xl hover:bg-red-700"
          onClick={onAddClick}
        >
          + Create Coupon
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
       <div className="mb-4">
        <input
          type="text"
          placeholder="Search FAQs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 p-3 rounded-md w-full max-w-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm text-left border rounded-xl">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Expiration</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  <span className="animate-spin inline-block h-6 w-6 border-4 border-t-transparent border-[#e52b34] rounded-full"></span>{' '}
                  Loading...
                </td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-400">
                  No coupons found.
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon.coupon_id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-3">
                      {coupon.banner_image && (
                        <img 
                          src={coupon.banner_image} 
                          alt="Coupon banner" 
                          className="w-10 h-10 object-cover rounded"
                        />
                      )}
                      <div>
                        <div className="font-bold">{coupon.code}</div>
                        <div className="text-xs text-gray-500">{coupon.description || 'No description'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {coupon.discount_type === 'fixed' ? (
                      <span className="text-green-600 font-semibold">₹{coupon.discount_value}</span>
                    ) : (
                      <span className="text-green-600 font-semibold">{coupon.discount_value}% OFF</span>
                    )}
                    {coupon.max_discount && coupon.discount_type === 'percentage' && (
                      <div className="text-xs text-gray-500">Max ₹{coupon.max_discount}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">₹{coupon.min_order_value}</td>
                  <td className="px-4 py-3">{formatDate(coupon.end_date ?? null)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ToggleSwitch
                      checked={coupon.is_active === 1}
                      disabled={loading}
                      onChange={async () => {
                        try {
                          if (coupon.is_active === 1) {
                            await axios.delete(`${import.meta.env.VITE_API_BASE_URL}coupons/deactivate/${coupon.coupon_id}`);
                          } else {
                            await axios.patch(`${import.meta.env.VITE_API_BASE_URL}coupons/activate/${coupon.coupon_id}`);
                          }
                          setCoupons(prev =>
                            prev.map(c =>
                              c.coupon_id === coupon.coupon_id ? { ...c, is_active: coupon.is_active === 1 ? 0 : 1 } : c
                            )
                          );
                        } catch (err) {
                          alert('Failed to update status');
                        }
                      }}
                      tooltipActive="Click to disable"
                      tooltipInactive="Click to enable"
                    />
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2 justify-center">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => onEditClick(coupon)}
                    >
                      Edit
                    </button>
                    <button
                       onClick={() => setShowPopup(coupon.coupon_id)}
                      className="text-red-600 hover:underline"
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
        onConfirm={() => showPopup !== null && handleDelete(showPopup)}
        title="Confirm Delete"
        message="Are you sure you want to delete this testimonial?"
      />
    </div>
  );
};

export default AllCouponList;
