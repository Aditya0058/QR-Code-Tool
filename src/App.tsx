import { useRef, useState, type ChangeEvent } from 'react';
import { QRCodeSVG} from 'qrcode.react';
import './App.css'

function App() {
  
  const QRValueRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("qr-code-tool");
  const [qrSize, setQRSize] = useState(200); // range should be 200 to 400

  function handleInputChange(e: ChangeEvent<HTMLInputElement>){
    setValue(e.target.value);
  }
  function handleSizeChange(e: ChangeEvent<HTMLInputElement>){
    setQRSize(Number(e.target.value));
  }

  return (
    <>
      <div className="app">
        <div className="top-bar"> 
          <h1>QR Code Generator</h1>
        </div>
        <div className="main-content">
          <div className="left-side">
            <div className="input-controls">
              <label htmlFor="qr-code-data">Data: </label>
              <input type="text" id='qr-code-data' className='qr-code-input-value' ref={QRValueRef} onChange={handleInputChange} />
            </div>
            <div className="input-controls">
              <label htmlFor="qr-code-size">Size: {qrSize}px</label>
              <input type="range" id='qr-code-size' min={200} max={400} step={5} value={qrSize} onChange={handleSizeChange} />
            </div>
          </div>
          <div className="right-side">
            <div className='realqrcode'>
              <QRCodeSVG value={value} bgColor="#ffffff" fgColor="#000000" size={qrSize}/>
            </div>
            <div className="controls downloadBtns">
              <button className='download-qr-btn'>PNG</button>
              <button className='download-qr-btn'>JPG</button>
              <button className='download-qr-btn'>Text</button>
              <button className='download-qr-btn'>SVG</button>
            </div>
          </div>
        </div>
      </div>
      

    </>
  )
}

export default App
