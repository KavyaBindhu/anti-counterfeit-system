import Web3 from "web3";

const getWeb3 = async () => {
	// Modern dapp browsers (MetaMask)
	if (window.ethereum) {
		const web3 = new Web3(window.ethereum);
		try {
			// Request account access if needed
			await window.ethereum.request({ method: 'eth_requestAccounts' });
			console.log("MetaMask connected successfully.");
			return web3;
		} catch (error) {
			console.error("User denied account access or error occurred:", error);
			throw error;
		}
	}
	// Legacy dapp browsers (old MetaMask)
	else if (window.web3) {
		const web3 = new Web3(window.web3.currentProvider);
		console.log("Injected web3 detected.");
		return web3;
	}
	// Fallback to localhost (Ganache)
	else {
		const provider = new Web3.providers.HttpProvider("http://127.0.0.1:7545");
		const web3 = new Web3(provider);
		console.log("No web3 instance injected, using Local web3.");
		return web3;
	}
};

export default getWeb3;
