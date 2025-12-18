import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';
import ChefList from '../../Components/restaurant/ChefList';
import CreateChef from '../../Components/restaurant/CreateChef';

interface ChefItem {
  chef_id?: number;
  chef_name: string;
  chef_image?: string;
  designation: string;
  description: string;
  restaurant_id: string;
  isactive?: number;
}

const RestaurantChefs: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<ChefItem | null>(null);
  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: ChefItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Chefs" paths={[{ name: 'Home', url: '/' }, { name: 'Chefs' }]} />
      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <RestaurantDashbaordNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <ChefList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateChef onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateChef onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default RestaurantChefs; 