import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleRegister = (e) => {
    e.preventDefault();
    // Placeholder token for now
    localStorage.setItem('token', 'placeholder-token');
    navigate('/chat');
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow">
            <div className="card-body">
              <h4 className="text-center mb-4">Register</h4>
              <form onSubmit={handleRegister}>
                <input type="text" className="form-control mb-3" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                <input type="email" className="form-control mb-3" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                <input type="password" className="form-control mb-3" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                <button className="btn btn-success w-100" type="submit">Register</button>
              </form>
              <div className="text-center mt-3">
                <small>Already have an account? <Link to="/">Login</Link></small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;