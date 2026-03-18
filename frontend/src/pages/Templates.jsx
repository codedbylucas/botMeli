import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, FileText } from 'lucide-react';
import api from '../api';

const Templates = () => {
    const [templates, setTemplates] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', content: '' });
    const [editingId, setEditingId] = useState(null);

    const fetchTemplates = async () => {
        const res = await api.get('/templates');
        setTemplates(res.data);
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingId) {
            await api.put(`/templates/${editingId}`, formData);
        } else {
            await api.post('/templates', formData);
        }
        setIsModalOpen(false);
        setFormData({ name: '', content: '' });
        setEditingId(null);
        fetchTemplates();
    };

    const handleEdit = (template) => {
        setFormData({ name: template.name, content: template.content });
        setEditingId(template.id);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Tem certeza que deseja excluir este template?')) {
            await api.delete(`/templates/${id}`);
            fetchTemplates();
        }
    };

    return (
        <div className="templates-page">
            <header className="page-header">
                <div className="header-content">
                    <h1>Templates de Mensagem</h1>
                    <p>Personalize o formato das suas ofertas</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    <Plus size={20} />
                    Novo Template
                </button>
            </header>

            <div className="templates-grid">
                {templates.map(template => (
                    <div key={template.id} className="template-card glass">
                        <div className="template-header">
                            <h3>{template.name}</h3>
                            <div className="actions">
                                <button onClick={() => handleEdit(template)} className="icon-btn"><Edit2 size={16} /></button>
                                <button onClick={() => handleDelete(template)} className="icon-btn delete"><Trash2 size={16} /></button>
                            </div>
                        </div>
                        <pre className="template-preview">{template.content}</pre>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal glass lg">
                        <h2>{editingId ? 'Editar Template' : 'Novo Template'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Nome do Template</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Conteúdo (Use tags como {'{title}'}, {'{link}'}, {'{priceCurrent}'})</label>
                                <textarea
                                    rows="10"
                                    value={formData.content}
                                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="variables-hint">
                                <strong>Variáveis disponíveis:</strong>
                                <code>{'{title}'}</code> <code>{'{link}'}</code> <code>{'{priceOld}'}</code> <code>{'{priceCurrent}'}</code> <code>{'{discount}'}</code>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingId ? 'Salvar Alterações' : 'Criar Template'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Templates;
