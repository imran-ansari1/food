import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { venueAddressItem } from '../../utils/index';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';
import AllVenueList from '../../Components/admin/AllVenueList';
import CreateUpdateVenue from '../../Components/admin/CreateUpdateVenue';


const VenueList: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<venueAddressItem | null>(null);
  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: venueAddressItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="VenueList" paths={[{ name: 'Home', url: '/' }, { name: 'VenueList' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <AllVenueList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateUpdateVenue onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateUpdateVenue onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default VenueList;
