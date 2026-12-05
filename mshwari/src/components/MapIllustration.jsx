import { useId } from "react";

export default function MapIllustration({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return <svg className={className} viewBox="0 0 760 500" role="img" aria-label="خريطة ثلاثية الأبعاد لمشوار مع سيارة ونقاط انطلاق ووصول" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id={`${id}base`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset=".55" stopColor="#e8e4ff"/><stop offset="1" stopColor="#c5baff"/></linearGradient>
      <linearGradient id={`${id}side`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b7aaff"/><stop offset="1" stopColor="#7660ec"/></linearGradient>
      <linearGradient id={`${id}road`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8c6aff"/><stop offset=".5" stopColor="#6545ed"/><stop offset="1" stopColor="#a7ef4e"/></linearGradient>
      <linearGradient id={`${id}lime`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e5ff83"/><stop offset="1" stopColor="#8ddc35"/></linearGradient>
      <linearGradient id={`${id}purple`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a99aff"/><stop offset="1" stopColor="#4f32d9"/></linearGradient>
      <filter id={`${id}shadow`} x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="13"/></filter>
      <filter id={`${id}glow`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <ellipse cx="380" cy="414" rx="320" ry="48" fill="#6b50df" opacity=".18" filter={`url(#${id}shadow)`}/>
    <path d="M65 190 420 43Q438 36 454 47L706 183Q724 193 708 205L352 399Q336 408 319 398L55 250Q38 239 48 222Z" fill={`url(#${id}side)`} opacity=".95"/>
    <path d="M65 174 420 27Q438 20 454 31L706 167Q724 177 708 189L352 383Q336 392 319 382L55 234Q38 223 48 206Z" fill={`url(#${id}base)`} stroke="#fff" strokeWidth="5"/>
    <path d="M65 174 420 27Q438 20 454 31L706 167Q724 177 708 189L352 383Q336 392 319 382L55 234Q38 223 48 206Z" fill="none" stroke="#b8adff" strokeWidth="2"/>
    <g opacity=".75" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none">
      <path d="m94 192 350-145M133 213 489 66M174 237 531 89M215 260 573 113M257 283 615 137M298 306 657 160"/>
      <path d="m116 147 258 145M181 120l260 146M247 94l260 146M314 67l260 147M380 43l260 145"/>
    </g>
    <g opacity=".45" stroke="#9b8bea" strokeWidth="2" fill="none"><path d="m78 211 354-145 253 137-354 145Z"/><path d="m112 228 354-145M154 251l354-145M196 274l354-145M238 297l354-145M280 320l354-145"/></g>
    <path pathLength="1" className="map-route" d="M158 219 278 273Q291 279 306 271L427 207Q441 199 455 207L554 261Q565 267 579 260L640 228" fill="none" stroke="#5d43df" strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" opacity=".22" filter={`url(#${id}glow)`}/>
    <path pathLength="1" className="map-route" d="M158 211 278 265Q291 271 306 263L427 199Q441 191 455 199L554 253Q565 259 579 252L640 220" fill="none" stroke="#fff" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round"/>
    <path pathLength="1" className="map-route" d="M158 211 278 265Q291 271 306 263L427 199Q441 191 455 199L554 253Q565 259 579 252L640 220" fill="none" stroke={`url(#${id}road)`} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
    <g transform="translate(164 191)"><g className="map-pin map-pin-a"><ellipse cy="28" rx="35" ry="13" fill="#b7f35c" opacity=".4" filter={`url(#${id}glow)`}/><ellipse cy="25" rx="29" ry="9" fill="#c8f36a" opacity=".8"/><path d="M0-75C-29-75-45-53-45-29c0 31 45 76 45 76S45 2 45-29C45-53 29-75 0-75Z" fill={`url(#${id}lime)`} stroke="#fff" strokeWidth="3"/><circle cy="-30" r="13" fill="#fff" opacity=".95"/><circle cy="-30" r="7" fill="#a4e34c"/></g></g>
    <g transform="translate(641 205)"><g className="map-pin map-pin-b"><ellipse cy="27" rx="33" ry="11" fill="#795bff" opacity=".35" filter={`url(#${id}glow)`}/><ellipse cy="25" rx="27" ry="8" fill="#8872ff"/><path d="M0-78C-27-78-42-57-42-33c0 30 42 75 42 75s42-45 42-75C42-57 27-78 0-78Z" fill={`url(#${id}purple)`} stroke="#fff" strokeWidth="3"/><circle cy="-34" r="13" fill="#fff" opacity=".9"/></g></g>
    <g transform="translate(425 302) rotate(-17)"><g className="map-car"><ellipse cy="25" rx="55" ry="17" fill="#5940d9" opacity=".22"/><path d="m-48 0 12-19q5-8 17-8h32q13 0 20 9l16 18v19h-97Z" fill="#7658f0" stroke="#fff" strokeWidth="3"/><path d="m-25-23 8-17h31l18 17Z" fill="#bce9ff" stroke="#fff" strokeWidth="2"/><path d="m-15-37 25 0 13 14h-45Z" fill="#8ac5ed"/><circle cx="-25" cy="19" r="12" fill="#29283d"/><circle cx="35" cy="19" r="12" fill="#29283d"/><circle cx="-25" cy="19" r="5" fill="#ddd"/><circle cx="35" cy="19" r="5" fill="#ddd"/><path d="M-48 1h10M54 1h10" stroke="#dfff8c" strokeWidth="5" strokeLinecap="round"/></g></g>
    <g fill="#a6e85b" stroke="#fff" strokeWidth="2"><circle cx="282" cy="118" r="9"/><circle cx="530" cy="146" r="7"/><circle cx="335" cy="337" r="8"/></g>
    <g transform="translate(290 135)"><path d="M0 0v-31" stroke="#8a78e9" strokeWidth="4"/><path d="M-15-31 0-43 15-31Z" fill="#c9f36a"/><rect x="-12" y="-31" width="24" height="25" rx="4" fill="#a997ff"/><path d="M-5-25h10v19H-5Z" fill="#eeeaff"/></g>
  </svg>;
}
