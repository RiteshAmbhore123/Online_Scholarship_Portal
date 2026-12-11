import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

function Application() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  const [form, setForm] = useState({
    scholarshipName: '',
    course: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // VERIFY STUDENT SESSION
  useEffect(() => {
    const verifyStudent = async () => {
      try {
        const response = await API.get('/student/session');

        if (response.data.authenticated) {
          setStudent(response.data.user);
        } else {
          localStorage.removeItem('student');
          navigate('/login', { replace: true });
        }

      } catch (error) {
        localStorage.removeItem('student');

        if (error.response?.status === 401) {
          navigate('/login', { replace: true });
        } else {
          setMessage(
            'Unable to verify your session. Please try again.'
          );
        }
      } finally {
        setPageLoading(false);
      }
    };

    verifyStudent();
  }, [navigate]);

  // HANDLE FORM INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // SUBMIT APPLICATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage('');
    setSuccess(false);

    try {
      // Send only scholarship details.
      // Backend gets student identity from the session.
      const response = await API.post('/applications', {
        scholarshipName: form.scholarshipName,
        course: form.course
      });

      setMessage(response.data.message);
      setSuccess(true);

      setForm({
        scholarshipName: '',
        course: ''
      });

    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('student');
        navigate('/login', { replace: true });
        return;
      }

      setMessage(
        error.response?.data?.message ||
        'Unable to submit application. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  // SESSION VERIFICATION LOADING
  if (pageLoading) {
    return (
      <div className="container py-5">
        <p>Verifying student session...</p>
      </div>
    );
  }

  // SESSION ERROR
  if (!student) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {message || 'Please login to continue.'}
        </div>

        <Link to="/login" className="btn btn-primary">
          Login Now
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">

      <div className="card shadow-sm border-0">

        <div className="card-header bg-primary text-white p-4">
          <h2 className="mb-1">
            Scholarship Application Form
          </h2>
          <p className="mb-0">
            Complete your details to apply for a scholarship.
          </p>
        </div>

        <div className="card-body p-4">

          <h5 className="mb-3">
            Student Information
          </h5>

          {message && (
            <div className={`alert ${success ? 'alert-success' : 'alert-danger'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="row">

              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Student Name
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={student.fullName || ''}
                  readOnly
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Email Address
                </label>

                <input
                  type="email"
                  className="form-control"
                  value={student.email || ''}
                  readOnly
                />
              </div>

            </div>

            <hr />

            <h5 className="mb-3">
              Scholarship Details
            </h5>

            <div className="mb-3">
              <label className="form-label">
                Select Scholarship
              </label>

              <select
                className="form-select"
                name="scholarshipName"
                value={form.scholarshipName}
                onChange={handleChange}
                required
              >
                <option value="">
                  Choose a Scholarship
                </option>

                <option value="Merit Scholarship">
                  Merit Scholarship
                </option>

                <option value="Need-Based Scholarship">
                  Need-Based Scholarship
                </option>

                <option value="Government Scholarship">
                  Government Scholarship
                </option>
              </select>
            </div>

            <div className="mb-4">
              <label className="form-label">
                Course / Degree
              </label>

              <input
                type="text"
                className="form-control"
                name="course"
                value={form.course}
                onChange={handleChange}
                placeholder="Example: B.Tech Computer Science"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={loading}
            >
              {loading
                ? 'Submitting Application...'
                : 'Submit Application'}
            </button>

          </form>

          {success && (
            <div className="mt-4">
              <h5 className="text-success">
                Application Submitted Successfully!
              </h5>

              <p>
                Your scholarship application has been saved.
                You can now return to the homepage.
              </p>

              <Link to="/" className="btn btn-outline-primary">
                Back to Home
              </Link>

              <Link
                to="/my-applications"
                className="btn btn-outline-success ms-2"
              >
                View My Applications
              </Link>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}

export default Application;
