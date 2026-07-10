import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { getData } from '../../utils/apiHelpers';

const DOC_TYPES = [
  { id: 'driving_license', label: 'Driving License' },
  { id: 'aadhar', label: 'Aadhar Card' },
  { id: 'pan', label: 'PAN Card' },
  { id: 'rc', label: 'Vehicle RC' },
  { id: 'insurance', label: 'Insurance' },
];

const Compliance = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/drivers/documents');
      setDocuments(getData(response) || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading documents...</div>;

  return (
    <div className="driver-compliance flex-col gap-md">
      <h1 className="headline-sm">Compliance Documents</h1>
      <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>Keep your documents verified to stay active on the platform.</p>

      <div className="flex-col gap-md">
        {DOC_TYPES.map((docType) => {
          const uploaded = documents.find((d) => d.type === docType.id);
          return (
            <div key={docType.id} className="level-1 flex justify-between items-center" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
              <div>
                <h3 className="title-lg">{docType.label}</h3>
                <p className="label-md" style={{ color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
                  {uploaded ? `Status: ${uploaded.status}` : 'Not uploaded'}
                </p>
              </div>
              <span className="label-sm" style={{
                padding: '6px 12px',
                borderRadius: 'var(--rounded-full)',
                background: uploaded?.status === 'verified' ? 'var(--color-secondary-container)' : uploaded ? 'var(--color-primary-fixed)' : 'var(--color-surface-container)',
              }}>
                {uploaded?.status === 'verified' ? 'Verified' : uploaded ? 'Pending' : 'Required'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Compliance;
