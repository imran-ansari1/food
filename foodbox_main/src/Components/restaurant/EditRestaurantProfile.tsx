import { toast } from 'react-toastify';
import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';

interface EditRestaurantProfileProps {
  profile: any | null;
  setIsEditing: (isEditing: boolean) => void;
}

const EditRestaurantProfile: React.FC<EditRestaurantProfileProps> = ({ profile, setIsEditing }) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
const [formValues, setFormValues] = useState<typeof initialValues | null>(null);
const [formikHelpers, setFormikHelpers] = useState<any>(null);

  const restaurantId = localStorage.getItem('restaurant_id');
  const initialValues = {
    restaurant_name: profile.restaurant_name || '',
    // address_id: profile.address_id || '',
    contact_number: profile.contact_number || '',
    email: profile.email || '',
    cuisine_type: profile.cuisine_type || '',
    opening_days: profile.Opening_days || '',
    opening_time: profile.opening_time || '',
    closing_time: profile.closing_time || '',
    website: profile.website || '',
    restaurant_type: profile.restaurant_type || '',
    description: profile.description || '',
    logo: null as File | null,
  };

  const validationSchema = Yup.object({
    restaurant_name: Yup.string().required('Restaurant name is required'),
    restaurant_type: Yup.string().required('Restaurant type is required'),
    opening_days: Yup.string().required('Opening days are required'),
    opening_time: Yup.string()
      .transform((value) => (value ? value.trim() : value))
      .required('Opening time is required')
      .matches(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i, 'Opening Time must be in format HH:MM AM/PM'),
    closing_time: Yup.string()
      .transform((value) => (value ? value.trim() : value))
      .required('Closing time is required')
      .matches(/^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i, 'Closing Time must be in format HH:MM AM/PM'),
    contact_number: Yup.string().required('Contact number is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
  });

  const handleSubmit = async () => {
  if (!formValues || !formikHelpers) return;

  const { setSubmitting } = formikHelpers;

  try {
    const formData = new FormData();
    Object.entries(formValues).forEach(([key, value]) => {
      if (key === 'logo' && value) {
        formData.append('logo', value as File);
      } else {
        formData.append(key, value as string);
      }
    });

    await axios.put(`${import.meta.env.VITE_API_BASE_URL}restaurant/restaurant/${restaurantId}`, formData);

    toast.success('Restaurant updated successfully!');
    setIsEditing(false);
  } catch (err) {
    console.error('Error updating restaurant:', err);
    toast.error('Failed to update restaurant');
  } finally {
    setSubmitting(false);
    setShowConfirmation(false);
  }
};


  return (
    <div className="space-y-8 max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-[#d92332] mb-6">Edit Restaurant Profile</h2>


{showConfirmation && (
  <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
    <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full pointer-events-auto">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Are you sure you want to update?
      </h3>
      <div className="flex justify-end gap-4">
        <button
          className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
          onClick={() => setShowConfirmation(false)}
        >
          Cancel
        </button>
        <button
          className="px-4 py-2 bg-[#d92332] hover:bg-[#bb1e2b] text-white rounded"
          onClick={handleSubmit}
        >
          Confirm
        </button>
      </div>
    </div>
  </div>
)}


      <Formik
  initialValues={initialValues}
  validationSchema={validationSchema}
  onSubmit={(values, helpers) => {
    setFormValues(values);
    setFormikHelpers(helpers);
    setShowConfirmation(true);
  }}
  enableReinitialize
  validateOnMount
>

        {({ setFieldValue, isSubmitting, values }) => (
          <Form className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Restaurant Name <span className="text-red-500">*</span>
              </label>
              <Field name="restaurant_name" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="restaurant_name" component="div" className="error text-red-600 text-sm" />
            </div>

            {/* <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Address ID</label>
              <Field name="address_id" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
            </div> */}

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Contact Number <span className="text-red-500">*</span>
              </label>
              <Field name="contact_number" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="contact_number" component="div" className="error text-red-600 text-sm" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Email <span className="text-red-500">*</span>
              </label>
              <Field name="email" type="email" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="email" component="div" className="error text-red-600 text-sm" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Cuisine Type</label>
              <Field name="cuisine_type" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Restaurant Type <span className="text-red-500">*</span>
              </label>
              <Field as="select" name="restaurant_type" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white">
                <option value="">Select Type</option>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Both">Both</option>
              </Field>
              <ErrorMessage name="restaurant_type" component="div" className="error text-red-600 text-sm" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Opening Days <span className="text-red-500">*</span>
              </label>
              <Field name="opening_days" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="opening_days" component="div" className="error text-red-600 text-sm" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Opening Time <span className="text-red-500">*</span>
              </label>
              <Field name="opening_time" type="text" placeholder="e.g. 08:30 PM" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="opening_time" component="div" className="error text-red-600 text-sm" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">
                Closing Time <span className="text-red-500">*</span>
              </label>
              <Field name="closing_time" type="text" placeholder="e.g. 10:00 PM" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="closing_time" component="div" className="error text-red-600 text-sm" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Website</label>
              <Field name="website" type="url" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
            </div>

            <div className="col-span-1 lg:col-span-2 flex flex-col gap-2">
              <label className="font-semibold text-sm">Description</label>
              <Field as="textarea" name="description" rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white resize-none" />
            </div>

            <div className="col-span-1 lg:col-span-2 flex flex-col gap-2">
              <label className="font-semibold text-sm">Upload Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setFieldValue('logo', e.target.files[0]);
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white"
              />
              {values.logo && (
                <img
                  src={URL.createObjectURL(values.logo)}
                  alt="Preview"
                  className="mt-2 w-24 h-24 object-cover rounded-md border"
                />
              )}
            </div>

            <div className="col-span-1 lg:col-span-2 text-right mt-4 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                disabled={isSubmitting}
                className="bg-gray-400 hover:bg-gray-500 text-white font-semibold px-6 py-3 rounded-lg transition-all"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#d92332] hover:bg-[#bb1e2b] text-white font-semibold px-6 py-3 rounded-lg transition-all"
              >
                {isSubmitting ? 'Updating...' : 'Update Profile'}
              </button>
            </div>
          </Form>
        )}
      </Formik>

    </div>
  );
};

export default EditRestaurantProfile;
