import React, { useState, useEffect } from 'react';
import { generateKeyPair, exportKeyToPEM, signMessage, verifySignature } from './cryptoUtils';
import { Shield, Key, FileSignature, CheckCircle, XCircle, AlertCircle, RefreshCw, Copy, Check } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('generate');
  
  // State for Keys
  const [keys, setKeys] = useState({ publicKey: null, privateKey: null });
  const [pemKeys, setPemKeys] = useState({ publicPEM: '', privatePEM: '' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState('');

  // State for Signing
  const [messageToSign, setMessageToSign] = useState('');
  const [signature, setSignature] = useState('');
  const [isSigning, setIsSigning] = useState(false);

  // State for Verification
  const [verifyMessage, setVerifyMessage] = useState('');
  const [verifySignatureData, setVerifySignatureData] = useState('');
  const [verificationResult, setVerificationResult] = useState(null); // null | true | false
  const [isVerifying, setIsVerifying] = useState(false);

  const handleGenerateKeys = async () => {
    setIsGenerating(true);
    try {
      // Small artificial delay for visual feedback
      await new Promise(res => setTimeout(res, 600));
      const keyPair = await generateKeyPair();
      setKeys(keyPair);
      
      const pubPEM = await exportKeyToPEM(keyPair.publicKey);
      const privPEM = await exportKeyToPEM(keyPair.privateKey);
      
      setPemKeys({ publicPEM: pubPEM, privatePEM: privPEM });
    } catch (error) {
      console.error("Key generation failed", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSign = async () => {
    if (!keys.privateKey || !messageToSign) return;
    setIsSigning(true);
    try {
      await new Promise(res => setTimeout(res, 400));
      const sig = await signMessage(keys.privateKey, messageToSign);
      setSignature(sig);
      // Auto-fill verification fields for convenience
      setVerifyMessage(messageToSign);
      setVerifySignatureData(sig);
    } catch (error) {
      console.error("Signing failed", error);
    } finally {
      setIsSigning(false);
    }
  };

  const handleVerify = async () => {
    if (!keys.publicKey || !verifyMessage || !verifySignatureData) return;
    setIsVerifying(true);
    try {
      await new Promise(res => setTimeout(res, 400));
      const isValid = await verifySignature(keys.publicKey, verifySignatureData, verifyMessage);
      setVerificationResult(isValid);
    } catch (error) {
      console.error("Verification failed", error);
      setVerificationResult(false);
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="container mt-8 mb-8">
      <header className="flex-center mb-8" style={{ flexDirection: 'column' }}>
        <div className="flex-center" style={{ gap: '12px', marginBottom: '16px' }}>
          <Shield size={40} color="var(--accent-color)" />
          <h1 className="gradient-text" style={{ fontSize: '2.5rem' }}>NIST Digital Scheme</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '600px' }}>
          Interactive demonstration of the Digital Signature Standard (FIPS 186-5) using the Elliptic Curve Digital Signature Algorithm (ECDSA P-256).
        </p>
      </header>

      <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--glass-border)', marginBottom: '24px' }}>
          <button 
            className={`tab-btn ${activeTab === 'generate' ? 'active' : ''}`}
            onClick={() => setActiveTab('generate')}
          >
            <Key size={18} /> Generate Keys
          </button>
          <button 
            className={`tab-btn ${activeTab === 'sign' ? 'active' : ''}`}
            onClick={() => setActiveTab('sign')}
          >
            <FileSignature size={18} /> Sign Message
          </button>
          <button 
            className={`tab-btn ${activeTab === 'verify' ? 'active' : ''}`}
            onClick={() => setActiveTab('verify')}
          >
            <CheckCircle size={18} /> Verify Signature
          </button>
        </div>

        {/* Tab Contents */}
        <div className="animate-fade-in" key={activeTab}>
          
          {/* GENERATE TAB */}
          {activeTab === 'generate' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ marginBottom: '8px' }}>Cryptographic Key Pair</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Generate a new ECDSA P-256 public and private key pair.
                  </p>
                </div>
                <button 
                  className="btn btn-primary" 
                  onClick={handleGenerateKeys}
                  disabled={isGenerating}
                >
                  {isGenerating ? <RefreshCw className="spin" size={18} /> : <Key size={18} />}
                  {isGenerating ? 'Generating...' : 'Generate New Keys'}
                </button>
              </div>

              {pemKeys.publicPEM && (
                <div className="key-display animate-fade-in">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '600', color: 'var(--accent-color)' }}>Public Key (SPKI)</span>
                    <button className="icon-btn" onClick={() => copyToClipboard(pemKeys.publicPEM, 'pub')}>
                      {copied === 'pub' ? <Check size={16} color="var(--success-color)" /> : <Copy size={16} />}
                    </button>
                  </div>
                  <textarea className="input-field" readOnly value={pemKeys.publicPEM} rows={5} />
                </div>
              )}

              {pemKeys.privatePEM && (
                <div className="key-display animate-fade-in">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '600', color: 'var(--danger-color)' }}>Private Key (PKCS8) - Keep Secret</span>
                    <button className="icon-btn" onClick={() => copyToClipboard(pemKeys.privatePEM, 'priv')}>
                      {copied === 'priv' ? <Check size={16} color="var(--success-color)" /> : <Copy size={16} />}
                    </button>
                  </div>
                  <textarea className="input-field" readOnly value={pemKeys.privatePEM} rows={5} />
                </div>
              )}
            </div>
          )}

          {/* SIGN TAB */}
          {activeTab === 'sign' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {!keys.privateKey ? (
                <div className="alert-box flex-center" style={{ flexDirection: 'column', padding: '40px' }}>
                  <AlertCircle size={32} color="var(--text-secondary)" style={{ marginBottom: '16px' }} />
                  <p>You need to generate a key pair first.</p>
                  <button className="btn btn-secondary mt-4" onClick={() => setActiveTab('generate')}>Go to Key Generation</button>
                </div>
              ) : (
                <>
                  <div>
                    <h3 style={{ marginBottom: '8px' }}>Sign a Message</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                      Enter text to sign. Your private key will be used to generate a unique digital signature.
                    </p>
                    <textarea 
                      className="input-field" 
                      rows={4} 
                      placeholder="Enter message here..."
                      value={messageToSign}
                      onChange={(e) => setMessageToSign(e.target.value)}
                    />
                  </div>
                  
                  <button 
                    className="btn btn-primary" 
                    onClick={handleSign}
                    disabled={isSigning || !messageToSign}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    {isSigning ? <RefreshCw className="spin" size={18} /> : <FileSignature size={18} />}
                    Sign Message
                  </button>

                  {signature && (
                    <div className="key-display animate-fade-in" style={{ marginTop: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontWeight: '600', color: 'var(--success-color)' }}>Digital Signature (Base64)</span>
                        <button className="icon-btn" onClick={() => copyToClipboard(signature, 'sig')}>
                          {copied === 'sig' ? <Check size={16} color="var(--success-color)" /> : <Copy size={16} />}
                        </button>
                      </div>
                      <textarea className="input-field" readOnly value={signature} rows={3} style={{ wordBreak: 'break-all' }} />
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* VERIFY TAB */}
          {activeTab === 'verify' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {!keys.publicKey ? (
                <div className="alert-box flex-center" style={{ flexDirection: 'column', padding: '40px' }}>
                  <AlertCircle size={32} color="var(--text-secondary)" style={{ marginBottom: '16px' }} />
                  <p>You need to generate a key pair first.</p>
                  <button className="btn btn-secondary mt-4" onClick={() => setActiveTab('generate')}>Go to Key Generation</button>
                </div>
              ) : (
                <>
                  <div>
                    <h3 style={{ marginBottom: '8px' }}>Verify Signature</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                      Verify the authenticity and integrity of a message using the associated public key and signature.
                    </p>
                    
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Message</label>
                    <textarea 
                      className="input-field mb-4" 
                      rows={3} 
                      value={verifyMessage}
                      onChange={(e) => {
                        setVerifyMessage(e.target.value);
                        setVerificationResult(null);
                      }}
                    />

                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Signature (Base64)</label>
                    <textarea 
                      className="input-field mb-4" 
                      rows={3} 
                      value={verifySignatureData}
                      onChange={(e) => {
                        setVerifySignatureData(e.target.value);
                        setVerificationResult(null);
                      }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleVerify}
                      disabled={isVerifying || !verifyMessage || !verifySignatureData}
                    >
                      {isVerifying ? <RefreshCw className="spin" size={18} /> : <CheckCircle size={18} />}
                      Verify
                    </button>

                    {verificationResult !== null && (
                      <div className={`status-badge ${verificationResult ? 'status-success' : 'status-error'} animate-fade-in`}>
                        {verificationResult ? (
                          <><CheckCircle size={16} /> Signature Valid</>
                        ) : (
                          <><XCircle size={16} /> Signature Invalid</>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .tab-btn {
          flex: 1;
          padding: 16px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.3s ease;
          border-bottom: 2px solid transparent;
        }
        .tab-btn:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.02);
        }
        .tab-btn.active {
          color: var(--accent-color);
          border-bottom-color: var(--accent-color);
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
        .icon-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .icon-btn:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.1);
        }
        .key-display {
          background: rgba(0, 0, 0, 0.2);
          padding: 16px;
          border-radius: 8px;
          border: 1px solid var(--glass-border);
        }
        .alert-box {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 8px;
          border: 1px dashed var(--glass-border);
          text-align: center;
        }
      `}</style>
    </div>
  );
}

export default App;
