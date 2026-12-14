import useElementSize from '../lib/useElementSize'
import NodeNetwork from './NodeNetwork'

export default function GraphCanvas() {
  const { ref, width, height } = useElementSize<HTMLDivElement>()

  return (
    <div ref={ref} className="w-full h-full select-none">
      {width > 0 && <NodeNetwork width={width} height={height} />}
    </div>
  )
}
