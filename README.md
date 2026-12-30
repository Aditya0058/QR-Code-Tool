# QR-Code Generator
It helps to encode data in qr code and download it in different format.


## Features
- You can encode multiple content types
  - Text/URL 
  - WiFi
  - Email (with recipient subject, body)
  - SMS 
  - Phone
- Can edit appearance 
  - Color presets are present for (foreground and background)
  - you can use custom colors too
- Adjustable size for QR code from 200 px to 400 px
- Error Correction levels (higher level helps qr code to work properly even when logo size)
- You can put your custom logo in qr code and even adjust its size
- There is live preview of qr code
- You can download your  qr code in multiple formats
  - PNG
  - JPG
  - SVG
  - ASCII art (yes! using unicode block characters)
- You can copy the QR code image to clipboard or copy the raw encoded data.


## How it works

1. It uses lightweight react library 'qrcode.react'
2. It shows QR Code in svg format
3. The downloading part for SVG is easy cuz it directly downloads by creating download link
4. The JPG and PNG format is not straightforward 
  first it draws that svg on canvas and then downloads the JPG and PNG format of that canvas
5. The ascii format just uses monospace character at dark part of the qr code and quiet spaces where there is no black color in qr code

6. LOGO in QR CODE  - This feature is provided by library of qr.react so this tool just handles the part of using that function from library to put your logo in qr code.
## Project structure
``` 
src/
├── App.tsx        # Main component
├── App.css        # Styling
└── main.tsx       # React entry point

```

## Tips to use 
- Increase error correction before adding a logo.
- ASCII export is gret for using qr codes in terminals or code comments 


## Installation
Prerquisites 
- Node.js 
- npm

Installation 

```
git clone https://github.com/Aditya0058/QR-Code-Tool.git
cd QR-Code-Tool

npm install

npm run dev
```

## Screenshots

![alt text](image-1.png)

![alt text](image.png)


![alt text](image-2.png)