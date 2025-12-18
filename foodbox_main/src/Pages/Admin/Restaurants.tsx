
// src/Components/admin/Restaurants.tsx
import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { restaurantItem } from '../../utils/index';
import RestaurantList from '../../Components/admin/RestaurantList';
import CreateRestaurant from '../../Components/admin/CreateRestaurant';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';

const Restaurants: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<restaurantItem | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: restaurantItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb
        title="Restaurants"
        paths={[{ name: 'Home', url: '/' }, { name: 'Restaurants' }]}
      />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && (
                <RestaurantList
                  onAddClick={handleAdd}
                  onEditClick={handleEdit}
                />
              )}
              {viewMode === 'add' && <CreateRestaurant onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateRestaurant
                  onBack={handleBackToList}
                  initialValues={editItem}
                />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Restaurants;
