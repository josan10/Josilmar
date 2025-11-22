import React from 'react';
import { Trash2, Image as ImageIcon, AlertTriangle, CheckCircle } from 'lucide-react';
import { ImageData } from '../types';

interface Props {
  images: ImageData[];
  onAddImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (id: string) => void;
}

const ImageUpload: React.FC<Props> = ({ images, onAddImages, onRemoveImage }) => {
  return (
    <div className="mb-6">
      <label className="block text-white text-sm font-semibold mb-2 uppercase tracking-wide">
        Fotos / Imagens (Múltiplas)
      </label>
      
      <div className="relative group">
        <input
          type="file"
          id="images"
          multiple
          accept="image/*"
          onChange={onAddImages}
          className="hidden"
        />
        <label
          htmlFor="images"
          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-secondary rounded-lg cursor-pointer bg-white/10 hover:bg-white/20 transition-all hover:border-accent"
        >
          <ImageIcon className="w-8 h-8 text-white mb-2" />
          <span className="text-sm text-white font-medium">Clique para adicionar fotos</span>
          <span className="text-xs text-gray-300 mt-1">JPG, PNG, WebP (Max 10MB)</span>
        </label>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((img) => (
          <div key={img.id} className="relative group bg-white p-1 rounded-lg shadow-lg animate-fadeIn">
            <div className="relative overflow-hidden rounded aspect-square">
                <img 
                    src={img.previewUrl} 
                    alt="Preview" 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                />
            </div>
            
            <button
              type="button"
              onClick={() => onRemoveImage(img.id)}
              className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-colors z-10"
            >
              <Trash2 size={14} />
            </button>

            <div className={`
                absolute bottom-1 left-1 right-1 py-1 px-2 rounded text-[10px] font-bold text-center text-white uppercase tracking-wider shadow-sm
                ${img.quality.qualityLevel === 'good' ? 'bg-green-600/90' : img.quality.qualityLevel === 'warning' ? 'bg-yellow-600/90' : 'bg-red-600/90'}
            `}>
                <div className="flex items-center justify-center gap-1">
                    {img.quality.qualityLevel === 'good' ? <CheckCircle size={10}/> : <AlertTriangle size={10}/>}
                    {img.quality.width}x{img.quality.height} ({img.quality.overallScore}%)
                </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="text-xs text-gray-300 mt-2 italic">
        Padrões aceitos: Qualquer proporção. Imagens são validadas automaticamente.
      </div>
    </div>
  );
};

export default ImageUpload;