import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';
import CreateRestaurantProfile from '../../Components/restaurant/CreateRestaurantProfile';
import axios from 'axios';
import RestaurantProfileView from '../../Components/restaurant/RestaurantProfileView';
import LoaderUltra from '../../Components/shared/LoaderUltra';
import EditRestaurantProfile from '../../Components/restaurant/EditRestaurantProfile';

const RestaurantProfile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState<'online' | 'offline' | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const restaurantId = localStorage.getItem('restaurant_id');

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}restaurant/restaurant/${restaurantId}`);
      setProfile(res.data);
    } catch (err) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      fetchProfile();
    }
  }, [restaurantId]);

  
    const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_BASE_URL}restaurant/restaurant/${restaurantId}`);
        setProfile(null);
      } catch (err) {
        alert('Failed to delete profile');
      }
    }
  };

useEffect(() => {
  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}restaurant/restaurant_status/${restaurantId}`);
      setStatus(res.data.status); 

      if (res.data.status === 'offline') {
        setShowStatusModal(true);
      }

    } catch (err) {
      console.error("Failed to fetch restaurant status", err);
    } 
  };

  if (restaurantId) {
    fetchStatus();
  }
}, [restaurantId]);

  const handleStatus = async () => {
    if (isToggling) return; 
    setIsToggling(true);
    try {
      const newStatus = status === 'online' ? 'offline' : 'online';
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}restaurant/manual_status/${restaurantId}`, {
        status: newStatus,
      });
      setStatus(newStatus); 
      console.log(`Status updated to ${newStatus}`);
    } catch (err) {
      alert('Failed to update status');
      console.error('Status update failed', err);
    } finally {
      setIsToggling(false);
    }
  };

  const handleResetToAuto = async () => {
  try {
    await axios.put(`${import.meta.env.VITE_API_BASE_URL}restaurant/manual_status/${restaurantId}`, {
      status: null,
    });

    const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}restaurant/restaurant_status/${restaurantId}`);
    setStatus(res.data.status);
    alert("Status reset to automatic mode");
  } catch (err) {
    console.error("Failed to reset status", err);
    alert("Failed to reset to auto mode");
  }
};

   
  return (
    <>
      <Breadcrumb title="Restaurant Profile" paths={[{ name: 'Home', url: '/' }, { name: 'Profile' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <RestaurantDashbaordNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8 relative">
              {loading ? (
                <div className="flex justify-center items-center min-h-[200px]">
                  <LoaderUltra />
                </div>
              ) : profile ? (
                <>
                  {!isEditing ? (
                    <>
                      <div className="flex justify-end gap-4 mb-4">

                      <div className="flex items-center gap-2 relative group">
                          <span className="text-sm font-medium">
                            {status === 'online' ? 'Online' : 'Offline'}
                          </span>
                          <button
                            onClick={handleStatus}
                            className="relative inline-flex items-center cursor-pointer"
                            aria-label={`Toggle status to ${status === 'online' ? 'offline' : 'online'}`}
                          >
                            <div
                              className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                                status === 'online' ? 'bg-green-500' : 'bg-gray-300'
                              }`}
                            >
                              <div
                                className={`absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 ${
                                  status === 'online' ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </div>
                          </button>

                          <button
                             onClick={handleResetToAuto}
                             className="text-xs px-2 py-1 border rounded hover:bg-gray-100"
                           >
                            Reset to Auto
                          </button>

                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-black text-white rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap z-10">
                            Click to set {status === 'online' ? 'Offline' : 'Online'}
                          </div>
                        </div>
                        <button
                          onClick={() => setIsEditing(true)}
                        >
                          Edit Profile
                        </button>
                         <button onClick={handleDelete}>
                          Delete Profile
                        </button> 
                      </div>
                      <RestaurantProfileView profile={profile}  />
                    </>
                  ) : (
                    <EditRestaurantProfile profile={profile} setIsEditing={setIsEditing}/>
                  )}
                </>
              ) : (
                <CreateRestaurantProfile  />
              )}
            </main>
          </div>
        </div>
      </section>
      {showStatusModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div className="bg-white p-6 rounded-xl shadow-lg max-w-sm text-center">
      <h2 className="text-lg font-semibold mb-2 text-red-600">You are currently Offline</h2>
      <p className="text-sm text-gray-600 mb-4">
        Your restaurant status is currently set to <strong>offline</strong>. Customers won't be able to place orders.
      </p>
      <button
        onClick={() => setShowStatusModal(false)}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Okay
      </button>
    </div>
  </div>
)}
    </>
  );
};

export default RestaurantProfile;
