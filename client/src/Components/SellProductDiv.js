import React, { Component } from 'react'

class SellProductDiv extends Component {

	constructor(props) {
		super(props)
		this.state = { productId: '', customer: '' }
	}


	handleChange = (e) => {
		const { name, value } = e.target
		this.setState({ [name]: value })
	}


	handleSubmit = async (e) => {
		e.preventDefault()
		const { account, contract } = this.props
		const { productId, customer } = this.state
		
		if (!productId || productId.trim() === '') {
			window.alert("📦 Please enter a Product ID")
			return
		}
		
		if (!customer || customer.trim() === '') {
			window.alert("👤 Please enter the new owner's address")
			return
		}
		
		// Validate Ethereum address format
		if (!/^0x[a-fA-F0-9]{40}$/.test(customer.trim())) {
			window.alert("Please enter a valid Ethereum address (0x followed by 40 hex characters)")
			return
		}
		
		// Convert productId to number (contract expects uint)
		const productIdNum = parseInt(productId, 10)
		if (isNaN(productIdNum) || productIdNum < 0) {
			window.alert("📦 Please enter a valid Product ID (non-negative number)")
			return
		}
		
		try {
			
			// Estimate gas and add 30% buffer
			const gasEstimate = await contract.methods.updateOwnership(productIdNum, customer.trim()).estimateGas({ from: account })
			const gasWithBuffer = Math.floor(gasEstimate * 1.3)
			
			const result = await contract.methods.updateOwnership(productIdNum, customer.trim()).send({ 
				from: account,
				gas: gasWithBuffer
			})
			
			console.log("Transaction result:", result)
			window.alert(`✅ Product Ownership Transferred Successfully!\n\n📦 Product ID: ${productIdNum}\n👤 New Owner: ${customer}`)
			// Reset form
			this.setState({ productId: '', customer: '' })
		}
		catch (e) {
			console.error("Error updating ownership:", e)
			
			// Check if transaction actually succeeded despite the error
			if (e.receipt && e.receipt.status === true) {
				if (e.events && e.events.OwnershipUpdated) {
					console.log("Transaction succeeded despite gas warning")
					window.alert(`✅ Product Ownership Transferred Successfully!\n\n📦 Product ID: ${productIdNum}\n👤 New Owner: ${customer}`)
					this.setState({ productId: '', customer: '' })
					return
				}
			}
			
			let errorMsg = e.message || "Error occurred while updating ownership"
			if (errorMsg.includes("out of gas") || errorMsg.includes("gas")) {
				errorMsg = "Transaction ran out of gas. This has been fixed - please try again."
			} else if (errorMsg.includes("Not authorized") || errorMsg.includes("Not authorized")) {
				errorMsg = "⚠️ You are not the current owner of this product. Only the current owner can transfer ownership."
			}
			
			window.alert(`Error: ${errorMsg}`)
		}
	}


	render() {
		return (
			<div id="content" className="mt-4">

				<h5 className="text-center"><i>🔄 Transfer Product Ownership</i></h5>

				<form className="my-3" onSubmit={this.handleSubmit}>
					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📦 Product ID
						</label>
						<input type="text" className="form-control" placeholder="Enter Product ID"
							name="productId"
							value={this.state.productId} onChange={this.handleChange}
						/>
					</div>
					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							👤 New Owner Address
						</label>
						<input type="text" className="form-control" placeholder="Enter recipient's Ethereum address (0x...)"
							name="customer"
							value={this.state.customer} onChange={this.handleChange}
						/>
					</div>
					<button type="submit" className="btn btn-primary btn-block">🔄 Transfer Product</button>
				</form>

			</div>
		);
	}
}

export default SellProductDiv;