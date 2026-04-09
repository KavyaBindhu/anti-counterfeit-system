import React, { Component } from "react";
import { Route, Switch } from "react-router-dom";
import getWeb3 from "./Utils/getWeb3";
import "./Stylesheets/App.css";
import MyApp from "./contracts/MyApp.json";
import NavBar from "./Components/NavBar";
import OwnerDiv from "./Components/OwnerDiv";
import ManufacturerDiv from "./Components/ManufacturerDiv";
import ProductOwnerList from "./Components/ProductOwnerList";
import SellProductDiv from "./Components/SellProductDiv";
import GenerateQRDiv from "./Components/GenerateQRDiv"

class App extends Component {
	
	state = { storageValue: 0, web3: null, account: null, contract: null };

	componentDidMount = async () => {
		try {
			// Get network provider and web3 instance.
			const web3 = await getWeb3();
			// Use web3 to get the user's accounts.
			const accounts = await web3.eth.getAccounts();
			if (!accounts || accounts.length === 0) {
				alert('No accounts found. Please connect MetaMask and unlock your account.');
				return;
			}
			const [account] = accounts;
			
			// Get the contract instance.
			const networkId = await web3.eth.net.getId();
			let deployedNetwork = MyApp.networks[networkId];
			
			// If contract not found on current network, try to use the first available network
			// This is useful for development when network IDs might vary
			if (!deployedNetwork) {
				const availableNetworks = Object.keys(MyApp.networks);
				const networkName = await this.getNetworkName(networkId);
				
				// Try to use the first available network as fallback (for development)
				if (availableNetworks.length > 0) {
					const firstNetworkId = availableNetworks[0];
					deployedNetwork = MyApp.networks[firstNetworkId];
					console.warn(
						`Contract not found on network ${networkId}. ` +
						`Using contract from network ${firstNetworkId} as fallback. ` +
						`For production, deploy contract to network ${networkId}.`
					);
					alert(
						`Contract not deployed on network ${networkId}.\n\n` +
						`Using contract from network ${firstNetworkId}.\n\n` +
						`To fix: Deploy contract to network ${networkId} by running:\n` +
						`truffle migrate --network development\n\n` +
						`Or switch MetaMask to network ${firstNetworkId}.`
					);
				} else {
					alert(
						`No contract deployments found!\n\n` +
						`Current Network: ${networkName} (ID: ${networkId})\n\n` +
						`Please deploy the contract first by running:\n` +
						`truffle migrate --network development`
					);
					console.error('No contract deployments found:', {
						currentNetwork: networkId,
						contractNetworks: MyApp.networks
					});
					return;
				}
			}
			
			const instance = new web3.eth.Contract(MyApp.abi, deployedNetwork.address);
			
			this.setState({ web3, account, contract: instance });
		}
		catch (error) {
			// Catch any errors for any of the above operations.
			alert(`Failed to load web3, accounts, or contract. Check console for details.`);
			console.error('Error details:', error);
		}
	};

	getNetworkName = async (networkId) => {
		const networkNames = {
			1: 'Ethereum Mainnet',
			3: 'Ropsten Testnet',
			4: 'Rinkeby Testnet',
			5: 'Goerli Testnet',
			42: 'Kovan Testnet',
			5777: 'Ganache Local',
			1337: 'Ganache Local (Alternative)',
			31337: 'Hardhat Network'
		};
		return networkNames[networkId] || `Unknown Network (${networkId})`;
	};



	render() {
		if (!this.state.web3) {
			return (
				<div style={{
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					minHeight: '100vh',
					color: '#fff',
					fontSize: '1.5rem',
					fontWeight: '600'
				}}>
					<div style={{
						textAlign: 'center',
						background: 'rgba(20, 20, 30, 0.9)',
						border: '1px solid rgba(102, 126, 234, 0.3)',
						padding: '2rem 3rem',
						borderRadius: '20px',
						backdropFilter: 'blur(10px)',
						boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5), 0 0 40px rgba(102, 126, 234, 0.3)'
					}}>
						<div style={{ fontSize: '3rem', marginBottom: '1rem', filter: 'drop-shadow(0 0 15px rgba(102, 126, 234, 0.8))' }}>⏳</div>
						<div style={{ textShadow: '0 0 10px rgba(102, 126, 234, 0.6)' }}>Loading Blockchain based counterfeit Management System...</div>
					</div>
				</div>
			);
		}

		const { account, contract } = this.state

		return (
			<React.Fragment>
				<NavBar account = {account} />
				
				<div className="container pt-5-">
					<div className="row justify-content-center">
						<div className="col-md-8">

							<Switch>

								<Route path = "/admin"
									render = {(props) => <OwnerDiv account = {account} contract = {contract} />}
								/>

								<Route path = "/manufacturer"
									render = {(props) => <ManufacturerDiv account = {account} contract = {contract} />}
								/>

								<Route path = "/sell"
									render = {(props) => <SellProductDiv account = {account} contract = {contract} />}
								/>

								<Route path = "/qr"
									render = {(props) => <GenerateQRDiv/>}
								/>

								<Route path = "/"
									render = {(props) => <ProductOwnerList account = {account} contract = {contract} />}
								/>
							
							</Switch>

						</div>
					</div>
				</div>

			</React.Fragment>
		);
	}
}

export default App;
