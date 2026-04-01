type AvatarProps = {
  src: string
  alt: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'size-8',
  md: 'size-11',
  lg: 'size-20',
}

/** Rounded portrait with yellow ring — matches ROLL CALL chrome. */
export function Avatar({ src, alt, size = 'md', className = '' }: AvatarProps) {
  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-full border-2 border-accent/50 bg-canvas ring-1 ring-accent/20 ${sizes[size]} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="size-full object-cover"
        loading="lazy"
        decoding="async"
      />
    </span>
  )
}
