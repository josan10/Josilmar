import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Check, ChevronDown } from 'lucide-react';

interface Props {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  allowNew?: boolean;
  placeholder?: string;
}

const CreatableMultiSelect: React.FC<Props> = ({ 
  label, 
  options: initialOptions, 
  selected, 
  onChange, 
  allowNew = false,
  placeholder = "Selecione..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [availableOptions, setAvailableOptions] = useState<string[]>(initialOptions);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option: string) => {
    if (!selected.includes(option)) {
      onChange([...selected, option]);
    }
    setInputValue('');
  };

  const handleRemove = (option: string) => {
    onChange(selected.filter(item => item !== option));
  };

  const handleAddNew = () => {
    if (inputValue.trim() && !availableOptions.includes(inputValue)) {
      // Add to available options locally so it persists in this session
      setAvailableOptions([...availableOptions, inputValue]);
      handleSelect(inputValue);
    } else if (inputValue.trim()) {
      handleSelect(inputValue);
    }
  };

  const filteredOptions = availableOptions.filter(opt => 
    opt.toLowerCase().includes(inputValue.toLowerCase())
  );

  const showAddOption = allowNew && inputValue.trim().length > 0 && !filteredOptions.includes(inputValue);

  return (
    <div className="form-group mb-4 relative" ref={containerRef}>
      <label className="block text-white text-sm font-semibold mb-2 uppercase tracking-wide">
        {label}
      </label>
      
      {/* Tags Display */}
      <div className="flex flex-wrap gap-2 mb-2">
        {selected.map(item => (
          <span key={item} className="bg-white text-primary px-3 py-1 rounded-full text-sm font-medium shadow-sm flex items-center gap-1 animate-fadeIn">
            {item}
            <button 
              type="button" 
              onClick={() => handleRemove(item)}
              className="hover:text-red-500 focus:outline-none"
            >
              <X size={14} />
            </button>
          </span>
        ))}
      </div>

      {/* Input / Dropdown Trigger */}
      <div className="relative">
        <div 
          className={`
            flex items-center justify-between 
            w-full bg-white rounded-lg border-2 border-secondary
            transition-all duration-200
            ${isOpen ? 'border-accent ring-2 ring-accent/20' : 'focus-within:border-accent'}
          `}
        >
          <input
            type="text"
            className="w-full p-3 rounded-lg outline-none text-gray-800 placeholder-gray-400 bg-transparent"
            placeholder={selected.length === 0 ? placeholder : "Adicionar mais..."}
            value={inputValue}
            onChange={(e) => {
                setInputValue(e.target.value);
                setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && showAddOption) {
                e.preventDefault();
                handleAddNew();
              }
            }}
          />
          <div className="pr-3 text-gray-400">
            <ChevronDown size={20} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </div>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-xl max-h-60 overflow-y-auto custom-scrollbar border border-gray-200">
            {filteredOptions.map(option => {
                const isSelected = selected.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelect(option)}
                    disabled={isSelected}
                    className={`
                      w-full text-left px-4 py-3 text-sm border-b last:border-0 border-gray-100
                      flex items-center justify-between
                      ${isSelected ? 'bg-gray-50 text-gray-400 cursor-default' : 'hover:bg-blue-50 text-gray-700'}
                    `}
                  >
                    {option}
                    {isSelected && <Check size={16} className="text-green-500" />}
                  </button>
                );
            })}
            
            {showAddOption && (
              <button
                type="button"
                onClick={handleAddNew}
                className="w-full text-left px-4 py-3 text-sm bg-green-50 hover:bg-green-100 text-green-700 font-medium flex items-center gap-2 border-t border-green-100"
              >
                <Plus size={16} />
                Adicionar novo: "{inputValue}"
              </button>
            )}

            {!showAddOption && filteredOptions.length === 0 && (
              <div className="px-4 py-3 text-sm text-gray-400 text-center italic">
                Nenhuma opção encontrada
              </div>
            )}
          </div>
        )}
      </div>
      {allowNew && (
        <p className="text-xs text-gray-300 mt-1 italic">
          * Digite para buscar ou adicionar um novo nome.
        </p>
      )}
    </div>
  );
};

export default CreatableMultiSelect;