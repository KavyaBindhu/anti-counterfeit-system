import React, { Component } from 'react'
import QRCode from "react-qr-code";

class GenerateQRDiv extends Component {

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
			<div id="content" className="mt-4">
				
				<h5 className="text-center"><i>📱 Generate Product QR Code</i></h5>

				<form className="my-3" onSubmit={this.handleSubmit}>
					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📦 Product ID
						</label>
						<input type="text" className="form-control" placeholder="Enter Product ID to generate QR code"
							name="text" 
							value={this.state.text} onChange={this.handleChange}
						/>
						<small style={{ color: '#999', marginTop: '0.5rem', display: 'block' }}>
							💡 Tip: Use the Product ID from the registration page. This QR code can be printed on product labels for easy verification.
						</small>
					</div>
					<button type="button" className="btn btn-primary btn-block">📱 Generate QR Code</button>
				</form>

				<QRCode value={this.state.text}/>
				
			</div>
		);
	}
}

export default GenerateQRDiv;