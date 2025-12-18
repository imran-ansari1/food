import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';
import FaqList from '../../Components/admin/FAQList';
import CreateFaq from '../../Components/admin/CreateFAQ';
import { FaqItem } from '../../utils/index'; // Ensure this type is defined in your utils


const Faqs: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<FaqItem | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: FaqItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="FAQs" paths={[{ name: 'Home', url: '/' }, { name: 'FAQs' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <FaqList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateFaq onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateFaq onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Faqs;
