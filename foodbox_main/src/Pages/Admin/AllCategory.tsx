import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { categoryItem } from '../../utils/index';
import CategoryList from '../../Components/admin/CategoryList';
import CreateCategory from '../../Components/admin/CreateCategory';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';

const Categories: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<categoryItem | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: categoryItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Categories" paths={[{ name: 'Home', url: '/' }, { name: 'Categories' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <CategoryList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateCategory onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateCategory onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Categories;
