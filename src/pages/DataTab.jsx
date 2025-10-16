import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import EditModal from '../components/EditModal';

const DataTab = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: records, error, count } = await supabase
        .from('web_portal_data')
        .select('*', { count: 'exact' })
        .range((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage - 1);

      if (error) {
        throw error;
      }
      setData(records);
      setTotalRecords(count);
    } catch (error) {
      console.error('Error fetching data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        const { error } = await supabase.from('web_portal_data').delete().eq('id', id);
        if (error) {
          throw error;
        }
        showToast('Record deleted successfully!', 'success');
        fetchData(); // Refresh data
      } catch (error) {
        console.error('Error deleting data:', error.message);
        showToast('Failed to delete record.', 'error');
      }
    }
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    setIsModalOpen(false);
    showToast('Record updated successfully!', 'success');
    fetchData();
  };

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: '' });
    }, 3000);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      {toast.show && (
        <div className={`fixed top-4 right-4 p-4 rounded-md text-white ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {toast.message}
        </div>
      )}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Data Records</h1>
        <Link to="/" className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <span className="ml-2">Home</span>
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">Name</th>
              <th className="py-2 px-4 border-b">Father Name</th>
              <th className="py-2 px-4 border-b">Mother Name</th>
              <th className="py-2 px-4 border-b">DOB</th>
              <th className="py-2 px-4 border-b">Gender</th>
              <th className="py-2 px-4 border-b">Mobile</th>
              <th className="py-2 px-4 border-b">Aadhar</th>
              <th className="py-2 px-4 border-b">Village Resident</th>
              <th className="py-2 px-4 border-b">Panchayat</th>
              <th className="py-2 px-4 border-b">Block</th>
              <th className="py-2 px-4 border-b">District</th>
              <th className="py-2 px-4 border-b">Pincode</th>
              <th className="py-2 px-4 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id}>
                <td className="py-2 px-4 border-b">{row.name}</td>
                <td className="py-2 px-4 border-b">{row.father_name}</td>
                <td className="py-2 px-4 border-b">{row.mother_name}</td>
                <td className="py-2 px-4 border-b">{row.dob}</td>
                <td className="py-2 px-4 border-b">{row.gender}</td>
                <td className="py-2 px-4 border-b">{row.mobile}</td>
                <td className="py-2 px-4 border-b">{row.aadhar}</td>
                <td className="py-2 px-4 border-b">{row.village_resident}</td>
                <td className="py-2 px-4 border-b">{row.panchayat}</td>
                <td className="py-2 px-4 border-b">{row.block}</td>
                <td className="py-2 px-4 border-b">{row.district}</td>
                <td className="py-2 px-4 border-b">{row.pincode}</td>
                <td className="py-2 px-4 border-b">
                  <button onClick={() => handleEdit(row)} className="bg-blue-500 text-white px-2 py-1 rounded mr-2">📝 Edit</button>
                  <button onClick={() => handleDelete(row.id)} className="bg-red-500 text-white px-2 py-1 rounded">❌ Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center mt-4">
        <div>
          <p className="text-sm text-gray-700">
            Showing {Math.min((currentPage - 1) * recordsPerPage + 1, totalRecords)} to {Math.min(currentPage * recordsPerPage, totalRecords)} of {totalRecords} results
          </p>
        </div>
        <div>
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md mr-2 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage((prev) => (prev * recordsPerPage < totalRecords ? prev + 1 : prev))}
            disabled={currentPage * recordsPerPage >= totalRecords}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
      {isModalOpen && (
        <EditModal
          record={selectedRecord}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default DataTab;
