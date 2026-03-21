import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Check, X, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../api';

const Groups = () => {
    const [groups, setGroups] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', jid: '', active: true });
    const [editingId, setEditingId] = useState(null);
    const [confirmDeleteDialog, setConfirmDeleteDialog] = useState(null);
    const [toastMessage, setToastMessage] = useState(null);

    const showToast = (message, type = 'success') => {
        setToastMessage({ message, type });
        setTimeout(() => setToastMessage(null), 3000);
    };

    const fetchGroups = async () => {
        const res = await api.get('/groups');
        setGroups(res.data);
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/groups/${editingId}`, formData);
                showToast('Grupo atualizado com sucesso!');
            } else {
                await api.post('/groups', formData);
                showToast('Grupo cadastrado com sucesso!');
            }
            setIsModalOpen(false);
            setFormData({ name: '', jid: '', active: true });
            setEditingId(null);
            fetchGroups();
        } catch (error) {
            showToast('Erro ao salvar o grupo!', 'error');
        }
    };

    const handleEdit = (group) => {
        setFormData({ name: group.name, jid: group.jid, active: group.active });
        setEditingId(group.id);
        setIsModalOpen(true);
    };

    const promptDelete = (group) => {
        setConfirmDeleteDialog(group);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/groups/${id}`);
            showToast('Grupo removido com sucesso!');
            fetchGroups();
        } catch (error) {
            showToast('Erro ao remover o grupo!', 'error');
        }
    };

    return (
        <div className="groups-page">
            <header className="page-header">
                <div className="header-content">
                    <h1>Gerenciar Grupos</h1>
                    <p>Cadastre e edite seus grupos de destino</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    <Plus size={20} />
                    Novo Grupo
                </button>
            </header>

            <div className="glass table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>JID (ID do Grupo)</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map(group => (
                            <tr key={group.id}>
                                <td><strong>{group.name}</strong></td>
                                <td><code className="jid-code">{group.jid}</code></td>
                                <td>
                                    <span className={`badge ${group.active ? 'active' : 'inactive'}`}>
                                        {group.active ? 'Ativo' : 'Inativo'}
                                    </span>
                                </td>
                                <td className="actions">
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => handleEdit(group)} className="icon-btn" title="Editar">
                                            <Edit2 size={18} />
                                        </button>
                                        <button onClick={() => promptDelete(group)} className="icon-btn delete" title="Excluir">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal glass">
                        <h2>{editingId ? 'Editar Grupo' : 'Novo Grupo'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Nome do Grupo</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Ofertas Tech"
                                />
                            </div>
                            <div className="form-group">
                                <label>JID (ID do WhatsApp)</label>
                                <input
                                    type="text"
                                    value={formData.jid}
                                    onChange={e => setFormData({ ...formData, jid: e.target.value })}
                                    required
                                    placeholder="Ex: 123456789@g.us"
                                />
                            </div>
                            <div className="form-group checkbox">
                                <label className="switch">
                                    <input
                                        type="checkbox"
                                        checked={formData.active}
                                        onChange={e => setFormData({ ...formData, active: e.target.checked })}
                                    />
                                    <span className="slider"></span>
                                </label>
                                <span>Grupo Ativo</span>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => {
                                    setIsModalOpen(false);
                                    setEditingId(null);
                                    setFormData({ name: '', jid: '', active: true });
                                }}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingId ? 'Salvar Alterações' : 'Cadastrar Grupo'}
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
                        <h2 style={{ marginBottom: '12px' }}>Excluir Grupo</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                            Tem certeza que deseja excluir o grupo <strong>{confirmDeleteDialog.name}</strong>? Essa ação é irreversível.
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

export default Groups;
