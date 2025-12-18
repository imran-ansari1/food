import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';
import MenuList from '../../Components/restaurant/MenuList';
import CreateMenu from '../../Components/restaurant/CreateMenu';
import { MenuItem } from '../../utils/index';


const MyMenu: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: MenuItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Menu" paths={[{ name: 'Home', url: '/' }, { name: 'Menu' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <RestaurantDashbaordNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <MenuList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateMenu onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateMenu onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default MyMenu;
