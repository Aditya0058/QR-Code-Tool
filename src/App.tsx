import { useRef, useState, type ChangeEvent } from 'react';
import { QRCodeSVG} from 'qrcode.react';
import './App.css'

function App() {
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const QRValueRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("qr-code-tool");
  const [qrSize, setQRSize] = useState(200);
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [fgColor, setFgColor] = useState("#000000")
  

  
  // setColorForModes();
  // const downloadQR = () => { 
  //   const canvas = canvasRef.current;
  //   if (!canvas) return;
  //   const url = canvas.toDataURL('image/png');
  //   const link = document.createElement('a');
  //   link.href = url;
  //   link.download = 'qrcode.png';
  //   link.click();
  // }


  // 1) data to store
  // 2) logo to add
  // 3) background coolor
  // 4) 

  function handleInputChange(e: ChangeEvent<HTMLInputElement>){
    setValue(e.target.value);
  }
  return (
    <>
      <div className="app">
        <div className="top-bar">
          <h1>QR Code Generator</h1>
        </div>
        <div className="main-content">
          <div className="controls">
            <input type="text" className='input-value' ref={QRValueRef} placeholder='input value to store into QRC' onChange={handleInputChange} />
          </div>
          <div className='realqrcode'>
            {/* <QRCodeCanvas ref={canvasRef} value="https://youtube.com" size={256} /> */}
            <QRCodeSVG value={value} bgColor={backgroundColor} fgColor={fgColor} size={qrSize}/>,
          </div>
            {/* <button onClick={downloadQR}>Download QR Code</button> */}
        </div>
      </div>
      

    </>
  )
}

export default App
