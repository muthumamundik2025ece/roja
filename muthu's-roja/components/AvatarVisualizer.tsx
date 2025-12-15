import React, { useEffect, useRef } from 'react';
import { AudioVisualizerProps } from '../types';

interface AvatarVisualizerProps extends Omit<AudioVisualizerProps, 'color'> {
  src?: string;
  icon?: React.ElementType;
  alt: string;
  borderColor: string;
  glowColor: string;
}

const AvatarVisualizer: React.FC<AvatarVisualizerProps> = ({ 
  analyser, 
  isActive, 
  src, 
  icon: Icon,
  alt,
  borderColor,
  glowColor
}) => {
  // Use a generic HTMLElement ref to support both img and div
  const visualRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!analyser || !isActive) {
      if (visualRef.current) {
        visualRef.current.style.transform = 'scale(1)';
        visualRef.current.style.boxShadow = 'none';
      }
      return;
    }

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    let animationId: number;

    const update = () => {
      analyser.getByteFrequencyData(dataArray);
      
      // Calculate average volume (focusing on lower frequencies for speech)
      let sum = 0;
      // We only check the first half of frequencies where voice usually resides
      const len = Math.floor(dataArray.length / 2);
      for (let i = 0; i < len; i++) {
        sum += dataArray[i];
      }
      const average = sum / len;
      
      // Map average (0-255) to scale (1.0 - 1.15) for subtle pulse
      const scale = 1 + Math.max(0, (average - 10) / 255) * 0.15;
      // Map average to opacity/blur for glow
      const glowOpacity = Math.min(1, average / 100);
      const glowSize = Math.max(0, average / 5);
      
      if (visualRef.current) {
         visualRef.current.style.transform = `scale(${scale})`;
         visualRef.current.style.boxShadow = `0 0 ${glowSize}px ${glowColor}${Math.floor(glowOpacity * 255).toString(16).padStart(2, '0')}`;
      }
      
      animationId = requestAnimationFrame(update);
    };

    update();

    return () => cancelAnimationFrame(animationId);
  }, [analyser, isActive, glowColor]);

  return (
    <div ref={containerRef} className="relative w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center">
      {/* Static border circle background */}
      <div className={`absolute inset-0 rounded-full border-4 opacity-50`} style={{ borderColor }}></div>
      
      {src ? (
        <img
          ref={visualRef as React.RefObject<HTMLImageElement>}
          src={src}
          alt={alt}
          className="w-full h-full object-cover object-center rounded-full border-2 transition-transform duration-75 ease-out relative z-10"
          style={{ borderColor }}
        />
      ) : (
        <div 
          ref={visualRef as React.RefObject<HTMLDivElement>}
          className="w-full h-full rounded-full border-2 flex items-center justify-center bg-slate-800 relative z-10 transition-transform duration-75 ease-out"
          style={{ borderColor }}
        >
          {Icon && <Icon className="w-1/2 h-1/2 opacity-80" style={{ color: borderColor }} />}
        </div>
      )}
    </div>
  );
};

export default AvatarVisualizer;