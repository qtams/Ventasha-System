import logo from '../assets/ventasha-logo.png'
import Barcode from './Barcode.jsx'

// Colours and hours from the resort's price sign, chosen by the start of the rate's name.
const THEMES = [
  { match: /^day/i, hours: '8:00 AM – 5:00 PM', band: '#f7941d', ink: '#2b1600', wave: '#ffc24a', art: Sun },
  { match: /^night/i, hours: '5:00 PM – 12:00 MN', band: '#0b2c6f', ink: '#ffffff', wave: '#1c4fa8', art: Moon },
  { match: /./, hours: '', band: '#0d6549', ink: '#ffffff', wave: '#12805c', art: () => null },
]

function Sun() {
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M-1.6-7.4 0-11.6 1.6-7.4z" fill="#fff3c4" transform={`rotate(${i * 30})`} />)}
      <circle r="6.6" fill="#fff3c4" />
    </svg>
  )
}

function Moon() {
  const star = 'M0-2 .5-.5 2 0 .5.5 0 2-.5.5-2 0-.5-.5z'
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" fill="#ffd93b">
      <path d="M1-9.5A9.5 9.5 0 1 0 9.5 3 8 8 0 0 1 1-9.5z" />
      <path d={star} transform="translate(6.5 -6.5) scale(1.3)" />
      <path d={star} transform="translate(9.5 -1)" />
    </svg>
  )
}

// One wave is 20 mm long, so the pattern repeats cleanly along the band.
function Waves({ color }) {
  const wave = (y) => `M0 ${y}${Array.from({ length: 13 }, () => 'q5-4 10 0t10 0').join('')}V25H0z`
  return (
    <svg className="wristband-waves" viewBox="0 0 250 25" aria-hidden="true">
      <path d={wave(19)} fill={color} opacity="0.55" />
      <path d={wave(22)} fill={color} />
    </svg>
  )
}

// 250 x 25 mm (styles in index.css). Everything staff need sits in the first 166 mm from the tab, most important first;
// the rest is only pattern, because on a small wrist it is covered or trimmed.
export default function Wristband({ product, code }) {
  const { hours, band, ink, wave, art: Art } = THEMES.find((t) => t.match.test(product.name))
  const [title, ...rest] = product.name.split(', ')
  const [, guest, note] = (rest.join(', ') || title).match(/^(.*?)\s*(?:\((.*)\))?$/)

  return (
    <div className="wristband" style={{ background: band, color: ink }}>
      <Waves color={wave} />
      <div className="wristband-tab">Stick here</div>
      <div className="wristband-code"><Barcode code={code} height={92} /></div>
      <img className="wristband-logo" src={logo} alt="Ventasha Resort and Pavilion" />
      <div className="wristband-guest">
        <strong className={guest.length > 9 ? 'wristband-long' : ''}>{guest}</strong>
        {note && <p>{note}</p>}
      </div>
      <div className="wristband-time">
        {rest.length > 0 && <strong>{title}</strong>}
        <p>{hours}</p>
      </div>
      <div className="wristband-art"><Art /></div>
    </div>
  )
}

// Picture of a wristband for the screen. Its barcode is only a sample: every printed wristband gets its own.
// cropped: leaves out the plain end, so the rest is easier to read.
export function WristbandPreview({ product, cropped }) {
  return (
    <div className={`wristband-preview ${cropped ? 'cropped' : ''}`} aria-hidden="true">
      <Wristband product={product} code={product.barcode} />
    </div>
  )
}
