import { useApp } from '../context/AppContext'
import { ImageFrame } from './ImageFrame'

interface PersonImgProps {
  picture: string
  size: number
  onClick?: () => void
  /** Image subfolder (People/Logos/Belts/...). Defaults to People. */
  folder?: string
  /** 'cover' for portraits/logos that should fill the frame, 'contain' to avoid cropping non-square art. */
  fit?: 'cover' | 'contain'
}

/** Portrait/logo for entities represented by a lightweight {picture, name} record. */
export function PersonImg({ picture, size, onClick, folder = 'People', fit = 'cover' }: PersonImgProps) {
  const { img } = useApp()
  const url = picture ? img(`${folder}/${picture}`) : ''
  return <ImageFrame src={url} size={size} fit={fit} onClick={onClick ? () => onClick() : undefined} />
}
