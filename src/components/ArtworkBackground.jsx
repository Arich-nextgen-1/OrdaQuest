import artworkSrc from '../assets/artwork.png'
import './ArtworkBackground.css'

export default function ArtworkBackground({ variant = 'default', opacity = 0.18 }) {
  return (
    <div className={`artwork-bg artwork-bg--${variant}`} style={{ '--artwork-opacity': opacity }}>
      <img src={artworkSrc} alt="" className="artwork-bg-image" aria-hidden="true" />
      <div className="artwork-bg-gradient artwork-bg-gradient--top" />
      <div className="artwork-bg-gradient artwork-bg-gradient--bottom" />
      <div className="artwork-bg-gradient artwork-bg-gradient--left" />
      <div className="artwork-bg-gradient artwork-bg-gradient--right" />
    </div>
  )
}
