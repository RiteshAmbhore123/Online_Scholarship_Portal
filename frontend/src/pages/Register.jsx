import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaGraduationCap,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock
} from 'react-icons/fa'
import API from '../api'
import './Auth.css'

function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await API.post('/register', form)
      setMessage(response.data.message)

      setTimeout(() => navigate('/login'), 1200)
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <Link to="/" className="auth-logo">
          <FaGraduationCap /> ScholarConnect
        </Link>

        <h2>Create Your Account</h2>
        <p className="auth-subtitle">
          Register to explore scholarship opportunities
        </p>

        {message && <div className="alert alert-info">{message}</div>}

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <div className="auth-input">
            <FaUser />
            <input name="fullName" type="text"
              placeholder="Enter your full name"
              value={form.fullName} onChange={handleChange} required />
          </div>

          <label>Email Address</label>
          <div className="auth-input">
            <FaEnvelope />
            <input name="email" type="email"
              placeholder="Enter your email"
              value={form.email} onChange={handleChange} required />
          </div>

          <label>Mobile Number</label>
          <div className="auth-input">
            <FaPhone />
            <input name="mobile" type="tel"
              placeholder="Enter your mobile number"
              value={form.mobile} onChange={handleChange} required />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <FaLock />
            <input name="password" type="password"
              placeholder="Create a password"
              value={form.password} onChange={handleChange}
              minLength="8" required />
          </div>

          <label>Confirm Password</label>
          <div className="auth-input">
            <FaLock />
            <input name="confirmPassword" type="password"
              placeholder="Confirm your password"
              value={form.confirmPassword} onChange={handleChange}
              required />
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="back-home">← Back to Home</Link>
      </div>
    </div>
  )
}

export default Register
