import { toast } from 'react-toastify';
import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateRestaurantProfile: React.FC = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = React.useState(false);
const [formValues, setFormValues] = React.useState<typeof initialValues | null>(null);
  const restaurantId = localStorage.getItem('restaurant_id');

  const initialValues = {
    restaurant_id: restaurantId,
    restaurant_name: '',
    // address_id: '',
    contact_number: '',
    email: '',
    cuisine_type: '',
    opening_days: '',
    opening_time: '',
    closing_time: '',
    website: '',
    restaurant_type: '',
    description: '',
    logo: null as File | null,
  };

  const validationSchema = Yup.object({
    restaurant_name: Yup.string().required('Restaurant name is required'),
    restaurant_type: Yup.string().required('Restaurant type is required'),
    opening_days: Yup.string().required('Opening days are required'),
    opening_time: Yup.string()
      .transform((value) => (value ? value.trim() : value))
      .required('Opening time is required')
      .matches(
        /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i,
        'Opening Time must be in format HH:MM AM/PM'
      ),

    closing_time: Yup.string()
      .transform((value) => (value ? value.trim() : value))
      .required('Closing time is required')
      .matches(
        /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i,
        'Closing Time must be in format HH:MM AM/PM'
      ),


    contact_number: Yup.string().required('Contact number is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    // website: Yup.string().url('Invalid website URL'),
  });

  const handleSubmit = async (values: typeof initialValues) => {
  try {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key === 'logo' && value) {
        formData.append('logo', value as File);
      } else {
        formData.append(key, value as string);
      }
    });

    await axios.post(`${import.meta.env.VITE_API_BASE_URL}restaurant/add-restaurant`, formData);


    toast.success('Restaurant added successfully!');
    navigate('/restaurant-dashboard');
  } catch (err) {
    console.error(err);
    toast.error('Failed to add restaurant');
  }
};

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-[#d92332] mb-6">Create Restaurant Profile</h2>
{showModal && (
  <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full text-center pointer-events-auto">
      <h2 className="text-lg font-bold mb-4">Confirm Submission</h2>
      <p>Are you sure you want to add this restaurant?</p>
      <div className="mt-6 flex justify-center gap-4">
        <button
          onClick={() => setShowModal(false)}
          className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            if (formValues) {
              handleSubmit(formValues);
              setShowModal(false);
            }
          }}
          className="px-4 py-2 bg-[#d92332] text-white rounded hover:bg-[#bb1e2b]"
        >
          Yes, Add
        </button>
      </div>
    </div>
  </div>
)}


      <Formik
  initialValues={initialValues}
  validationSchema={validationSchema}
  onSubmit={(values) => {
    setFormValues(values);
    setShowModal(true);
  }}
>
  
        {({ setFieldValue, isSubmitting, values }) => (
          <Form className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Restaurant Name <span className="text-red-500">*</span></label>
              <Field name="restaurant_name" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="restaurant_name" component="div" className="text-red-500 text-xs" />
            </div>

            {/* <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Address ID</label>
              <Field name="address_id" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="address_id" component="div" className="text-red-500 text-xs" />
            </div> */}

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Contact Number <span className="text-red-500">*</span></label>
              <Field name="contact_number" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="contact_number" component="div" className="text-red-500 text-xs" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Email <span className="text-red-500">*</span></label>
              <Field name="email" type="email" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="email" component="div" className="text-red-500 text-xs" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Cuisine Type</label>
              <Field name="cuisine_type" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="cuisine_type" component="div" className="text-red-500 text-xs" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Restaurant Type <span className="text-red-500">*</span></label>
              <Field as="select" name="restaurant_type" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white">
                <option value="">Select Type</option>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Both">Both</option>
              </Field>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Opening Days <span className="text-red-500">*</span></label>
              <Field name="opening_days" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Opening Time <span className="text-red-500">*</span></label>
              <Field
                name="opening_time"
                type="text"
                placeholder="e.g. 08:30 PM"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white"
                pattern="^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Closing Time <span className="text-red-500">*</span></label>
              <Field
                name="closing_time"
                type="text"
                placeholder="e.g. 08:30 PM"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white"
                pattern="^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-semibold text-sm">Website</label>
              <Field name="website" type="url" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white" />
              <ErrorMessage name="website" component="div" className="text-red-500 text-xs" />
            </div>

            <div className="col-span-1 lg:col-span-2 flex flex-col gap-2">
              <label className="font-semibold text-sm">Description</label>
              <Field as="textarea" name="description" rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d92332] shadow-sm bg-white w-full resize-none" />
            </div>

            <div className="col-span-1 lg:col-span-2 flex flex-col gap-2">
              <label className="font-semibold text-sm">Upload Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files) {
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

            <div className="col-span-1 lg:col-span-2 text-right mt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#d92332] hover:bg-[#bb1e2b] text-white font-semibold px-6 py-3 rounded-lg transition-all"
              >
                {isSubmitting ? 'Submitting...' : 'Add Restaurant'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateRestaurantProfile;