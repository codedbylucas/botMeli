import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../api';

const Templates = () => {
    const [templates, setTemplates] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', content: '' });
    const [editingId, setEditingId] = useState(null);
    const [confirmDeleteDialog, setConfirmDeleteDialog] = useState(null);
    const [toastMessage, setToastMessage] = useState(null);

    const showToast = (message, type = 'success') => {
        setToastMessage({ message, type });
        setTimeout(() => setToastMessage(null), 3000);
    };

    const fetchTemplates = async () => {
        const res = await api.get('/templates');
        setTemplates(res.data);
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/templates/${editingId}`, formData);
                showToast('Template atualizado com sucesso!');
            } else {
                await api.post('/templates', formData);
                showToast('Template criado com sucesso!');
            }
            setIsModalOpen(false);
            setFormData({ name: '', content: '' });
            setEditingId(null);
            fetchTemplates();
        } catch (error) {
            showToast('Erro ao salvar o template!', 'error');
        }
    };

    const handleEdit = (template) => {
        setFormData({ name: template.name, content: template.content });
        setEditingId(template.id);
        setIsModalOpen(true);
    };

    const promptDelete = (template) => {
        setConfirmDeleteDialog(template);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/templates/${id}`);
            showToast('Template removido com sucesso!');
            fetchTemplates();
        } catch (error) {
            showToast('Erro ao remover o template!', 'error');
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
                                <button onClick={() => promptDelete(template)} className="icon-btn delete"><Trash2 size={16} /></button>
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

            {confirmDeleteDialog && (
                <div className="modal-overlay">
                    <div className="modal glass" style={{ maxWidth: '400px', textAlign: 'center' }}>
                        <AlertTriangle size={48} color="var(--error)" style={{ marginBottom: '16px' }} />
                        <h2 style={{ marginBottom: '12px' }}>Excluir Template</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                            Tem certeza que deseja excluir o template <strong>{confirmDeleteDialog.name}</strong>? Essa ação é irreversível.
                        </p>
                        <div className="modal-actions" style={{ justifyContent: 'center' }}>
                            <button className="btn btn-secondary" onClick={() => setConfirmDeleteDialog(null)}>Cancelar</button>
                            <button className="btn btn-primary" style={{ background: 'var(--error)' }} onClick={() => {
                                handleDelete(confirmDeleteDialog.id);
                                setConfirmDeleteDialog(null);
                            }}>
                                Sim, Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toastMessage && (
                <div className={`toast-alert ${toastMessage.type}`}>
                    {toastMessage.type === 'success' ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
                    <span>{toastMessage.message}</span>
                </div>
            )}
        </div>
    );
};

export default Templates;
