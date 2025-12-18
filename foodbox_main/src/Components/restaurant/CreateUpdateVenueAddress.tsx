import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { venueUsersItemDetails } from '../../utils';
import VenueSearchDropdown from '../dropdowns/VenueSearchDropDown';

interface CreateUpdateVenueAddressProps {
  onBack: () => void;
  initialValues?: venueUsersItemDetails;

}

const validationSchema = Yup.object().shape({
  venue_description: Yup.string().required('Venue description is required'),
  venue_id: Yup.string().required('Venue ID is required'),
});

const CreateUpdateVenueAddress: React.FC<CreateUpdateVenueAddressProps> = ({ onBack, initialValues }) => {

  const formInitialValues = initialValues
    ? {
      ...initialValues,
      is_default: initialValues.is_default ===1,
    }
    : {
      venue_id: '',
      venue_description: '',
      is_default: false,
    };



  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    const userid= localStorage.getItem('userid');
    try {
      if (initialValues) {
        // Edit existing
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}venue-users/update-users-venues`, {
          ...values, userid,is_default: values.is_default ? 1 : 0,
        });
      } else {
        // Create new
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}venue-users/create-users-venues`, {
          ...values, userid,is_default: values.is_default ? 1 : 0,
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
    <div className="p-4"> 
      <div className="flex justify-between items-center mb-6">
        {/* Dynamic header for Create/Edit Venue */}
        <h2 className="text-2xl font-bold text-gray-800">{initialValues ? 'Edit Venue' : 'Add Venue'}</h2>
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
            <VenueSearchDropdown name="venue_id" label="Select Venue" />
            <ErrorMessage name="venue_id" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="venue_description" className="text-gray-700 text-sm font-medium">Venue Description *</label>
            <Field
              id="venue_description"
              name="venue_description"
              placeholder="Enter venue description"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="venue_description" component="div" className="text-red-600 text-sm mt-1" />
            <label className="flex items-center gap-2">
                          <Field
                            type="checkbox"
                            name="is_default"
                            className="accent-[#e52b34]"
                          />
                          Default
                        </label>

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
                : initialValues ? 'Update Address' : 'Save Address'}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateUpdateVenueAddress;
