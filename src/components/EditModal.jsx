import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const EditModal = ({ record, onClose, onSave }) => {
  const [formData, setFormData] = useState(record);

  useEffect(() => {
    setFormData(record);
  }, [record]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('web_portal_data')
        .update(formData)
        .eq('id', record.id);

      if (error) {
        throw error;
      }
      onSave();
    } catch (error) {
      console.error('Error updating data:', error.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Edit Record</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="overflow-y-auto pr-2">
          {Object.keys(formData).map((key) => (
            key !== 'id' && key !== 'created_at' && (
              <div className="mb-4" key={key}>
                <label className="block text-gray-700 capitalize">{key.replace('_', ' ')}</label>
                <input
                  type="text"
                  name={key}
                  value={formData[key] || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            )
          ))}
          <div className="flex justify-end mt-6 pt-4 border-t">
            <button type="button" onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded-md mr-2">
              Cancel
            </button>
            <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditModal;
