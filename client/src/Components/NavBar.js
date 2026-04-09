import React, { Component } from 'react'
import { Link, withRouter } from 'react-router-dom'

class NavBar extends Component {

	constructor(props) {
		super(props)
		this.state = { text: '' }
	}


	handleChange = (e) => {
		const { name, value } = e.target
		this.setState({ [name]: value })
	}


	render() {
		return (
      <React.Fragment>

        <div className="container py-4">
          <h1 className="text-center app-title"><i>🔗 Blockchain based counterfeit Management System</i></h1>
          <h6 className="text-center account-info"><i>Connected Account: {this.props.account || 'Not Connected'}</i></h6>
        </div>

        <nav className="navbar navbar-expand-sm navbar-light modern-navbar">
          
          <button className="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse justify-content-center" id="navbarNav">
            <ul className="navbar-nav">
              <li className="nav-item">
                <Link className={`nav-link ${this.props.location.pathname === '/' ? 'active' : ''}`} to="/">🔍 Verify Product</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${this.props.location.pathname === '/admin' ? 'active' : ''}`} to="/admin">🏭 Admin</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${this.props.location.pathname === '/manufacturer' ? 'active' : ''}`} to="/manufacturer">📦 Register Product</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${this.props.location.pathname === '/sell' ? 'active' : ''}`} to="/sell">🔄 Transfer Product</Link>
              </li>
              <li className="nav-item">
                <Link className={`nav-link ${this.props.location.pathname === '/qr' ? 'active' : ''}`} to="/qr">📱 QR Code</Link>
              </li>
            </ul>
          </div>

        </nav>

      </React.Fragment>
		);
	}
}

export default withRouter(NavBar);