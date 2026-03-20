import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeGeneratorProps {
  value: string;
  format?: 'EAN13' | 'CODE128';
  width?: number;
  height?: number;
  displayValue?: boolean;
}

const BarcodeGenerator: React.FC<BarcodeGeneratorProps> = ({
  value,
  format = 'EAN13',
  width = 2,
  height = 100,
  displayValue = true,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format,
          width,
          height,
          displayValue,
          fontSize: 16,
          margin: 10,
        });
      } catch (error) {
        console.error('Barcode generation error:', error);
      }
    }
  }, [value, format, width, height, displayValue]);

  return (
    <div className="flex justify-center bg-white p-4 rounded-xl border border-zinc-100 shadow-sm">
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default BarcodeGenerator;
