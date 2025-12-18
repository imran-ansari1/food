import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { venueAddressItem } from '../../utils';
import CitySearchDropdown from '../dropdowns/CitySearchDropdown';

interface CreateCityProps {
  onBack: () => void;
  initialValues?: venueAddressItem;
}

const validationSchema = Yup.object().shape({
  full_address: Yup.string().required('Full address is required'),
  city_id: Yup.string().required('City ID is required'),
  venue_name: Yup.string().required('Venue name is required'),
  type: Yup.string().required('Type is required'),
});

const CreateUpdateVenue: React.FC<CreateCityProps> = ({ onBack, initialValues }) => {

  const formInitialValues = initialValues
    ? {
      ...initialValues,
    }
    : {
      full_address: '',
      city_id: '',
      venue_name: '',
      type: '',
    };



  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    try {
      if (initialValues) {
        // Edit existing
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}venue/updatevenuewithaddress`, {
          ...values,
        });
      } else {
        // Create new
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}venue/createvenuewithaddress`, {
          ...values,
        });
      }
      onBack();
    } catch (err: any) {
      let errorMessage = 'Failed to save venue.';
      if (err.response && err.response.data) {
        if (err.response.data.error) {
          errorMessage = err.response.data.error;
          if (err.response.data.venue_id && err.response.data.venuename) {
            errorMessage += ` (ID: ${err.response.data.venue_id}, Venue: ${err.response.data.venuename})`;
          }
        } else if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        }
      }
      setErrors({ submit: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4"> {/* Added padding for better visual spacing */}
      <div className="flex justify-between items-center mb-6">
        {/* Dynamic header for Create/Edit Venue */}
        <h2 className="text-2xl font-bold text-gray-800">{initialValues ? 'Edit Venue' : 'Create Venue'}</h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700 transition duration-200 ease-in-out"
          onClick={onBack}
        >
          ⬅ Back to Venue
        </button>
      </div>

      <Formik
        initialValues={formInitialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors }) => (
          <Form className="grid grid-cols-1 gap-4 max-w-xl bg-white p-6 rounded-lg shadow-md">

            <label htmlFor="venue_name" className="text-gray-700 text-sm font-medium">Venue Name *</label>
            <Field
              id="venue_name"
              name="venue_name"
              placeholder="Enter venue name"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="venue_name" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="type" className="text-gray-700 text-sm font-medium">Venue Type *</label>
            <Field
              id="type"
              as="select"
              name="type"
              className="border border-gray-300 p-3 rounded-md w-full appearance-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Venue Type *</option>
              <option value="Office">Office </option>
              <option value="Society">Society </option>
            </Field>
            <ErrorMessage name="type" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="full_address" className="text-gray-700 text-sm font-medium">Full Address *</label>
            <Field
              id="full_address"
              name="full_address"
              placeholder="Enter full address"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="full_address" component="div" className="text-red-600 text-sm mt-1" />

            <CitySearchDropdown
              name="city_id"
              label="City"
            // initialValue={initialValues?.city_id || ""}
            />
            <ErrorMessage name="city_id" component="div" className="text-red-600 text-sm mt-1" />



            {(errors as any).submit && (
              <div className="text-red-600 text-sm mt-2">{(errors as any).submit}</div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#e52b34] text-white py-3 px-6 rounded-md hover:bg-red-700 transition duration-200 ease-in-out font-semibold text-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? initialValues ? 'Updating...' : 'Saving...'
                : initialValues ? 'Update City' : 'Save City'}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateUpdateVenue;
