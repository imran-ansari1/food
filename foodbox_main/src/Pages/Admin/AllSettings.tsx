// src/pages/admin/AllSettings.tsx
import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';
import SettingList from '../../Components/admin/SettingList';
import CreateSetting from '../../Components/admin/CreateSetting';

interface SettingItem {
  setting_id: string;
  setting_name: string;
  setting_value: string;
  isactive?: number;
}

const AllSettings: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<SettingItem | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: SettingItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Settings" paths={[{ name: 'Home', url: '/' }, { name: 'Settings' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <SettingList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateSetting onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateSetting onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default AllSettings;
