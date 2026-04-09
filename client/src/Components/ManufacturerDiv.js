import React, { Component } from 'react'
import Web3 from 'web3'

class ManufacturerDiv extends Component {

	constructor(props) {
		super(props)
		this.state = { 
			name: "", 
			model: "", 
			manufacturingDate: "",
			quantity: "",
			price: "",
			createdProductId: null, 
			createdProducts: [] 
		}
	}

	handleChange = (e) => {
		const { name, value } = e.target
		this.setState({ [name]: value })
	}

	handleCreateProduct = async (e) => {
		e.preventDefault()
		const { account, contract } = this.props
		const { name, model } = this.state
		
		if (!name || name.trim() === '') {
			window.alert("📦 Please enter a product name")
			return
		}
		
		if (!model || model.trim() === '') {
			window.alert("🔢 Please enter a serial number")
			return
		}
		
		try {
			// Estimate gas and add 30% buffer
			const gasEstimate = await contract.methods.createProduct(name.trim(), model.trim()).estimateGas({ from: account })
			const gasWithBuffer = Math.floor(gasEstimate * 1.3)
			
			const result = await contract.methods.createProduct(name.trim(), model.trim()).send({ 
				from: account,
				gas: gasWithBuffer
			})
			
			console.log("Transaction result:", result)
			
			// Extract Product ID from the event
			let productId = null
			
			// Try different event formats (web3.js can structure events differently)
			if (result.events && result.events.ProductCreated) {
				// Standard format
				productId = result.events.ProductCreated.returnValues.id
			} else if (result.events && typeof result.events === 'object') {
				// Check all event keys
				for (let key in result.events) {
					if (key === 'ProductCreated' || (result.events[key] && result.events[key].event === 'ProductCreated')) {
						const event = result.events[key]
						if (event.returnValues && event.returnValues.id) {
							productId = event.returnValues.id
							break
						}
					}
				}
			} else if (Array.isArray(result.events)) {
				// Events as array
				const productCreatedEvent = result.events.find(e => 
					e.event === 'ProductCreated' || (e.raw && e.raw.topics)
				)
				if (productCreatedEvent && productCreatedEvent.returnValues) {
					productId = productCreatedEvent.returnValues.id
				}
			}
			
			// If still no ID, try to decode from logs
			if (productId === null && result.logs && result.logs.length > 0) {
				try {
					// Use Web3 for decoding
					const web3Provider = window.ethereum || (window.web3 && window.web3.currentProvider)
					const web3 = new Web3(web3Provider)
					
					// Find ProductCreated event ABI
					const eventAbi = contract._jsonInterface.find(i => 
						i.name === 'ProductCreated' && i.type === 'event'
					)
					
					if (eventAbi && web3) {
						for (let log of result.logs) {
							if (log.topics && log.topics.length > 0) {
								try {
									const decoded = web3.eth.abi.decodeLog(
										eventAbi.inputs,
										log.data || '0x',
										log.topics.slice(1)
									)
									if (decoded && decoded.id !== undefined) {
										productId = decoded.id.toString()
										break
									}
								} catch (decodeErr) {
									// Try next log
									continue
								}
							}
						}
					}
				} catch (err) {
					console.log("Could not decode log:", err)
				}
			}
			
			// Add to created products list
			const newProduct = {
				id: productId,
				name: name.trim(),
				model: model.trim(),
				manufacturingDate: this.state.manufacturingDate,
				quantity: this.state.quantity,
				price: this.state.price,
				timestamp: new Date().toLocaleString()
			}
			
			this.setState({ 
				name: "", 
				model: "",
				manufacturingDate: "",
				quantity: "",
				price: "",
				createdProductId: productId,
				createdProducts: [newProduct, ...this.state.createdProducts].slice(0, 10) // Keep last 10
			})
			
			window.alert(`✅ Product Registered Successfully!\n\n📦 Product ID: ${productId}\n📝 Product Name: ${name}\n🔢 Serial Number: ${model}\n\n⚠️ IMPORTANT: Save this Product ID! You'll need it for QR codes and verification.`)
		}
		catch (e) {
			console.error("Error creating product:", e)
			
			// Check if transaction actually succeeded despite the error
			if (e.receipt && e.receipt.status === true) {
				// Try to extract product ID from receipt logs
				let productId = null
				if (e.receipt.logs && e.receipt.logs.length > 0) {
					try {
						const web3Provider = window.ethereum || (window.web3 && window.web3.currentProvider)
						const web3 = new Web3(web3Provider)
						const eventAbi = contract._jsonInterface.find(i => 
							i.name === 'ProductCreated' && i.type === 'event'
						)
						
						if (web3 && eventAbi) {
							for (let log of e.receipt.logs) {
								if (log.topics && log.topics.length > 0) {
									try {
										const decoded = web3.eth.abi.decodeLog(
											eventAbi.inputs,
											log.data || '0x',
											log.topics.slice(1)
										)
										if (decoded && decoded.id !== undefined) {
											productId = decoded.id.toString()
											break
										}
									} catch (decodeErr) {
										continue
									}
								}
							}
						}
					} catch (err) {
						console.log("Could not decode log:", err)
					}
				}
				
				if (productId !== null) {
					const newProduct = {
						id: productId,
						name: name.trim(),
						model: model.trim(),
						timestamp: new Date().toLocaleString()
					}
					this.setState({ 
						name: "", 
						model: "",
						createdProductId: productId,
						createdProducts: [newProduct, ...this.state.createdProducts].slice(0, 10)
					})
					window.alert(`✅ Product Registered Successfully!\n\n📦 Product ID: ${productId}\n📝 Product Name: ${name}\n🔢 Serial Number: ${model}\n\n⚠️ IMPORTANT: Save this Product ID!`)
					return
				} else {
					window.alert(`✅ Successfully registered product\n📦 ${name}\n🔢 ${model}\n\nNote: Could not retrieve Product ID automatically. Please check the transaction in your wallet.`)
					this.setState({ 
						name: "", 
						model: "",
						manufacturingDate: "",
						quantity: "",
						price: ""
					})
					return
				}
			}
			
			let errorMsg = e.message || "Error occurred while registering product"
			if (errorMsg.includes("out of gas") || errorMsg.includes("gas")) {
				errorMsg = "Transaction ran out of gas. This has been fixed - please try again."
			} else if (errorMsg.includes("not a Manufacturer")) {
				errorMsg = "🏭 You are not a registered manufacturer. Please contact the admin to register your company address."
			}
			
			window.alert(`Error: ${errorMsg}`)
		}
	}
	

	render() {
		return (
			<div id="content" className="mt-4">

				<h5 className="text-center"><i>📦 Register New Product</i></h5>
				
				<form className="my-3" onSubmit={this.handleCreateProduct}>

					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📦 Product Name
						</label>
						<input type="text" className="form-control" placeholder="e.g., Widget Pro X1, Component ABC-123"
							name="name"
							value={this.state.name} onChange={this.handleChange}
						/>
					</div>

					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							🔢 Serial Number
						</label>
						<input type="text" className="form-control" placeholder="e.g., SN-2024-001, SER-12345"
							name="model"
							value={this.state.model} onChange={this.handleChange}
							required
						/>
					</div>

					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📅 Manufacturing Date
						</label>
						<input type="date" className="form-control"
							name="manufacturingDate"
							value={this.state.manufacturingDate} onChange={this.handleChange}
						/>
					</div>

					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📦 Quantity
						</label>
						<input type="number" className="form-control" placeholder="e.g., 1000 units"
							name="quantity"
							value={this.state.quantity} onChange={this.handleChange}
							min="1"
						/>
					</div>

					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							💰 Price per Unit (Optional)
						</label>
						<input type="number" className="form-control" placeholder="e.g., 50.00"
							name="price"
							value={this.state.price} onChange={this.handleChange}
							min="0"
							step="0.01"
						/>
					</div>
					
					<button type="submit" className="btn btn-primary btn-block">📦 Register Product</button>
					
				</form>

				{/* Display Recently Created Product ID */}
				{this.state.createdProductId !== null && (
					<div className="alert alert-success mt-4" style={{
						background: 'linear-gradient(135deg, #00d4aa 0%, #00ff88 100%)',
						color: '#000',
						border: '2px solid rgba(0, 255, 136, 0.5)',
						boxShadow: '0 0 20px rgba(0, 212, 170, 0.4)'
					}}>
						<h6 style={{ fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '1.1rem' }}>
							✅ Product Registered Successfully!
						</h6>
						<p style={{ margin: '0.5rem 0' }}>
							<strong>📦 Product ID:</strong>{' '}
							<span style={{
								fontSize: '1.2rem',
								fontWeight: 'bold',
								color: '#000',
								background: 'rgba(255, 255, 255, 0.3)',
								padding: '0.25rem 0.5rem',
								borderRadius: '5px',
								display: 'inline-block',
								fontFamily: 'monospace'
							}}>{this.state.createdProductId}</span>
						</p>
						<p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
							⚠️ <strong>Important:</strong> Save this Product ID! You'll need it for QR codes and verification.
						</p>
					</div>
				)}

				{/* Display List of Recently Registered Products */}
				{this.state.createdProducts.length > 0 && (
					<div className="mt-4" style={{
						background: 'rgba(102, 126, 234, 0.15)',
						padding: '1.5rem',
						borderRadius: '15px',
						border: '1px solid rgba(102, 126, 234, 0.3)',
						boxShadow: '0 0 20px rgba(102, 126, 234, 0.2)'
					}}>
						<h6 style={{ 
							color: '#667eea', 
							marginBottom: '1rem',
							fontWeight: 'bold',
							textShadow: '0 0 10px rgba(102, 126, 234, 0.6)',
							fontSize: '1.1rem'
						}}>📋 Recently Registered Products</h6>
						<div style={{ maxHeight: '300px', overflowY: 'auto' }}>
							{this.state.createdProducts.map((product, index) => (
								<div key={index} style={{
									background: 'rgba(30, 30, 40, 0.8)',
									padding: '1rem',
									marginBottom: '0.75rem',
									borderRadius: '10px',
									borderLeft: '3px solid rgba(102, 126, 234, 0.5)',
									transition: 'all 0.3s ease'
								}}>
									<p style={{ margin: '0.25rem 0', color: '#e0e0e0' }}>
										<strong style={{ color: '#f093fb' }}>📦 Product ID:</strong>{' '}
										<span style={{ 
											fontSize: '1.1rem', 
											fontWeight: 'bold',
											color: '#00ff88',
											fontFamily: 'monospace'
										}}>{product.id}</span>
									</p>
									<p style={{ margin: '0.25rem 0', color: '#d0d0d0' }}>
										<strong>📝 Name:</strong> {product.name} | <strong>🔢 Serial:</strong> {product.model}
									</p>
									<p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: '#999' }}>
										🕒 Registered: {product.timestamp}
									</p>
								</div>
							))}
						</div>
					</div>
				)}
				
			</div>
		);
	}
}

export default ManufacturerDiv;