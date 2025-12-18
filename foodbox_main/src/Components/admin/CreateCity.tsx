import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { cityItem } from '../../utils';

interface CreateCityProps {
  onBack: () => void;
  initialValues?: cityItem;
}

const validationSchema = Yup.object().shape({
  cityname: Yup.string().required('City name is required'),
  statename: Yup.string().required('State name is required'),
  pincode: Yup.string().required('Pincode is required'),
  country: Yup.string().required('Country is required'),
});

const CreateCity: React.FC<CreateCityProps> = ({ onBack, initialValues }) => {

  const formInitialValues = initialValues
    ? {
      ...initialValues,
    }
    : {
      cityname: '',
      statename: '',
      country: 'India',
      pincode: '',
    };


  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    try {
      if (initialValues) {
        // Edit existing
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}cities/updatecity`, {
          ...values,
        });
      } else {
        // Create new
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}cities/createcity`, {
          ...values,
        });
      }
      onBack();
    } catch (err: any) {
      let errorMessage = 'Failed to save city.';
      if (err.response && err.response.data) {
        if (err.response.data.error) {
          errorMessage = err.response.data.error;
          if (err.response.data.city_id && err.response.data.cityname) {
            errorMessage += ` (ID: ${err.response.data.city_id}, City: ${err.response.data.cityname})`;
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
        {/* Dynamic header for Create/Edit City */}
        <h2 className="text-2xl font-bold text-gray-800">{initialValues ? 'Edit City' : 'Create City'}</h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700 transition duration-200 ease-in-out"
          onClick={onBack}
        >
          ⬅ Back to City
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

            <label htmlFor="cityname" className="text-gray-700 text-sm font-medium">City Name *</label>
            <Field
              id="cityname"
              name="cityname"
              placeholder="Enter city name"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="cityname" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="pincode" className="text-gray-700 text-sm font-medium">Pincode *</label>
            <Field
              id="pincode"
              name="pincode"
              placeholder="Enter pincode"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="pincode" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="statename" className="text-gray-700 text-sm font-medium">State Name *</label>
            <Field
              id="statename"
              as="select"
              name="statename"
              className="border border-gray-300 p-3 rounded-md w-full appearance-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select State Name *</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Arunachal Pradesh">Arunachal Pradesh</option>
              <option value="Assam">Assam</option>
              <option value="Bihar">Bihar</option>
              <option value="Chhattisgarh">Chhattisgarh</option>
              <option value="Goa">Goa</option>
              <option value="Gujarat">Gujarat</option>
              <option value="Haryana">Haryana</option>
              <option value="Himachal Pradesh">Himachal Pradesh</option>
              <option value="Jharkhand">Jharkhand</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Kerala">Kerala</option>
              <option value="Madhya Pradesh">Madhya Pradesh</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Manipur">Manipur</option>
              <option value="Meghalaya">Meghalaya</option>
              <option value="Mizoram">Mizoram</option>
              <option value="Nagaland">Nagaland</option>
              <option value="Odisha">Odisha</option>
              <option value="Punjab">Punjab</option>
              <option value="Rajasthan">Rajasthan</option>
              <option value="Sikkim">Sikkim</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Telangana">Telangana</option>
              <option value="Tripura">Tripura</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Uttarakhand">Uttarakhand</option>
              <option value="West Bengal">West Bengal</option>
              <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
              <option value="Chandigarh">Chandigarh</option>
              <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
              <option value="Delhi">Delhi</option>
              <option value="Jammu and Kashmir">Jammu and Kashmir</option>
              <option value="Lakshadweep">Lakshadweep</option>
              <option value="Puducherry">Puducherry</option>
              <option value="Ladakh">Ladakh</option>
            </Field>
            <ErrorMessage name="statename" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="country" className="text-gray-700 text-sm font-medium">Country *</label>
            <Field
              id="country"
              type="text"
              name="country"
              value="India"
              disabled
              className="border border-gray-300 p-3 rounded-md w-full bg-gray-100 cursor-not-allowed"
            />
            {/* <ErrorMessage name="country" component="div" className="text-red-600 text-sm mt-1" /> */}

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

export default CreateCity;
