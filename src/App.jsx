import { useState } from "react";
import { ethers } from "ethers";

const COVALENT_KEY = import.meta.env.VITE_COVALENT_API_KEY;

const CHAINS = {
  ethereum: { id: 1, name: "Ethereum" },
  polygon: { id: 137, name: "Polygon" },
};

function App() {
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("");
  const [network, setNetwork] = useState("");
  const [tokens, setTokens] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [chain, setChain] = useState("ethereum");

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Install MetaMask");

    setLoading(true);

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const addr = await signer.getAddress();
    const bal = await provider.getBalance(addr);
    const net = await provider.getNetwork();

    setAddress(addr);
    setBalance(ethers.formatEther(bal));
    setNetwork(net.name);

    fetchTokens(addr, CHAINS[chain].id);
  };

  const disconnectWallet = () => {
    setAddress("");
    setBalance("");
    setTokens([]);
    setTotalValue(0);
  };

  const fetchTokens = async (wallet, chainId) => {
    const url = `https://api.covalenthq.com/v1/${chainId}/address/${wallet}/balances_v2/?key=${COVALENT_KEY}`;

    const res = await fetch(url);
    const data = await res.json();

    setTokens(data.data.items);
    calculateTotal(data.data.items);
    setLoading(false);
  };

  const calculateTotal = async (tokenList) => {
    let total = 0;

    for (let token of tokenList) {
      if (!token.quote_rate) continue;

      const balance =
        token.balance / Math.pow(10, token.contract_decimals);

      total += balance * token.quote_rate;
    }

    setTotalValue(total.toFixed(2));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Crypto Portfolio Tracker</h1>

      {!address ? (
        <button
          onClick={connectWallet}
          className="bg-blue-600 px-6 py-2 rounded"
        >
          Connect Wallet
        </button>
      ) : (
        <button
          onClick={disconnectWallet}
          className="bg-red-600 px-6 py-2 rounded"
        >
          Disconnect
        </button>
      )}

      {address && (
        <div className="mt-6 space-y-2">
          <p><strong>Address:</strong> {address}</p>
          <p><strong>ETH:</strong> {balance}</p>
          <p><strong>Network:</strong> {network}</p>

          <select
            className="text-black mt-4 p-2"
            onChange={(e) => setChain(e.target.value)}
          >
            <option value="ethereum">Ethereum</option>
            <option value="polygon">Polygon</option>
          </select>

          <h2 className="text-2xl mt-6">
            Total Value: ${totalValue}
          </h2>
        </div>
      )}

      {loading && <p className="mt-6">Loading portfolio...</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {tokens.map((token, i) => (
          <div
            key={i}
            className="bg-gray-800 p-4 rounded flex items-center gap-4"
          >
            <img
              src={token.logo_url}
              alt=""
              className="w-10 h-10"
            />
            <div>
              <p className="font-bold">
                {token.contract_name} ({token.contract_ticker_symbol})
              </p>
              <p>
                Balance:{" "}
                {(
                  token.balance /
                  Math.pow(10, token.contract_decimals)
                ).toFixed(4)}
              </p>
              <p>USD: ${token.quote?.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
