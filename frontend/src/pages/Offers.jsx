import React, { useEffect, useState } from 'react';
import { Send, Search, Image as ImageIcon, Layout, Clock, Eye, CheckCircle } from 'lucide-react';
import api from '../api';

const Offers = () => {
    const [groups, setGroups] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [scraping, setScraping] = useState(false);

    const [formData, setFormData] = useState({
        link: '',
        title: '',
        priceOld: '',
        priceCurrent: '',
        discount: '',
        imageUrl: '',
        category: '',
        messageComplement: '',
        templateId: '',
        groupIds: [],
        scheduledAt: ''
    });

    const [preview, setPreview] = useState('');

    useEffect(() => {
        api.get('/groups').then(res => setGroups(res.data.filter(g => g.active)));
        api.get('/templates').then(res => {
            setTemplates(res.data);
            if (res.data.length > 0) setFormData(prev => ({ ...prev, templateId: res.data[0].id }));
        });
    }, []);

    const handleScrape = async () => {
        if (!formData.link) return;
        setScraping(true);
        try {
            const res = await api.post('/offers/scrape', { url: formData.link });
            setFormData(prev => ({
                ...prev,
                title: res.data.title || prev.title,
                imageUrl: res.data.image || prev.imageUrl,
                priceOld: res.data.priceOld || prev.priceOld,
                priceCurrent: res.data.priceCurrent || prev.priceCurrent,
                discount: res.data.discount || prev.discount
            }));
        } catch (err) {
            console.error('Scraping error', err);
        }
        setScraping(false);
    };

    const handleGroupToggle = (id) => {
        setFormData(prev => ({
            ...prev,
            groupIds: prev.groupIds.includes(id)
                ? prev.groupIds.filter(gid => gid !== id)
                : [...prev.groupIds, id]
        }));
    };

    const handleSubmit = async (e, sendNow = false) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/offers', formData);
            if (sendNow) {
                await api.post(`/offers/${res.data.id}/send`);
                alert('Oferta enviada com sucesso!');
            } else if (formData.scheduledAt) {
                alert('Oferta agendada com sucesso!');
            } else {
                alert('Oferta salva como rascunho!');
            }
            // Reset form or redirect
        } catch (err) {
            alert('Erro ao processar oferta');
        }
        setLoading(false);
    };

    return (
        <div className="offers-page">
            <header className="page-header">
                <h1>Nova Oferta</h1>
                <p>Crie e dispare sua promoção para os grupos</p>
            </header>

            <form className="offer-form-container grid-2">
                <div className="form-left glass">
                    <section className="form-section">
                        <h3>Dados do Produto</h3>
                        <div className="form-group relative">
                            <label>Link do Produto</label>
                            <div className="input-with-action">
                                <input
                                    type="url"
                                    value={formData.link}
                                    onChange={e => setFormData({ ...formData, link: e.target.value })}
                                    required
                                    placeholder="https://..."
                                />
                                <button type="button" className="btn btn-secondary btn-sm" onClick={handleScrape} disabled={scraping}>
                                    {scraping ? 'Buscando...' : 'Buscar Dados'}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Título do Produto</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid-3">
                            <div className="form-group">
                                <label>Preço Antigo</label>
                                <input
                                    type="text"
                                    value={formData.priceOld}
                                    onChange={e => setFormData({ ...formData, priceOld: e.target.value })}
                                    placeholder="R$ 99,90"
                                />
                            </div>
                            <div className="form-group">
                                <label>Preço Atual</label>
                                <input
                                    type="text"
                                    value={formData.priceCurrent}
                                    onChange={e => setFormData({ ...formData, priceCurrent: e.target.value })}
                                    required
                                    placeholder="R$ 79,90"
                                />
                            </div>
                            <div className="form-group">
                                <label>Desconto (%)</label>
                                <input
                                    type="text"
                                    value={formData.discount}
                                    onChange={e => setFormData({ ...formData, discount: e.target.value })}
                                    placeholder="20%"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>URL da Imagem</label>
                            <input
                                type="text"
                                value={formData.imageUrl}
                                onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                            />
                        </div>
                    </section>

                    <section className="form-section mt-4">
                        <h3>Configurações de Envio</h3>
                        <div className="form-group">
                            <label>Template</label>
                            <select
                                value={formData.templateId}
                                onChange={e => setFormData({ ...formData, templateId: e.target.value })}
                            >
                                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Agendar para (Opcional)</label>
                            <input
                                type="datetime-local"
                                value={formData.scheduledAt}
                                onChange={e => setFormData({ ...formData, scheduledAt: e.target.value })}
                            />
                        </div>
                    </section>
                </div>

                <div className="form-right">
                    <section className="group-selector glass mb-4">
                        <h3>Selecionar Grupos ({formData.groupIds.length})</h3>
                        <div className="groups-checklist">
                            {groups.map(group => (
                                <label key={group.id} className="group-check-item">
                                    <input
                                        type="checkbox"
                                        checked={formData.groupIds.includes(group.id)}
                                        onChange={() => handleGroupToggle(group.id)}
                                    />
                                    <span>{group.name}</span>
                                </label>
                            ))}
                        </div>
                    </section>

                    <section className="preview-section glass">
                        <div className="section-header">
                            <h3>Pré-visualização</h3>
                            <Eye size={18} />
                        </div>
                        <div className="whatsapp-preview">
                            <div className="preview-content">
                                {formData.imageUrl && (
                                    <div className="preview-image">
                                        <img src={formData.imageUrl} alt="Offer" />
                                    </div>
                                )}
                                <div className="preview-message">
                                    📦 {formData.title || '[Título]'}<br /><br />
                                    ❌ De: {formData.priceOld || '---'}<br />
                                    ✅ Por apenas: {formData.priceCurrent || '---'}<br />
                                    📉 Desconto: {formData.discount || '---'}<br /><br />
                                    🛒 COMPRE AGORA PELO LINK:<br />
                                    {formData.link || '[Link]'}
                                    <div className="preview-meta">
                                        <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        <CheckCircle size={12} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <div className="offer-actions mt-4">
                        <button className="btn btn-primary w-full" onClick={(e) => handleSubmit(e, true)} disabled={loading}>
                            <Send size={18} />
                            Enviar Imediatamente
                        </button>
                        <button className="btn btn-secondary w-full mt-2" onClick={(e) => handleSubmit(e, false)} disabled={loading}>
                            <Clock size={18} />
                            Salvar / Agendar
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Offers;
