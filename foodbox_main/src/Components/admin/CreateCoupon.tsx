import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Coupon } from '../../utils';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';

interface CreateCouponProps {
  onBack: () => void;
  initialValues?: Coupon;
}

// Define form values type
interface CouponFormValues {
  code: string;
  description: string;
  discount_type: 'fixed' | 'percentage';
  discount_value: number;
  max_discount?: number;
  min_order_value: number;
  end_date?: string;
  is_active: number;
  banner_image?: File | string | null;
}

// Validation schema
const couponSchema = Yup.object().shape({
  code: Yup.string().required('Coupon code is required'),
  discount_type: Yup.string().required('Discount type is required'),
  discount_value: Yup.number()
    .required('Discount value is required')
    .min(0, 'Discount value must be positive'),
  min_order_value: Yup.number().min(0, 'Minimum order value must be positive'),
  max_discount: Yup.number()
    .typeError('Maximum discount is required')
    .required('Maximum discount is required')
    .min(0, 'Maximum discount must be positive'),
  is_active: Yup.number().required('Status is required'),
});

const CreateCoupon: React.FC<CreateCouponProps> = ({ onBack, initialValues }) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Format date for input field
  function formatDateForInput(dateStr?: string | null) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  }

  // Set up initial form values
  const getInitialValues = (): CouponFormValues => {
    if (initialValues) {
      let formattedEndDate = initialValues.end_date
        ? initialValues.end_date.substring(0, 10)
        : undefined;
      return {
        ...initialValues,
        description: initialValues.description ?? '',
        end_date: formattedEndDate,
        banner_image: initialValues.banner_image || null
      };
    }
    
    return {
      code: '',
      description: '',
      discount_type: 'fixed',
      discount_value: 0,
      max_discount: undefined,
      min_order_value: 0,
      end_date: undefined,
      is_active: 1,
      banner_image: null
    };
  };

  // Handle image upload
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>, 
    setFieldValue: (field: string, value: any) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      // Client-side preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
      
      // Update formik field
      setFieldValue('banner_image', file);
    }
  };

  // Form submission handler
  const handleSubmit = async (values: CouponFormValues) => {
    setError('');
    setIsSubmitting(true);
    
    try {
      const formPayload = new FormData();
      
      // Append all form fields
      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          // For file uploads
          if (key === 'banner_image' && value instanceof File) {
            formPayload.append(key, value);
          } 
          // For existing images (string URLs)
          else if (key === 'banner_image' && typeof value === 'string') {
            // Don't send existing image URLs as files
            formPayload.append(key, value);
          }
          // All other fields
          else if (key !== 'banner_image') {
            formPayload.append(key, String(value));
          }
        }
      });
      
      let response;
      if (initialValues) {
        // Update existing coupon
        response = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}coupons/update/${initialValues.coupon_id}`,
          formPayload,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      } else {
        // Create new coupon
        response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}coupons/create`,
          formPayload,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      }
      
      if (response.status === 200 || response.status === 201) {
        onBack(); 
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save coupon');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          {initialValues ? 'Edit Coupon' : 'Create New Coupon'}
        </h2>
        <button
          onClick={onBack}
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700"
        >
          ⬅ Back to Coupons
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <Formik
        initialValues={getInitialValues()}
        validationSchema={couponSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue }) => (
          <Form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Coupon Code *</label>
                  <Field
                    type="text"
                    name="code"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                    placeholder="e.g. SUMMER20"
                  />
                  <ErrorMessage name="code" component="div" className="text-red-600 text-sm mt-1" />
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Description</label>
                  <Field
                    as="textarea"
                    name="description"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                    placeholder="Coupon description"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 mb-2">Discount Type *</label>
                    <Field
                      as="select"
                      name="discount_type"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                    >
                      <option value="fixed">Fixed Amount</option>
                      <option value="percentage">Percentage</option>
                    </Field>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2">
                      {values.discount_type === 'fixed' ? 'Discount Amount *' : 'Discount % *'}
                    </label>
                    <Field
                      type="number"
                      name="discount_value"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                      min="0"
                      step={values.discount_type === 'percentage' ? "1" : "0.01"}
                    />
                    <ErrorMessage name="discount_value" component="div" className="text-red-600 text-sm mt-1" />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Maximum Discount (₹)</label>
                  <Field
                    type="number"
                    name="max_discount"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                    min="0"
                    step="0.01"
                  />
                  <ErrorMessage name="max_discount" component="div" className="text-red-600 text-sm mt-1" />
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Minimum Order Value (₹)</label>
                  <Field
                    type="number"
                    name="min_order_value"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                    min="0"
                    step="0.01"
                  />
                  <ErrorMessage name="min_order_value" component="div" className="text-red-600 text-sm mt-1" />
                </div>
              </div>

              {/* Right Column */}
              <div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Expiration Date</label>
                  <Field
                    type="date"
                    name="end_date"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e52b34]"
                  />
                </div>

                <div className="mb-4">
                 <label className="block text-gray-700 mb-2">Enable Coupon</label>
                 <div className="flex items-center gap-3">
                  <button
                   type="button"
                   onClick={() => setFieldValue('is_active', values.is_active === 1 ? 0 : 1)}
                   className={`w-12 h-6 rounded-full transition-all duration-300 ${
                    values.is_active === 1 ? 'bg-green-500' : 'bg-gray-400'
                   }`}
                  >
                   <div
                    className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                     values.is_active === 1 ? 'translate-x-6' : 'translate-x-1'
                    }`}
                   ></div>
                  </button>
                  <span className="text-sm text-gray-600">
                    {values.is_active === 1 ? 'Active' : 'Inactive'}
                  </span>
                 </div>
                </div>


                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Banner Image</label>
                  <div className="flex items-center space-x-4">
                    <div>
                      {previewImage ? (
                        <img 
                          src={previewImage} 
                          alt="Preview" 
                          className="w-32 h-32 object-cover rounded-lg border"
                        />
                      ) : values.banner_image && typeof values.banner_image === 'string' ? (
                        <img 
                          src={values.banner_image} 
                          alt="Coupon banner" 
                          className="w-32 h-32 object-cover rounded-lg border"
                        />
                      ) : (
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-32 h-32 flex items-center justify-center">
                          <span className="text-gray-500 text-sm">No image</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg inline-block">
                        <span>Upload Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/gif"
                          onChange={(e) => handleImageChange(e, setFieldValue)}
                          className="hidden"
                        />
                      </label>
                      <p className="mt-2 text-xs text-gray-500">
                        JPG, PNG or GIF (Max 5MB)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end ">
              <button
                type="submit"
                className="w-56 bg-[#e52b34] text-white py-3 px-8 rounded-md hover:bg-red-700 transition duration-200 ease-in-out font-semibold text-lg disabled:opacity-50"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? initialValues
                    ? 'Updating...'
                    : 'Saving...'
                  : initialValues
                  ? 'Update Coupon'
                  : 'Save Coupon'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateCoupon;