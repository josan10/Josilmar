import React, { useState, useCallback } from 'react';
import { FileText, Smartphone, Check, AlertCircle, Loader2 } from 'lucide-react';
import { FormData, ImageData, FormField } from './types';
import * as C from './constants';
import CreatableMultiSelect from './components/CreatableMultiSelect';
import ImageUpload from './components/ImageUpload';
import { generatePdf } from './services/pdfGenerator';

const App: React.FC = () => {
  // --- State ---
  const [formData, setFormData] = useState<FormData>({
    projeto: '',
    nomePPM: '',
    local: '',
    tipoAtividade: '',
    documentacao: '',
    numeroART: '',
    liderTecnico: '',
    engenheiroTecnico: '',
    parceiros: [],
    colaboradores: [],
    fiscalCampo: [],
    tecnicoSeguranca: [],
    data: new Date().toISOString().split('T')[0],
    atividadeExercida: '',
    porcentagemAndamento: '',
    maoObra: '',
    encarregado: '',
    carroApoio: '',
    observacoes: ''
  });

  const [images, setImages] = useState<ImageData[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  // --- Handlers ---

  const showNotification = (type: 'success' | 'error', msg: string) => {
    setNotification({ type, msg });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleChange = (field: FormField, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files) as File[];

    files.forEach(file => {
      if (file.size > 10 * 1024 * 1024) {
        showNotification('error', `Arquivo ${file.name} muito grande (>10MB)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.src = ev.target?.result as string;
        img.onload = () => {
            const resolutionScore = Math.min(100, Math.round(((img.width * img.height) / (800 * 600)) * 100));
            const newImage: ImageData = {
                file,
                id: Math.random().toString(36).substring(7),
                previewUrl: ev.target?.result as string,
                quality: {
                    width: img.width,
                    height: img.height,
                    overallScore: resolutionScore,
                    qualityLevel: resolutionScore >= 80 ? 'good' : resolutionScore >= 40 ? 'warning' : 'poor'
                }
            };
            setImages(prev => [...prev, newImage]);
        };
      };
      reader.readAsDataURL(file);
    });
    // Reset input
    e.target.value = '';
  };

  const handleRemoveImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const validateForm = () => {
    const required: FormField[] = ['projeto', 'nomePPM', 'local', 'tipoAtividade', 'data', 'porcentagemAndamento'];
    for (const field of required) {
        if (!formData[field] || formData[field].toString().trim() === '') {
            showNotification('error', `O campo ${field} é obrigatório.`);
            return false;
        }
    }
    return true;
  };

  const handleGeneratePdf = async (action: 'download' | 'whatsapp') => {
    if (!validateForm()) return;

    setIsGenerating(true);
    try {
      const blob = await generatePdf(formData, images);
      const filename = "Relatório_Atividades_Diárias.pdf";
      
      if (action === 'download') {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showNotification('success', 'PDF gerado com sucesso!');
      } else {
        // WhatsApp Logic
        const file = new File([blob], filename, { type: 'application/pdf' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: 'Relatório de Projeto',
                text: `Relatório: ${formData.projeto} - ${formData.local}`
            });
        } else {
             const url = URL.createObjectURL(blob);
             window.open(`https://wa.me/?text=Segue relatório em anexo (anexe o arquivo manualmente): ${formData.projeto}`, '_blank');
             // Create a temporary download so they can attach it
             const a = document.createElement('a');
             a.href = url;
             a.download = filename;
             a.click();
             showNotification('success', 'Baixando PDF. Por favor, anexe-o manualmente no WhatsApp.');
        }
      }
    } catch (error) {
      console.error(error);
      showNotification('error', 'Erro ao gerar PDF.');
    } finally {
      setIsGenerating(false);
    }
  };

  // --- Render ---

  return (
    <div className="min-h-screen bg-bg py-6 px-4 md:px-8">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-xl text-white font-medium flex items-center gap-3 animate-bounce ${notification.type === 'success' ? 'bg-accent' : 'bg-red-500'}`}>
           {notification.type === 'success' ? <Check size={20}/> : <AlertCircle size={20}/>}
           {notification.msg}
        </div>
      )}

      <div className="max-w-4xl mx-auto bg-primary rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-white/10 p-6 border-b-2 border-secondary text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                GER. PROJETO AUTOMAÇÃO
            </h1>
            <p className="text-blue-200 text-sm mt-2 font-light">PORTO | PELOTA | FERROVIA</p>
        </div>

        <form className="p-6 md:p-8 space-y-6" onSubmit={(e) => e.preventDefault()}>
            
            {/* Basic Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Projeto (SPM)</label>
                    <div className="relative">
                        <select 
                            className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none appearance-none"
                            value={formData.projeto}
                            onChange={(e) => handleChange('projeto', e.target.value)}
                        >
                            <option value="">Selecione...</option>
                            {C.PROJECTS.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Nome do (PPM)</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.nomePPM}
                        onChange={(e) => handleChange('nomePPM', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {C.PPM_NAMES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
            </div>

            <div className="form-group">
                <label className="block text-white text-sm font-semibold mb-2 uppercase">Local</label>
                <input 
                    type="text"
                    className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                    placeholder="Digite o local..."
                    value={formData.local}
                    onChange={(e) => handleChange('local', e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Tipo da Atividade</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.tipoAtividade}
                        onChange={(e) => handleChange('tipoAtividade', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {C.ACTIVITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Documentação</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.documentacao}
                        onChange={(e) => handleChange('documentacao', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {C.DOCUMENTATION_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {formData.documentacao === 'ART' && (
                        <input 
                            type="text"
                            className="w-full p-3 mt-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none animate-fadeIn"
                            placeholder="Número da ART"
                            value={formData.numeroART}
                            onChange={(e) => handleChange('numeroART', e.target.value)}
                        />
                    )}
                </div>
            </div>

            {/* Technical Leadership */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Líder Técnico</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.liderTecnico}
                        onChange={(e) => handleChange('liderTecnico', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {C.TECH_LEADERS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Engenheiro Técnico</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.engenheiroTecnico}
                        onChange={(e) => handleChange('engenheiroTecnico', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {C.TECH_ENGINEERS.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                </div>
            </div>

            {/* Dynamic Multi Selects */}
            <CreatableMultiSelect 
                label="Parceiro(s)" 
                options={C.PARTNERS} 
                selected={formData.parceiros} 
                onChange={(val) => handleChange('parceiros', val)} 
                allowNew={true}
            />

            <CreatableMultiSelect 
                label="Colaboradores" 
                options={C.DEFAULT_COLLABORATORS} 
                selected={formData.colaboradores} 
                onChange={(val) => handleChange('colaboradores', val)} 
                allowNew={true} /* REQUIRED UPDATE: Allow adding new collaborators */
            />

            <CreatableMultiSelect 
                label="Fiscal de Campo" 
                options={C.FIELD_INSPECTORS} 
                selected={formData.fiscalCampo} 
                onChange={(val) => handleChange('fiscalCampo', val)} 
                allowNew={true}
            />

            <CreatableMultiSelect 
                label="Técnico Segurança" 
                options={C.SAFETY_TECHS} 
                selected={formData.tecnicoSeguranca} 
                onChange={(val) => handleChange('tecnicoSeguranca', val)} 
                allowNew={true}
            />

            {/* Details */}
            <div className="form-group">
                <label className="block text-white text-sm font-semibold mb-2 uppercase">Data</label>
                <input 
                    type="date"
                    className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                    value={formData.data}
                    onChange={(e) => handleChange('data', e.target.value)}
                />
            </div>

            <div className="form-group">
                <label className="block text-white text-sm font-semibold mb-2 uppercase">Atividade Exercida</label>
                <textarea 
                    className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none min-h-[100px]"
                    placeholder="Descreva as atividades..."
                    value={formData.atividadeExercida}
                    onChange={(e) => handleChange('atividadeExercida', e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Progresso (%)</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.porcentagemAndamento}
                        onChange={(e) => handleChange('porcentagemAndamento', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {Array.from({length: 20}, (_, i) => (i + 1) * 5).map(v => (
                            <option key={v} value={v}>{v}%</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Mão de Obra (Qtd)</label>
                    <input 
                        type="number"
                        min="0"
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.maoObra}
                        onChange={(e) => handleChange('maoObra', e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Encarregado (Qtd)</label>
                    <input 
                        type="number"
                        min="0"
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.encarregado}
                        onChange={(e) => handleChange('encarregado', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label className="block text-white text-sm font-semibold mb-2 uppercase">Carro de Apoio</label>
                    <select 
                        className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none"
                        value={formData.carroApoio}
                        onChange={(e) => handleChange('carroApoio', e.target.value)}
                    >
                        <option value="">Selecione...</option>
                        {C.CARS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className="form-group">
                <label className="block text-white text-sm font-semibold mb-2 uppercase">Observações Adicionais</label>
                <textarea 
                    className="w-full p-3 rounded-lg border-2 border-secondary bg-white focus:border-accent outline-none min-h-[80px]"
                    value={formData.observacoes}
                    onChange={(e) => handleChange('observacoes', e.target.value)}
                />
            </div>

            {/* Image Upload Component */}
            <ImageUpload 
                images={images} 
                onAddImages={handleImageUpload}
                onRemoveImage={handleRemoveImage}
            />

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-white/20">
                <button 
                    type="button"
                    onClick={() => handleGeneratePdf('download')}
                    disabled={isGenerating}
                    className="flex-1 bg-secondary hover:bg-[#1a4a5c] text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isGenerating ? <Loader2 className="animate-spin"/> : <FileText />}
                    Gerar PDF
                </button>

                <button 
                    type="button"
                    onClick={() => handleGeneratePdf('whatsapp')}
                    disabled={isGenerating}
                    className="flex-1 bg-accent hover:bg-[#1da851] text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                     {isGenerating ? <Loader2 className="animate-spin"/> : <Smartphone />}
                    Enviar via WhatsApp
                </button>
            </div>

            <div className="text-center text-blue-200 text-xs mt-6 pt-4 border-t border-white/10">
                Desenvolvido por Josilmar Santos - © 2024 - v3.1
            </div>

        </form>
      </div>
    </div>
  );
};

export default App;