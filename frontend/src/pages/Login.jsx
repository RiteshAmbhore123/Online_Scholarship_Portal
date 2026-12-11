


import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaGraduationCap, FaEnvelope, FaLock } from 'react-icons/fa'
import API from '../api'
import './Auth.css'

function Login() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await API.post('/login', form)

      setMessage(response.data.message)

      // Demo only: keep basic user details for the frontend.
      // This is not a secure authentication session.
      localStorage.setItem(
        'student',
        JSON.stringify(response.data.user)
      )

      setTimeout(() => {
        navigate('/application')
      }, 1000)

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          <FaGraduationCap /> ScholarConnect
        </Link>

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Login to your student account
        </p>

        {message && (
          <div className="alert alert-info">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <div className="auth-input">
            <FaEnvelope />

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>

          <div className="auth-input">
            <FaLock />

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-options">
            <label className="remember">
              <input type="checkbox" />
              Remember me
            </label>

            <span>Forgot Password?</span>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Register Now</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  )
}

export default Login
