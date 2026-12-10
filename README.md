# Vulcan Racing Digital Twin — local starter

This is the first local website build for the SEVC Digital Twin, branded with the supplied Vulcan Racing team logo.

## What is included
- Motorsport-inspired dark dashboard with orange accents
- Overview, Energy, Vehicle Health, Performance, Track Data and Diagnostics pages
- Demonstration telemetry that updates locally
- A clearly marked placeholder for the actual AutoCAD vehicle model
- No real vehicle connection yet

## Requirements
Install Node.js (LTS version) from https://nodejs.org/

## Run on your laptop
1. Extract this ZIP.
2. Open the extracted `vulcan-racing-digital-twin` folder.
3. Open a terminal/command prompt in this folder.
4. Run:

   npm install

5. Then run:

   npm run dev

6. Open the local address shown in the terminal, usually http://localhost:5173

To stop the website, press Ctrl+C in the terminal.

## Important
All changing values are simulated demonstration values. They are not measured from the physical SEVC car. Do not use them for vehicle operation or safety decisions.

## Later integration plan
- Replace simulated values in `src/App.jsx` with data received from a backend.
- Add a backend service (Node.js or Python).
- Read approved signals from the vehicle CAN bus / BMS / motor controller.
- Add sensors only where required.
- Import the approved 3D CAD model after the vehicle design is finalised.
- Convert the prepared model to GLB/glTF and load it with Three.js.

Keep the digital twin read-only during initial integration. Never send steering, brake, throttle or motor-control commands from this dashboard.
