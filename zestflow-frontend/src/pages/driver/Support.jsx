import React, { useState } from 'react';
import api from '../../services/api';
import { getList } from '../../utils/apiHelpers';

const Support = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState('');

  const submitTicket = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      await api.post('/drivers/support/ticket', { subject, message });
      setStatus('Ticket submitted. Our team will respond within 24 hours.');
      setSubject('');
      setMessage('');
      loadTickets();
    } catch (error) {
      setStatus(error.response?.data?.message || 'Failed to submit ticket');
    }
  };

  const loadTickets = async () => {
    try {
      const response = await api.get('/drivers/support/tickets');
      setTickets(getList(response));
    } catch (error) {
      console.error(error);
    }
  };

  React.useEffect(() => {
    loadTickets();
  }, []);

  return (
    <div className="driver-support flex-col gap-md">
      <h1 className="headline-sm">Partner Support</h1>
      <p className="body-md" style={{ color: 'var(--color-on-surface-variant)' }}>Need help? Our support team is here for delivery partners.</p>

      <form onSubmit={submitTicket} className="level-1 flex-col gap-md" style={{ padding: 'var(--spacing-stack-lg)', borderRadius: 'var(--rounded-xl)' }}>
        <label className="flex-col gap-sm" style={{ display: 'flex' }}>
          <span className="label-md">Subject</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} required style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
        </label>
        <label className="flex-col gap-sm" style={{ display: 'flex' }}>
          <span className="label-md">Message</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} style={{ padding: '12px', borderRadius: 'var(--rounded-md)', border: '1px solid var(--color-outline-variant)' }} />
        </label>
        {status && <p className="body-md">{status}</p>}
        <button type="submit" className="btn-primary">Submit Ticket</button>
      </form>

      {tickets.length > 0 && (
        <section className="level-1" style={{ padding: 'var(--spacing-stack-md)', borderRadius: 'var(--rounded-lg)' }}>
          <h2 className="title-lg" style={{ marginBottom: '12px' }}>Previous Tickets</h2>
          {tickets.map((ticket, i) => (
            <div key={i} className="body-md" style={{ padding: '8px 0', borderBottom: '1px solid var(--color-outline-variant)' }}>{ticket.subject || 'Support request'}</div>
          ))}
        </section>
      )}
    </div>
  );
};

export default Support;
