import { useState } from "react";

function StudentRegistration({ onStudentAdded }) {
  const [formData, setFormData] = useState({
    name: "",
    identifier: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const identifier = formData.identifier.trim();

    const isEmail = identifier.includes("@");

    const requestBody = {
      name: formData.name.trim(),
      email: isEmail ? identifier : "",
      phone: isEmail ? "" : identifier,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    };

    try {
      const response = await fetch(
        "http://localhost:8081/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      setMessage("Account created successfully!");

      if (onStudentAdded) {
        onStudentAdded({
          id: data.studentId,
          name: data.name,
          email: requestBody.email || null,
          phone: requestBody.phone || null,
        });
      }

      setFormData({
        name: "",
        identifier: "",
        password: "",
        confirmPassword: "",
      });

    } catch (err) {
      setError(
        "Unable to connect to backend. Make sure Spring Boot is running on port 8081."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3>Create Student Account</h3>
          <p>
            Create your account to start your career journey
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>

        <div>
          <label>Full Name</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div>
          <label>Email or Phone</label>

          <input
            type="text"
            name="identifier"
            value={formData.identifier}
            onChange={handleChange}
            placeholder="Enter email or phone"
            required
          />
        </div>

        <div>
          <label>Password</label>

          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            minLength={8}
            required
          />
        </div>

        <div>
          <label>Confirm Password</label>

          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            minLength={8}
            required
          />
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

      </form>

      {message && (
        <p style={{ color: "green", marginTop: "15px" }}>
          ✅ {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red", marginTop: "15px" }}>
          ❌ {error}
        </p>
      )}
    </section>
  );
}

export default StudentRegistration;