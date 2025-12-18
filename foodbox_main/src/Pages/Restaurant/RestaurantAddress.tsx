import React, { useEffect, useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';
import { venueItemDetails,venueUsersItemDetails } from '../../utils';
import CreateUpdateVenueAddress from '../../Components/restaurant/CreateUpdateVenueAddress';
import ShowVenue from '../../Components/restaurant/ShowVenue';
import axios from 'axios';

const RestaurantAddress: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<venueUsersItemDetails | null>(null);
  const [venues, setVenues] = useState<venueItemDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleEdit = (item: venueUsersItemDetails) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
    fetchVenueDetails();
  };

  const fetchVenueDetails = async () => {
    const userid = localStorage.getItem('userid');
    if (!userid) {
      setError('User ID not found in local storage');
      setVenues([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}venue-users/showbyuserid/${userid}`
      );

      const data = response.data;

      if (Array.isArray(data) && data.length > 0) {
        setVenues(data);
        setError('');
      } else {
        setViewMode('add');
        setVenues([]);
        // setError('No venues found');

      }
    } catch (err) {
      setError('Failed to fetch venue details.');
      setVenues([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenueDetails();
  }, []);

  return (
    <>
      <Breadcrumb title="Venue" paths={[{ name: 'Home', url: '/' }, { name: 'Venue' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <RestaurantDashbaordNavigation />

            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {loading ? (
                <div className="text-center text-gray-600">Loading venue details...</div>
              ) : error ? (
                <div className="text-center text-red-500">{error}</div>
              ) : viewMode === 'list' ? (
                venues.length > 0 ? (
                  <ShowVenue items={venues} onEditClick={handleEdit} setViewMode={setViewMode} />
                ) : (
                  <CreateUpdateVenueAddress onBack={handleBackToList} />
                )
              ) : viewMode === 'add' ? (
                <CreateUpdateVenueAddress onBack={handleBackToList} />
              ) : viewMode === 'edit' && editItem ? (
                <CreateUpdateVenueAddress onBack={handleBackToList} initialValues={editItem} />
              ) : null}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default RestaurantAddress;
