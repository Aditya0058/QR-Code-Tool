import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import qrcode from 'qrcode-generator';
import './App.css';

type ContentType = 'text' | 'wifi' | 'email' | 'sms' | 'phone';
type ErrorLevel = 'L' | 'M' | 'Q' | 'H';

const contentTabs: { key: ContentType, label: string }[] = [
  { key: 'text', label: "Text/URL" },
  { key: 'wifi', label: "WiFi" },
  { key: 'email', label: "Email" },
  { key: 'sms', label: "SMS" },
  { key: 'phone', label: "Phone" },
];

const colorPresets = [
  { name: 'Classic', fg: '#000000', bg: '#ffffff' },
  { name: 'Inverted', fg: '#ffffff', bg: '#000000' },
  { name: 'Cream', fg: '#1a1a1a', bg: '#f5f5dc' },
  { name: 'Blue', fg: '#0f4c81', bg: '#ffffff' },
  { name: 'Accent', fg: '#4f8cff', bg: '#1a1a1a' },
];
function escapeWifi(str: string) {
  return str.replace(/([\\;,":])/g, '\\$1');
}


function App() {

  const qrCodeRef = useRef<SVGSVGElement>(null);

  // content state below
  const [contentType, setContentType] = useState<ContentType>("text");
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setemailSubject] = useState('');
  const [emailBody, setEmailBody] = useState("");
  const [smsNumber, setSmsNumber] = useState("");
  const [smsMessage, setSmsMessage] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");


  // appearance state below
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [value, setValue] = useState("qr-code-tool");
  const [qrSize, setQRSize] = useState(200); // range should be 200 to 400
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>('L')
  const [logo, setLogo] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(20);



  const qrValue = useMemo(() => {
    switch (contentType) {
      case 'wifi':
        return `WIFI:T:${wifiEncryption};S:${escapeWifi(wifiSsid)};P:${escapeWifi(wifiPassword)};${wifiHidden ? 'H:true;' : ''};`;
      case 'email':
        const params = new URLSearchParams();
        if (emailSubject) params.set('subject', emailSubject);
        if (emailBody) params.set('body', emailBody);
        const query = params.toString();
        return `mailto:${emailTo}${query ? '?' + query : ""}`;
      case 'sms':
        return `SMSTO:${smsNumber}:${smsMessage}`;
      case 'phone':
        return `tel:${phoneNumber}`;
      default:
        return value;
    }
  }, [contentType, value, wifiSsid, wifiPassword, wifiEncryption, wifiHidden, emailTo, emailSubject, emailBody, smsNumber, phoneNumber]);



  function handleSizeChange(e: ChangeEvent<HTMLInputElement>) {
    setQRSize(Number(e.target.value));
  }

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    setLogo(null);
    const input = document.getElementById('qr-code-logo') as HTMLInputElement | null;
    if (input) input.value = '';
  }

  function downloadSVG() {
    const svgElement = qrCodeRef.current;
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'qrcode.svg';
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  }

  function downloadImage(format: 'png' | 'jpeg') {
    const svgElement = qrCodeRef.current;
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = qrSize;
      canvas.height = qrSize;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        if (format === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, qrSize, qrSize);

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
    const qr = qrcode(0, errorLevel);
    qr.addData(qrValue);
    qr.make();

    const count = qr.getModuleCount();
    const quiet = 4; // 
    const total = count + quiet * 2;

    const isDark = (row: number, col: number) => {
      const r = row - quiet;
      const c = col - quiet;
      if (r < 0 || r >= count || c < 0 || c >= count) return false;
      return qr.isDark(r, c);
    };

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
    URL.revokeObjectURL(url);
  }
  const imageSettings = logo
    ? {
      src: logo,
      height: (qrSize * logoSize) / 100,
      width: (qrSize * logoSize) / 100,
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
            {/* Content  */}
            <div className="section">
              <h2 className="section-title">Content</h2>
              <div className="content-tabs">
                {contentTabs.map((t) => (
                  <button
                    key={t.key}
                    type='button'
                    className={`content-tab ${contentType === t.key ? 'active' : ''}`}
                    onClick={() => { setContentType(t.key) }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {contentType === "text" && (
                <div className="input-control">
                  <label htmlFor="qr-code-data"> Data to encode</label>
                  <input
                    type="text"
                    id='qr-code-data'
                    className='qr-code-input-value'
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                </div>
              )}

              {contentType === "wifi" && (
                <>
                  <div className="input-controls">
                    <label htmlFor="wifi-ssid">Network name (SSID)</label>
                    <input type="text" id="wifi-ssid" className="qr-code-input-value"
                      value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} />
                  </div>
                  <div className="input-controls">
                    <label htmlFor="wifi-password">Password</label>
                    <input type="password" id="wifi-password" className="qr-code-input-value"
                      value={wifiPassword} onChange={(e) => setWifiPassword(e.target.value)} />
                  </div>
                  <div className="input-row">
                    <div className="input-controls">
                      <label htmlFor="wifi-encryption">Encryption</label>
                      <select id="wifi-encryption" className="qr-code-input-value"
                        value={wifiEncryption}
                        onChange={(e) => setWifiEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}>
                        <option value="WPA">WPA / WPA2 / WPA3</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">None (open)</option>
                      </select>
                    </div>
                    <div className="input-controls checkbox-control">
                      <label className="checkbox-label">
                        <input type="checkbox" checked={wifiHidden}
                          onChange={(e) => setWifiHidden(e.target.checked)} />
                        <span>Hidden network</span>
                      </label>
                    </div>
                  </div>
                </>
              )}

              {contentType === "email" && (
                <>
                  <div className="input-controls">
                    <label htmlFor="email-to">To</label>
                    <input type="email" id='email-to' className='qr-code-input-value' placeholder='name@example.com' value={emailTo} onChange={(e) => setEmailTo(e.target.value)} />
                  </div>
                  <div className="input-controls">
                    <label htmlFor="email-subject">Subject</label>
                    <input type="text" id="email-subject" className='qr-code-input-value' value={emailSubject} onChange={(e) => setemailSubject(e.target.value)} />
                  </div>
                  <div className="input-controls">
                    <label htmlFor="email-body">Body</label>
                    <textarea id="email-body" className='qr-code-input-value' value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={2}></textarea>
                  </div>
                </>
              )}
              {contentType === "sms" && (
                <>
                  <div className="input-controls">
                    <label htmlFor="sms-number">Phone Number</label>
                    <input type="tel" id='sms-number' className='qr-code-input-value' placeholder='+1234567890' value={smsNumber} onChange={(e) => setSmsNumber(e.target.value)} />
                  </div>
                  <div className="input-controls">
                    <label htmlFor="sms-message">Message</label>
                    <input type="text" value={smsMessage} className='qr-code-input-value' id='sms-message' onChange={(e) => setSmsMessage(e.target.value)} />
                  </div>
                </>
              )}

              {contentType === "phone" && (
                <>
                  <div className="input-controls">
                    <label htmlFor="phone-number">Phone number</label>
                    <input type="tel" id="phone-number" className="qr-code-input-value"
                      placeholder="+1234567890" value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)} />
                  </div>
                </>
              )}
            </div>
            <div className="section">
              <h2 className="section-title">Appearance</h2>

              <div className="color-presets">
                {colorPresets.map((p) => (
                  <button key={p.name} type='button' className="color-preset" title={p.name} style={{ background: `linear-gradient(135deg, ${p.fg} 50%, ${p.bg} 50%)` }} onClick={() => { setFgColor(p.fg); setBgColor(p.bg); }}/>
                ))}
              </div>
              <div className="input-row">
                <div className="input-controls">
                  <label htmlFor="fg-color">Foreground</label>
                  <div className="color-input">
                    <input type="color" id='fg-color' value={fgColor} onChange={(e) => { setFgColor(e.target.value) }} />
                    <span>{fgColor}</span>
                  </div>
                </div>
                <div className="input-controls">
                  <label htmlFor="bg-color">Background</label>
                  <div className="color-input">
                    <input type="color" id='bg-color' value={bgColor} onChange={(e) => { setBgColor(e.target.value) }} />
                    <span>{bgColor}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="input-controls">
              <label htmlFor="error-level">Error correction (higher = more logo tolerance)</label>
              <select id="error-level" className='qr-code-input-value' value={errorLevel} onChange={(e) => setErrorLevel(e.target.value as ErrorLevel)}>
                <option value="L">L — Low (~7%)</option>
                <option value="M">M — Medium (~15%)</option>
                <option value="Q">Q — Quartile (~25%)</option>
                <option value="H">H — High (~30%)</option>
              </select>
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
                accept="image/*"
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
                value={qrValue}
                bgColor="#ffffff"
                fgColor="#000000"
                size={qrSize}
                level={errorLevel}
                imageSettings={imageSettings}
              />
            </div>
            <div className="controls downloadBtns">
              <button className='download-qr-btn' onClick={() => downloadImage('png')}>PNG</button>
              <button className='download-qr-btn' onClick={() => downloadImage('jpeg')} >JPG</button>
              <button className='download-qr-btn' onClick={downloadASCII}>ASCII</button>
              <button className='download-qr-btn' onClick={downloadSVG}>SVG</button>
            </div>
          </div>
        </div>
      </div>


    </>
  )
}

export default App
