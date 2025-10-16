import { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { supabase } from '../supabaseClient.js';

const NayaVyaktiForm = () => {
  const [formData, setFormData] = useState({
    // Person Details
    unique_id: '',
    name: '',
    father_name: '',
    mother_name: '',
    dob: '',
    gender: 'पुरुष',
    mobile: '',
    aadhar: '',
    
    // Address Details
    village_resident: '',
    ward_number: '',
    panchayat: '',
    block: '',
    district: '',
    pincode: '',
    
    // Other Info
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    const requiredFields = [
      'unique_id', 'name', 'father_name', 'mother_name', 'dob', 'gender',
      'mobile', 'aadhar', 'village_resident', 'ward_number', 'panchayat',
      'block', 'district', 'pincode'
    ];

    requiredFields.forEach(field => {
      if (!formData[field]?.toString().trim()) {
        newErrors[field] = 'कृपया यह फ़ील्ड भरें';
      }
    });

    // Mobile number validation
    if (formData.mobile && !/^[0-9]{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'कृपया वैध मोबाइल नंबर दर्ज करें';
    }

    // Aadhar validation
    if (formData.aadhar && !/^[0-9]{12}$/.test(formData.aadhar)) {
      newErrors.aadhar = 'कृपया वैध आधार नंबर दर्ज करें';
    }

    // Pincode validation
    if (formData.pincode && !/^[0-9]{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'कृपया वैध पिन कोड दर्ज करें';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const allTouched = {};
    Object.keys(formData).forEach(key => {
      if (key !== 'notes') allTouched[key] = true;
    });
    setTouched(allTouched);
    
    const isValid = validateForm();
    
    if (!isValid) {
      toast.error('कृपया सभी आवश्यक फ़ील्ड सही ढंग से भरें।');
      return;
    }
    
    setLoading(true);

    try {
      const { error } = await supabase
        .from('web_portal_data')
        .insert([formData]);

      if (error) throw error;

      toast.success('डेटा सफलतापूर्वक सहेजा गया ✅');
      
      // Reset form
      setFormData({
        unique_id: '', name: '', father_name: '', mother_name: '', dob: '',
        gender: 'पुरुष', mobile: '', aadhar: '', village_resident: '',
        ward_number: '', panchayat: '', block: '', district: '', pincode: '',
        notes: ''
      });
      setTouched({});

    } catch (error) {
      console.error('Error inserting data:', error);
      toast.error(`त्रुटि: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = (field) => {
    const base = 'w-full border rounded-md p-2 focus:outline-none focus:ring-1';
    if (touched[field] && errors[field]) {
      return `${base} border-red-500 focus:ring-red-500`;
    }
    return `${base} border-gray-300 focus:ring-blue-500`;
  };
  
  const labelClasses = 'text-sm text-gray-600 mb-1 block';
  const sectionClasses = 'space-y-4 p-4 bg-gray-50 rounded-lg mb-4';
  const sectionTitleClasses = 'text-lg font-semibold mb-3 pb-2 border-b border-gray-200';
  const buttonClasses = 'w-full sm:w-auto px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50';
  const errorClasses = 'text-red-500 text-sm mt-1';

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-6 my-8">
      <ToastContainer 
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <h1 className="text-2xl font-bold text-center mb-6">नया व्यक्ति फॉर्म</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Person Details Section */}
        <div className={sectionClasses}>
          <h2 className={sectionTitleClasses}>व्यक्ति विवरण (Person Details)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="unique_id" className={labelClasses}>यूनिक आई.डी. (Unique ID)</label>
              <input 
                type="text" 
                id="unique_id" 
                name="unique_id" 
                value={formData.unique_id} 
                onChange={handleChange} 
                onBlur={() => handleBlur('unique_id')}
                className={inputClasses('unique_id')} 
              />
              {touched.unique_id && errors.unique_id && (
                <div className={errorClasses}>{errors.unique_id}</div>
              )}
            </div>
            <div>
              <label htmlFor="name" className={labelClasses}>नाम (Name)</label>
              <input 
                type="text" 
                id="name" 
                name="name" 
                value={formData.name} 
                onChange={handleChange} 
                onBlur={() => handleBlur('name')}
                className={inputClasses('name')} 
              />
              {touched.name && errors.name && (
                <div className={errorClasses}>{errors.name}</div>
              )}
            </div>
            <div>
              <label htmlFor="father_name" className={labelClasses}>पिता का नाम (Father's Name)</label>
              <input 
                type="text" 
                id="father_name" 
                name="father_name" 
                value={formData.father_name} 
                onChange={handleChange} 
                onBlur={() => handleBlur('father_name')}
                className={inputClasses('father_name')} 
              />
              {touched.father_name && errors.father_name && (
                <div className={errorClasses}>{errors.father_name}</div>
              )}
            </div>
            <div>
              <label htmlFor="mother_name" className={labelClasses}>माता का नाम (Mother's Name)</label>
              <input 
                type="text" 
                id="mother_name" 
                name="mother_name" 
                value={formData.mother_name} 
                onChange={handleChange} 
                onBlur={() => handleBlur('mother_name')}
                className={inputClasses('mother_name')} 
              />
              {touched.mother_name && errors.mother_name && (
                <div className={errorClasses}>{errors.mother_name}</div>
              )}
            </div>
            <div>
              <label htmlFor="dob" className={labelClasses}>जन्म तिथि (Date of Birth)</label>
              <input 
                type="date" 
                id="dob" 
                name="dob" 
                value={formData.dob} 
                onChange={handleChange} 
                onBlur={() => handleBlur('dob')}
                className={inputClasses('dob')} 
                max={new Date().toISOString().split('T')[0]}
              />
              {touched.dob && errors.dob && (
                <div className={errorClasses}>{errors.dob}</div>
              )}
            </div>
            <div>
              <label htmlFor="gender" className={labelClasses}>लिंग (Gender)</label>
              <select 
                id="gender" 
                name="gender" 
                value={formData.gender} 
                onChange={handleChange} 
                onBlur={() => handleBlur('gender')}
                className={inputClasses('gender')}
              >
                <option value="">-- चुनें --</option>
                <option value="पुरुष">पुरुष (Male)</option>
                <option value="महिला">महिला (Female)</option>
                <option value="अन्य">अन्य (Other)</option>
              </select>
              {touched.gender && errors.gender && (
                <div className={errorClasses}>{errors.gender}</div>
              )}
            </div>
            <div>
              <label htmlFor="mobile" className={labelClasses}>मोबाइल नंबर (Mobile Number)</label>
              <input 
                type="tel" 
                id="mobile" 
                name="mobile" 
                value={formData.mobile} 
                onChange={handleChange} 
                onBlur={() => handleBlur('mobile')}
                className={inputClasses('mobile')} 
                maxLength="10"
                minLength="10"
              />
              {touched.mobile && errors.mobile && (
                <div className={errorClasses}>{errors.mobile}</div>
              )}
            </div>
            <div>
              <label htmlFor="aadhar" className={labelClasses}>आधार नंबर (Aadhar Number)</label>
              <input 
                type="text" 
                id="aadhar" 
                name="aadhar" 
                value={formData.aadhar} 
                onChange={handleChange} 
                onBlur={() => handleBlur('aadhar')}
                className={inputClasses('aadhar')} 
                maxLength="12"
                minLength="12"
              />
              {touched.aadhar && errors.aadhar && (
                <div className={errorClasses}>{errors.aadhar}</div>
              )}
            </div>
          </div>
        </div>

        {/* Address Details Section */}
        <div className={sectionClasses}>
          <h2 className={sectionTitleClasses}>पता विवरण (Address Details)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="village_resident" className={labelClasses}>गांव का रहवासी (Village Resident)</label>
              <input 
                type="text" 
                id="village_resident" 
                name="village_resident" 
                value={formData.village_resident} 
                onChange={handleChange} 
                onBlur={() => handleBlur('village_resident')}
                className={inputClasses('village_resident')} 
              />
              {touched.village_resident && errors.village_resident && (
                <div className={errorClasses}>{errors.village_resident}</div>
              )}
            </div>
            <div>
              <label htmlFor="ward_number" className={labelClasses}>वार्ड संख्या (Ward Number)</label>
              <input 
                type="number" 
                id="ward_number" 
                name="ward_number" 
                value={formData.ward_number} 
                onChange={handleChange} 
                onBlur={() => handleBlur('ward_number')}
                className={inputClasses('ward_number')} 
                min="1"
              />
              {touched.ward_number && errors.ward_number && (
                <div className={errorClasses}>{errors.ward_number}</div>
              )}
            </div>
            <div>
              <label htmlFor="panchayat" className={labelClasses}>पंचायत (Panchayat)</label>
              <input 
                type="text" 
                id="panchayat" 
                name="panchayat" 
                value={formData.panchayat} 
                onChange={handleChange} 
                onBlur={() => handleBlur('panchayat')}
                className={inputClasses('panchayat')} 
              />
              {touched.panchayat && errors.panchayat && (
                <div className={errorClasses}>{errors.panchayat}</div>
              )}
            </div>
            <div>
              <label htmlFor="block" className={labelClasses}>ब्लॉक (Block)</label>
              <input 
                type="text" 
                id="block" 
                name="block" 
                value={formData.block} 
                onChange={handleChange} 
                onBlur={() => handleBlur('block')}
                className={inputClasses('block')} 
              />
              {touched.block && errors.block && (
                <div className={errorClasses}>{errors.block}</div>
              )}
            </div>
            <div>
              <label htmlFor="district" className={labelClasses}>जिला (District)</label>
              <input 
                type="text" 
                id="district" 
                name="district" 
                value={formData.district} 
                onChange={handleChange} 
                onBlur={() => handleBlur('district')}
                className={inputClasses('district')} 
              />
              {touched.district && errors.district && (
                <div className={errorClasses}>{errors.district}</div>
              )}
            </div>
            <div>
              <label htmlFor="pincode" className={labelClasses}>पिन कोड (PIN Code)</label>
              <input 
                type="text" 
                id="pincode" 
                name="pincode" 
                value={formData.pincode} 
                onChange={handleChange} 
                onBlur={() => handleBlur('pincode')}
                className={inputClasses('pincode')} 
                maxLength="6"
                minLength="6"
              />
              {touched.pincode && errors.pincode && (
                <div className={errorClasses}>{errors.pincode}</div>
              )}
            </div>
          </div>
        </div>

        {/* Other Info Section */}
        <div className={sectionClasses}>
          <h2 className={sectionTitleClasses}>अन्य विवरण (Other Info)</h2>
          <div>
            <label htmlFor="notes" className={labelClasses}>नोट / टिप्पणी (Notes/Remarks)</label>
            <textarea
              id="notes"
              name="notes"
              rows="3"
              value={formData.notes}
              onChange={handleChange}
              className={`w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center mt-6">
          <button
            type="submit"
            className={buttonClasses}
            disabled={loading || Object.keys(errors).length > 0}
          >
            {loading ? 'सहेजा जा रहा है...' : 'सहेजें (Save)'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NayaVyaktiForm;
