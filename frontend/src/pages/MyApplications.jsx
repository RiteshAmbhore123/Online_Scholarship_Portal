
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';

function MyApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // VERIFY STUDENT SESSION AND LOAD APPLICATIONS
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        // Verify the actual Flask session
        const sessionResponse = await API.get('/student/session');

        if (!sessionResponse.data.authenticated) {
          setMessage('Please login to view your applications.');
          return;
        }

        setStudent(sessionResponse.data.user);

        // Load applications for the authenticated student
        const response = await API.get('/my-applications');

        setApplications(response.data.applications || []);

      } catch (error) {
        setApplications([]);
        setStudent(null);

        if (error.response?.status === 401) {
          localStorage.removeItem('student');
          setMessage('Please login to view your applications.');
        } else {
          setMessage(
            error.response?.data?.message ||
            'Unable to load applications. Please try again.'
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // APPLICATION STATUS STYLE
  const getStatusClass = (status) => {
    if (status === 'Approved') return 'bg-success';
    if (status === 'Rejected') return 'bg-danger';
    return 'bg-warning text-dark';
  };

  const pending = applications.filter(
    app => app.status === 'Submitted'
  ).length;

  const approved = applications.filter(
    app => app.status === 'Approved'
  ).length;

  const rejected = applications.filter(
    app => app.status === 'Rejected'
  ).length;

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="container py-5">
        Loading applications...
      </div>
    );
  }

  // LOGIN REQUIRED SCREEN
  if (!student) {
    return (
      <div className="container py-5">
        <h2>My Applications</h2>

        <div className="alert alert-info mt-3">
          {message || 'Please login to view your applications.'}
        </div>

        <Link to="/login" className="btn btn-primary">
          Login Now
        </Link>
      </div>
    );
  }

  // STUDENT DASHBOARD
  return (
    <div className="container py-5">

      <h2 className="mb-2">My Applications</h2>

      <p className="text-muted mb-4">
        Welcome, {student.fullName || 'Student'}!
        Track your scholarship application status here.
      </p>

      {message && (
        <div className="alert alert-info">
          {message}
        </div>
      )}

      {/* APPLICATION SUMMARY */}
      <div className="row mb-4">

        <div className="col-md-4 mb-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Total Applications</h6>
            <h2>{applications.length}</h2>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Approved</h6>
            <h2 className="text-success">{approved}</h2>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Pending</h6>
            <h2 className="text-warning">{pending}</h2>
          </div>
        </div>

      </div>

      {/* APPLICATION HISTORY */}
      <div className="card shadow-sm border-0">
        <div className="card-body">

          <h5 className="mb-3">Application History</h5>

          {applications.length === 0 ? (
            <p className="text-muted">
              You have not submitted any applications yet.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>Scholarship</th>
                    <th>Course</th>
                    <th>Submitted Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map(app => (
                    <tr key={app.applicationId}>
                      <td>{app.scholarshipName}</td>
                      <td>{app.course}</td>
                      <td>
                        {new Date(app.submittedAt).toLocaleDateString()}
                      </td>
                      <td>
                        <span className={`badge ${getStatusClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          <p className="text-danger small">
            Rejected applications: {rejected}
          </p>

          <Link to="/application" className="btn btn-primary mt-2">
            Apply for Another Scholarship
          </Link>

        </div>
      </div>

    </div>
  );
}

export default MyApplications;
