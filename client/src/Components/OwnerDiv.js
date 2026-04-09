import React, { Component } from 'react'

class OwnerDiv extends Component {

	constructor(props) {
		super(props)
		this.state = { name: "", address: "", contractOwner: null, isOwner: false }
	}

	componentDidMount = async () => {
		const { account, contract } = this.props
		if (contract && account) {
			try {
				const contractOwner = await contract.methods.owner().call()
				const isOwner = contractOwner.toLowerCase() === account.toLowerCase()
				this.setState({ contractOwner, isOwner })
			} catch (e) {
				console.error("Error fetching contract owner:", e)
			}
		}
	}

	componentDidUpdate = async (prevProps) => {
		const { account, contract } = this.props
		if (contract && account && (prevProps.account !== account || prevProps.contract !== contract)) {
			try {
				const contractOwner = await contract.methods.owner().call()
				const isOwner = contractOwner.toLowerCase() === account.toLowerCase()
				this.setState({ contractOwner, isOwner })
			} catch (e) {
				console.error("Error fetching contract owner:", e)
			}
		}
	}

	handleChange = (e) => {
		const { name, value } = e.target
		this.setState({ [name]: value })
	}

	handleCreateManufacturer = async (e) => {
		e.preventDefault()
		const { account, contract } = this.props
		const { name, address } = this.state
		
		if (!name || name.trim() === '') {
			window.alert("Please enter a manufacturer name")
			return
		}
		
		if (!address || address.trim() === '') {
			window.alert("Please enter a manufacturer address")
			return
		}
		
		// Validate Ethereum address format
		if (!/^0x[a-fA-F0-9]{40}$/.test(address.trim())) {
			window.alert("Please enter a valid Ethereum address (0x followed by 40 hex characters)")
			return
		}
		
		try {
			// Check if the current account is the contract owner
			const contractOwner = await contract.methods.owner().call()
			console.log("Contract owner:", contractOwner)
			console.log("Current account:", account)
			
			if (contractOwner.toLowerCase() !== account.toLowerCase()) {
				window.alert(
					`You are not the contract owner!\n\n` +
					`Contract Owner: ${contractOwner}\n` +
					`Your Account: ${account}\n\n` +
					`Please switch to the owner account in MetaMask.`
				)
				return
			}
			
			// Estimate gas first to catch errors early
			const gasEstimate = await contract.methods.createManufacturer(name.trim(), address.trim()).estimateGas({ from: account })
			console.log("Gas estimate:", gasEstimate)
			
			// Add 30% buffer to gas estimate to avoid "out of gas" errors
			const gasWithBuffer = Math.floor(gasEstimate * 1.3)
			console.log("Gas with buffer:", gasWithBuffer)
			
			// Send the transaction
			const result = await contract.methods.createManufacturer(name.trim(), address.trim()).send({ 
				from: account,
				gas: gasWithBuffer
			})
			
			console.log("Transaction result:", result)
			window.alert(`Created a manufacturer\n${name}\n${address}`)
			// Reset form
			this.setState({ name: "", address: "" })
		}
		catch (e) {
			console.error("Error creating manufacturer:", e)
			
			// Check if transaction actually succeeded despite the error
			// Sometimes Web3.js throws gas errors even when transaction succeeds
			if (e.receipt && e.receipt.status === true) {
				// Transaction succeeded! Check for ManufacturerCreated event
				if (e.events && e.events.ManufacturerCreated) {
					console.log("Transaction succeeded despite gas warning")
					window.alert(`Successfully created manufacturer\n${name}\n${address}`)
					this.setState({ name: "", address: "" })
					return
				}
			}
			
			// Extract error message from various error formats
			let errorMsg = "Error occurred while creating manufacturer"
			
			if (e.message) {
				errorMsg = e.message
			} else if (e.reason) {
				errorMsg = e.reason
			} else if (e.data && e.data.message) {
				errorMsg = e.data.message
			} else if (typeof e === 'string') {
				errorMsg = e
			}
			
			// Check for gas-related errors
			if (errorMsg.includes("out of gas") || errorMsg.includes("gas")) {
				errorMsg = "Transaction ran out of gas. This has been fixed - please try again."
			} else if (errorMsg.includes("revert") || errorMsg.includes("Only owner")) {
				errorMsg = "Only the contract owner can create manufacturers. Please check that you're using the owner account."
			} else if (errorMsg.includes("Internal JSON-RPC error")) {
				errorMsg = "Transaction failed. This might be because:\n" +
					"1. You are not the contract owner\n" +
					"2. The contract address is incorrect\n" +
					"3. Network mismatch\n" +
					"Check the browser console for more details."
			}
			
			window.alert(`Error: ${errorMsg}`)
		}
	}
	

	render() {
		const { contractOwner, isOwner } = this.state
		const { account } = this.props
		
		return (
			<div id="content" className="mt-4">

				<h5 className="text-center"><i>🏭 Register Manufacturer/Supplier</i></h5>
				
				{contractOwner && (
					<div className={`alert ${isOwner ? 'alert-success' : 'alert-warning'} mb-3`}>
						<strong>Contract Owner:</strong> {contractOwner}<br/>
						<strong>Your Account:</strong> {account}<br/>
						{isOwner ? (
							<span className="text-success">✓ You are the contract owner</span>
						) : (
							<span className="text-danger">✗ You are NOT the contract owner. Please switch to the owner account in MetaMask.</span>
						)}
					</div>
				)}
				
				<form className="my-3" onSubmit={this.handleCreateManufacturer}>
					
					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							🏭 Company Name
						</label>
						<input type="text" className="form-control" placeholder="e.g., Acme Manufacturing, Global Supplies Inc."
							name="name"
							value={this.state.name} onChange={this.handleChange}
						/>
					</div>

					<div className="form-group">
						<label style={{ color: '#e0e0e0', marginBottom: '0.5rem', fontWeight: '600' }}>
							📍 Blockchain Address
						</label>
						<input type="text" className="form-control" placeholder="Enter Ethereum address (0x...)"
							name="address"
							value={this.state.address} onChange={this.handleChange}
						/>
					</div>

					<button type="submit" className="btn btn-primary btn-block">🏭 Register Company</button>
				</form>

			</div>
		);
	}
}

export default OwnerDiv;