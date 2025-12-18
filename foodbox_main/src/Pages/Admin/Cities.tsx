import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { cityItem } from '../../utils/index';
import CityList from '../../Components/admin/CityList';
import CreateCity from '../../Components/admin/CreateCity';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';


const Cities: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<cityItem | null>(null);
  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: cityItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Cities" paths={[{ name: 'Home', url: '/' }, { name: 'Cities' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <CityList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateCity onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateCity onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Cities;
