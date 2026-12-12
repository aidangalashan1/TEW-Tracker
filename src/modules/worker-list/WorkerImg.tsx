import { Worker } from '../../api'
import { useApp } from '../../context/AppContext'
import { ImageFrame } from '../../components/ImageFrame'

interface WorkerImgProps {
  worker: Worker
  size?: number
  className?: string
  clickable?: boolean
}

export function WorkerImg({ worker, size, className, clickable = true }: WorkerImgProps) {
  const { img: imgUrl, navigateToEntity } = useApp()
  const picture = worker.contract?.picture || worker.picture
  const url = picture ? imgUrl('People/' + picture) : ''
  const handleClick = clickable ? (e: React.MouseEvent<HTMLImageElement | HTMLDivElement>) => {
    e.stopPropagation()
    navigateToEntity('worker', worker.uid)
  } : undefined

  return (
    <ImageFrame
      src={url}
      size={size}
      className={className}
      fallback={className ? 'none' : 'placeholder'}
      unstyled={!!className}
      style={clickable ? { cursor: 'pointer' } : undefined}
      onClick={handleClick}
    />
  )
}
