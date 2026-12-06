function Dashboard() {
  return (
    <div className="dashboard">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="logo">
          🎓 Smart Career
        </div>

        <nav>

          <a className="active">
            🏠 Dashboard
          </a>

          <a>
            📝 Student Registration
          </a>

          <a>
            👤 My Profile
          </a>

          <a>
            🧠 My Skills
          </a>

          <a>
            🎯 Career Matches
          </a>

          <a>
            📊 Career Details
          </a>

          <a>
            📚 Learning Resources
          </a>

        </nav>

      </aside>


      {/* Main Content */}

      <main className="dashboard-main">

        {/* Header */}

        <header className="dashboard-header">

          <div>

            <h1>
              Welcome back, Puja! 👋
            </h1>

            <p>
              Here's your career guidance overview.
            </p>

          </div>

          <div className="profile-circle">
            P
          </div>

        </header>


        {/* Summary Cards */}

        <section className="stats">

          <div className="stat-card">
            <span>🧠</span>
            <h3>4</h3>
            <p>Total Skills</p>
          </div>

          <div className="stat-card">
            <span>🎯</span>
            <h3>3</h3>
            <p>Career Matches</p>
          </div>

          <div className="stat-card">
            <span>📚</span>
            <h3>4</h3>
            <p>Learning Resources</p>
          </div>

          <div className="stat-card">
            <span>⭐</span>
            <h3>100%</h3>
            <p>Best Match</p>
          </div>

        </section>


        {/* Student + Career */}

        <section className="dashboard-grid">

          {/* Student Profile */}

          <div className="dashboard-card">

            <div className="card-header">

              <h2>Student Profile</h2>

              <button>
                Edit
              </button>

            </div>

            <div className="profile-info">

              <p>
                <strong>Name:</strong>{" "}
                Puja Raskar
              </p>

              <p>
                <strong>Email:</strong>{" "}
                pujaraskar2005@gmail.com
              </p>

              <p>
                <strong>Education:</strong>{" "}
                BCA
              </p>

              <p>
                <strong>Year:</strong>{" "}
                Third Year
              </p>

              <p>
                <strong>Interests:</strong>{" "}
                JAVA
              </p>

            </div>

          </div>


          {/* Best Career */}

          <div className="dashboard-card career-highlight">

            <h2>
              🎯 Best Career Match
            </h2>

            <h3>
              Data Analyst
            </h3>

            <div className="match">
              100% Match
            </div>

            <p>
              Your current skills and interests make
              this career a strong career option for you.
            </p>

            <button className="primary-btn">
              View Career Details →
            </button>

          </div>

        </section>


        {/* Skill Progress */}

        <section className="dashboard-card">

          <div className="card-header">

            <div>

              <h2>
                🧠 My Skills
              </h2>

              <p>
                Your current skill profile
              </p>

            </div>

            <button>
              View All
            </button>

          </div>


          <div className="skills-list">

            {/* Java */}

            <div className="skill-row">

              <span>
                Java
              </span>

              <div className="progress">

                <div
                  className="progress-bar"
                  style={{ width: "80%" }}
                ></div>

              </div>

              <b>
                Intermediate
              </b>

            </div>


            {/* SQL */}

            <div className="skill-row">

              <span>
                SQL
              </span>

              <div className="progress">

                <div
                  className="progress-bar"
                  style={{ width: "80%" }}
                ></div>

              </div>

              <b>
                Intermediate
              </b>

            </div>


            {/* React */}

            <div className="skill-row">

              <span>
                React
              </span>

              <div className="progress">

                <div
                  className="progress-bar"
                  style={{ width: "80%" }}
                ></div>

              </div>

              <b>
                Intermediate
              </b>

            </div>


            {/* Git */}

            <div className="skill-row">

              <span>
                Git
              </span>

              <div className="progress">

                <div
                  className="progress-bar"
                  style={{ width: "80%" }}
                ></div>

              </div>

              <b>
                Intermediate
              </b>

            </div>

          </div>


          {/* Missing Skills */}

          <div className="missing-skills">

            <h3>
              ⚠ Skills to Improve
            </h3>

            <div className="skill-list">

              <span className="skill-tag missing-skill">
                ⚠ Spring Boot
              </span>

              <span className="skill-tag missing-skill">
                ⚠ REST API
              </span>

            </div>

          </div>

        </section>


        {/* Career Recommendations */}

        <section className="dashboard-card">

          <div className="card-header">

            <h2>
              🎯 Career Recommendations
            </h2>

            <button>
              View All
            </button>

          </div>


          <div className="career-list">

            <div className="career-item">

              <div>

                <h3>
                  Data Analyst
                </h3>

                <p>
                  SQL
                </p>

              </div>

              <strong>
                100%
              </strong>

            </div>


            <div className="career-item">

              <div>

                <h3>
                  Full Stack Developer
                </h3>

                <p>
                  Java • SQL • React • Spring Boot • Git
                </p>

              </div>

              <strong>
                60%
              </strong>

            </div>


            <div className="career-item">

              <div>

                <h3>
                  Java Backend Developer
                </h3>

                <p>
                  Java • SQL • Spring Boot • REST API • Git
                </p>

              </div>

              <strong>
                60%
              </strong>

            </div>

          </div>

        </section>


        {/* Learning Resources */}

        <section className="dashboard-card">

          <div className="card-header">

            <h2>
              📚 Learning Resources
            </h2>

            <button>
              View All
            </button>

          </div>


          <div className="resources">

            <div className="resource">

              <h3>
                Spring Boot Official Guide
              </h3>

              <p>
                Backend Development
              </p>

              <a
                href="https://spring.io/guides"
                target="_blank"
                rel="noopener noreferrer"
              >
                Start Learning →
              </a>

            </div>


            <div className="resource">

              <h3>
                REST API Tutorial
              </h3>

              <p>
                API Development
              </p>

              <a
                href="https://developer.mozilla.org/en-US/docs/Glossary/REST"
                target="_blank"
                rel="noopener noreferrer"
              >
                Start Learning →
              </a>

            </div>


            <div className="resource">

              <h3>
                React Documentation
              </h3>

              <p>
                Frontend Development
              </p>

              <a
                href="https://react.dev/learn"
                target="_blank"
                rel="noopener noreferrer"
              >
                Start Learning →
              </a>

            </div>


            <div className="resource">

              <h3>
                Git Documentation
              </h3>

              <p>
                Version Control
              </p>

              <a
                href="https://git-scm.com/doc"
                target="_blank"
                rel="noopener noreferrer"
              >
                Start Learning →
              </a>

            </div>

          </div>

        </section>


        {/* Footer */}

        <footer className="dashboard-footer">

          <p>
            Smart Career Guidance System © 2026
          </p>

        </footer>

      </main>

    </div>
  );
}

export default Dashboard;