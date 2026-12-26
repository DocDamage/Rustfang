// Skyreaver's mark: something drawn on the ground that closes until it is time. Some bring their own arrival, and call
// `falls` for it; the others only warn, and he comes himself.
export default function skyMark(s, dt, world) {
  if (s.life <= 0) s.target.falls?.(s, world);
}
