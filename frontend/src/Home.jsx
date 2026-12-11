import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from './api'
import './App.css'
import {
  FaGraduationCap,
  FaUserGraduate,
  FaFileAlt,
  FaCloudUploadAlt,
  FaSearch,
  FaClipboardCheck,
  FaShieldAlt,
  FaArrowRight,
  FaFacebook,
  FaInstagram,
  FaEnvelope
} from 'react-icons/fa'

function Home() {
  const [student, setStudent] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [message, setMessage] = useState('')

  // CHECK STUDENT SESSION
  useEffect(() => {
    const checkStudentSession = async () => {
      try {
        const response = await API.get('/student/session')

        if (response.data.authenticated) {
          setStudent(response.data.user)
        }
      } catch (error) {
        setStudent(null)

        if (error.response?.status === 401) {
          localStorage.removeItem('student')
        }
      } finally {
        setCheckingSession(false)
      }
    }

    checkStudentSession()
  }, [])

  // STUDENT LOGOUT
  const handleLogout = async () => {
    setMessage('')
    setLogoutLoading(true)

    try {
      const response = await API.post('/student/logout')

      localStorage.removeItem('student')
      setStudent(null)
      setMessage(response.data.message || 'Logged out successfully!')
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to logout. Please try again.'
      )
    } finally {
      setLogoutLoading(false)
    }
  }

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-lg-5">
        <div className="container-fluid">
          <Link className="navbar-brand portal-logo" to="/">
            <FaGraduationCap />
            <span>Scholar<span className="logo-highlight">Connect</span></span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarContent">
            <ul className="navbar-nav mx-auto">
              <li className="nav-item">
                <Link className="nav-link active" to="/">Home</Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#scholarships">Scholarships</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#about">About Us</a>
              </li>
            </ul>

            <div className="d-flex gap-2 flex-wrap align-items-center">
              {student && (
                <span className="text-success fw-semibold">
                  Hi, {student.fullName}
                </span>
              )}

              <Link to="/my-applications" className="btn btn-outline-success">
                My Applications
              </Link>

              {!checkingSession && (
                student ? (
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                  >
                    {logoutLoading ? 'Logging out...' : 'Logout'}
                  </button>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-outline-primary">
                      Login
                    </Link>
                    <Link to="/register" className="btn btn-primary">
                      Register
                    </Link>
                  </>
                )
              )}
            </div>
          </div>
        </div>
      </nav>

      {message && (
        <div className="container mt-3">
          <div className="alert alert-info">
            {message}
          </div>
        </div>
      )}

      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <span className="hero-tag">YOUR FUTURE STARTS HERE</span>
              <h1>
                Make Your Dreams
                <span className="text-highlight"> Affordable.</span>
              </h1>
              <p className="hero-description">
                Discover scholarship opportunities, submit applications
                online, and track your application status — all in one place.
              </p>

              <div className="d-flex flex-wrap gap-3 mt-4">
                <a href="#scholarships" className="btn btn-primary btn-lg">
                  Explore Scholarships <FaArrowRight className="ms-2" />
                </a>
                <Link to="/application" className="btn btn-outline-primary btn-lg">
                  Get Started
                </Link>
              </div>

              <div className="hero-trust mt-4">
                <FaShieldAlt /> Simple, Secure and Student Friendly
              </div>
            </div>

            <div className="col-lg-5 text-center mt-5 mt-lg-0">
              <div className="hero-card">
                <div className="hero-icon"><FaGraduationCap /></div>
                <h3>Education for Everyone</h3>
                <p>Find the financial support you need to achieve your goals.</p>
                <div className="hero-card-bottom">
                  <div><strong>Apply</strong><small>Online</small></div>
                  <div><strong>Track</strong><small>Applications</small></div>
                  <div><strong>Achieve</strong><small>Your Goals</small></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section container">
        <div className="row text-center g-3">
          <div className="col-6 col-md-3"><h2>100%</h2><p>Online Process</p></div>
          <div className="col-6 col-md-3"><h2>24/7</h2><p>Portal Access</p></div>
          <div className="col-6 col-md-3"><h2>3 Steps</h2><p>Easy Application</p></div>
          <div className="col-6 col-md-3"><h2>Secure</h2><p>Document Handling</p></div>
        </div>
      </section>

      <section className="content-section" id="scholarships">
        <div className="container text-center">
          <span className="section-tag">OPPORTUNITIES</span>
          <h2 className="section-title">Find the Right Scholarship</h2>
          <p className="section-description">
            Explore financial assistance opportunities and take the next step towards your education.
          </p>

          <div className="row g-4 mt-3">
            <div className="col-md-4">
              <div className="info-card">
                <FaGraduationCap />
                <h4>Merit Based</h4>
                <p>Scholarships for students based on academic performance and achievements.</p>
                <Link to="/application">Learn More <FaArrowRight /></Link>
              </div>
            </div>
            <div className="col-md-4">
              <div className="info-card">
                <FaUserGraduate />
                <h4>Need Based</h4>
                <p>Financial support opportunities for students who need assistance.</p>
                <Link to="/application">Learn More <FaArrowRight /></Link>
              </div>
            </div>
            <div className="col-md-4">
              <div className="info-card">
                <FaFileAlt />
                <h4>Government Schemes</h4>
                <p>Explore eligible government scholarship schemes and benefits.</p>
                <Link to="/application">Learn More <FaArrowRight /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="container">
          <div className="text-center">
            <span className="section-tag">OUR SERVICES</span>
            <h2 className="section-title">Everything in One Portal</h2>
            <p className="section-description">
              A simple platform to manage your scholarship journey.
            </p>
          </div>

          <div className="row g-4 mt-3">
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <FaSearch />
                <h5>Find Scholarships</h5>
                <p>Discover suitable scholarship opportunities.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <FaCloudUploadAlt />
                <h5>Upload Documents</h5>
                <p>Submit required documents securely online.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <FaClipboardCheck />
                <h5>Track Application</h5>
                <p>Check your scholarship application status.</p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="feature-card">
                <FaShieldAlt />
                <h5>Secure Platform</h5>
                <p>Keep your application information protected.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section" id="about">
        <div className="container text-center">
          <h2>Ready to Start Your Journey?</h2>
          <p>Take the first step towards your educational dreams today.</p>
          <Link to="/register" className="btn btn-light btn-lg">
            Create Your Account <FaArrowRight className="ms-2" />
          </Link>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-6">
              <h4><FaGraduationCap /> ScholarConnect</h4>
              <p>
                An online scholarship application portal designed to make
                scholarship discovery and application management easier.
              </p>
            </div>
            <div className="col-md-3">
              <h5>Quick Links</h5>
              <Link to="/">Home</Link>
              <a href="#scholarships">Scholarships</a>
              <a href="#features">Features</a>
            </div>
            <div className="col-md-3">
              <h5>Contact</h5>
              <p><FaEnvelope /> support@scholarconnect.in</p>
              <div className="social-icons">
                <FaFacebook /><FaInstagram />
              </div>
            </div>
          </div>
          <hr />
          <p className="copyright">© 2026 ScholarConnect. Academic Project.</p>
        </div>
      </footer>
    </div>
  )
}

export default Home
