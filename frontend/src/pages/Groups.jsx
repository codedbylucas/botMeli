import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import api from '../api';

const Groups = () => {
    const [groups, setGroups] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', jid: '', active: true });
    const [editingId, setEditingId] = useState(null);

    const fetchGroups = async () => {
        const res = await api.get('/groups');
        setGroups(res.data);
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingId) {
            await api.put(`/groups/${editingId}`, formData);
        } else {
            await api.post('/groups', formData);
        }
        setIsModalOpen(false);
        setFormData({ name: '', jid: '', active: true });
        setEditingId(null);
        fetchGroups();
    };

    const handleEdit = (group) => {
        setFormData({ name: group.name, jid: group.jid, active: group.active });
        setEditingId(group.id);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Tem certeza que deseja excluir este grupo?')) {
            await api.delete(`/groups/${id}`);
            fetchGroups();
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
                                    <button onClick={() => handleEdit(group)} className="icon-btn" title="Editar">
                                        <Edit2 size={18} />
                                    </button>
                                    <button onClick={() => handleDelete(group)} className="icon-btn delete" title="Excluir">
                                        <Trash2 size={18} />
                                    </button>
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
                                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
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
        </div>
    );
};

export default Groups;
