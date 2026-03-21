import React, { useState } from 'react';
import { CreditCard, Check, ShieldCheck, Zap } from 'lucide-react';
import api from '../api';

const Checkout = () => {
    const [loading, setLoading] = useState(false);

    const plans = [
        {
            name: 'MENSAL',
            price: 49.90,
            description: 'Acesso completo por 30 dias',
            features: ['Disparos ilimitados', 'Templates personalizados', 'Suporte prioritário']
        },
        {
            name: 'ANUAL',
            price: 399.00,
            description: 'Acesso completo por 1 ano (Economize 30%)',
            features: ['Tudo do plano mensal', 'Acesso antecipado a novos recursos', 'Consultoria de automação']
        }
    ];

    const handleCheckout = async (plan) => {
        setLoading(true);
        try {
            const res = await api.post('/payments/create-preference', {
                planName: plan.name,
                amount: plan.price
            });

            if (res.data.init_point) {
                window.location.href = res.data.init_point;
            }
        } catch (err) {
            console.error('Checkout error', err);
            alert('Erro ao iniciar checkout. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="checkout-page">
            <header className="page-header">
                <h1>Escolha seu Plano</h1>
                <p>Desbloqueie todo o potencial do OfferBot Pro</p>
            </header>

            <div className="plans-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginTop: '40px' }}>
                {plans.map((plan) => (
                    <div key={plan.name} className="plan-card glass" style={{ padding: '40px', textAlign: 'center', transition: 'transform 0.3s ease' }}>
                        <div className="plan-icon" style={{ marginBottom: '20px', color: 'var(--primary)' }}>
                            {plan.name === 'ANUAL' ? <Zap size={48} /> : <CreditCard size={48} />}
                        </div>
                        <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>{plan.name}</h2>
                        <div className="price" style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '10px' }}>
                            R$ {plan.price.toFixed(2).replace('.', ',')}
                        </div>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>{plan.description}</p>

                        <ul style={{ listStyle: 'none', padding: 0, marginBottom: '40px', textAlign: 'left' }}>
                            {plan.features.map((feature, idx) => (
                                <li key={idx} style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Check size={18} color="var(--success)" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '15px' }}
                            onClick={() => handleCheckout(plan)}
                            disabled={loading}
                        >
                            {loading ? 'Carregando...' : 'Assinar Agora'}
                        </button>
                    </div>
                ))}
            </div>

            <div className="security-info" style={{ marginTop: '60px', textAlign: 'center', color: 'var(--text-muted)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={20} />
                <span>Pagamento seguro via Mercado Pago</span>
            </div>
        </div>
    );
};

export default Checkout;
