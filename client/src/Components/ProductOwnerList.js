import React, { Component } from 'react'


class RenderProductOwnerInfo extends Component {

	

	renderOwnerList = (owners) => {
		return owners.map((owner, i) => {
			return <li key={i}>{owner}</li>
		})
	}


	render() {
		const { product } = this.props

		if (!product || !product.exists) {
			return <div style={{ color: '#ff6b6b', textAlign: 'center', padding: '1rem' }}>
				⚠️ Invalid Product ID - This product is not registered in the system
			</div>
		}
		
		return (
			<div className="mt-2">
				<h5 className="text-center- mb-3"><i>📦 Product Information:</i></h5>
				<p> <b>📦 Product ID:</b> <span style={{ color: '#00ff88', fontWeight: 'bold' }}>{ product.id }</span> </p>
				<p> <b>📝 Product Name:</b> { product.name } </p>
				<p> <b>🔢 Serial Number:</b> { product.model } </p>
				<p> <b>🏭 Manufacturer:</b> <span style={{ fontSize: '0.9rem', fontFamily: 'monospace' }}>{ product.manufacturer }</span> </p>
				<p> <b>👤 Current Owner:</b> <span style={{ fontSize: '0.9rem', fontFamily: 'monospace' }}>{ product.curOwner }</span> </p>
				<p>
					<b>📋 Blockchain based counterfeit History (from manufacturer to current owner):</b>
					<ol> {this.renderOwnerList(product.owners)} </ol>
				</p>
			</div>
		);
	}
}



class ProductOwnerList extends Component {

	constructor(props) {
		super(props)
		this.state = { productId: '', product: null, searched: false }
	}

	handleChange = (e) => {
		const { name, value } = e.target
		this.setState({ [name]: value })
	}

	handleSubmit = async (e) => {
		e.preventDefault()
		const { account, contract } = this.props
		const { productId } = this.state
		
		if (!productId || productId.trim() === '') {
			window.alert("📦 Please enter a Product ID")
			return
		}
		
		try {
			// Convert productId to number (contract expects uint)
			const productIdNum = parseInt(productId, 10)
			if (isNaN(productIdNum) || productIdNum < 0) {
				window.alert("📦 Please enter a valid Product ID (non-negative number)")
				return
			}
			
			const product = await contract.methods.getProduct(productIdNum).call({ from: account })
			console.log(product)
			this.setState({ product : product, searched : true })
		}
		catch (e) {
			console.error("Error fetching product:", e)
			const errorMsg = e.message || "Error occurred while fetching product information"
			window.alert(`❌ Error: ${errorMsg}`)
		}
	}


	render() {
		const { product, productId, searched } = this.state
		return (
			<div id="content" className="mt-4">

				<h5 className="text-center"><i>🔍 Verify Product Authenticity</i></h5>

				<form className="my-3" onSubmit={this.handleSubmit}>
					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📦 Product ID
						</label>
						<input type="text" className="form-control" placeholder="Enter Product ID (from QR code or label)"
							name="productId"
							value={productId} onChange={this.handleChange}
						/>
					</div>
					<button type="submit" className="btn btn-primary btn-block">🔍 Verify Product</button>
				</form>

				{/* only display product info if search has been performed at least once */}
				{ searched && <RenderProductOwnerInfo product = {product} /> }

			</div>
		);
	}
}

export default ProductOwnerList;