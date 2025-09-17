// components/FullScreenLoader.tsx
import Spinner from "./Spinner"

export default function FullScreenLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 z-50">
      <Spinner size={40} />
    </div>
  )
}
