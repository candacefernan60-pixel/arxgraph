import { useEffect, useState } from 'react';
import useColorMode from '../components/hooks/useColorMode';

const Loader = () => {
  const [colorMode] = useColorMode();
  const [styles, setStyles] = useState({
    cubeColor: '#2563eb',
    bgColor: '#ffffff',
    keyframes: ''
  });

  useEffect(() => {
    if (colorMode === 'dark') {
      setStyles({
        cubeColor: '#3b82f6',
        bgColor: '#1e293b',
        keyframes: `
          @keyframes blockchain-spin {
            0% { transform: rotate(0deg) translateZ(0); box-shadow: 0 0 10px #3b82f680; }
            50% { transform: rotate(15deg) translateY(-10px); box-shadow: 0 10px 20px #3b82f680; }
            100% { transform: rotate(0deg) translateZ(0); box-shadow: 0 0 10px #3b82f680; }
          }
        `
      });
    } else {
      setStyles({
        cubeColor: '#2563eb',
        bgColor: '#ffffff',
        keyframes: `
          @keyframes blockchain-spin {
            0% { transform: rotate(0deg) translateZ(0); box-shadow: 0 0 10px #2563eb80; }
            50% { transform: rotate(15deg) translateY(-10px); box-shadow: 0 10px 20px #2563eb80; }
            100% { transform: rotate(0deg) translateZ(0); box-shadow: 0 0 10px #2563eb80; }
          }
        `
      });
    }
  }, [colorMode]);

  return (
    <div className="flex h-screen items-center justify-center" style={{ backgroundColor: styles.bgColor }}>
      {/* Inject dynamic keyframes */}
      <style>{styles.keyframes}</style>
      
      <div className="relative h-24 w-24">
        {/* Blockchain Cube Base */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="h-16 w-16 rounded-lg"
            style={{ 
              backgroundColor: styles.cubeColor,
              opacity: 0.2,
              transform: 'rotate(15deg)' 
            }} 
          />
        </div>
        
        {/* Animated Blockchain Cube */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="h-16 w-16 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: styles.cubeColor,
              animation: 'blockchain-spin 2s ease-in-out infinite',
              boxShadow: `0 0 10px ${styles.cubeColor}80`
            }}
          >
            {/* Cube pattern */}
            <div className="grid grid-cols-2 gap-1 w-10 h-10">
              {[...Array(4)].map((_, i) => (
                <div 
                  key={i}
                  className="rounded-sm"
                  style={{ backgroundColor: styles.bgColor, opacity: 0.8 }}
                />
              ))}
            </div>
          </div>
        </div>
        
        {/* Blockchain links */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-2 flex justify-between">
          {[...Array(3)].map((_, i) => (
            <div 
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: styles.cubeColor }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Loader;