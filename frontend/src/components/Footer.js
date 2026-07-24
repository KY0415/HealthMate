function Footer() {
  return (
    <footer
      className="py-5 mt-0"
      style={{
        background: 'linear-gradient(135deg, #133126 0%, #1b4b3b 100%)',
      }}
    >
      <div className="container">
        <div className="row align-items-center g-4 text-center text-md-start">
          <div className="col-md-6">
            <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-2 mb-2">
              <span
                className="d-inline-flex align-items-center justify-content-center text-white fw-bold"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #22a06b 0%, #0f9d7a 100%)',
                }}
              >
                H
              </span>
              <h5 className="fw-bold text-white mb-0">HealthMate</h5>
            </div>

            <p className="mb-0 text-light opacity-75">
              A web-based fitness, diet, and nutrition management system.
            </p>
          </div>

          <div className="col-md-6 text-md-end">
            <small className="text-light opacity-75">
              Designed for healthier routines, better nutrition, and progress tracking.
            </small>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;