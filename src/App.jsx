import React, { useEffect, useState } from 'react';
import Car3D from './Car3D';
import {
  Activity, BatteryCharging, CarFront, Gauge, Map, Thermometer,
  AlertTriangle, Sun, Settings2, Radio, Zap, CircleDot, Wind,
  ChevronRight, Menu, Navigation, ShieldCheck, RotateCw, Flag,
  Cpu, Wifi, CheckCircle2
} from 'lucide-react';

const initial = {
  speed: 42, rpm: 4520, battery: 82, voltage: 72.4, current: 18.6,
  motorTemp: 65, batteryTemp: 31, solarPower: 386, solarVoltage: 38.6,
  solarCurrent: 10, steering: -12, throttle: 34, brake: 0,
  tyres: [39, 41, 37, 40], pressures: [24, 24, 25, 25],
  suspension: [42, 40, 38, 41], acceleration: 0.8, yaw: 2.1,
  distance: 12.6, lapsCompleted: 3
};

const nav = [
  ['overview', 'Overview', Gauge],
  ['energy', 'Energy', BatteryCharging],
  ['health', 'Vehicle health', Activity],
  ['performance', 'Performance', Zap],
  ['track', 'Track data', Map],
  ['diagnostics', 'Diagnostics', AlertTriangle]
];

function Metric({ label, value, unit = '', icon: Icon, tone = '', foot = '' }) {
  return (
    <article className="metric">
      <div className="metric-top"><span>{label}</span><Icon size={17} /></div>
      <div className={`metric-value ${tone}`}>{value}<small>{unit}</small></div>
      {foot && <div className="metric-foot">{foot}</div>}
    </article>
  );
}

function GaugeBar({ label, value, max = 100, unit = '%', warning = false }) {
  const width = Math.max(0, Math.min(100, (Math.abs(Number(value) || 0) / max) * 100));
  return (
    <div className="gauge-row">
      <div className="gauge-label"><span>{label}</span><b>{value}{unit}</b></div>
      <div className="track"><div className={`fill ${warning ? 'warning' : ''}`} style={{ width: `${width}%` }} /></div>
    </div>
  );
}

function StatusRow({ status = 'green', title, description }) {
  return (
    <div className="diagnostic-row">
      <span className={`status-dot ${status}`} />
      <div><b>{title}</b><small>{description}</small></div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, tag }) {
  return (
    <div className="section-heading">
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      {tag && <span className="tag">{tag}</span>}
    </div>
  );
}

function App() {
  const [page, setPage] = useState('overview');
  const [data, setData] = useState(initial);
  const [running, setRunning] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [leftIndicator, setLeftIndicator] = useState(false);
  const [rightIndicator, setRightIndicator] = useState(false);
  const [headlights, setHeadlights] = useState(false);

  // All changing values below are demo values. Replace this generator
  // only after the relevant department confirms real signal details.
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setData(old => ({
        ...old,
        speed: Math.max(0, Math.min(95, old.speed + (Math.random() - 0.48) * 3)),
        rpm: Math.max(0, Math.min(9000, old.rpm + (Math.random() - 0.48) * 180)),
        battery: Math.max(0, old.battery - Math.random() * 0.003),
        voltage: 71.8 + Math.random() * 1.2,
        current: 12 + Math.random() * 15,
        motorTemp: Math.max(40, Math.min(95, old.motorTemp + (Math.random() - 0.48) * 0.25)),
        batteryTemp: Math.max(25, Math.min(45, old.batteryTemp + (Math.random() - 0.5) * 0.12)),
        solarPower: Math.max(0, 330 + Math.random() * 100),
        solarVoltage: 37 + Math.random() * 3,
        solarCurrent: 8 + Math.random() * 3,
        steering: Math.round((Math.random() - 0.5) * 40),
        throttle: Math.round(Math.random() * 75),
        brake: Math.random() > 0.85 ? Math.round(Math.random() * 30) : 0,
        tyres: old.tyres.map(t => Math.max(20, Math.min(85, t + (Math.random() - 0.48) * 0.25))),
        pressures: old.pressures.map(p => Math.max(20, Math.min(30, p + (Math.random() - 0.5) * 0.03))),
        suspension: old.suspension.map(s => Math.max(10, Math.min(80, s + (Math.random() - 0.5) * 1.5))),
        acceleration: (Math.random() - 0.5) * 2.2,
        yaw: (Math.random() - 0.5) * 5,
        distance: old.distance + 0.0002
        // lapsCompleted remains a fixed illustrative value until
        // a real timing/GPS lap-detection source is integrated.
      }));
    }, 1200);
    return () => window.clearInterval(timer);
  }, [running]);

  const title = nav.find(item => item[0] === page)?.[1] || 'Overview';
  const batteryPower = (data.voltage * data.current / 1000).toFixed(2);
  const solarPercentage = Math.min(100, (data.solarPower / 920) * 100);

  // These are demonstration-only thresholds, not vehicle safety limits.
  const motorLevel = data.motorTemp >= 80 ? 'critical' : data.motorTemp >= 70 ? 'warning' : 'healthy';
  const batteryLevel = data.batteryTemp >= 45 ? 'critical' : data.batteryTemp >= 40 ? 'warning' : 'healthy';
  const tyreLevels = data.tyres.map((temp, i) =>
    temp >= 75 || data.pressures[i] < 22 || data.pressures[i] > 28 || temp >= 65 ? 'warning' : 'healthy'
  );
  const suspensionLevels = data.suspension.map(v => v < 10 || v > 75 ? 'warning' : 'healthy');
  const levels = [motorLevel, batteryLevel, ...tyreLevels, ...suspensionLevels];
  const overallHealth = levels.includes('critical') ? 'critical' : levels.includes('warning') ? 'warning' : 'healthy';
  const healthLabel = overallHealth === 'critical' ? 'CRITICAL' : overallHealth === 'warning' ? 'CHECK REQUIRED' : 'HEALTHY';

  const tyreNames = ['FRONT LEFT', 'FRONT RIGHT', 'REAR LEFT', 'REAR RIGHT'];
  const suspensionNames = ['Front left', 'Front right', 'Rear left', 'Rear right'];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <img className="brand-logo" src="/vulcan-racing-logo.jpg" alt="Vulcan Racing logo"
            onError={e => { e.currentTarget.style.display = 'none'; }} />
          <span className="brand-fallback">VULCAN RACING</span>
        </div>
        <div className="side-caption">VEHICLE PLATFORM</div>
        <nav>
          {nav.map(([id, label, Icon]) => (
            <button key={id} className={`nav-item ${page === id ? 'active' : ''}`}
              onClick={() => { setPage(id); setMenuOpen(false); }}>
              <Icon size={18} /><span>{label}</span>
              {page === id && <ChevronRight size={15} className="nav-arrow" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="connection"><span className="pulse-dot" /> SIMULATED DATA STREAM</div>
          <div className="side-small">Vehicle profile: SEVC · 72V PMSM</div>
          <div className="side-small">Hardware integration: pending</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(v => !v)} aria-label="Toggle navigation"><Menu size={20} /></button>
          <div><div className="eyebrow">VULCAN RACING / VEHICLE TELEMETRY</div><h1>{title}</h1></div>
          <div className="top-actions">
            <div className="mode-pill"><span className="pulse-dot" /> DEMO MODE</div>
            <button className="pause-btn" onClick={() => setRunning(v => !v)}>{running ? 'Pause demo' : 'Resume demo'}</button>
          </div>
        </header>

        <div className="notice"><AlertTriangle size={16} /><span><b>Simulation data:</b> These illustrative values are not connected to the physical racing car.</span></div>

        {page === 'overview' && (
          <section className="content">
            <SectionHeading eyebrow="LIVE TELEMETRY" title="Vehicle overview" tag="DEMO DATA" />
            <div className="metric-grid">
              <Metric label="VEHICLE SPEED" value={data.speed.toFixed(1)} unit="km/h" icon={Gauge} foot="Simulated wheel speed" />
              <Metric label="MOTOR RPM" value={Math.round(data.rpm).toLocaleString()} unit="rpm" icon={Zap} foot="PMSM motor" />
              <Metric label="BATTERY SOC" value={data.battery.toFixed(1)} unit="%" icon={BatteryCharging} tone="green" foot="Demo BMS reading" />
              <Metric label="MOTOR TEMP." value={data.motorTemp.toFixed(1)} unit="°C" icon={Thermometer} foot="Simulated temperature" />
            </div>

            <div className="overview-grid">
              <div className="panel car-panel">
                <div className="panel-heading"><div><span className="eyebrow">VEHICLE VISUALISATION</span><h3>Racing car overview</h3></div><span className="tag">MODEL PENDING</span></div>
                <div className="car3d-stage">
                  <Car3D
                    speedKmh={data.speed}
                    steeringAngle={data.steering}
                    brake={data.brake}
                    leftIndicator={leftIndicator}
                    rightIndicator={rightIndicator}
                    headlights={headlights}
                  />
                  <div className="car3d-overlay"><span className="live-dot" /> LIVE 3D DEMO MODEL</div>
                </div>
                <div className="car-light-controls">
                  <button className={headlights ? 'car-control active' : 'car-control'} onClick={() => setHeadlights(v => !v)}>HEADLIGHTS {headlights ? 'ON' : 'OFF'}</button>
                  <button className={leftIndicator ? 'car-control active' : 'car-control'} onClick={() => { setLeftIndicator(v => !v); setRightIndicator(false); }}>← LEFT INDICATOR {leftIndicator ? 'ON' : 'OFF'}</button>
                  <button className={rightIndicator ? 'car-control active' : 'car-control'} onClick={() => { setRightIndicator(v => !v); setLeftIndicator(false); }}>RIGHT INDICATOR → {rightIndicator ? 'ON' : 'OFF'}</button>
                </div>
                <div className="car-footer"><span><CircleDot size={14} /> Vehicle state: demo</span><span>Procedural 3D preview · CAD replacement pending</span></div>
              </div>
              <div className="panel controls-panel">
                <div className="panel-heading"><div><span className="eyebrow">DRIVER INPUTS</span><h3>Control positions</h3></div><Settings2 size={18} /></div>
                <GaugeBar label="Accelerator" value={data.throttle} />
                <GaugeBar label="Brake pedal" value={data.brake} />
                <GaugeBar label="Steering angle" value={Math.abs(data.steering)} max={45} unit="°" />
                <div className="steering-readout"><span>Steering direction</span><b>{data.steering < 0 ? 'LEFT' : 'RIGHT'} · {Math.abs(data.steering)}°</b></div>
                <div className="mini-note">Control values are simulated until physical sensors are integrated.</div>
              </div>
            </div>

            <SectionHeading eyebrow="SYSTEM SNAPSHOT" title="Energy, laps & vehicle health" />
            <div className="metric-grid three">
              <Metric label="BATTERY VOLTAGE" value={data.voltage.toFixed(1)} unit="V" icon={BatteryCharging} />
              <Metric label="BATTERY CURRENT" value={data.current.toFixed(1)} unit="A" icon={Activity} />
              <Metric label="SOLAR GENERATION" value={Math.round(data.solarPower)} unit="W" icon={Sun} />
              <Metric label="LAPS COMPLETED" value={data.lapsCompleted} unit="laps" icon={Flag} tone="green" foot="Demo lap count · timing integration pending" />
              <Metric label="DISTANCE COVERED" value={data.distance.toFixed(2)} unit="km" icon={Navigation} foot="Illustrative distance" />
              <Metric label="OVERALL HEALTH" value={healthLabel} unit="" icon={ShieldCheck} tone={overallHealth === 'healthy' ? 'green' : ''} foot="Demo threshold evaluation only" />
            </div>

            <div className="panel tyre-panel">
              <div className="panel-heading"><div><span className="eyebrow">TYRE MONITORING</span><h3>Individual wheel status</h3></div><span className="tag">4 CHANNELS PLANNED</span></div>
              <div className="tyre-grid">{tyreNames.map((name, i) => (
                <div className="tyre-card" key={name}><div className="tyre-icon"><CircleDot size={25} /></div><div><span>{name}</span><b>{data.tyres[i].toFixed(1)}°C</b><small>{data.pressures[i].toFixed(1)} PSI · demo</small></div></div>
              ))}</div>
            </div>
          </section>
        )}

        {page === 'energy' && (
          <section className="content">
            <SectionHeading eyebrow="ELECTRICAL SYSTEM" title="Energy management" tag="DEMO DATA" />
            <SectionHeading eyebrow="BATTERY SYSTEM" title="Battery monitoring" />
            <div className="metric-grid">
              <Metric label="BATTERY SOC" value={data.battery.toFixed(1)} unit="%" icon={BatteryCharging} tone="green" foot="Simulated BMS reading" />
              <Metric label="PACK VOLTAGE" value={data.voltage.toFixed(1)} unit="V" icon={Zap} foot="72V battery system" />
              <Metric label="PACK CURRENT" value={data.current.toFixed(1)} unit="A" icon={Activity} foot="Demo current reading" />
              <Metric label="BATTERY POWER" value={batteryPower} unit="kW" icon={Gauge} foot="Voltage × current" />
            </div>
            <SectionHeading eyebrow="SOLAR ENERGY" title="Solar generation monitoring" />
            <div className="metric-grid">
              <Metric label="SOLAR POWER" value={Math.round(data.solarPower)} unit="W" icon={Sun} foot="Simulated generation" />
              <Metric label="SOLAR ARRAY RATING" value="920" unit="Wp" icon={Zap} foot="Rated capacity" />
              <Metric label="SOLAR VOLTAGE" value={data.solarVoltage.toFixed(1)} unit="V" icon={BatteryCharging} foot="Demo solar voltage" />
              <Metric label="SOLAR CURRENT" value={data.solarCurrent.toFixed(1)} unit="A" icon={Activity} foot="Demo solar current" />
            </div>
            <div className="panel">
              <div className="panel-heading"><div><span className="eyebrow">SOLAR PERFORMANCE</span><h3>Rated capacity utilisation</h3></div><Sun size={20} /></div>
              <GaugeBar label="Solar generation" value={Math.round(solarPercentage)} max={100} />
              <div className="mini-note">Demonstration output compared with the 920 Wp rated solar array capacity.</div>
            </div>
            <div className="panel integration-panel">
              <h3>Energy management status</h3>
              <StatusRow status="green" title="Battery monitoring" description="Demo voltage, current and SOC values updating" />
              <StatusRow status="green" title="Solar generation" description="Simulated solar output is active" />
              <StatusRow status="amber" title="MPPT integration pending" description="Waiting for actual controller data from the electrical team" />
              <StatusRow status="amber" title="BMS integration pending" description="Waiting for battery management system communication" />
            </div>
            <div className="panel integration-panel"><h3>Integration status</h3><p>This page currently uses demonstration values. Actual battery, solar and MPPT channels will be connected after the electrical team confirms hardware, signal ranges and communication interfaces.</p></div>
          </section>
        )}

        {page === 'health' && (
          <section className="content">
            <SectionHeading eyebrow="VEHICLE CONDITION" title="Vehicle health monitoring" tag="DEMO DATA" />
            <div className={`health-summary ${overallHealth}`}>
              <div className="health-summary-icon"><ShieldCheck size={24} /></div>
              <div className="health-summary-copy"><span className="eyebrow">OVERALL VEHICLE CONDITION</span><strong>{healthLabel}</strong><small>Demo thresholds only — not a safety assessment</small></div>
              <span className={`health-state-chip ${overallHealth}`}>{healthLabel}</span>
            </div>
            <div className="metric-grid">
              <Metric label="MOTOR TEMPERATURE" value={data.motorTemp.toFixed(1)} unit="°C" icon={Thermometer} foot="Demo sensor" />
              <Metric label="BATTERY TEMPERATURE" value={data.batteryTemp.toFixed(1)} unit="°C" icon={BatteryCharging} foot="Demo sensor" />
              <Metric label="VEHICLE SPEED" value={data.speed.toFixed(1)} unit="km/h" icon={Gauge} foot="Simulated speed" />
              <Metric label="MOTOR RPM" value={Math.round(data.rpm).toLocaleString()} unit="rpm" icon={Zap} foot="Simulated motor speed" />
            </div>
            <div className="panel tyre-panel">
              <div className="panel-heading"><div><span className="eyebrow">TYRE CONDITION</span><h3>Four-wheel monitoring</h3></div><span className="health-panel-note">Pressure monitoring · demo</span></div>
              <div className="tyre-grid">{tyreNames.map((name, i) => (
                <div className={`tyre-card health-tyre-card ${tyreLevels[i]}`} key={name}>
                  <div className="tyre-icon"><CircleDot size={25} /></div>
                  <div className="tyre-info"><span>{name}</span><b>{data.pressures[i].toFixed(1)} PSI</b>
<small>Tyre pressure</small><em className={`mini-state ${tyreLevels[i]}`}>{tyreLevels[i] === 'healthy' ? 'NORMAL' : 'CHECK'}</em></div>
                </div>
              ))}</div>
              <p className="health-footnote">Demo reference band: 22–28 PSI and below 65°C. Replace with tyre-manufacturer and team-approved limits before real use.</p>
            </div>
            <div className="panel suspension-panel">
              <div className="panel-heading"><div><span className="eyebrow">SUSPENSION SYSTEM</span><h3>Suspension travel comparison</h3></div><Settings2 size={20} /></div>
              <div className="suspension-grid">{suspensionNames.map((name, i) => (
                <div className="suspension-item" key={name}><div className="gauge-label"><span>{name}</span><b>{Math.round(data.suspension[i])} mm</b></div><div className="track"><div className={`fill ${suspensionLevels[i] === 'warning' ? 'warning' : ''}`} style={{ width: `${Math.max(0, Math.min(100, data.suspension[i]))}%` }} /></div><small className={`mini-state ${suspensionLevels[i]}`}>{suspensionLevels[i] === 'healthy' ? 'WITHIN DEMO RANGE' : 'CHECK TRAVEL'}</small></div>
              ))}</div>
              <div className="axle-comparison"><div><span>Front left/right difference</span><b>{Math.abs(data.suspension[0] - data.suspension[1]).toFixed(1)} mm</b></div><div><span>Rear left/right difference</span><b>{Math.abs(data.suspension[2] - data.suspension[3]).toFixed(1)} mm</b></div></div>
              <p className="health-footnote">Illustrative travel values only. Confirm sensor type, mounting and usable travel range with the mechanical team.</p>
            </div>
            <div className="panel integration-panel">
              <h3>Vehicle health & integration status</h3>
              <StatusRow status={motorLevel === 'healthy' ? 'green' : 'amber'} title="Motor temperature monitoring" description={`${data.motorTemp.toFixed(1)}°C · ${motorLevel === 'healthy' ? 'within demo range' : 'check required'}`} />
              <StatusRow status={batteryLevel === 'healthy' ? 'green' : 'amber'} title="Battery temperature monitoring" description={`${data.batteryTemp.toFixed(1)}°C · ${batteryLevel === 'healthy' ? 'within demo range' : 'check required'}`} />
              <StatusRow status="amber" title="Tyre sensor integration pending" description="Awaiting confirmed TPMS and temperature sensor details" />
              <StatusRow status="amber" title="Suspension sensor integration pending" description="Awaiting sensor selection and calibrated travel range" />
            </div>
          </section>
        )}

        {page === 'performance' && (
          <section className="content">
            <SectionHeading eyebrow="VEHICLE DYNAMICS" title="Performance monitoring" tag="DEMO DATA" />
            <div className="metric-grid">
              <Metric label="VEHICLE SPEED" value={data.speed.toFixed(1)} unit="km/h" icon={Gauge} />
              <Metric label="MOTOR RPM" value={Math.round(data.rpm).toLocaleString()} unit="rpm" icon={Zap} />
              <Metric label="ACCELERATION" value={data.acceleration.toFixed(2)} unit="m/s²" icon={Activity} />
              <Metric label="YAW RATE" value={data.yaw.toFixed(2)} unit="°/s" icon={Wind} />
            </div>
            <div className="panel">
              <div className="panel-heading"><div><span className="eyebrow">DRIVER INPUTS</span><h3>Accelerator, brake & steering</h3></div><Gauge size={20} /></div>
              <GaugeBar label="Throttle position" value={data.throttle} />
              <GaugeBar label="Brake position" value={data.brake} />
              <GaugeBar label="Steering angle" value={Math.abs(data.steering)} max={45} unit="°" />
            </div>
            <SectionHeading eyebrow="RACE SESSION" title="Distance & lap progress" />
            <div className="metric-grid three">
              <Metric label="LAPS COMPLETED" value={data.lapsCompleted} unit="laps" icon={Flag} tone="green" foot="Demo lap count · timing integration pending" />
              <Metric label="DISTANCE COVERED" value={data.distance.toFixed(2)} unit="km" icon={Navigation} foot="Illustrative distance" />
              <Metric label="STEERING ANGLE" value={Math.abs(data.steering)} unit="°" icon={RotateCw} foot={data.steering < 0 ? 'Left direction' : 'Right direction'} />
            </div>
            <p className="health-footnote">Lap count is a fixed demonstration value. Actual lap counting will use the team's approved timing system, GPS or start/finish-line detection.</p>
            <div className="panel integration-panel"><h3>Performance integration status</h3>
              <StatusRow status="green" title="Vehicle dynamics simulation" description="Speed, acceleration and yaw values updating" />
              <StatusRow status="amber" title="Motor controller integration pending" description="Waiting for actual controller data" />
              <StatusRow status="amber" title="IMU integration pending" description="Waiting for vehicle dynamics sensor details" />
              <StatusRow status="amber" title="Lap timing integration pending" description="No physical lap timing source is connected" />
            </div>
          </section>
        )}

        
{page === 'track' && (
  <section className="content">
    <SectionHeading
      eyebrow="TRACK TELEMETRY"
      title="Track performance"
      tag="DEMO DATA"
    />

    <div className="metric-grid">
      <Metric
        label="LAPS COMPLETED"
        value="3"
        unit="laps"
        icon={Flag}
        tone="green"
        foot="Illustrative lap count"
      />

      <Metric
        label="CURRENT LAP TIME"
        value="01:24"
        icon={Activity}
        foot="Demo timing"
      />

      <Metric
        label="BEST LAP TIME"
        value="01:18"
        icon={Gauge}
        foot="Demo timing"
      />

      <Metric
        label="LAST LAP TIME"
        value="01:22"
        icon={RotateCw}
        foot="Demo timing"
      />
    </div>

    <p className="health-footnote">
      Illustrative values to demonstrate the proposed design,
      not actual race results.
    </p>

    <div className="panel empty-panel">
      <Map size={42} />
      <h3>Track map integration pending</h3>
      <p>
        GPS position, live vehicle location, lap timing and track
        history will be integrated when the GPS hardware and
        track layout are confirmed.
      </p>
    </div>

    <div className="panel integration-panel">
      <h3>Track monitoring status</h3>

      <StatusRow
        status="amber"
        title="GPS integration pending"
        description="Waiting for GPS module and communication details"
      />

      <StatusRow
        status="amber"
        title="Lap timing integration pending"
        description="Lap timings are illustrative, not measured from the track"
      />

      <StatusRow
        status="green"
        title="Demo telemetry active"
        description="Illustrative vehicle dynamics are available"
      />
    </div>
  </section>
)}


        {page === 'diagnostics' && (
          <section className="content">
            <SectionHeading eyebrow="SYSTEM STATUS" title="Vehicle diagnostics" tag="DEMO DATA" />
            <div className="metric-grid">
              <Metric label="MOTOR TEMP." value={data.motorTemp.toFixed(1)} unit="°C" icon={Thermometer} />
              <Metric label="BATTERY SOC" value={data.battery.toFixed(1)} unit="%" icon={BatteryCharging} />
              <Metric label="MOTOR RPM" value={Math.round(data.rpm).toLocaleString()} unit="rpm" icon={Zap} />
              <Metric label="VEHICLE SPEED" value={data.speed.toFixed(1)} unit="km/h" icon={Gauge} />
            </div>
            <div className="panel"><div className="panel-heading"><div><span className="eyebrow">HARDWARE & SOFTWARE</span><h3>System diagnostics</h3></div><Cpu size={20} /></div>
              <StatusRow status="green" title="Dashboard interface running" description="Local React application is active" />
              <StatusRow status="green" title="Simulation engine active" description="Demonstration telemetry is updating" />
              <StatusRow status="amber" title="Battery management system" description="Physical BMS connection pending" />
              <StatusRow status="amber" title="Motor controller" description="Physical motor controller connection pending" />
              <StatusRow status="amber" title="Solar MPPT controller" description="Physical MPPT connection pending" />
              <StatusRow status="amber" title="Vehicle sensor network" description="Sensor and communication integration pending" />
            </div>
            <div className="panel integration-panel"><h3>Department integration progress</h3>
              <StatusRow status="amber" title="Electrical department" description="Battery, motor and solar telemetry integration pending" />
              <StatusRow status="amber" title="Mechanical department" description="Steering, suspension and tyre sensor integration pending" />
              <StatusRow status="amber" title="Autonomous department" description="Raspberry Pi and autonomous system integration pending" />
              <StatusRow status="amber" title="Communication system" description="Vehicle data communication integration pending" />
            </div>
            <div className="panel integration-panel"><h3>Diagnostic information</h3><p>This dashboard currently operates in local demonstration mode. No physical vehicle hardware is connected. Actual fault detection and warning thresholds will be configured after the relevant departments provide their hardware specifications.</p></div>
          </section>
        )}

        <footer><span>VULCAN RACING · VEHICLE TELEMETRY</span><span>LOCAL DEVELOPMENT BUILD · SEVC</span></footer>
      </main>
    </div>
  );
}

export default App;
