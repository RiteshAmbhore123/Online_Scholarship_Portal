import React, { useEffect, useMemo, useState } from 'react';
import API from '../api';

function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // LOAD ALL APPLICATIONS
  const fetchApplications = async () => {
    try {
      const response = await API.get('/applications');
      setApplications(response.data.applications || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to load applications.'
      );
    }
  };

  // ADMIN LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      await API.post('/admin/login', { username, password });

      setIsLoggedIn(true);
      setPassword('');
      setMessage('Admin login successful!');

      await fetchApplications();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Invalid admin credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  // VERIFY ADMIN SESSION
  useEffect(() => {
    const verifyAdminSession = async () => {
      try {
        const response = await API.get('/admin/session');

        if (response.data.authenticated) {
          setIsLoggedIn(true);
          await fetchApplications();
        }
      } catch (error) {
        setIsLoggedIn(false);
        setApplications([]);
      } finally {
        setCheckingSession(false);
      }
    };

    verifyAdminSession();
  }, []);

  // APPROVE OR REJECT
  const updateStatus = async (id, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this application?`
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage('');

    try {
      await API.put(`/applications/${id}/status`, { status });

      setMessage(`Application ${status} successfully!`);
      await fetchApplications();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to update application status.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ADMIN LOGOUT
  const handleLogout = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await API.post('/admin/logout');

      setIsLoggedIn(false);
      setApplications([]);
      setUsername('');
      setPassword('');
      setSearchTerm('');
      setStatusFilter('All');

      setMessage(
        response.data.message || 'Admin logged out successfully.'
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Logout failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  // SEARCH AND FILTER APPLICATIONS
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (app.studentName || '').toLowerCase().includes(search) ||
        (app.email || '').toLowerCase().includes(search) ||
        (app.scholarshipName || '').toLowerCase().includes(search) ||
        (app.course || '').toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  // SHOW LOADING WHILE CHECKING SESSION
  if (checkingSession) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-3">Checking admin session...</p>
      </div>
    );
  }

  // ADMIN LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="card shadow p-4">
              <h2 className="text-center mb-4">Admin Login</h2>

              {message && (
                <div className="alert alert-info">{message}</div>
              )}

              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Admin Username</label>
                  <input
                    type="text"
                    className="form-control"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter admin username"
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Admin Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Login as Admin'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DASHBOARD STATISTICS
  const pendingCount = applications.filter(
    (app) => app.status === 'Submitted'
  ).length;

  const approvedCount = applications.filter(
    (app) => app.status === 'Approved'
  ).length;

  const rejectedCount = applications.filter(
    (app) => app.status === 'Rejected'
  ).length;

  // ADMIN DASHBOARD
  return (
    <div className="container py-5">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <h2>Admin Dashboard</h2>

        <button
          className="btn btn-outline-danger"
          onClick={handleLogout}
          disabled={loading}
        >
          Logout
        </button>
      </div>

      {message && (
        <div className="alert alert-info">{message}</div>
      )}

      {/* DASHBOARD STATISTICS */}
      <div className="row mb-4">

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h6>Total Applications</h6>
            <h3>{applications.length}</h3>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h6>Pending</h6>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h6>Approved</h6>
            <h3>{approvedCount}</h3>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card shadow-sm p-3 h-100">
            <h6>Rejected</h6>
            <h3>{rejectedCount}</h3>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="card shadow-sm p-3 mb-4">
        <h5 className="mb-3">Manage Applications</h5>

        <div className="row g-3">

          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email, scholarship or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Applications</option>
              <option value="Submitted">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="col-md-3">
            <button
              className="btn btn-primary w-100"
              onClick={async () => {
                setLoading(true);
                await fetchApplications();
                setLoading(false);
              }}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh Applications'}
            </button>
          </div>

        </div>
      </div>

      {/* APPLICATION TABLE */}
      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2">Processing...</p>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="alert alert-warning">
          No matching applications found.
        </div>
      ) : (
        <div className="card shadow-sm p-3">
          <h5 className="mb-3">
            Application Records ({filteredApplications.length})
          </h5>

          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">

              <thead className="table-dark">
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Scholarship</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app.applicationId}>
                    <td>{app.studentName}</td>
                    <td>{app.email}</td>
                    <td>{app.scholarshipName}</td>
                    <td>{app.course}</td>

                    <td>
                      <span
                        className={`badge ${
                          app.status === 'Approved'
                            ? 'bg-success'
                            : app.status === 'Rejected'
                            ? 'bg-danger'
                            : 'bg-warning text-dark'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td>
                      {app.status === 'Submitted' ? (
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() =>
                              updateStatus(app.applicationId, 'Approved')
                            }
                            disabled={loading}
                          >
                            Approve
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() =>
                              updateStatus(app.applicationId, 'Rejected')
                            }
                            disabled={loading}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted">Reviewed</span>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      )}

    </div>
  );
}

export default Admin;
