import { useRef, useState, type ChangeEvent } from 'react';
import { QRCodeSVG} from 'qrcode.react';
import qrcode from 'qrcode-generator';
import './App.css';

function App() {
  
  const QRValueRef = useRef<HTMLInputElement>(null);
  const qrCodeRef = useRef<SVGSVGElement>(null);
  const [value, setValue] = useState("qr-code-tool");
  const [qrSize, setQRSize] = useState(200); // range should be 200 to 400
  const [logo, setLogo] = useState<string | null>(null); 

  function handleInputChange(e: ChangeEvent<HTMLInputElement>){
    setValue(e.target.value);
  }
  function handleSizeChange(e: ChangeEvent<HTMLInputElement>){
    setQRSize(Number(e.target.value));
  }

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>){
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  }

  function removeLogo(){
    setLogo(null);
    const input = document.getElementById('qr-code-logo') as HTMLInputElement | null;
    if(input) input.value = '';
  }

  function downloadSVG(){
    const svgElement = qrCodeRef.current;
    if(!svgElement) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const svgBlob =  new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(svgBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'qrcode.svg';
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  }

  function downloadImage(format: 'png' | 'jpeg'){
    const svgElement = qrCodeRef.current;
    if(!svgElement) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const svgBlob = new Blob([svgString], {type : 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = qrSize;
      canvas.height = qrSize;
      const ctx = canvas.getContext('2d');

      if(ctx) {
        if(format === 'jpeg'){
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage (img, 0, 0, qrSize, qrSize);

        const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
        const dataUrl = canvas.toDataURL(mimeType, 0.9); 

        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `qrcode.${format === 'jpeg' ? 'jpg' : 'png'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }
function downloadASCII() {
    const qr = qrcode(0, 'L');
    qr.addData(value);
    qr.make();

    const count = qr.getModuleCount();
    const quiet = 4; // standard quiet zone (in modules)
    const total = count + quiet * 2;

    // Helper that returns true for dark modules, including the quiet zone
    const isDark = (row: number, col: number) => {
      const r = row - quiet;
      const c = col - quiet;
      if (r < 0 || r >= count || c < 0 || c >= count) return false;
      return qr.isDark(r, c);
    };

    // Encode two rows per text line using half-block characters:
    //   █  = both rows dark
    //   ▀  = top dark, bottom light
    //   ▄  = top light, bottom dark
    //   ' ' = both light
    let ascii = '';
    for (let row = 0; row < total; row += 2) {
      let line = '';
      for (let col = 0; col < total; col++) {
        const top = isDark(row, col);
        const bottom = isDark(row + 1, col);
        if (top && bottom) line += '█';
        else if (top) line += '▀';
        else if (bottom) line += '▄';
        else line += ' ';
      }
      ascii += line + '\n';
    }

    const blob = new Blob([ascii], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'qrcode.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);\



  }
  const imageSettings = logo
    ? {
        src: logo, 
        height: qrSize * 0.2,
        width: qrSize * 0.2, 
        excavate: true,
      }
    : undefined;
  return (
    <>
      <div className="app">
        <div className="top-bar"> 
          <h1>QR Code Generator</h1>
        </div>
        <div className="main-content">
          <div className="left-side">
            <div className="input-controls">
              <label htmlFor="qr-code-data">Data to encode: </label>
              <input type="text" id='qr-code-data' className='qr-code-input-value' ref={QRValueRef} onChange={handleInputChange} />
            </div>
            <div className="input-controls">
              <label htmlFor="qr-code-size">Size: {qrSize}px</label>
              <input type="range" id='qr-code-size' min={200} max={400} step={5} value={qrSize} onChange={handleSizeChange} />
            </div>
            <div className="input-controls">
              <label htmlFor="qr-code-logo"> Logo: </label>
              <input 
                type="file" 
                id='qr-code-logo'
                accept = "image/*"
                onChange={handleLogoChange}
              />
              {logo && (
                <button type='button' onClick={removeLogo}>Remove Logo</button>
              )}
            </div>
          </div>
          <div className="right-side">
            <div className='realqrcode'>
              <QRCodeSVG 
                ref={qrCodeRef} 
                value={value} 
                bgColor="#ffffff" 
                fgColor="#000000" 
                size={qrSize}
                imageSettings={imageSettings}
              />
            </div>
            <div className="controls downloadBtns">
              <button className='download-qr-btn'onClick={() => downloadImage('png')}>PNG</button>
              <button className='download-qr-btn'onClick={() => downloadImage('jpeg')} >JPG</button>
              <button className='download-qr-btn'>ASCII</button>
              <button className='download-qr-btn' onClick={downloadSVG}>SVG</button>
            </div>
          </div>
        </div>
      </div>
      

    </>
  )
}

export default App
