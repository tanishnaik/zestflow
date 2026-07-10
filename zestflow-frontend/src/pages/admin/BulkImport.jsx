import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const BulkImport = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [entityType, setEntityType] = useState('restaurants');
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/admin/bulk-import/jobs');
      setJobs(data?.data || []);
    } catch (e) { /* silent */ }
  };

  // Poll job status while processing
  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(async () => {
      try {
        const { data } = await api.get(`/admin/bulk-import/jobs/${jobId}`);
        const job = data?.data;
        if (job?.status === 'completed' || job?.status === 'failed') {
          setJobStatus(job);
          clearInterval(interval);
          fetchJobs();
        }
      } catch (e) { clearInterval(interval); }
    }, 2000);
    return () => clearInterval(interval);
  }, [jobId]);

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', entityType);

    setLoading(true);
    setStatus(null);
    setJobStatus(null);
    try {
      const { data } = await api.post('/admin/bulk-import/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const id = data?.data?.jobId;
      setJobId(id);
      setStatus(`Import job started. Job ID: ${id}. Polling for status...`);
      fetchJobs();
    } catch (error) {
      console.error('Import failed', error);
      setStatus(`Import failed: ${error.response?.data?.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-bulk-import flex-col gap-lg">
      <h1 className="headline-md">Bulk Import</h1>
      
      <div className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
        <h2 className="title-lg">Upload CSV Data</h2>
        
        <div className="flex gap-md items-center">
          <label className="body-md">Entity Type:</label>
          <select
            className="body-md"
            style={{ padding: '8px', borderRadius: 'var(--rounded)', border: '1px solid var(--color-surface-dim)' }}
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
          >
            <option value="restaurants">Restaurants</option>
            <option value="drivers">Drivers</option>
          </select>
        </div>

        <div className="flex gap-md items-center">
          <input type="file" accept=".csv" onChange={e => setFile(e.target.files[0])} />
        </div>

        <button className="btn-primary" style={{ width: 'fit-content' }} onClick={handleUpload} disabled={!file || loading}>
          {loading ? 'Uploading...' : 'Start Import'}
        </button>

        {status && (
          <div className="label-md" style={{ padding: '12px', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--rounded)' }}>
            {status}
          </div>
        )}
        
        {jobStatus && (
          <div className="flex-col gap-sm" style={{
            padding: '12px',
            backgroundColor: jobStatus.status === 'completed' ? 'var(--color-secondary-container)' : 'var(--color-error-container)',
            borderRadius: 'var(--rounded)'
          }}>
            <p className="body-md"><strong>Status:</strong> {jobStatus.status}</p>
            <p className="body-md"><strong>Total Rows:</strong> {jobStatus.totalRows}</p>
            <p className="body-md"><strong>Processed:</strong> {jobStatus.processedRows} success, {jobStatus.failedRows} failed</p>
          </div>
        )}
      </div>

      {jobs.length > 0 && (
        <div className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg">Recent Import Jobs</h2>
          {jobs.slice(0, 5).map(job => (
            <div key={job._id} className="flex justify-between items-center body-md" style={{ padding: '8px 0', borderBottom: '1px solid var(--color-surface-dim)' }}>
              <span>{job.type} — {job.originalFileName}</span>
              <span style={{
                padding: '2px 10px',
                borderRadius: 'var(--rounded-full)',
                backgroundColor: job.status === 'completed' ? 'var(--color-secondary-container)' : job.status === 'failed' ? 'var(--color-error-container)' : 'var(--color-surface-container)',
                fontSize: '12px'
              }}>{job.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BulkImport;
